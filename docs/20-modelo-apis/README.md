# Modelo de APIs

## Estado

Fase 6. Documento desarrollado para revision y aprobacion.

Este documento define el contrato conceptual de comunicacion entre clientes web, clientes moviles, integraciones y backend de Lifty.

No implementa APIs, no escribe codigo, no define controladores, no elige framework, no define librerias, no implementa autenticacion, no define URLs, no define metodos HTTP, no define JSON y no crea documentacion OpenAPI o Swagger.

## Version del documento

Version: 0.2.

Ultima modificacion: 2026-07-01.

Historial de cambios:

1. 0.1 - Creacion inicial del Modelo de APIs conceptual.
2. 0.2 - Reduccion de duplicacion y conversion a contrato conceptual referenciado.

## Fuente rectora

Este documento se basa exclusivamente en:

1. [Project Bible](../00-project-bible/README.md).
2. [Prompt Maestro](../01-prompt-maestro/README.md).
3. [Arquitectura General](../02-arquitectura/README.md).
4. [Modelo de Dominio](../18-modelo-dominio/README.md).
5. [Modelo de Datos](../19-modelo-datos/README.md).

El Modelo de APIs no redefine entidades, relaciones ni persistencia. Cuando exista conflicto, prevalecen los documentos fuente aprobados segun su responsabilidad:

1. Identidad de producto: Project Bible.
2. Reglas de trabajo y calidad: Prompt Maestro.
3. Estilo arquitectonico y comunicacion entre dominios: Arquitectura General.
4. Conceptos de negocio, roles, estados y eventos: Modelo de Dominio.
5. Entidades persistentes, integridad, auditoria y multitenancy de datos: Modelo de Datos.

## Objetivo

Definir como se expondran conceptualmente las capacidades de Lifty a clientes web, moviles e integraciones sin disenar endpoints fisicos.

Este documento establece:

1. Agrupacion conceptual de APIs por dominio.
2. Recursos expuestos por cada modulo.
3. Familias de operaciones permitidas.
4. Reglas generales de comunicacion.
5. Principios de busqueda, paginacion y operaciones masivas.
6. Criterios de seguridad, versionado, errores, idempotencia y auditoria.
7. Riesgos y decisiones pendientes.

## Principios generales

1. Las APIs deben proteger el Core: usuarios, organizaciones, permisos, rutinas, historial y seguridad.
2. Las APIs deben respetar los limites de dominio aprobados.
3. Las APIs no deben exponer detalles internos del Modelo de Datos.
4. Cada operacion debe ejecutarse con contexto de Organization cuando aplique.
5. Todo recurso tenant-aware debe respetar aislamiento multitenant.
6. Las operaciones deben ser claras, versionables, auditables y consistentes.
7. Las APIs deben favorecer contratos estables, no atajos de implementacion.
8. Los errores deben ser consistentes, seguros y accionables.
9. Las operaciones masivas deben ser observables y recuperables.
10. La IA expuesta por API debe ser asistiva, opcional, explicable y revisable.

## Contratos

### Principios

1. Una API representa capacidades del dominio, no tablas de base de datos.
2. Los contratos publicos deben mantenerse estables.
3. Las implementaciones internas pueden cambiar sin afectar el contrato.
4. Ningun cliente debe depender de detalles internos del backend.
5. Un contrato solo debe exponer lo que el cliente necesita para cumplir una capacidad autorizada.
6. Todo cambio de contrato debe ser documentado y versionado cuando corresponda.

## Organizacion de APIs

Las APIs se agrupan por dominio. Los limites y responsabilidades de cada dominio son los definidos en el Modelo de Dominio.

### Modulos de API

1. Identity.
2. Organizations.
3. Access Control.
4. Members.
5. Commerce.
6. Payments.
7. Training.
8. Nutrition.
9. Scheduling.
10. Media.
11. Notifications.
12. Analytics.
13. AI.
14. Audit.

### Regla de agrupacion

Cada modulo debe exponer recursos propios de su dominio y evitar mezclar operaciones de otros dominios.

Cuando una operacion involucre varios dominios, la API debe expresar la intencion de negocio sin acoplar contratos internos. La orquestacion tecnica se definira en fases posteriores.

## Recursos expuestos

