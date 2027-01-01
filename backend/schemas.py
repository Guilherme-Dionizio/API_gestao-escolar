from typing import List, Optional
from pydantic import BaseModel, EmailStr
from datetime import datetime

# --- BASE (Campos comuns) ---
class PerfilBase(BaseModel):
    idade: Optional[int] = None
    endereco: Optional[str] = None

class ProfessorBase(BaseModel):
    nome: str

class DisciplinaBase(BaseModel):
    nome: str
    descricao: Optional[str] = None

# --- CREATE (O que o usuário envia - Sem ID) ---
class PerfilCreate(PerfilBase):
    pass

class EstudanteCreate(BaseModel):
    nome: str
    email: EmailStr
    perfil: Optional[PerfilCreate] = None # Permite criar alunos com ou sem perfil

class ProfessorCreate(ProfessorBase):
    pass

class DisciplinaCreate(DisciplinaBase):
    professor_id: int # Necesssário para vincular ao professor

class MatriculaCreate(BaseModel):
    disciplina_id: int
    estudante_id: int

# --- UPDATE (Campos opcionais para atualização) ---
class PerfilUpdate(BaseModel):
    idade: Optional[int] = None
    endereco: Optional[str] = None

class EstudanteUpdate(BaseModel):
    nome: Optional[str] = None
    email: Optional[EmailStr] = None
    perfil: Optional[PerfilUpdate] = None

class ProfessorUpdate(BaseModel):
    nome: Optional[str] = None

class DisciplinaUpdate(BaseModel):
    nome: Optional[str] = None
    descricao: Optional[str] = None
    professor_id: Optional[int] = None

class MatriculaUpdate(BaseModel):
    disciplina_id: Optional[int] = None
    estudante_id: Optional[int] = None

# --- RESPONSE (O que a API devolve - Com ID e Config) ---
class Perfil(PerfilBase):
    id: int
    class Config:
        from_attributes = True

class Professor(ProfessorBase):
    id: int
    class Config:
        from_attributes = True

class Disciplina(DisciplinaBase):
    id: int
    professor_id: Optional[int] = None
    professor: Optional[Professor] # Mostra os dados do professor na disciplina
    class Config:
        from_attributes = True

class Estudante(BaseModel):
    id: int
    nome: str
    email: Optional[str] = None
    perfil: Optional[Perfil]
    class Config:
        from_attributes = True

class Matricula(BaseModel):
    id: int
    data_matricula: datetime
    estudante_id: Optional[int] = None
    disciplina_id: Optional[int] = None
    estudante: Optional[Estudante] = None
    disciplina: Optional[Disciplina] = None
    class Config:
        from_attributes = True