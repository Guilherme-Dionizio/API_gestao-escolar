from sqlalchemy import Column, String, Integer, ForeignKey, DateTime, UniqueConstraint
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime


# Modelo para Estudante
class Estudante(Base):
    __tablename__ = 'estudantes'

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String)
    email = Column(String)

    perfil = relationship(
        "Perfil",
        back_populates="estudante",
        uselist=False,
        cascade="all, delete-orphan"
    )

    matriculas = relationship("Matricula", back_populates="estudante", cascade="all, delete-orphan")


# Modelo para Perfil do Estudante
class Perfil(Base):
    __tablename__ = 'perfis'

    id = Column(Integer, primary_key=True, index=True)
    idade = Column(Integer)
    endereco = Column(String)

    estudante_id = Column(Integer, ForeignKey("estudantes.id"), unique=True)

    estudante = relationship("Estudante", back_populates="perfil")


# Modelo para Disciplina
class Disciplina(Base):
    __tablename__ = 'disciplinas'

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String)
    descricao = Column(String)
    professor_id = Column(Integer, ForeignKey("professores.id"))

    matriculas = relationship("Matricula", back_populates="disciplina", cascade="all, delete-orphan")

    professor = relationship("Professor", back_populates="disciplinas")


# Modelo para Matrícula (relacionamento entre Estudante e Disciplina)
class Matricula(Base):
    __tablename__ = 'matriculas'

    __table_args__ = (
        UniqueConstraint('estudante_id', 'disciplina_id'),
    )

    id = Column(Integer, primary_key=True, index=True)

    disciplina_id = Column(Integer, ForeignKey("disciplinas.id"))
    estudante_id = Column(Integer, ForeignKey("estudantes.id"))

    data_matricula = Column(DateTime, default=datetime.utcnow)

    estudante = relationship("Estudante", back_populates="matriculas")

    disciplina = relationship("Disciplina", back_populates="matriculas")


# Modelo para Professor
class Professor(Base):
    __tablename__ = 'professores'

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String)

    disciplinas = relationship("Disciplina", back_populates="professor")