Los recursos expuestos se derivan del Modelo de Dominio y del Catalogo de Entidades Persistentes del Modelo de Datos.

Los recursos expuestos corresponden al catalogo de entidades publicas definido por el Modelo de Dominio y el Modelo de Datos. Esta lista representa la version vigente del contrato de APIs y no redefine el dominio ni la persistencia.

### Identity

Recursos:

1. User.
2. UserSession.
3. UserOrganizationMembership.

### Organizations

Recursos:

1. Organization.
2. Location.
3. OrganizationSetting.

### Access Control

Recursos:

1. Role.
2. Permission.
3. RolePermission.
4. UserRoleAssignment.

### Members

Recursos:

1. Member.
2. StaffMember.
3. MemberStaffAssignment.

### Commerce

Recursos:

1. CommercialPlan.
2. Membership.
3. MembershipChange.

### Payments

Recursos:

1. Payment.
2. PaymentEvent.

### Training

Recursos:

1. Exercise.
2. Routine.
3. RoutineVersion.
4. RoutineExercise.
5. RoutineAssignment.
6. CompletedTraining.
7. TrainingEntry.

### Nutrition

Recursos:

1. NutritionPlan.
2. NutritionLog.

### Scheduling

Recursos:

1. ScheduledActivity.
2. Reservation.
3. Attendance.

### Media

Recursos:

1. MediaFile.
2. MediaAttachment.

### Notifications

Recursos:

1. Notification.
2. NotificationPreference.

### Analytics

Recursos:

1. MetricDefinition.
2. MetricSnapshot.
3. ReportRecord.

### AI

Recursos:

1. AIRequest.
2. AISuggestion.
3. AIReview.

### Audit

Recursos:

1. AuditLog.
2. DomainEventRecord.
3. OutboxMessage.

## Familias de operaciones

Las operaciones concretas de cada recurso se definiran en fases posteriores. En esta fase solo se autorizan familias conceptuales.

### Operaciones base

Aplican a recursos operativos cuando tenga sentido segun dominio:

1. Crear.
2. Consultar.
3. Listar.
4. Actualizar.
5. Cambiar estado.
6. Archivar.
7. Consultar historial.

### Operaciones de relacion

Aplican a recursos que vinculan entidades:

1. Vincular.
2. Desvincular.
3. Asignar.
4. Revocar.
5. Reordenar.
6. Consultar vinculaciones.

Ejemplos de recursos de relacion:

1. UserOrganizationMembership.
2. RolePermission.
3. UserRoleAssignment.
4. MemberStaffAssignment.
5. RoutineExercise.
6. MediaAttachment.

### Operaciones de ciclo de vida

Aplican a entidades con estados definidos en el Modelo de Dominio:

1. Activar.
2. Pausar.
3. Reanudar.
4. Suspender.
5. Cancelar.
6. Finalizar.
7. Marcar como vencido.
8. Confirmar.
9. Marcar como fallido.
10. Rechazar.

### Operaciones historicas

Aplican a recursos con trazabilidad:

1. Consultar historial.
2. Consultar cambios.
3. Consultar eventos.
4. Consultar versiones.
5. Comparar versiones conceptualmente.

### Operaciones asincronas

Aplican a procesos que no deben bloquear la experiencia:

1. Solicitar procesamiento.
2. Consultar estado.
3. Reintentar cuando sea seguro.
4. Cancelar cuando sea permitido.
5. Consultar resultado.

Ejemplos:

1. Importaciones.
2. Procesamiento de archivos.
3. Notificaciones.
4. Reportes.
5. Tareas IA.
6. Recalculo de metricas.

## Relaciones entre recursos

Las relaciones oficiales son las definidas en el Modelo de Dominio y el Modelo de Datos. Este documento solo establece como deben reflejarse a nivel de contrato conceptual.

### Reglas

1. Una API no debe crear relaciones que no existan en el Modelo de Dominio o Modelo de Datos.
2. Las relaciones muchos a muchos deben exponerse mediante recursos de relacion cuando tengan estado, auditoria, vigencia o metadatos propios.
3. Las relaciones tenant-aware deben validar que ambos extremos pertenecen a la misma Organization.
4. Las relaciones opcionales no deben convertirse en obligatorias por conveniencia de API.
5. Las relaciones historicas deben preservar trazabilidad.

