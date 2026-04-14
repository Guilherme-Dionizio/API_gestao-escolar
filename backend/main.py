from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from database import engine, SessionLocal
from typing import List
from fastapi.middleware.cors import CORSMiddleware
import models, schemas

# Cria todas as tabelas no banco de dados se não existirem
models.Base.metadata.create_all(bind=engine)

# Instancia a aplicação FastAPI
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],      # Permite todas as origens (Front-ends)
    allow_credentials=True,
    allow_methods=["*"],      # Permite todos os métodos (GET, POST, etc.)
    allow_headers=["*"],      # Permite todos os cabeçalhos
)

# Função para obter uma sessão de banco de dados
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# === CRUD ESTUDANTES ===

# Cria um novo estudante
@app.post('/estudantes/', response_model=schemas.Estudante)
def criar_estudante(
    estudante: schemas.EstudanteCreate, 
    db: Session = Depends(get_db)
):
    db_estudante = models.Estudante(
        nome=estudante.nome,
        email=estudante.email,
        perfil=models.Perfil(**estudante.perfil.dict()) if estudante.perfil else None
    )
    db.add(db_estudante)
    db.commit()
    db.refresh(db_estudante)
    return db_estudante

# Lista todos os estudantes com seus perfis
@app.get('/estudantes/', response_model=List[schemas.Estudante])
def listar_estudantes(db: Session = Depends(get_db)):
    estudantes = db.query(models.Estudante).options(
        joinedload(models.Estudante.perfil)
    ).all()
    return estudantes

# Atualiza um estudante existente
@app.put('/estudantes/{estudante_id}', response_model=schemas.Estudante)
def atualizar_estudante(
    estudante_id: int,
    estudante_update: schemas.EstudanteUpdate,
    db: Session = Depends(get_db)
):
    estudante = db.query(models.Estudante).filter(models.Estudante.id == estudante_id).first()
    if not estudante:
        raise HTTPException(status_code=404, detail="Estudante não encontrado")
    
    if estudante_update.nome is not None:
        estudante.nome = estudante_update.nome
    if estudante_update.email is not None:
        estudante.email = estudante_update.email
    if estudante_update.perfil:
        if estudante.perfil:
            if estudante_update.perfil.idade is not None:
                estudante.perfil.idade = estudante_update.perfil.idade
            if estudante_update.perfil.endereco is not None:
                estudante.perfil.endereco = estudante_update.perfil.endereco
        else:
            estudante.perfil = models.Perfil(**estudante_update.perfil.dict())
    
    db.commit()
    db.refresh(estudante)
    return estudante

