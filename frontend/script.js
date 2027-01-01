const API_URL = 'http://localhost:8000';

// Escapa o texto antes de inserir no HTML (evita XSS)
function esc(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

// A API manda texto nos erros comuns e uma lista nos erros de validação
function textoErro(detalhe, padrao) {
    if (Array.isArray(detalhe)) return 'Dados inválidos, confira os campos';
    return detalhe || padrao;
}

// Prepara um texto para ser usado como argumento dentro de um onclick
function arg(valor) {
    return esc(JSON.stringify(valor ?? ''));
}

let edicaoAtual = null;

// Verificar conexão com API ao carregar página
document.addEventListener('DOMContentLoaded', async () => {
    await verificarConexao();
    await carregarEstudantes();
});

// Função para verificar conexão
async function verificarConexao() {
    try {
        const res = await fetch(`${API_URL}/docs`);
        if (res.ok) {
            document.getElementById('statusConexao').textContent = '✅ Conectado à API';
            document.getElementById('statusConexao').style.color = '#28a745';
            console.log('✅ API conectada com sucesso');
        } else {
            throw new Error(`HTTP ${res.status}`);
        }
    } catch (error) {
        document.getElementById('statusConexao').textContent = '❌ API fora do ar: inicie o uvicorn na pasta backend e atualize a página (F5)';
        document.getElementById('statusConexao').style.color = '#dc3545';
        console.error('❌ Erro ao conectar com API:', error);
    }
}

// Função para trocar de seção
function setSection(section) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    
    document.getElementById(section).classList.add('active');
    event.target.classList.add('active');

    // Carregar dados da seção
    if (section === 'estudantes') carregarEstudantes();
    if (section === 'professores') carregarProfessores();
    if (section === 'disciplinas') { 
        carregarProfessoresSelect(); 
        carregarDisciplinas(); 
    }
    if (section === 'matriculas') { 
        carregarEstudantesSelect(); 
        carregarDisciplinasSelect(); 
        carregarMatriculas(); 
    }
}

// Mostrar mensagem
function mostrarMensagem(elemento, mensagem, tipo = 'info') {
    const msg = document.getElementById(elemento);
    msg.textContent = mensagem;
    msg.className = `message show ${tipo}`;
    setTimeout(() => msg.classList.remove('show'), 4000);
}


// ===== ESTUDANTES =====

