# Fase 1.2 - Arquitectura del proyecto

## Estado

Implementada para revision.

## Objetivo

Definir la organizacion interna del software para que cada archivo tenga un lugar claro.

## Arquitectura aplicada

El repositorio queda organizado como monorepo TypeScript.

Estructura principal:

```text
apps/
  backend/
  web/
  mobile/
packages/
  shared-kernel/
  config/
  observability/
  testing/
docs/
infrastructure/
scripts/
tests/
tools/
```

## Separacion conceptual

Dominio:

Reglas de negocio futuras. Todavia no se implementan.

Aplicacion:

Casos de uso, orquestacion y entrada al sistema. Todavia no se implementan.

Infraestructura:

Detalles tecnicos externos, ORM, integraciones y proveedores. Solo se preparo estructura.

## Convenciones base

1. `apps/backend/src/modules` contendra modulos backend.
2. `apps/backend/src/shared` contendra piezas transversales del backend.
3. `apps/web/src/features` contendra capacidades frontend.
4. `apps/web/src/shared` contendra componentes y utilidades compartidas.
5. `packages/*` contendra paquetes internos reutilizables.
6. `docs/` seguira siendo documentacion viva.

## Resultado

Todo desarrollador tiene un mapa inicial para ubicar archivos sin introducir funcionalidades de negocio.

