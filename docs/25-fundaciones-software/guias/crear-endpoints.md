# Como crear endpoints

## Estado

No hay endpoints funcionales en la etapa actual.

## Reglas futuras

1. Todo endpoint debe pertenecer a un modulo.
2. Todo endpoint debe respetar el Modelo de APIs.
3. Todo endpoint debe validar permisos.
4. Todo endpoint tenant-aware debe validar Organization.
5. Todo endpoint sensible debe ser auditable.
6. No exponer detalles del Modelo de Datos.

## Ubicacion futura

```text
apps/backend/src/modules/<module-name>/interfaces/
```

