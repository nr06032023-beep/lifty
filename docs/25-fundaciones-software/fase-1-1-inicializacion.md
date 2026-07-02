# Fase 1.1 - Inicializacion del proyecto

## Estado

Implementada para revision.

## Objetivo

Crear la estructura inicial del repositorio y dejar preparado el entorno de desarrollo sin implementar funcionalidades de negocio.

## Alcance implementado

1. Proyecto inicializado como monorepo TypeScript.
2. Control de versiones respetado sobre el repositorio existente.
3. Configuracion base de TypeScript.
4. Configuracion base de ESLint.
5. Configuracion base de Prettier.
6. Plantilla de variables de entorno.
7. Scripts de desarrollo y verificacion.
8. Estructura base de carpetas.
9. Documentacion inicial de instalacion y convenciones.

## Estructura base

```text
/
  apps/
    backend/
    web/
    mobile/
  packages/
    shared-kernel/
    config/
    testing/
    observability/
  config/
  docs/
  infrastructure/
  scripts/
  tests/
  tools/
```

## Instalacion

Requisitos:

1. Node.js 22 o superior.
2. pnpm 10 o superior.

Instalar dependencias:

```bash
pnpm install
```

## Scripts disponibles

Verificacion tecnica completa:

```bash
pnpm verify
```

TypeScript:

```bash
pnpm typecheck
```

Lint:

```bash
pnpm lint
```

Formato:

```bash
pnpm format
```

Verificar formato:

```bash
pnpm format:check
```

Comando de desarrollo inicial:

```bash
pnpm dev
```

## Variables de entorno

La plantilla inicial vive en:

```text
.env.example
```

Para desarrollo local, crear un archivo `.env` basado en esa plantilla.

Los archivos `.env` reales no deben versionarse.

## Convenciones iniciales

### TypeScript

1. TypeScript debe ejecutarse en modo estricto.
2. No se debe relajar configuracion sin justificacion.
3. La configuracion compartida vive en `tsconfig.base.json`.

### Formato

1. Prettier es la fuente de verdad para formato.
2. No se deben discutir estilos que Prettier pueda resolver automaticamente.

### Linting

1. ESLint debe proteger errores comunes y consistencia.
2. Las reglas pueden evolucionar en fases posteriores.
3. Cambios relevantes en reglas deben documentarse.

### Carpetas

1. `apps/` contiene aplicaciones ejecutables futuras.
2. `packages/` contiene paquetes compartidos internos.
3. `tools/` contiene herramientas de soporte del repositorio.
4. `docs/` contiene documentacion viva.
5. `infrastructure/` queda reservado para fases futuras.
6. `tests/` queda reservado para pruebas transversales futuras.
7. `scripts/` queda reservado para automatizaciones documentadas.

## Fuera de alcance

Esta fase no implementa:

1. Backend funcional.
2. Frontend funcional.
3. PWA.
4. Base de datos.
5. ORM.
6. Migraciones.
7. Endpoints.
8. Autenticacion.
9. Modulos de negocio.
10. Componentes visuales.

## Resultado

El repositorio queda preparado para continuar con fases tecnicas posteriores sobre una base homogenea.