async function criarEstudante() {
    const nome = document.getElementById('estudNome').value.trim();
    const email = document.getElementById('estudEmail').value.trim();
    const idade = document.getElementById('estudIdade').value;
    const endereco = document.getElementById('estudEndereco').value.trim();

    if (!nome || !email) {
        mostrarMensagem('estudantesMsg', '❌ Nome e email são obrigatórios!', 'error');
        return;
    }

    const perfil = (idade || endereco) ? { 
        idade: parseInt(idade) || null, 
        endereco: endereco || null 
    } : null;
    
    try {
        const res = await fetch(`${API_URL}/estudantes/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, email, perfil })
        });

        const data = await res.json();
        if (res.ok) {
            mostrarMensagem('estudantesMsg', '✅ Estudante criado com sucesso!', 'success');
            document.getElementById('estudNome').value = '';
            document.getElementById('estudEmail').value = '';
            document.getElementById('estudIdade').value = '';
            document.getElementById('estudEndereco').value = '';
            carregarEstudantes();
            carregarEstudantesSelect();
        } else {
            mostrarMensagem('estudantesMsg', `❌ Erro: ${textoErro(data.detail, 'Falha ao criar')}`, 'error');
        }
    } catch (error) {
        console.error('Erro ao criar estudante:', error);
        mostrarMensagem('estudantesMsg', `❌ Erro de conexão: ${error.message}`, 'error');
    }
}

async function carregarEstudantes() {
    try {
        const res = await fetch(`${API_URL}/estudantes/`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        
        const estudantes = await res.json();
        const lista = document.getElementById('estudantesList');
        
        if (estudantes.length === 0) {
            lista.innerHTML = '<p class="empty-message">Nenhum estudante encontrado</p>';
            return;
        }

        lista.innerHTML = estudantes.map(e => `
            <div class="item-card">
                <div class="item-header">
                    <strong>${esc(e.nome)}</strong>
                    <span class="badge">${e.id}</span>
                </div>
                <p>📧 ${esc(e.email)}</p>
                ${e.perfil ? `
                    <p>👤 Idade: ${esc(e.perfil.idade || '-')} | Endereço: ${esc(e.perfil.endereco || '-')}</p>
                ` : ''}
                <div class="button-group">
                    <button class="btn-secondary" onclick='editarEstudante(${e.id}, ${arg(e.nome)}, ${arg(e.email)}, ${e.perfil?.idade || 'null'}, ${arg(e.perfil?.endereco || '')})'>Editar</button>
                    <button class="btn-danger" onclick="deletarEstudante(${e.id})">Deletar</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Erro ao carregar estudantes:', error);
        mostrarMensagem('estudantesMsg', `❌ Erro ao carregar: ${error.message}`, 'error');
    }
}

function editarEstudante(id, nome, email, idade, endereco) {
    edicaoAtual = { tipo: 'estudante', id };
    const form = document.getElementById('editForm');
    form.innerHTML = `
        <div class="form-group">
            <label>Nome</label>
            <input type="text" id="editNome" value="${esc(nome)}">
        </div>
        <div class="form-group">
            <label>Email</label>
            <input type="email" id="editEmail" value="${esc(email)}">
        </div>
        <div class="form-group">
            <label>Idade</label>
            <input type="number" id="editIdade" value="${esc(idade || '')}">
        </div>
        <div class="form-group">
            <label>Endereço</label>
            <input type="text" id="editEndereco" value="${esc(endereco || '')}">
        </div>
    `;
    document.getElementById('editModal').style.display = 'flex';
}

async function deletarEstudante(id) {
    if (!confirm('Tem certeza que deseja deletar este estudante?')) return;
    
    try {
        const res = await fetch(`${API_URL}/estudantes/${id}`, { method: 'DELETE' });
        if (res.ok) {
            mostrarMensagem('estudantesMsg', '✅ Estudante deletado com sucesso!', 'success');
            carregarEstudantes();
            carregarEstudantesSelect();
        } else {
            const data = await res.json();
            mostrarMensagem('estudantesMsg', `❌ Erro: ${textoErro(data.detail, 'Falha ao deletar')}`, 'error');
        }
    } catch (error) {
        console.error('Erro ao deletar estudante:', error);
        mostrarMensagem('estudantesMsg', `❌ Erro: ${error.message}`, 'error');
    }
}

async function carregarEstudantesSelect() {
    try {
        const res = await fetch(`${API_URL}/estudantes/`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        
        const estudantes = await res.json();
        const select = document.getElementById('matEstudante');
        select.innerHTML = '<option value="">Selecione um estudante</option>' + 
            estudantes.map(e => `<option value="${e.id}">${esc(e.nome)}</option>`).join('');
    } catch (error) {
        console.error('Erro ao carregar estudantes para select:', error);
    }
}


// ===== PROFESSORES =====

async function criarProfessor() {
    const nome = document.getElementById('profNome').value.trim();

    if (!nome) {
        mostrarMensagem('professoresMsg', '❌ Nome é obrigatório!', 'error');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/professores/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome })
        });

        const data = await res.json();
        if (res.ok) {
            mostrarMensagem('professoresMsg', '✅ Professor criado com sucesso!', 'success');
            document.getElementById('profNome').value = '';
            carregarProfessores();
            carregarProfessoresSelect();
        } else {
            mostrarMensagem('professoresMsg', `❌ Erro: ${textoErro(data.detail, 'Falha ao criar')}`, 'error');
        }
    } catch (error) {
        console.error('Erro ao criar professor:', error);
        mostrarMensagem('professoresMsg', `❌ Erro de conexão: ${error.message}`, 'error');
    }
}