### Flujos conceptuales relevantes

Los siguientes flujos ilustran relaciones relevantes entre recursos. No representan secuencias obligatorias ni flujos de implementacion.

Commerce y Payments:

```text
Member
  -> Membership
  -> Payment
  -> PaymentEvent
```

Training:

```text
Routine
  -> RoutineAssignment
  -> CompletedTraining
  -> TrainingEntry
```

Scheduling:

```text
ScheduledActivity
  -> Reservation
  -> Attendance
```

AI:

```text
AIRequest
  -> AISuggestion
  -> AIReview
```

## Operaciones masivas

Las operaciones masivas deben ser explicitas. No deben ocultarse como operaciones individuales repetidas sin control.

### Ejemplos de operaciones masivas

1. Importar alumnos.
2. Actualizar estado de multiples alumnos.
3. Asignar staff a multiples alumnos.
4. Asignar rutina a varios alumnos.
5. Importar ejercicios.
6. Crear actividades recurrentes conceptualmente.
7. Registrar asistencia multiple.
8. Crear cobros para multiples alumnos.
9. Reintentar pagos fallidos cuando sea seguro.
10. Programar notificaciones masivas.
11. Reprocesar archivos pendientes.
12. Recalcular metricas.

### Reglas

1. Deben tener resultado observable.
2. Deben reportar errores parciales de forma segura.
3. Deben ser reintentables cuando sea posible.
4. Deben ser auditables si afectan datos sensibles o Core.
5. Deben respetar permisos por Organization.
6. Deben evitar bloquear operaciones interactivas cuando el volumen sea alto.

## Busquedas, listados y filtros

Todo recurso con crecimiento esperado debe soportar consulta controlada.

### Recursos con busqueda relevante

1. User.
2. Organization.
3. Member.
4. StaffMember.
5. CommercialPlan.
6. Membership.
7. Payment.
8. Exercise.
9. Routine.
10. RoutineAssignment.
11. CompletedTraining.
12. ScheduledActivity.
13. Reservation.
14. Attendance.
15. MediaFile.
16. Notification.
17. AuditLog.
18. AIRequest.
19. AISuggestion.

### Criterios conceptuales de busqueda

Las busquedas podran considerar, segun recurso:

1. Nombre o identificador visible.
2. Estado.
3. Organization.
4. Relacion con alumno.
5. Relacion con staff.
6. Relacion con membresia.
7. Relacion con rutina.
8. Periodo conceptual.
9. Canal o tipo.
10. Criticidad o sensibilidad.

### Paginacion

Todo listado que pueda crecer debe soportar:

1. Paginacion.
2. Ordenamiento.
3. Filtros.

No se define mecanismo tecnico de paginacion en esta fase.

## Versionado

### Principios

1. Las APIs deben estar versionadas.
2. Los cambios incompatibles deben generar nueva version.
3. La compatibilidad hacia atras debe preservarse cuando sea razonable.
4. Las versiones antiguas deben tener politica de deprecacion.
5. Los cambios de contrato deben documentarse.
6. Una version no debe cambiar silenciosamente su significado.

### Cambios compatibles

Pueden considerarse compatibles:

1. Agregar recursos nuevos.
2. Agregar operaciones nuevas sin romper existentes.
3. Agregar informacion opcional.
4. Ampliar filtros sin cambiar significado previo.

### Cambios incompatibles

Deben tratarse como incompatibles:

1. Cambiar significado de un recurso.
2. Eliminar una operacion existente.
3. Cambiar reglas de autorizacion sin plan.
4. Cambiar estados validos sin migracion conceptual.
5. Cambiar estructura esperada por clientes existentes.

## Seguridad

### Principios

1. Autenticacion obligatoria para operaciones protegidas.
2. Autorizacion basada en roles, permisos, Organization y contexto.
3. Validacion de permisos antes de cada operacion sensible.
4. Minimo privilegio por defecto.
5. Aislamiento multitenant obligatorio.
6. Acceso cross-tenant prohibido salvo autorizacion explicita y auditada.
7. Datos sensibles no deben exponerse innecesariamente.
8. Los errores no deben filtrar informacion privada.
9. Acciones administrativas deben ser auditables.
10. La IA debe respetar permisos y contexto.

### Operaciones sensibles

