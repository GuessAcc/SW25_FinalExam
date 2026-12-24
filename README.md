# Coza Store (Angular + Express Swagger API)

Combined full-stack project containing:
- **Frontend (`src/`, `public/`)**: Angular 22 + TypeScript
- **Backend (`api/`)**: Express + TypeScript + Swagger UI (OpenAPI 3.0.3)

## Quick Start

Run **both** the Angular app and the Swagger API together from one terminal:

```powershell
cd "d:\Project Web SW25\Final Web\cozastore"
npm run dev
```

- **Coza Store Web**: `http://localhost:4200`
- **Swagger API UI**: `http://localhost:3000/swagger`
- **OpenAPI JSON**: `http://localhost:3000/swagger.json`

## Other Useful Commands

| Command | Description |
| :--- | :--- |
| `npm start` | Start Angular frontend only (`http://localhost:4200`) |
| `npm run api` | Start Swagger API backend only (`http://localhost:3000/swagger`) |
| `npm run build` | Build both API and Angular production bundles |
| `npm run build:web` | Build Angular frontend only |
| `npm run api:build` | Build API TypeScript backend only |
| `npm test` | Run Angular unit tests |
