def test_cria_estudante_com_perfil_incompleto(client):
    resposta = client.post("/estudantes/", json={
        "nome": "Bia", "email": "bia@exemplo.com", "perfil": {"idade": 20}
    })
    assert resposta.status_code == 200
    assert resposta.json()["perfil"]["endereco"] is None


def test_recusa_email_invalido(client):
    resposta = client.post("/estudantes/", json={"nome": "Bia", "email": "abc"})
    assert resposta.status_code == 422


def test_estudante_inexistente_retorna_404(client):
    assert client.delete("/estudantes/999").status_code == 404


def test_edita_professor(client, cenario):
    resposta = client.put(f"/professores/{cenario['professor']}", json={"nome": "Carla"})
    assert resposta.status_code == 200
    assert resposta.json()["nome"] == "Carla"


def test_disciplina_com_professor_inexistente_retorna_404(client):
    resposta = client.post("/disciplinas/", json={"nome": "Redes", "professor_id": 999})
    assert resposta.status_code == 404


def test_matricula_traz_os_ids(matricula, cenario):
    # O front usa estes campos para preencher o formulário de edição
    assert matricula["estudante_id"] == cenario["estudante"]
    assert matricula["disciplina_id"] == cenario["disciplina"]


def test_recusa_matricula_duplicada(client, matricula, cenario):
    dados = {"estudante_id": cenario["estudante"], "disciplina_id": cenario["disciplina"]}
    assert client.post("/matriculas/", json=dados).status_code == 400


def test_recusa_edicao_que_duplica_matricula(client, matricula, cenario):
    outra = client.post("/disciplinas/", json={"nome": "SQL", "professor_id": cenario["professor"]}).json()
    segunda = client.post("/matriculas/", json={
        "estudante_id": cenario["estudante"], "disciplina_id": outra["id"]
    }).json()
    resposta = client.put(f"/matriculas/{segunda['id']}", json={"disciplina_id": cenario["disciplina"]})
    assert resposta.status_code == 400


def test_excluir_estudante_remove_a_matricula(client, matricula, cenario):
    assert client.delete(f"/estudantes/{cenario['estudante']}").status_code == 204
    resposta = client.get("/matriculas/")
    assert resposta.status_code == 200
    assert resposta.json() == []


def test_excluir_disciplina_remove_a_matricula(client, matricula, cenario):
    assert client.delete(f"/disciplinas/{cenario['disciplina']}").status_code == 204
    assert client.get("/matriculas/").json() == []


def test_apaga_campo_opcional_do_perfil(client):
    estudante = client.post("/estudantes/", json={
        "nome": "Bia", "email": "bia@exemplo.com", "perfil": {"idade": 20, "endereco": "Rua A"}
    }).json()
    resposta = client.put(f"/estudantes/{estudante['id']}", json={"perfil": {"idade": None}})
    assert resposta.json()["perfil"] == {"id": estudante["perfil"]["id"], "idade": None, "endereco": "Rua A"}
