# Nucleo del Dominio

## Estado

Etapa 2. Implementacion inicial del Core SaaS.

Esta etapa convierte las fundaciones tecnicas en un producto funcional minimo alrededor de organizaciones, usuarios, roles, autenticacion y panel inicial.

## Fases

1. [Fase 2.1 - Organizaciones](./fase-2-1-organizaciones.md)
2. [Fase 2.2 - Usuarios](./fase-2-2-usuarios.md)
3. [Fase 2.3 - Roles](./fase-2-3-roles.md)
4. [Fase 2.4 - Autenticacion](./fase-2-4-autenticacion.md)
5. [Fase 2.5 - Panel inicial](./fase-2-5-panel-inicial.md)

## Principio rector

Organization representa la empresa cliente y funciona como tenant. Branch representa una sucursal. Gym representa una instalacion fisica. User representa una persona. Membership representa la relacion entre una persona y una organizacion, incluyendo su rol dentro de esa organizacion.

## Decisiones pospuestas

1. Autorizacion granular por permisos.
2. Proveedor definitivo de identidad.
3. Envio real de emails transaccionales.
4. Almacenamiento definitivo de logos y fotos.
5. Seleccion avanzada de tenant en la interfaz.
6. Auditoria completa de acciones administrativas.