# Deleta um estudante
@app.delete("/estudantes/{estudante_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_estudante(estudante_id: int, db: Session = Depends(get_db)):
    
    estudante = db.query(models.Estudante).filter(
        models.Estudante.id == estudante_id
    ).first()

    if estudante is None:
        raise HTTPException(status_code=404, detail="Estudante não encontrado")

    db.delete(estudante)
    db.commit()

# === CRUD PROFESSORES ===

# Cria um novo professor
@app.post("/professores/", response_model=schemas.Professor)
def criar_professor(
    professor: schemas.ProfessorCreate,
    db: Session = Depends(get_db)
):
    db_professor = models.Professor(
        nome = professor.nome
    )
    db.add(db_professor)
    db.commit()
    db.refresh(db_professor)
    return db_professor

# Lista todos os professores
@app.get("/professores/", response_model=List[schemas.Professor])
def listar_professores(db: Session = Depends(get_db)):
    professores = db.query(models.Professor).all()
    return professores

@app.put("/professores/{professor_id}", response_model=schemas.Professor)
def atualizar_professor(
    professor_id: int,
    professor_update: schemas.ProfessorUpdate,
    db: Session = Depends(get_db)
):
    professor = db.query(models.Professor).filter(models.Professor.id == professor_id).first()
    if not professor:
        raise HTTPException(status_code=404, detail="Professor não encontrado")
    
    if professor_update.nome is not None:
        professor.nome = professor_update.nome
    
    db.commit()
    db.refresh(professor)
    return professor

@app.delete("/professores/{professor_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_professor(professor_id: int, db: Session = Depends(get_db)):
    professor = db.query(models.Professor).filter(models.Professor.id == professor_id).first()
    if not professor:
        raise HTTPException(status_code=404, detail="Professor não encontrado")
    
    db.delete(professor)
    db.commit()


# === CRUD DISCIPLINAS ===

# Cria uma nova disciplina
@app.post("/disciplinas/", response_model=schemas.Disciplina)
def criar_disciplina(
    disciplina: schemas.DisciplinaCreate,
    db: Session = Depends(get_db)
):
    db_disciplina = models.Disciplina(
        nome=disciplina.nome,
        descricao=disciplina.descricao,
        professor_id=disciplina.professor_id
    )
    db.add(db_disciplina)
    db.commit()
    db.refresh(db_disciplina)
    return db_disciplina

# Lista todas as disciplinas com seus professores
@app.get("/disciplinas/", response_model=List[schemas.Disciplina])
def listar_disciplinas(db: Session = Depends(get_db)):
    disciplinas = db.query(models.Disciplina).options(
        joinedload(models.Disciplina.professor)
    ).all()
    return disciplinas

# Atualiza uma disciplina existente
@app.put("/disciplinas/{disciplina_id}", response_model=schemas.Disciplina)
def atualizar_disciplina(
    disciplina_id: int,
    disciplina_update: schemas.DisciplinaUpdate,
    db: Session = Depends(get_db)
):
    disciplina = db.query(models.Disciplina).filter(models.Disciplina.id == disciplina_id).first()
    if not disciplina:
        raise HTTPException(status_code=404, detail="Disciplina não encontrada")
    
    if disciplina_update.nome is not None:
        disciplina.nome = disciplina_update.nome
    if disciplina_update.descricao is not None:
        disciplina.descricao = disciplina_update.descricao
    if disciplina_update.professor_id is not None:
        disciplina.professor_id = disciplina_update.professor_id
    
    db.commit()
    db.refresh(disciplina)
    return disciplina

# Deleta uma disciplina
@app.delete("/disciplinas/{disciplina_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_disciplina(disciplina_id: int, db: Session = Depends(get_db)):
    disciplina = db.query(models.Disciplina).filter(models.Disciplina.id == disciplina_id).first()
    if not disciplina:
        raise HTTPException(status_code=404, detail="Disciplina não encontrada")
    
    db.delete(disciplina)
    db.commit()

# === CRUD MATRÍCULAS ===

# Cria uma nova matrícula com validações
@app.post("/matriculas/", response_model=schemas.Matricula)
def criar_matricula(
    matricula: schemas.MatriculaCreate,
    db: Session = Depends(get_db)
):
    # Verificar se estudante existe
    estudante = db.query(models.Estudante).filter(models.Estudante.id == matricula.estudante_id).first()
    if not estudante:
        raise HTTPException(status_code=404, detail="Estudante não encontrado")
    
    # Verificar se disciplina existe
    disciplina = db.query(models.Disciplina).filter(models.Disciplina.id == matricula.disciplina_id).first()
    if not disciplina:
        raise HTTPException(status_code=404, detail="Disciplina não encontrada")
    
    # Verificar se já existe matrícula
    existing = db.query(models.Matricula).filter(
        models.Matricula.estudante_id == matricula.estudante_id,
        models.Matricula.disciplina_id == matricula.disciplina_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Matrícula já existe")
    
    db_matricula = models.Matricula(
        estudante_id=matricula.estudante_id,
        disciplina_id=matricula.disciplina_id
    )
    db.add(db_matricula)
    db.commit()
    db.refresh(db_matricula)
    return db_matricula

# Lista todas as matrículas com estudantes e disciplinas completos
@app.get("/matriculas/", response_model=List[schemas.Matricula])
def listar_matriculas(db: Session = Depends(get_db)):
    matriculas = db.query(models.Matricula).options(
        joinedload(models.Matricula.estudante).joinedload(models.Estudante.perfil),
        joinedload(models.Matricula.disciplina).joinedload(models.Disciplina.professor)
    ).all()
    return matriculas

# Atualiza uma matrícula existente
@app.put("/matriculas/{matricula_id}", response_model=schemas.Matricula)
def atualizar_matricula(
    matricula_id: int,
    matricula_update: schemas.MatriculaUpdate,
    db: Session = Depends(get_db)
):
    matricula = db.query(models.Matricula).filter(models.Matricula.id == matricula_id).first()
    if not matricula:
        raise HTTPException(status_code=404, detail="Matrícula não encontrada")
    
    if matricula_update.estudante_id is not None:
        estudante = db.query(models.Estudante).filter(models.Estudante.id == matricula_update.estudante_id).first()
        if not estudante:
            raise HTTPException(status_code=404, detail="Estudante não encontrado")
        matricula.estudante_id = matricula_update.estudante_id
    
    if matricula_update.disciplina_id is not None:
        disciplina = db.query(models.Disciplina).filter(models.Disciplina.id == matricula_update.disciplina_id).first()
        if not disciplina:
            raise HTTPException(status_code=404, detail="Disciplina não encontrada")
        matricula.disciplina_id = matricula_update.disciplina_id
    
    db.commit()
    db.refresh(matricula)
    return matricula

# Deleta uma matrícula
@app.delete("/matriculas/{matricula_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_matricula(matricula_id: int, db: Session = Depends(get_db)):
    matricula = db.query(models.Matricula).filter(models.Matricula.id == matricula_id).first()
    if not matricula:
        raise HTTPException(status_code=404, detail="Matrícula não encontrada")
    
    db.delete(matricula)
    db.commit()