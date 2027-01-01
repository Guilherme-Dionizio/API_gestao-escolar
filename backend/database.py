from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy import create_engine
import os

# URL de conexão com o banco de dados PostgreSQL
# Defina a variável de ambiente DATABASE_URL com o usuário e a senha do seu banco
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg2://postgres:postgres@localhost:5432/db_escola"
)

# Cria o engine do SQLAlchemy para conectar ao banco
engine = create_engine(DATABASE_URL)

# Cria uma fábrica de sessões para interagir com o banco
SessionLocal = sessionmaker(bind=engine)

# Classe base para todos os modelos SQLAlchemy
Base = declarative_base()