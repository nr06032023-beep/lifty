# Fase 1.5 - Base de datos

## Estado

Implementada para revision.

## Objetivo

Preparar la conexion con base de datos sin crear tablas de negocio.

## Incluye

1. Prisma configurado en `apps/backend/prisma`.
2. Datasource preparado para PostgreSQL.
3. Cliente Prisma preparado.
4. Script de seed vacio de negocio.
5. Scripts para generate, migrate y seed.
6. `DATABASE_URL` documentada en `.env.example`.

## No incluye

1. Modelos de negocio.
2. Tablas.
3. Migraciones de negocio.
4. Seeds de negocio.

## Comandos

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

