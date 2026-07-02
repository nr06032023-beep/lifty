# Como agregar modulos

## Backend

Los modulos backend deben vivir en:

```text
apps/backend/src/modules/
```

Convencion recomendada:

```text
module-name/
  module-name.module.ts
  application/
  domain/
  infrastructure/
  interfaces/
```

No crear modulos de negocio sin fase aprobada.

## Packages

Crear paquetes compartidos solo cuando exista responsabilidad clara y uso real.

