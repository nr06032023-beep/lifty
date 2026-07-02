# Modelo de Seguridad

## Estado

Fase 8. Documento desarrollado para revision y aprobacion.

Este documento define el modelo conceptual de seguridad de Lifty.

No implementa autenticacion, no implementa autorizacion, no define algoritmos criptograficos, no define proveedores, no define JWT, OAuth, OpenID, sesiones, cookies ni codigo.

## Version del documento

Version: 0.1.

Ultima modificacion: 2026-07-01.

Historial de cambios:

1. 0.1 - Creacion inicial del Modelo de Seguridad.

## Fuente rectora

Este documento se basa exclusivamente en:

1. [Project Bible](../00-project-bible/README.md).
2. [Prompt Maestro](../01-prompt-maestro/README.md).
3. [Arquitectura General](../02-arquitectura/README.md).
4. [Modelo de Dominio](../18-modelo-dominio/README.md).
5. [Modelo de Datos](../19-modelo-datos/README.md).
6. [Modelo de APIs](../20-modelo-apis/README.md).
7. [Modelo de Integraciones](../21-modelo-integraciones/README.md).

Este documento no redefine dominio, datos, APIs ni integraciones. Define reglas conceptuales de seguridad que toda implementacion futura debera respetar.

## Objetivo

Definir los principios de seguridad que deberan respetar todas las capas del sistema.

Este documento establece:

1. Principios de seguridad.
2. Activos criticos.
3. Limites de confianza.
4. Identidad conceptual.
5. Autorizacion conceptual.
6. Proteccion de datos.
7. Aislamiento multitenant.
8. Manejo de secretos.
9. Seguridad de integraciones.
10. Auditoria de seguridad.
11. Recuperacion.
12. Riesgos.
13. Decisiones pendientes.

## Principios

1. La seguridad protege el negocio antes que la tecnologia.
2. Todo acceso debe validarse.
3. Todo permiso debe verificarse.
4. Todo dato sensible debe protegerse.
5. Todo acceso debe ser auditable cuando corresponda.
6. El menor privilegio es la regla por defecto.
7. Las decisiones de seguridad pertenecen al dominio.
8. La seguridad debe ser consistente entre modulos.
9. Los servicios externos nunca son autoridad de seguridad del negocio.
10. La seguridad no debe depender de comportamiento correcto del cliente.
11. Las operaciones sensibles requieren controles reforzados.
12. Ninguna excepcion de seguridad debe ser silenciosa.

## Activos criticos

Los activos criticos son informacion, capacidades o controles cuya exposicion, perdida o alteracion puede afectar confianza, privacidad, operacion o continuidad del negocio.

### Activos Core

1. Usuarios.
2. Organizaciones.
3. Permisos.
4. Roles.
5. Rutinas.
6. Historial.
7. Seguridad.

### Activos operativos

1. Alumnos.
2. Staff.
3. Membresias.
4. Pagos.
5. Reservas.
6. Asistencias.
7. Entrenamientos realizados.
8. Archivos sensibles.
9. Configuraciones organizacionales.

### Activos de control

1. Auditoria.
2. Eventos de dominio.
3. Integraciones.
4. Sesiones conceptuales.
5. Acciones de soporte.
6. Exportaciones.
7. Solicitudes y sugerencias IA.

## Limites de confianza

Cada salto entre componentes implica validacion.

Flujo conceptual:

```text
Usuario
  -> Cliente Web o Movil
  -> Backend
  -> Dominio
  -> Persistencia o Integracion
  -> Proveedor externo
```

### Reglas

1. El usuario no es confiable por defecto.
2. El cliente web o movil no es autoridad de seguridad.
3. El backend debe validar identidad, permisos, contexto y estado.
4. El dominio decide reglas de negocio y seguridad conceptual.
5. La persistencia no debe recibir modificaciones saltando el dominio.
6. Los proveedores externos no son confiables por defecto.
7. Todo evento entrante desde terceros debe validarse.
8. Todo acceso cross-tenant debe considerarse sensible.

