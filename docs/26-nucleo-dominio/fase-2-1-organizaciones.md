# Fase 2.1 - Organizaciones

## Objetivo

Implementar el concepto de gimnasio como entidad principal del sistema, representado por Organization como tenant.

## Implementado

1. Modelo persistente Organization.
2. Configuracion general: zona horaria, moneda, idioma y logo.
3. Datos fiscales opcionales.
4. Estado de organizacion.
5. Activacion y desactivacion.
6. Branch para sucursales.
7. Gym para instalaciones fisicas.
8. API REST conceptual para crear, listar, consultar, editar, activar y desactivar.
9. Pantalla de configuracion inicial.

## Restricciones respetadas

1. Organization es el limite multitenant.
2. Branch y Gym dependen siempre de Organization.
3. No se agregaron modulos de negocio como alumnos, rutinas, pagos o agenda.