async function carregarProfessores() {
    try {
        const res = await fetch(`${API_URL}/professores/`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        
        const professores = await res.json();
        const lista = document.getElementById('professoresList');
        
        if (professores.length === 0) {
            lista.innerHTML = '<p class="empty-message">Nenhum professor encontrado</p>';
            return;
        }

        lista.innerHTML = professores.map(p => `
            <div class="item-card">
                <div class="item-header">
                    <strong>${esc(p.nome)}</strong>
                    <span class="badge">${p.id}</span>
                </div>
                <div class="button-group">
                    <button class="btn-secondary" onclick='editarProfessor(${p.id}, ${arg(p.nome)})'>Editar</button>
                    <button class="btn-danger" onclick="deletarProfessor(${p.id})">Deletar</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Erro ao carregar professores:', error);
        mostrarMensagem('professoresMsg', `❌ Erro ao carregar: ${error.message}`, 'error');
    }
}

function editarProfessor(id, nome) {
    edicaoAtual = { tipo: 'professor', id };
    const form = document.getElementById('editForm');
    form.innerHTML = `
        <div class="form-group">
            <label>Nome</label>
            <input type="text" id="editNome" value="${esc(nome)}">
        </div>
    `;
    document.getElementById('editModal').style.display = 'flex';
}

async function deletarProfessor(id) {
    if (!confirm('Tem certeza que deseja deletar este professor?')) return;
    
    try {
        const res = await fetch(`${API_URL}/professores/${id}`, { method: 'DELETE' });
        if (res.ok) {
            mostrarMensagem('professoresMsg', '✅ Professor deletado com sucesso!', 'success');
            carregarProfessores();
            carregarProfessoresSelect();
        } else {
            const data = await res.json();
            mostrarMensagem('professoresMsg', `❌ Erro: ${textoErro(data.detail, 'Falha ao deletar')}`, 'error');
        }
    } catch (error) {
        console.error('Erro ao deletar professor:', error);
        mostrarMensagem('professoresMsg', `❌ Erro: ${error.message}`, 'error');
    }
}

async function carregarProfessoresSelect() {
    try {
        const res = await fetch(`${API_URL}/professores/`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        
        const professores = await res.json();
        const select = document.getElementById('discProfessor');
        select.innerHTML = '<option value="">Selecione um professor</option>' + 
            professores.map(p => `<option value="${p.id}">${esc(p.nome)}</option>`).join('');
    } catch (error) {
        console.error('Erro ao carregar professores para select:', error);
    }
}


// ===== DISCIPLINAS =====

async function criarDisciplina() {
    const nome = document.getElementById('discNome').value.trim();
    const descricao = document.getElementById('discDescricao').value.trim();
    const professorId = document.getElementById('discProfessor').value;

    if (!nome || !professorId) {
        mostrarMensagem('disciplinasMsg', '❌ Nome e professor são obrigatórios!', 'error');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/disciplinas/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                nome, 
                descricao: descricao || null,
                professor_id: parseInt(professorId)
            })
        });

        const data = await res.json();
        if (res.ok) {
            mostrarMensagem('disciplinasMsg', '✅ Disciplina criada com sucesso!', 'success');
            document.getElementById('discNome').value = '';
            document.getElementById('discDescricao').value = '';
            document.getElementById('discProfessor').value = '';
            carregarDisciplinas();
            carregarDisciplinasSelect();
        } else {
            mostrarMensagem('disciplinasMsg', `❌ Erro: ${textoErro(data.detail, 'Falha ao criar')}`, 'error');
        }
    } catch (error) {
        console.error('Erro ao criar disciplina:', error);
        mostrarMensagem('disciplinasMsg', `❌ Erro de conexão: ${error.message}`, 'error');
    }
}

async function carregarDisciplinas() {
    try {
        const res = await fetch(`${API_URL}/disciplinas/`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        
        const disciplinas = await res.json();
        const lista = document.getElementById('disciplinasList');
        
        if (disciplinas.length === 0) {
            lista.innerHTML = '<p class="empty-message">Nenhuma disciplina encontrada</p>';
            return;
        }

        lista.innerHTML = disciplinas.map(d => `
            <div class="item-card">
                <div class="item-header">
                    <strong>${esc(d.nome)}</strong>
                    <span class="badge">${d.id}</span>
                </div>
                <p>${esc(d.descricao || '-')}</p>
                <p>👨‍🏫 Professor: ${esc(d.professor?.nome || 'N/A')}</p>
                <div class="button-group">
                    <button class="btn-secondary" onclick='editarDisciplina(${d.id}, ${arg(d.nome)}, ${arg(d.descricao || '')}, ${d.professor_id})'>Editar</button>
                    <button class="btn-danger" onclick="deletarDisciplina(${d.id})">Deletar</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Erro ao carregar disciplinas:', error);
        mostrarMensagem('disciplinasMsg', `❌ Erro ao carregar: ${error.message}`, 'error');
    }
}

function editarDisciplina(id, nome, descricao, professorId) {
    edicaoAtual = { tipo: 'disciplina', id };
    const form = document.getElementById('editForm');
    form.innerHTML = `
        <div class="form-group">
            <label>Nome</label>
            <input type="text" id="editNome" value="${esc(nome)}">
        </div>
        <div class="form-group">
            <label>Descrição</label>
            <textarea id="editDescricao" rows="3">${esc(descricao)}</textarea>
        </div>
        <div class="form-group">
            <label>Professor</label>
            <select id="editProfessor">
                <option value="">Carregando...</option>
            </select>
        </div>
    `;
    
    // Carregar professores no select
    fetch(`${API_URL}/professores/`)
        .then(r => r.json())
        .then(profs => {
            const select = document.getElementById('editProfessor');
            select.innerHTML = profs.map(p => 
                `<option value="${p.id}" ${p.id === professorId ? 'selected' : ''}>${esc(p.nome)}</option>`
            ).join('');
        });
    
    document.getElementById('editModal').style.display = 'flex';
}

async function deletarDisciplina(id) {
    if (!confirm('Tem certeza que deseja deletar esta disciplina?')) return;
    
    try {
        const res = await fetch(`${API_URL}/disciplinas/${id}`, { method: 'DELETE' });
        if (res.ok) {
            mostrarMensagem('disciplinasMsg', '✅ Disciplina deletada com sucesso!', 'success');
            carregarDisciplinas();
            carregarDisciplinasSelect();
        } else {
            const data = await res.json();
            mostrarMensagem('disciplinasMsg', `❌ Erro: ${textoErro(data.detail, 'Falha ao deletar')}`, 'error');
        }
    } catch (error) {
        console.error('Erro ao deletar disciplina:', error);
        mostrarMensagem('disciplinasMsg', `❌ Erro: ${error.message}`, 'error');
    }
}

async function carregarDisciplinasSelect() {
    try {
        const res = await fetch(`${API_URL}/disciplinas/`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        
        const disciplinas = await res.json();
        const select = document.getElementById('matDisciplina');
        select.innerHTML = '<option value="">Selecione uma disciplina</option>' + 
            disciplinas.map(d => `<option value="${d.id}">${esc(d.nome)}</option>`).join('');
    } catch (error) {
        console.error('Erro ao carregar disciplinas para select:', error);
    }
}


// ===== MATRÍCULAS =====

async function criarMatricula() {
    const estudanteId = document.getElementById('matEstudante').value;
    const disciplinaId = document.getElementById('matDisciplina').value;

    if (!estudanteId || !disciplinaId) {
        mostrarMensagem('matriculasMsg', '❌ Estudante e disciplina são obrigatórios!', 'error');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/matriculas/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                estudante_id: parseInt(estudanteId),
                disciplina_id: parseInt(disciplinaId)
            })
        });

        const data = await res.json();
        if (res.ok) {
            mostrarMensagem('matriculasMsg', '✅ Matrícula criada com sucesso!', 'success');
            document.getElementById('matEstudante').value = '';
            document.getElementById('matDisciplina').value = '';
            carregarMatriculas();
        } else {
            mostrarMensagem('matriculasMsg', `❌ Erro: ${textoErro(data.detail, 'Falha ao criar')}`, 'error');
        }
    } catch (error) {
        console.error('Erro ao criar matrícula:', error);
        mostrarMensagem('matriculasMsg', `❌ Erro de conexão: ${error.message}`, 'error');
    }
}