## Identidad conceptual

La identidad define quien interactua con Lifty.

### Conceptos

Usuario:

Persona autenticable que puede acceder al sistema.

Organizacion:

Tenant y contexto operativo principal.

Pertenencia:

Vinculo entre usuario y organizacion.

Sesion conceptual:

Estado de acceso de un usuario durante una interaccion con el sistema.

Identidad externa:

Identidad provista por un tercero que puede ayudar a autenticar o vincular usuarios, sin reemplazar la autoridad conceptual de Identity.

### Reglas

1. Un usuario no debe operar sin identidad valida en acciones protegidas.
2. Un usuario puede pertenecer a multiples organizaciones.
3. La pertenencia a una organizacion no implica acceso a otra.
4. Una identidad externa no otorga permisos por si misma.
5. El estado del usuario y de la pertenencia debe considerarse antes de permitir acciones.

## Autorizacion conceptual

La autorizacion define que puede hacer un usuario en un contexto determinado.

Debe basarse en:

1. Organization.
2. Roles.
3. Permisos.
4. Contexto.
5. Estado del recurso.

### Reglas

1. Toda operacion protegida requiere evaluacion de permisos.
2. El rol por si solo no debe ser la unica fuente de decision si el contexto importa.
3. El estado del recurso puede impedir acciones aunque el usuario tenga permiso general.
4. Las acciones sensibles deben exigir permisos especificos.
5. Los permisos deben ser consistentes entre modulos.
6. La autorizacion debe evaluarse en el backend y dominio, no confiarse al cliente.
7. No se define ACL, RBAC tecnico ni otro mecanismo implementable en esta fase.

## Proteccion de datos

### Principios

1. Minimo acceso.
2. Minima exposicion.
3. Separacion de datos por Organization.
4. Proteccion reforzada para datos sensibles.
5. Retencion segun necesidad operativa, historica o legal futura.
6. Eliminacion logica por defecto en entidades criticas.
7. Exportacion controlada.
8. Auditoria de accesos sensibles.

### Datos sensibles

Se consideran sensibles, como minimo:

1. Datos de usuarios.
2. Datos de alumnos.
3. Datos financieros y pagos.
4. Historial de entrenamiento.
5. Archivos privados.
6. Permisos y roles.
7. Auditoria.
8. Solicitudes IA con informacion personal.
9. Configuraciones de integraciones.
10. Acciones de soporte.

### Exportacion

Toda exportacion debe:

1. Validar permisos.
2. Respetar Organization.
3. Minimizar datos.
4. Ser auditable cuando contenga informacion sensible.
5. Evitar incluir secretos o datos innecesarios.

## Multitenancy

La seguridad multitenant protege que una organizacion no acceda a datos o acciones de otra.

### Reglas

1. Organization es el limite principal de aislamiento.
2. Todo recurso tenant-aware debe validarse contra Organization.
3. Las relaciones entre recursos tenant-aware deben pertenecer a la misma Organization.
4. Las busquedas no deben revelar existencia de recursos fuera del tenant.
5. Los listados deben estar limitados al contexto autorizado.
6. Las operaciones cross-tenant estan prohibidas salvo excepcion autorizada, justificada y auditada.
7. Soporte y superadministracion requieren controles reforzados.
8. Las integraciones deben preservar el aislamiento tenant.

## Seguridad de integraciones

### Principios

1. Los proveedores externos no son autoridad del negocio.
2. Toda informacion entrante debe validarse.
3. Toda informacion saliente debe minimizarse.
4. Las integraciones deben respetar permisos y Organization.
5. Los fallos externos no deben comprometer el Core.
6. Las integraciones sensibles deben ser auditables.
7. Los secretos de integraciones no deben exponerse.
8. Las integraciones deben poder desactivarse o reemplazarse.

### Proveedores externos

