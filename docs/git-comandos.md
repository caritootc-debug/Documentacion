# Comandos de Git y GitHub para subir el avance 15%

> Antes de subir: confirma que `.env` NO aparece en `git status` (está en `backend/.gitignore`).

## Líder: crear el repositorio y subir

```bash
cd novaros
git init -b main
git add .
git status                         # verifica que no aparezca backend/.env
git commit -m "feat: avance 15% - estructura base, modelos ORM y Alembic"

# Crea un repositorio vacío en GitHub (sin README) y copia su URL:
git remote add origin https://github.com/<usuario>/novaros.git
git push -u origin main
```

## Carol y Johan: obtener el proyecto y trabajar en su rama

```bash
git clone https://github.com/<usuario>/novaros.git
cd novaros
git checkout -b feature/carol-e01-e07        # Johan: feature/johan-e03-planta
cd backend
python -m venv .venv
source .venv/bin/activate                    # Windows (Git Bash): source .venv/Scripts/activate
pip install -r requirements.txt
cp .env.example .env                         # y completar DATABASE_URL
pytest tests -v
```

## Flujo diario

```bash
git pull origin main                         # traer cambios del equipo
git add <archivos>
git commit -m "feat: descripción corta"
git push -u origin feature/<tu-rama>         # luego abrir un Pull Request en GitHub
```

## Primera migración (solo la persona que la genera)

```bash
cd backend
alembic revision --autogenerate -m "crear tablas iniciales"
alembic upgrade head
git add migrations/versions
git commit -m "feat: migración inicial con las 21 tablas"
git push
```
Las migraciones se generan **una sola vez por cambio** y se comparten por Git; los demás ejecutan
`alembic upgrade head`, no `revision`.
