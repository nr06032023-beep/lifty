# Arquitectura tecnica

## Monorepo

Lifty usa un monorepo TypeScript con `pnpm`.

## Apps

`apps/backend`:

Backend NestJS preparado para modulos, configuracion, validacion, errores, seguridad base, versionado y Prisma.

`apps/web`:

Aplicacion React/Vite preparada como PWA, con router, layout, tema, estado global, HTTP y auth shell.

`apps/mobile`:

Reservado para aplicacion movil futura.

## Packages

`packages/shared-kernel`:

Tipos compartidos que no deben contener reglas de negocio especificas.

`packages/config`:

Utilidades de configuracion compartidas.

`packages/observability`:

Contratos internos para observabilidad.

`packages/testing`:

Utilidades de pruebas futuras.