Un proveedor externo debe cumplir conceptualmente:

1. Limite claro de responsabilidad.
2. Informacion minima necesaria.
3. Fallos observables.
4. Eventos validables.
5. Reintentos seguros cuando aplique.
6. Idempotencia cuando aplique.
7. Auditoria en operaciones sensibles.

## Secretos

Este documento no define donde ni como guardar secretos.

### Principios

1. Los secretos nunca deben estar en codigo fuente.
2. Los secretos nunca deben exponerse al cliente.
3. Los secretos no deben registrarse en logs.
4. El acceso a secretos debe ser minimo.
5. Los secretos deben poder rotarse.
6. Los secretos comprometidos deben poder revocarse.
7. Los secretos deben separarse por ambiente cuando existan ambientes.
8. Las integraciones deben operar sin revelar secretos a usuarios o clientes.

## Operaciones sensibles

Requieren controles reforzados:

1. Cambios de permisos.
2. Cambios de roles.
3. Asignacion o revocacion de roles.
4. Cambios de estado de usuarios.
5. Cambios de organizacion.
6. Acciones sobre pagos.
7. Confirmacion, reembolso o cancelacion de pagos.
8. Cambios de membresia.
9. Archivado o eliminacion logica de alumnos.
10. Acceso o exportacion de datos sensibles.
11. Acceso a auditoria.
12. Operaciones sobre archivos sensibles.
13. Solicitudes IA con datos sensibles.
14. Aceptacion de sugerencias IA relevantes.
15. Acciones de soporte.
16. Operaciones cross-tenant.
17. Configuracion de integraciones.
18. Cambios en configuraciones de seguridad.

## Auditoria de seguridad

La auditoria de seguridad registra acciones relevantes para investigar, explicar y proteger el sistema.

### Deben registrarse

1. Inicios y cierres de sesion conceptuales cuando corresponda.
2. Fallos relevantes de acceso.
3. Cambios de permisos.
4. Cambios de roles.
5. Acciones administrativas.
6. Acciones de soporte.
7. Accesos cross-tenant autorizados.
8. Operaciones sobre pagos.
9. Exportaciones de datos.
10. Acceso a archivos sensibles.
11. Eventos de integraciones sensibles.
12. Uso de IA sobre datos sensibles.
13. Eventos externos rechazados por validacion.
14. Cambios de configuraciones sensibles.

### Diferencias

Auditoria de seguridad:

Registra acciones relevantes para control, investigacion y cumplimiento interno.

Auditoria funcional:

Registra cambios importantes del negocio, como membresias, pagos, rutinas o entrenamientos.

Logs tecnicos:

Registran comportamiento operativo del sistema para diagnostico.

Regla:

Los tres pueden relacionarse, pero no deben confundirse. Logs tecnicos no sustituyen auditoria de seguridad.

## Recuperacion y respuesta

### Principios

1. Debe ser posible bloquear usuarios o accesos comprometidos.
2. Debe ser posible revocar permisos.
3. Debe ser posible desactivar integraciones.
4. Debe ser posible invalidar acceso conceptual cuando corresponda.
5. Debe ser posible investigar acciones sensibles.
6. Debe ser posible restaurar control operativo sin perder trazabilidad.
7. Debe existir camino para intervencion manual en incidentes.

### Acciones conceptuales

1. Bloqueo.
2. Revocacion.
3. Recuperacion.
4. Desactivacion.
5. Revision.
6. Auditoria.
7. Notificacion interna.

No se define implementacion.

## Riesgos

### Escalamiento de privilegios

Riesgo:

Un usuario obtiene permisos superiores a los autorizados.

Mitigacion:

1. Menor privilegio.
2. Permisos explicitos.
3. Auditoria de cambios.
4. Revision de operaciones sensibles.

### Fuga de datos

Riesgo:

Datos sensibles se exponen a usuarios, tenants o proveedores no autorizados.

Mitigacion:

