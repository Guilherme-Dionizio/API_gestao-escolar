# API de Escola - Sistema de Gerenciamento

Esta é uma API REST desenvolvida com FastAPI para gerenciar estudantes, professores, disciplinas e matrículas de uma escola.

## Funcionalidades

### Estudantes
- **Criar estudante**: POST `/estudantes/` - Cria um novo estudante com perfil opcional
- **Listar estudantes**: GET `/estudantes/` - Lista todos os estudantes com seus perfis
- **Atualizar estudante**: PUT `/estudantes/{estudante_id}` - Atualiza dados do estudante
- **Deletar estudante**: DELETE `/estudantes/{estudante_id}` - Remove um estudante

### Professores
- **Criar professor**: POST `/professores/` - Cria um novo professor
- **Listar professores**: GET `/professores/` - Lista todos os professores
- **Atualizar professor**: PUT `/professores/{professor_id}` - Atualiza nome do professor
- **Deletar professor**: DELETE `/professores/{professor_id}` - Remove um professor

### Disciplinas
- **Criar disciplina**: POST `/disciplinas/` - Cria uma nova disciplina vinculada a um professor
- **Listar disciplinas**: GET `/disciplinas/` - Lista todas as disciplinas com dados do professor
- **Atualizar disciplina**: PUT `/disciplinas/{disciplina_id}` - Atualiza dados da disciplina
- **Deletar disciplina**: DELETE `/disciplinas/{disciplina_id}` - Remove uma disciplina

### Matrículas
- **Criar matrícula**: POST `/matriculas/` - Matricula um estudante em uma disciplina (com validações)
- **Listar matrículas**: GET `/matriculas/` - Lista todas as matrículas com dados completos
- **Atualizar matrícula**: PUT `/matriculas/{matricula_id}` - Altera estudante ou disciplina da matrícula
- **Deletar matrícula**: DELETE `/matriculas/{matricula_id}` - Remove uma matrícula

## Tecnologias Utilizadas

- **FastAPI**: Framework web para APIs REST
- **SQLAlchemy**: ORM para interação com banco de dados
- **PostgreSQL**: Banco de dados relacional
- **Pydantic**: Validação de dados

## Estrutura do Projeto

- `main.py`: Endpoints da API e lógica principal
- `models.py`: Definição dos modelos de dados (tabelas)
- `schemas.py`: Schemas Pydantic para validação e serialização
- `database.py`: Configuração da conexão com o banco
- `requirements.txt`: Dependências do projeto

## Como Executar

1. Instale as dependências (na raiz do projeto):
   ```bash
   pip install -r requirements.txt
   ```

2. Certifique-se de que o PostgreSQL está rodando e o banco `db_escola` existe

3. Execute a aplicação (defina `DATABASE_URL` se seu usuário ou senha forem diferentes de `postgres`):
   ```bash
   cd backend
   uvicorn main:app --reload
   ```

4. Acesse a documentação interativa em: http://localhost:8000/docs

## Validações Implementadas

- Verificação de existência de entidades relacionadas antes de criar matrículas
- Prevenção de matrículas duplicadas (mesmo estudante/disciplina)
- Validação de emails para estudantes
- Tratamento adequado de erros com mensagens em português

## Relacionamentos

- Um estudante pode ter um perfil (1:1)
- Um estudante pode ter múltiplas matrículas (1:N)
- Uma disciplina pertence a um professor (N:1)
- Uma disciplina pode ter múltiplas matrículas (1:N)
- Uma matrícula relaciona um estudante a uma disciplina (N:N via tabela intermediária)

## Testes

Na raiz do projeto:

```bash
pip install -r requirements-dev.txt
python -m pytest
```