async function carregarMatriculas() {
    try {
        const res = await fetch(`${API_URL}/matriculas/`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        
        const matriculas = await res.json();
        const lista = document.getElementById('matriculasList');
        
        if (matriculas.length === 0) {
            lista.innerHTML = '<p class="empty-message">Nenhuma matrícula encontrada</p>';
            return;
        }

        lista.innerHTML = matriculas.map(m => `
            <div class="item-card">
                <div class="item-header">
                    <strong>Matrícula ${m.id}</strong>
                </div>
                <p>👨‍🎓 Estudante: ${esc(m.estudante?.nome || 'N/A')}</p>
                <p>📖 Disciplina: ${esc(m.disciplina?.nome || 'N/A')}</p>
                <p>📅 Data: ${new Date(m.data_matricula + 'Z').toLocaleDateString('pt-BR')}</p>
                <div class="button-group">
                    <button class="btn-secondary" onclick='editarMatricula(${m.id}, ${m.estudante_id}, ${m.disciplina_id})'>Editar</button>
                    <button class="btn-danger" onclick="deletarMatricula(${m.id})">Deletar</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Erro ao carregar matrículas:', error);
        mostrarMensagem('matriculasMsg', `❌ Erro ao carregar: ${error.message}`, 'error');
    }
}

function editarMatricula(id, estudanteId, disciplinaId) {
    edicaoAtual = { tipo: 'matricula', id };
    const form = document.getElementById('editForm');
    form.innerHTML = `
        <div class="form-group">
            <label>Estudante</label>
            <select id="editEstudante">
                <option value="">Carregando...</option>
            </select>
        </div>
        <div class="form-group">
            <label>Disciplina</label>
            <select id="editDisciplina">
                <option value="">Carregando...</option>
            </select>
        </div>
    `;
    
    // Carregar estudantes e disciplinas
    Promise.all([
        fetch(`${API_URL}/estudantes/`).then(r => r.json()),
        fetch(`${API_URL}/disciplinas/`).then(r => r.json())
    ]).then(([estudantes, disciplinas]) => {
        const selectEstudante = document.getElementById('editEstudante');
        const selectDisciplina = document.getElementById('editDisciplina');
        
        selectEstudante.innerHTML = estudantes.map(e => 
            `<option value="${e.id}" ${e.id === estudanteId ? 'selected' : ''}>${esc(e.nome)}</option>`
        ).join('');
        
        selectDisciplina.innerHTML = disciplinas.map(d => 
            `<option value="${d.id}" ${d.id === disciplinaId ? 'selected' : ''}>${esc(d.nome)}</option>`
        ).join('');
    });
    
    document.getElementById('editModal').style.display = 'flex';
}

async function deletarMatricula(id) {
    if (!confirm('Tem certeza que deseja deletar esta matrícula?')) return;
    
    try {
        const res = await fetch(`${API_URL}/matriculas/${id}`, { method: 'DELETE' });
        if (res.ok) {
            mostrarMensagem('matriculasMsg', '✅ Matrícula deletada com sucesso!', 'success');
            carregarMatriculas();
        } else {
            const data = await res.json();
            mostrarMensagem('matriculasMsg', `❌ Erro: ${textoErro(data.detail, 'Falha ao deletar')}`, 'error');
        }
    } catch (error) {
        console.error('Erro ao deletar matrícula:', error);
        mostrarMensagem('matriculasMsg', `❌ Erro: ${error.message}`, 'error');
    }
}


// ===== MODAL E EDIÇÃO =====

function fecharModal() {
    document.getElementById('editModal').style.display = 'none';
    edicaoAtual = null;
}

async function salvarEdicao() {
    if (!edicaoAtual) return;

    // Guarda antes, porque fecharModal() zera edicaoAtual
    const { tipo, id } = edicaoAtual;
    const plural = tipo === 'professor' ? 'professores' : `${tipo}s`;

    try {
        let dados;

        if (tipo === 'estudante') {
            dados = {
                nome: document.getElementById('editNome').value,
                email: document.getElementById('editEmail').value,
                perfil: {
                    idade: document.getElementById('editIdade').value ? parseInt(document.getElementById('editIdade').value) : null,
                    endereco: document.getElementById('editEndereco').value || null
                }
            };
        } else if (tipo === 'professor') {
            dados = { nome: document.getElementById('editNome').value };
        } else if (tipo === 'disciplina') {
            dados = {
                nome: document.getElementById('editNome').value,
                descricao: document.getElementById('editDescricao').value || null,
                professor_id: parseInt(document.getElementById('editProfessor').value)
            };
        } else if (tipo === 'matricula') {
            dados = {
                estudante_id: parseInt(document.getElementById('editEstudante').value),
                disciplina_id: parseInt(document.getElementById('editDisciplina').value)
            };
        }

        const endpoint = `${API_URL}/${plural}/${id}`;
        const res = await fetch(endpoint, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        const responseData = await res.json();
        if (res.ok) {
            mostrarMensagem(`${plural}Msg`, '✅ Alterado com sucesso!', 'success');
            fecharModal();
            
            // Recarregar dados apropriados
            if (tipo === 'estudante') {
                carregarEstudantes();
                carregarEstudantesSelect();
            } else if (tipo === 'professor') {
                carregarProfessores();
                carregarProfessoresSelect();
            } else if (tipo === 'disciplina') {
                carregarDisciplinas();
                carregarDisciplinasSelect();
            } else if (tipo === 'matricula') {
                carregarMatriculas();
            }
        } else {
            mostrarMensagem(`${plural}Msg`, `❌ Erro: ${textoErro(responseData.detail, 'Falha ao salvar')}`, 'error');
        }
    } catch (error) {
        console.error('Erro ao salvar edição:', error);
        mostrarMensagem(`${plural}Msg`, `❌ Erro: ${error.message}`, 'error');
    }
}

// Fechar modal ao clicar fora
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target == modal) {
        fecharModal();
    }
}