Requieren validacion estricta:

1. Cambios de roles.
2. Cambios de permisos.
3. Acciones sobre pagos.
4. Cambios de membresia.
5. Archivado o eliminacion logica de alumnos.
6. Cambios sobre rutinas asignadas.
7. Acceso a auditoria.
8. Acceso a archivos sensibles.
9. Solicitudes IA sobre informacion sensible.
10. Acciones de soporte.

## Aislamiento multitenant

### Reglas

1. Todo recurso tenant-aware debe operar dentro de una Organization.
2. Los listados deben limitarse al contexto autorizado.
3. Las busquedas no deben revelar existencia de recursos fuera del tenant.
4. Relaciones entre recursos tenant-aware deben pertenecer a la misma Organization.
5. Toda excepcion cross-tenant debe estar justificada, autorizada y auditada.

### Recursos globales

Los recursos globales son los definidos en el Modelo de Datos. Cualquier nuevo recurso global requiere justificacion y ADR si impacta seguridad o arquitectura.

## Errores

### Principios

1. Los errores deben ser consistentes.
2. Los mensajes deben ser claros y accionables.
3. Los codigos conceptuales deben ser estables.
4. No se debe exponer informacion sensible.
5. Los errores deben ser observables cuando sean relevantes.
6. Operaciones masivas deben reportar resultados parciales de forma segura.
7. Errores de integraciones externas no deben filtrarse sin control.

### Categorias conceptuales

1. Validacion.
2. Autenticacion.
3. Autorizacion.
4. Tenant o contexto invalido.
5. Recurso no disponible.
6. Estado invalido.
7. Conflicto de negocio.
8. Operacion duplicada.
9. Procesamiento asincrono.
10. Error interno.

No se definen respuestas HTTP especificas en esta fase.

## Idempotencia

### Operaciones que deberan ser idempotentes

1. Confirmacion de pago.
2. Registro de eventos de pago.
3. Procesamiento de webhooks futuros.
4. Creacion mediante clave de idempotencia cuando exista riesgo de duplicado.
5. Solicitudes de carga de archivo.
6. Confirmacion de procesamiento de archivo.
7. Reintento de notificaciones.
8. Reintento de mensajes asincronos.
9. Importaciones masivas.
10. Asignacion masiva de rutina a alumnos.
11. Registro de asistencia multiple cuando pueda reintentarse.
12. Recalculo de metricas.

### Reglas

1. Una operacion repetida no debe crear efectos duplicados.
2. Los reintentos deben ser seguros.
3. Los resultados deben ser trazables.
4. Los conflictos deben ser explicitos.
5. El mecanismo tecnico se definira en fases posteriores.

## Auditoria

### Operaciones con auditoria obligatoria

1. Cambios de permisos.
2. Cambios de roles.
3. Asignacion o revocacion de roles.
4. Cambios de membresias.
5. Operaciones sobre pagos.
6. Cambios en rutinas asignadas.
7. Archivado o eliminacion logica de alumnos.
8. Acciones administrativas sobre organizaciones.
9. Acciones de soporte.
10. Acceso a auditoria.
11. Operaciones sobre archivos sensibles.
12. Solicitudes IA sobre datos sensibles.
13. Aceptacion, modificacion o rechazo de sugerencias IA relevantes.
14. Accesos cross-tenant autorizados.

### Reglas

1. Auditoria debe registrar actor, Organization, accion, entidad afectada y resultado conceptual.
2. Auditoria no debe exponer informacion sensible innecesaria.
3. Auditoria no debe ser modificable por usuarios no autorizados.
4. Auditoria debe poder consultarse solo con permisos estrictos.

## Consistencia

### Consistencia fuerte

Debe priorizarse en operaciones que afecten:

1. Identidad.
2. Organization.
3. Roles y permisos.
4. Membresias activas.
5. Pagos confirmados.
6. Rutinas asignadas.
7. Historial de entrenamiento.
8. Auditoria sensible.
9. Aislamiento multitenant.

### Consistencia eventual

Puede aceptarse en operaciones relacionadas con:

1. Notificaciones.
2. Analitica.
3. Reportes.
4. Procesamiento de archivos.
5. Eventos asincronos.
6. Tareas IA no criticas.
7. Integraciones externas no bloqueantes.

