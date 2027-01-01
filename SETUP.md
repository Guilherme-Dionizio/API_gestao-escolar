# 🚀 Como Executar o Sistema

## Pré-requisitos

- Python 3.10+
- PostgreSQL rodando localmente
- Banco de dados criado: `db_escola`

## Passo 1: Criar o banco de dados PostgreSQL

```sql
CREATE DATABASE db_escola;
```

## Passo 2: Instalar dependências

```bash
pip install fastapi sqlalchemy psycopg2-binary pydantic uvicorn email-validator
```

## Passo 3: Iniciar o servidor FastAPI

Na pasta do projeto:

```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

A API estará disponível em: `http://localhost:8000`

## Passo 4: Abrir o front-end

Abra o arquivo `frontend/index.html` no navegador:
- Windows: Clique duas vezes em `frontend/index.html`

## Verificar se está funcionando

1. Abra o arquivo `frontend/index.html` no navegador
2. Abra o console (F12 → Console)
3. Você deve ver: `"Iniciando aplicação..."` e `"URL da API: http://localhost:8000"`
4. Tente criar um estudante

Se receber erro de conexão:
- Certifique-se que a API está rodando em `http://localhost:8000`
- Verifique se o PostgreSQL está funcionando
- Verifique o console do navegador (F12 → Console) para ver erros detalhados

## Funcionalidades Implementadas

### ✅ Estudantes
- ✓ Criar
- ✓ Listar
- ✓ Atualizar
- ✓ Deletar

### ✅ Professores
- ✓ Criar
- ✓ Listar
- ✓ Atualizar
- ✓ Deletar

### ✅ Disciplinas
- ✓ Criar
- ✓ Listar
- ✓ Atualizar
- ✓ Deletar

### ✅ Matrículas
- ✓ Criar
- ✓ Listar
- ✓ Atualizar
- ✓ Deletar

## Estrutura de Arquivos

```
├── backend/          (main.py, models.py, schemas.py, database.py)
├── frontend/         (index.html, styles.css, script.js)
├── requirements.txt
└── SETUP.md
```

## Troubleshooting

### Erro: "Erro de conexão"
- A API não está rodando. Execute: `cd backend` e `uvicorn main:app --reload`
- Verifique se a URL está correta no script.js

### Erro ao conectar ao banco de dados
- Certifique-se que PostgreSQL está rodando
- Verifique as credenciais em `database.py`
- Crie o banco de dados: `CREATE DATABASE db_escola;`

### Tabelas não foram criadas
- Isso é automático quando o servidor inicia
- Verifique se o PostgreSQL está funcionando

## Usando a API diretamente

Você também pode testar a API diretamente pelo Swagger:
- Acesse: `http://localhost:8000/docs`
- Veja todos os endpoints disponíveis
- Teste manualmente cada função
