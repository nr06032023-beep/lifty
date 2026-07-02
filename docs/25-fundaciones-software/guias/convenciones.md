# Convenciones

## Naming

1. Carpetas en kebab-case.
2. Archivos TypeScript en kebab-case.
3. Clases en PascalCase.
4. Funciones y variables en camelCase.
5. Constantes globales en UPPER_SNAKE_CASE solo cuando sean realmente globales.

## Imports

1. Preferir imports explicitos.
2. Usar `import type` para tipos.
3. Evitar dependencias circulares.

## Configuracion

1. Secretos fuera del repositorio.
2. `.env.example` documenta variables disponibles.
3. `.env` no se versiona.

## Calidad

1. Ejecutar `pnpm verify` antes de integrar cambios.
2. No desactivar reglas sin justificacion.
3. Documentar cambios estructurales.