1. Minima exposicion.
2. Validacion de permisos.
3. Separacion por Organization.
4. Auditoria.

### Acceso cross-tenant

Riesgo:

Una organizacion accede a datos de otra.

Mitigacion:

1. Organization como limite obligatorio.
2. Validacion de relaciones tenant-aware.
3. Pruebas futuras de aislamiento.
4. Auditoria de excepciones.

### Exposicion de secretos

Riesgo:

Secretos aparecen en codigo, logs, cliente o mensajes de error.

Mitigacion:

1. No exponer secretos.
2. Acceso minimo.
3. Rotacion.
4. Revocacion.

### Abuso de APIs

Riesgo:

Uso excesivo, automatizado o malicioso de operaciones.

Mitigacion:

1. Autenticacion y autorizacion.
2. Observabilidad.
3. Auditoria de operaciones sensibles.
4. Rate limiting queda como decision tecnica futura.

### Abuso de IA

Riesgo:

IA accede a datos indebidos, genera recomendaciones peligrosas o se usa como autoridad.

Mitigacion:

1. IA opcional y asistiva.
2. Permisos por contexto.
3. Revision humana.
4. Auditoria en usos sensibles.

### Integraciones comprometidas

Riesgo:

Un proveedor externo envia eventos falsos, falla o expone informacion.

Mitigacion:

1. Validacion de eventos entrantes.
2. Minima informacion compartida.
3. Integraciones desacopladas.
4. Desactivacion posible.

### Errores humanos

Riesgo:

Administradores o soporte realizan acciones incorrectas.

Mitigacion:

1. Permisos especificos.
2. Confirmaciones futuras para acciones sensibles.
3. Auditoria.
4. Recuperacion conceptual.

### Auditoria insuficiente

Riesgo:

No se puede investigar un incidente o explicar una accion sensible.

Mitigacion:

1. Auditoria obligatoria.
2. Separacion entre logs y auditoria.
3. Retencion futura.
4. Acceso controlado a registros.

## Decisiones pendientes

Quedan fuera de esta fase:

1. JWT.
2. OAuth.
3. OpenID Connect.
4. Cookies.
5. Sesiones tecnicas.
6. Cifrado especifico.
7. Algoritmos.
8. TLS.
9. MFA.
10. Proveedores de identidad.
11. Gestion tecnica de secretos.
12. WAF.
13. Rate limiting.
14. CSP.
15. Politicas tecnicas de contrasenas.
16. Implementacion de autorizacion.
17. Implementacion de autenticacion.
18. Herramientas de auditoria.
19. Proveedores de seguridad.
20. Implementacion.

Estas decisiones se posponen porque requieren seleccion tecnologica, analisis de amenazas detallado, requisitos operativos, cumplimiento normativo y ADR cuando corresponda.

## Done de esta fase

Este documento se considera Done cuando:

1. Define principios generales de seguridad.
2. Identifica activos criticos.
3. Establece limites de confianza.
4. Define modelo conceptual de identidad.
5. Define modelo conceptual de autorizacion.
6. Establece reglas de proteccion de datos.
7. Establece reglas de multitenancy.
8. Define principios para integraciones.
9. Define principios para manejo de secretos.
10. Identifica operaciones sensibles.
11. Define criterios de auditoria de seguridad.
12. Diferencia auditoria de seguridad, auditoria funcional y logs tecnicos.
13. Define principios de recuperacion.
14. Identifica riesgos.
15. Enumera decisiones tecnicas pospuestas.
16. No implementa autenticacion.
17. No implementa autorizacion.
18. No define algoritmos criptograficos.
19. No define proveedores.
20. No define JWT, OAuth, OpenID, sesiones, cookies ni codigo.

## Pendiente de aprobacion

Antes de avanzar, este Modelo de Seguridad debe ser revisado y aprobado. No se debe continuar automaticamente con implementacion, proveedores, autenticacion tecnica, autorizacion tecnica ni ninguna otra fase.