La consistencia eventual solo es aceptable si el estado es observable, reintentable y comprensible.

## Riesgos

### Exposicion de datos entre organizaciones

Causa:

Operaciones sin contexto tenant estricto.

Mitigacion:

1. Organization obligatoria en recursos tenant-aware.
2. Validacion de permisos.
3. Auditoria.
4. Pruebas futuras de aislamiento.

### APIs demasiado grandes

Causa:

Recursos que mezclan dominios o resuelven demasiados casos.

Mitigacion:

1. Agrupacion por dominio.
2. Contratos alineados al Modelo de Dominio.
3. Operaciones masivas y asincronas separadas.

### Falta de versionado

Causa:

Cambios de contrato sin version ni deprecacion.

Mitigacion:

1. Versionado obligatorio.
2. Registro de cambios.
3. Nueva version para cambios incompatibles.

### Operaciones no idempotentes

Causa:

Reintentos que generan duplicados.

Mitigacion:

1. Identificar operaciones idempotentes.
2. Reintentos seguros.
3. Resultado trazable.

### Errores inconsistentes

Causa:

Cada dominio define errores con estructura distinta.

Mitigacion:

1. Categorias comunes.
2. Mensajes claros.
3. Codigos estables.
4. Sin informacion sensible.

### Busquedas costosas o ambiguas

Causa:

Filtros sin limites, busquedas globales, falta de paginacion o consultas que ignoran el contexto tenant.

Mitigacion:

1. Paginacion obligatoria en listados crecientes.
2. Filtros por Organization cuando aplique.
3. Ordenamiento controlado.
4. Busquedas alineadas a recursos y permisos.
5. Estrategia de rendimiento futura antes de exponer busquedas avanzadas.

### Acoplamiento entre dominios

Causa:

Operaciones que modifican varios dominios sin limites.

Mitigacion:

1. Contratos por dominio.
2. Orquestacion futura explicita.
3. Eventos para procesos secundarios.

### IA expuesta como autoridad

Causa:

Operaciones IA que ejecutan cambios irreversibles o saltan revision.

Mitigacion:

1. IA asistiva.
2. Sugerencias revisables.
3. Permisos estrictos.
4. Auditoria.

## Decisiones pendientes

Quedan explicitamente fuera de esta fase:

1. URLs finales.
2. Metodos HTTP.
3. Formato JSON.
4. OpenAPI o Swagger.
5. Controladores.
6. Framework.
7. DTOs.
8. Validaciones tecnicas.
9. Rate limiting.
10. Cache.
11. Implementacion.
12. Autenticacion concreta.
13. Autorizacion tecnica.
14. Codigos HTTP.
15. Formato exacto de errores.
16. Contratos de payload.
17. Serializacion.
18. Webhooks especificos.
19. Estrategia tecnica de idempotencia.
20. Documentacion generada automaticamente.

Estas decisiones se posponen porque requieren fases posteriores, seleccion de tecnologia, diseno tecnico, seguridad detallada, validaciones especificas y contratos fisicos.

## Done de esta fase

Este documento se considera Done cuando:

1. Define los modulos de API.
2. Define los recursos expuestos sin duplicar el Modelo de Dominio ni el Modelo de Datos.
3. Define familias de operaciones conceptuales.
4. Describe relaciones entre recursos mediante referencias y flujos principales.
5. Identifica operaciones masivas.
6. Define busquedas conceptuales.
7. Establece principios de paginacion, ordenamiento y filtros.
8. Define criterios de versionado.
9. Establece principios de seguridad.
10. Define aislamiento multitenant.
11. Define reglas generales de errores.
12. Identifica operaciones idempotentes.
13. Define principios de auditoria.
14. Define criterios de consistencia.
15. Identifica riesgos.
16. Enumera decisiones pospuestas.
17. No define URLs.
18. No define metodos HTTP.
19. No define formato JSON.
20. No crea OpenAPI o Swagger.
21. No escribe endpoints.
22. No escribe codigo.
23. No escribe SQL.
24. No implementa detalles tecnicos.

## Pendiente de aprobacion

Antes de avanzar, este Modelo de APIs debe ser revisado y aprobado. No se debe continuar automaticamente con endpoints, OpenAPI, implementacion, autenticacion tecnica ni ninguna otra fase.
