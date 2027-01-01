import os
import sys
import tempfile
from pathlib import Path

import pytest

# Os testes usam um SQLite temporário, para nunca apagar o seu banco PostgreSQL.
# A variável precisa ser definida antes de importar o código da aplicação.
os.environ["DATABASE_URL"] = f"sqlite:///{Path(tempfile.mkdtemp()) / 'teste.db'}"
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

from fastapi.testclient import TestClient
from database import engine
from main import app
import models


@pytest.fixture
def client():
    # Cada teste começa com o banco vazio
    models.Base.metadata.drop_all(bind=engine)
    models.Base.metadata.create_all(bind=engine)
    return TestClient(app)


@pytest.fixture
def cenario(client):
    """Cria um estudante, um professor e uma disciplina."""
    estudante = client.post("/estudantes/", json={"nome": "Ana", "email": "ana@exemplo.com"}).json()
    professor = client.post("/professores/", json={"nome": "Carlos"}).json()
    disciplina = client.post("/disciplinas/", json={"nome": "Redes", "professor_id": professor["id"]}).json()
    return {"estudante": estudante["id"], "professor": professor["id"], "disciplina": disciplina["id"]}


@pytest.fixture
def matricula(client, cenario):
    dados = {"estudante_id": cenario["estudante"], "disciplina_id": cenario["disciplina"]}
    return client.post("/matriculas/", json=dados).json()
