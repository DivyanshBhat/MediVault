# MediVault Backend

Python + FastAPI API for MediVault.

## Current status

This directory contains a minimal FastAPI starter with a health-check endpoint only. It is not a production service and does not yet implement Supabase Auth verification, database access, authorization, or document storage.

The V1 architecture baseline is documented in the repository's `docs/` directory. Authentication is planned through Supabase Auth; do not add a parallel password-hashing system.

## Requirements

- Python 3.11 or newer
- Git
- A separate development Supabase project will be configured when database/auth integration begins

## Local setup (Windows PowerShell)

From this directory:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -e ".[dev]"
```

Copy the repository-root `.env.example` to a local `.env` and fill only development values when the relevant integration is implemented. Never commit `.env`, real credentials, or medical data.

Start the development server:

```powershell
uvicorn app.main:app --reload
```

Open the interactive API documentation at `http://127.0.0.1:8000/docs`.

Run tests:

```powershell
pytest
```

## Security reminders

- Never put Supabase secret/service-role keys or database credentials in the mobile app.
- FastAPI must verify Supabase access tokens and enforce resource ownership on every protected request.
- Use synthetic data only in development and tests.
- The health-check endpoint is not evidence of production readiness.
