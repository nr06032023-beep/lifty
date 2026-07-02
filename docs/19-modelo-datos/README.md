# Modelo de Datos

## Estado

Fase 5. Documento desarrollado para revision y aprobacion.

Este documento transforma el Modelo de Dominio aprobado en un modelo conceptual y logico de datos. No implementa base de datos, no escribe SQL, no define migraciones, no elige motor de base de datos, no define tipos de datos especificos, no implementa repositorios, no escribe codigo y no disena APIs.

## Version del documento

Version: 0.1.

Ultima modificacion: 2026-07-01.

Historial de cambios:

1. 0.1 - Creacion inicial del Modelo de Datos.

## Fuente rectora

Este documento se basa exclusivamente en:

1. Project Bible aprobado.
2. Prompt Maestro aprobado.
3. Arquitectura General del Sistema aprobada.
4. Modelo de Dominio aprobado.

## Objetivo

Disenar una estructura de datos robusta, escalable y mantenible que represente el dominio de Lifty sin convertir todavia ese diseno en base de datos fisica.

El modelo debe:

1. Ser consistente con el Modelo de Dominio.
2. Soportar arquitectura multitenant.
3. Escalar desde un gimnasio hasta miles de organizaciones.
4. Permitir millones de registros.
5. Evitar duplicacion innecesaria de informacion.
6. Preservar integridad, trazabilidad e historial.
7. Preparar futuras ampliaciones sin romper compatibilidad.

## Principios del modelo de datos

1. El tenant debe ser explicito en toda entidad operativa que pertenezca a una organizacion.
2. El Core debe tener integridad fuerte: usuarios, organizaciones, permisos, rutinas, historial y seguridad.
3. Los datos historicos no deben perderse silenciosamente.
4. Las relaciones deben ser comprensibles antes de ser optimizadas.
5. La normalizacion debe evitar duplicacion accidental, sin impedir rendimiento futuro.
6. La desnormalizacion solo debe existir por necesidad justificada y documentada.
7. El modelo debe diferenciar datos operativos, datos historicos, datos derivados y auditoria.
8. Los archivos deben persistirse como referencias y metadatos, no como contenido binario dentro del modelo transaccional.
9. La IA debe registrar contexto, resultado y revision cuando afecte decisiones relevantes.
10. Las decisiones fisicas se posponen hasta fases posteriores.

## Modelo Conceptual

El Modelo de Datos deriva cada entidad del Modelo de Dominio hacia una entidad persistente o un conjunto de entidades persistentes cuando la trazabilidad, cardinalidad o versionado lo requieren.

### Transformacion general

Usuario:

Se transforma en una entidad persistente de identidad. Su relacion con organizaciones se modela separadamente para soportar multiples tenants y roles diferentes por organizacion.

Organizacion:

Se transforma en la entidad persistente central de tenancy. Muchas entidades operativas dependen de ella para aislamiento, permisos y consultas.

Sede:

Se transforma en entidad persistente dependiente de Organizacion. Permite representar unidades operativas sin obligar a todas las organizaciones a usarlas.

Rol y Permiso:

Se transforman en entidades persistentes separadas, con entidades de relacion para asignar permisos a roles y roles a usuarios dentro de una organizacion.

Staff Member:

Se transforma en entidad persistente operativa asociada a Organizacion y opcionalmente a Usuario.

Alumno:

Se transforma en entidad persistente tenant-aware asociada a Organizacion y opcionalmente a Usuario.

Membresia:

Se transforma en entidad persistente asociada a Alumno, Organizacion y Plan Comercial. Debe preservar estado e historial de cambios relevantes.

Plan Comercial:

Se transforma en entidad persistente propia de Commerce, asociada a Organizacion.

Pago:

Se transforma en entidad persistente propia de Payments, asociada a Organizacion y opcionalmente a Alumno y Membresia.

Ejercicio:

Se transforma en entidad persistente de Training, con posibilidad futura de existir como global, organizacional o ambas opciones, sin decidir implementacion fisica.

Rutina:

Se transforma en entidad persistente de Training. Requiere entidades relacionadas para estructura interna, asignaciones y versionado/historial.

Asignacion de Rutina:

Se transforma en entidad persistente que vincula Alumno, Rutina, Organizacion y opcionalmente Entrenador.

Entrenamiento Realizado:

Se transforma en entidad persistente de alto volumen, asociada a Alumno, Organizacion y opcionalmente Asignacion de Rutina.

Actividad Programada:

Se transforma en entidad persistente de Scheduling, asociada a Organizacion, Sede y Staff cuando corresponda.

Reserva:

Se transforma en entidad persistente que vincula Alumno y Actividad Programada.

Asistencia:

Se transforma en entidad persistente asociada a Alumno, Organizacion y opcionalmente Reserva o Actividad Programada.

Notificacion:

Se transforma en entidad persistente de Notifications para registrar solicitudes, estado y trazabilidad conceptual de comunicaciones.

Archivo:

Se transforma en entidad persistente de Media que almacena metadatos, propietario conceptual, estado y referencias externas de almacenamiento.

Registro de Auditoria:

Se transforma en entidad persistente append-only conceptual para acciones sensibles.

Evento de Dominio:

Se transforma en entidad persistente o registro durable conceptual cuando sea necesario para trazabilidad, integracion, reintentos o analitica.

Solicitud IA y Sugerencia IA:

Se transforman en entidades persistentes para registrar asistencia, resultado, explicacion, estado de revision y auditoria.

## Modelo Logico

Las siguientes entidades persistentes se definen sin tipos de datos, columnas fisicas ni SQL.

### Identity

#### User

Descripcion:

Representa una persona autenticable en Lifty.

Responsabilidad:

Mantener identidad global de acceso y estado general del usuario.

Relacion con el dominio:

Deriva de Usuario.

Informacion que almacenara:

1. Identidad de acceso.
2. Estado del usuario.
3. Datos minimos necesarios para autenticacion y seguridad.
4. Referencias de auditoria de creacion y cambios relevantes.

#### UserSession

Descripcion:

Representa una sesion conceptual de usuario.

Responsabilidad:

Permitir trazabilidad y gestion de sesiones sin definir mecanismo tecnico.

Relacion con el dominio:

Deriva de Sesion conceptual.

Informacion que almacenara:

1. Usuario asociado.
2. Estado de sesion.
3. Contexto de inicio y finalizacion.
4. Senales de seguridad relevantes.

#### UserOrganizationMembership

Descripcion:

Representa el vinculo entre un usuario y una organizacion.

Responsabilidad:

Permitir que un usuario pertenezca a una o varias organizaciones con estados y roles diferentes.

Relacion con el dominio:

Deriva de la relacion Usuario-Organizacion.

Informacion que almacenara:

1. Usuario.
2. Organizacion.
3. Estado del vinculo.
4. Alcance operativo.
5. Referencias de auditoria.

### Organizations

#### Organization

Descripcion:

Representa una organizacion deportiva y tenant principal.

Responsabilidad:

Delimitar datos, operacion, permisos y contexto multitenant.

Relacion con el dominio:

Deriva de Organizacion.

Informacion que almacenara:

1. Identidad organizacional.
2. Estado.
3. Configuracion conceptual.
4. Datos operativos generales.

#### Location

Descripcion:

Representa una sede o unidad operativa.

Responsabilidad:

Organizar actividades, staff y atencion por ubicacion.

Relacion con el dominio:

Deriva de Sede.

Informacion que almacenara:

1. Organizacion propietaria.
2. Identidad de la sede.
3. Estado.
4. Informacion operativa de ubicacion.

#### OrganizationSetting

Descripcion:

Representa configuraciones conceptuales de una organizacion.

Responsabilidad:

Permitir configuracion evolutiva sin mezclarla con otras entidades.

Relacion con el dominio:

Deriva de configuraciones organizacionales futuras.

Informacion que almacenara:

1. Organizacion.
2. Clave conceptual de configuracion.
3. Valor conceptual.
4. Estado o vigencia si corresponde.

### Access Control

#### Role

Descripcion:

Representa un rol dentro de una organizacion o rol global restringido.

Responsabilidad:

Agrupar responsabilidades de acceso.

Relacion con el dominio:

Deriva de Rol.

Informacion que almacenara:

1. Nombre conceptual.
2. Proposito.
3. Alcance.
4. Estado.
5. Organizacion cuando aplique.

#### Permission

Descripcion:

Representa una capacidad autorizable.

Responsabilidad:

Definir acciones o accesos protegidos.

Relacion con el dominio:

Deriva de Permiso.

Informacion que almacenara:

1. Dominio al que aplica.
2. Accion conceptual.
3. Nivel de sensibilidad.
4. Estado.

#### RolePermission

Descripcion:

Relacion persistente entre roles y permisos.

Responsabilidad:

Resolver una relacion muchos a muchos entre Role y Permission.

Relacion con el dominio:

Deriva de la composicion Rol-Permiso.

Informacion que almacenara:

1. Rol.
2. Permiso.
3. Alcance.
4. Vigencia o estado.

#### UserRoleAssignment

Descripcion:

Asignacion de rol a un usuario dentro de una organizacion.

Responsabilidad:

Resolver permisos efectivos por usuario, organizacion y contexto.

Relacion con el dominio:

Deriva de Asignacion de Rol.

Informacion que almacenara:

1. Usuario.
2. Organizacion.
3. Rol.
4. Estado.
5. Alcance.
6. Auditoria de asignacion y revocacion.

### Members

#### StaffMember

Descripcion:

Representa una persona que opera dentro de una organizacion.

Responsabilidad:

Modelar propietarios, administradores, recepcionistas, entrenadores y soporte operativo.

Relacion con el dominio:

Deriva de Staff Member.

Informacion que almacenara:

1. Organizacion.
2. Usuario vinculado si existe.
3. Estado.
4. Perfil operativo.
5. Relacion con sedes o actividades si corresponde.

#### Member

Descripcion:

Representa al alumno, socio, cliente o deportista dentro de una organizacion.

Responsabilidad:

Servir como entidad central de atencion, seguimiento y relacion operativa.

Relacion con el dominio:

Deriva de Alumno.

Informacion que almacenara:

1. Organizacion.
2. Usuario vinculado si existe.
3. Estado del alumno.
4. Perfil operativo.
5. Referencias de auditoria y archivado.

#### MemberStaffAssignment

Descripcion:

Vincula alumnos con staff responsable, especialmente entrenadores.

Responsabilidad:

Resolver asignaciones muchos a muchos entre alumnos y staff.

Relacion con el dominio:

Deriva de Entrenador asignado a alumno.

Informacion que almacenara:

1. Alumno.
2. Staff asignado.
3. Organizacion.
4. Rol de la asignacion.
5. Estado y vigencia.

### Commerce

#### CommercialPlan

Descripcion:

Representa una oferta comercial.

Responsabilidad:

Definir servicios vendibles o asignables por una organizacion.

Relacion con el dominio:

Deriva de Plan Comercial.

Informacion que almacenara:

1. Organizacion.
2. Identidad del plan.
3. Estado.
4. Condiciones comerciales conceptuales.
5. Version o vigencia cuando corresponda.

#### Membership

Descripcion:

Representa la relacion comercial u operativa entre alumno y organizacion.

Responsabilidad:

Determinar vigencia, acceso y relacion con planes y pagos.

Relacion con el dominio:

Deriva de Membresia.

Informacion que almacenara:

1. Organizacion.
2. Alumno.
3. Plan comercial si aplica.
4. Estado.
5. Vigencia conceptual.
6. Historial relevante.

#### MembershipChange

Descripcion:

Registro historico de cambios relevantes de una membresia.

Responsabilidad:

Preservar trazabilidad de activaciones, pausas, vencimientos, cancelaciones y modificaciones.

Relacion con el dominio:

Deriva de reglas de historial de Membresia.

Informacion que almacenara:

1. Membresia.
2. Organizacion.
3. Tipo de cambio.
4. Actor si aplica.
5. Motivo conceptual.
6. Momento del cambio.

### Payments

#### Payment

Descripcion:

Representa un pago, cobro, intento u obligacion financiera operativa.

Responsabilidad:

Mantener estado financiero y trazabilidad de cobros.

Relacion con el dominio:

Deriva de Pago.

Informacion que almacenara:

1. Organizacion.
2. Alumno si aplica.
3. Membresia si aplica.
4. Estado.
5. Referencias operativas.
6. Resultado conceptual.

#### PaymentEvent

Descripcion:

Registro de eventos asociados a un pago.

Responsabilidad:

Preservar historial de cambios de estado, confirmaciones, fallos y reembolsos.

Relacion con el dominio:

Deriva de eventos financieros.

Informacion que almacenara:

1. Pago.
2. Organizacion.
3. Tipo de evento.
4. Estado resultante.
5. Fuente conceptual.
6. Detalle seguro y auditable.

### Training

#### Exercise

Descripcion:

Representa una unidad de actividad fisica.

Responsabilidad:

Servir como componente reutilizable de rutinas.

Relacion con el dominio:

Deriva de Ejercicio.

Informacion que almacenara:

1. Organizacion si es ejercicio propio.
2. Identidad conceptual.
3. Estado.
4. Descripcion operativa.
5. Referencias a media si aplica.

#### Routine

Descripcion:

Representa un plan estructurado de entrenamiento.

Responsabilidad:

Mantener estructura general, estado y propiedad de una rutina.

Relacion con el dominio:

Deriva de Rutina.

Informacion que almacenara:

1. Organizacion.
2. Creador o responsable.
3. Estado.
4. Proposito conceptual.
5. Version vigente si corresponde.

#### RoutineVersion

Descripcion:

Representa una version historica o vigente de una rutina.

Responsabilidad:

Preservar cambios sin romper asignaciones o historial.

Relacion con el dominio:

Deriva de la regla de trazabilidad de Rutina.

Informacion que almacenara:

1. Rutina.
2. Organizacion.
3. Estado de version.
4. Estructura conceptual de la rutina.
5. Autor o actor del cambio.

#### RoutineExercise

Descripcion:

Representa la inclusion de un ejercicio dentro de una rutina o version de rutina.

Responsabilidad:

Resolver la relacion muchos a muchos entre rutinas y ejercicios y conservar orden o agrupacion conceptual.

Relacion con el dominio:

Deriva de Rutina, Ejercicio y Bloque de entrenamiento conceptual.

Informacion que almacenara:

1. Rutina o version de rutina.
2. Ejercicio.
3. Organizacion.
4. Posicion conceptual.
5. Parametros de entrenamiento sin tipos fisicos definidos.

#### RoutineAssignment

Descripcion:

Representa la asignacion de una rutina a un alumno.

Responsabilidad:

Vincular alumno, rutina, entrenador responsable y estado de seguimiento.

Relacion con el dominio:

Deriva de Asignacion de Rutina.

Informacion que almacenara:

1. Organizacion.
2. Alumno.
3. Rutina o version asignada.
4. Staff responsable si aplica.
5. Estado.
6. Vigencia conceptual.

#### CompletedTraining

Descripcion:

Representa un entrenamiento realizado por un alumno.

Responsabilidad:

Preservar historial de ejecucion y progreso.

Relacion con el dominio:

Deriva de Entrenamiento Realizado.

Informacion que almacenara:

1. Organizacion.
2. Alumno.
3. Asignacion de rutina si aplica.
4. Estado.
5. Resultado conceptual.
6. Referencias de progreso.

#### TrainingEntry

Descripcion:

Detalle persistente de un entrenamiento realizado.

Responsabilidad:

Permitir registrar informacion granular de ejecucion sin sobrecargar CompletedTraining.

Relacion con el dominio:

Deriva de progreso registrado e historial de entrenamiento.

Informacion que almacenara:

1. Entrenamiento realizado.
2. Ejercicio o componente relacionado.
3. Organizacion.
4. Resultado o marca conceptual.
5. Observaciones permitidas.

### Nutrition

#### NutritionPlan

Descripcion:

Representa una pauta nutricional no medica si el dominio se habilita.

Responsabilidad:

Persistir planes nutricionales conceptuales asociados a alumnos.

Relacion con el dominio:

Deriva de Plan nutricional conceptual.

Informacion que almacenara:

1. Organizacion.
2. Alumno.
3. Responsable si aplica.
4. Estado.
5. Contenido conceptual permitido.

#### NutritionLog

Descripcion:

Representa registros nutricionales futuros.

Responsabilidad:

Preservar seguimiento nutricional cuando sea parte validada del producto.

Relacion con el dominio:

Deriva de Registro nutricional futuro.

Informacion que almacenara:

1. Organizacion.
2. Alumno.
3. Plan nutricional si aplica.
4. Registro conceptual.
5. Estado o revision.

### Scheduling

#### ScheduledActivity

Descripcion:

Representa clase, turno, sesion o evento deportivo planificado.

Responsabilidad:

Persistir actividades con cupo, estado, sede y responsable.

Relacion con el dominio:

Deriva de Actividad Programada.

Informacion que almacenara:

1. Organizacion.
2. Sede si aplica.
3. Staff responsable si aplica.
4. Estado.
5. Capacidad conceptual.
6. Horario conceptual.

#### Reservation

Descripcion:

Representa la reserva de un alumno para una actividad.

Responsabilidad:

Vincular alumnos con actividades programadas y controlar estado.

Relacion con el dominio:

Deriva de Reserva.

Informacion que almacenara:

1. Organizacion.
2. Alumno.
3. Actividad programada.
4. Estado.
5. Origen conceptual.

#### Attendance

Descripcion:

Representa la presencia o participacion de un alumno.

Responsabilidad:

Preservar asistencia real para operacion, historial y analitica.

Relacion con el dominio:

Deriva de Asistencia.

Informacion que almacenara:

1. Organizacion.
2. Alumno.
3. Actividad o reserva si aplica.
4. Estado.
5. Contexto de registro.

### Notifications

#### Notification

Descripcion:

Representa una comunicacion solicitada, enviada o fallida.

Responsabilidad:

Persistir estado y trazabilidad de comunicaciones.

Relacion con el dominio:

Deriva de Notificacion.

Informacion que almacenara:

1. Organizacion si aplica.
2. Destinatario conceptual.
3. Evento origen si aplica.
4. Canal conceptual.
5. Estado.
6. Resultado seguro.

#### NotificationPreference

Descripcion:

Representa preferencias o restricciones de comunicacion.

Responsabilidad:

Respetar consentimiento, canal y configuracion futura.

Relacion con el dominio:

Deriva de Preferencia de comunicacion futura.

Informacion que almacenara:

1. Usuario, alumno u organizacion segun aplique.
2. Canal.
3. Preferencia conceptual.
4. Estado.

### Media

#### MediaFile

Descripcion:

Representa un archivo persistente o temporal mediante metadatos y referencia externa.

Responsabilidad:

Gestionar identidad, estado, propiedad y acceso conceptual de archivos.

Relacion con el dominio:

Deriva de Archivo.

Informacion que almacenara:

1. Organizacion si aplica.
2. Tipo conceptual de archivo.
3. Estado.
4. Referencia externa de almacenamiento.
5. Propietario conceptual.
6. Politica de acceso.

#### MediaAttachment

Descripcion:

Relaciona archivos con entidades del dominio.

Responsabilidad:

Permitir que una imagen, video o documento se asocie a ejercicios, rutinas, alumnos u otras entidades sin duplicar archivos.

Relacion con el dominio:

Deriva de Archivos y Entidades.

Informacion que almacenara:

1. Archivo.
2. Entidad asociada conceptualmente.
3. Organizacion si aplica.
4. Rol del archivo.
5. Estado de asociacion.

### Analytics

#### MetricDefinition

Descripcion:

Representa una metrica o indicador que el sistema puede calcular.

Responsabilidad:

Definir significado estable de metricas.

Relacion con el dominio:

Deriva de Metrica e Indicador.

Informacion que almacenara:

1. Nombre conceptual.
2. Dominio relacionado.
3. Proposito.
4. Estado.

#### MetricSnapshot

Descripcion:

Representa un valor calculado de una metrica en un contexto y momento.

Responsabilidad:

Persistir datos derivados para analitica y reporting.

Relacion con el dominio:

Deriva de Agregado analitico conceptual.

Informacion que almacenara:

1. Organizacion si aplica.
2. Metrica.
3. Contexto.
4. Valor conceptual.
5. Momento de calculo.

#### ReportRecord

Descripcion:

Representa un reporte generado o registro analitico.

Responsabilidad:

Preservar resultados de reportes cuando sea necesario.

Relacion con el dominio:

Deriva de Reporte.

Informacion que almacenara:

1. Organizacion.
2. Tipo de reporte.
3. Criterios conceptuales.
4. Resultado o referencia.
5. Estado.

### AI

#### AIRequest

Descripcion:

Representa un pedido de asistencia IA.

Responsabilidad:

Persistir proposito, contexto autorizado y estado de procesamiento.

Relacion con el dominio:

Deriva de Solicitud IA.

Informacion que almacenara:

1. Organizacion si aplica.
2. Usuario solicitante.
3. Entidad relacionada si aplica.
4. Proposito.
5. Estado.
6. Contexto permitido.

#### AISuggestion

Descripcion:

Representa una respuesta, recomendacion, resumen o explicacion generada por IA.

Responsabilidad:

Permitir revision humana, trazabilidad y explicabilidad.

Relacion con el dominio:

Deriva de Sugerencia IA.

Informacion que almacenara:

1. Solicitud IA.
2. Estado.
3. Resultado conceptual.
4. Explicacion.
5. Revision humana.
6. Incertidumbre o advertencias conceptuales.

#### AIReview

Descripcion:

Representa la revision humana de una sugerencia IA.

Responsabilidad:

Registrar aceptacion, modificacion o rechazo por persona autorizada.

Relacion con el dominio:

Deriva de Revision humana.

Informacion que almacenara:

1. Sugerencia IA.
2. Usuario revisor.
3. Organizacion si aplica.
4. Decision.
5. Motivo conceptual.

### Cross-domain

#### AuditLog

Descripcion:

Representa un registro de auditoria de acciones sensibles.

Responsabilidad:

Preservar trazabilidad, investigacion y confianza.

Relacion con el dominio:

Deriva de Registro de Auditoria.

Informacion que almacenara:

1. Organizacion si aplica.
2. Usuario actor si aplica.
3. Entidad afectada conceptualmente.
4. Accion.
5. Resultado.
6. Contexto seguro.

#### DomainEventRecord

Descripcion:

Representa un evento de dominio persistido para trazabilidad o procesamiento.

Responsabilidad:

Registrar hechos relevantes y permitir consumidores asincronos, reintentos o auditoria.

Relacion con el dominio:

Deriva de Evento de Dominio.

Informacion que almacenara:

1. Dominio origen.
2. Organizacion si aplica.
3. Nombre del evento.
4. Entidad relacionada.
5. Estado de procesamiento conceptual.
6. Contexto minimo necesario.

#### OutboxMessage

Descripcion:

Representa un mensaje pendiente de publicacion o procesamiento asincrono.

Responsabilidad:

Favorecer consistencia entre cambios transaccionales y eventos sin definir tecnologia.

Relacion con el dominio:

Deriva de comunicacion asincrona y eventos.

Informacion que almacenara:

1. Evento relacionado.
2. Estado.
3. Intentos conceptuales.
4. Destino conceptual.
5. Error seguro si falla.

## Relaciones

### Uno a uno

User y StaffMember:

Puede existir relacion uno a uno opcional cuando un usuario representa un miembro del staff en una organizacion. Es opcional porque puede existir staff precargado sin acceso autenticado.

User y Member:

Puede existir relacion uno a uno opcional dentro de una organizacion cuando un alumno tiene acceso a la plataforma. Es opcional porque un alumno puede existir sin usuario autenticado.

AIRequest y AISuggestion:

Puede ser uno a uno en casos simples, aunque el modelo debe permitir evolucion a multiples sugerencias si se justifica.

### Uno a muchos

Organization a Location:

Una organizacion puede tener muchas sedes. Una sede pertenece a una organizacion.

Organization a Member:

Una organizacion puede tener muchos alumnos. Un alumno pertenece a una organizacion.

Organization a StaffMember:

Una organizacion puede tener muchos miembros de staff. Cada staff member pertenece a una organizacion.

Organization a CommercialPlan:

Una organizacion puede tener muchos planes comerciales.

Member a Membership:

Un alumno puede tener muchas membresias historicas o vigentes.

Membership a Payment:

Una membresia puede tener muchos pagos asociados.

Routine a RoutineVersion:

Una rutina puede tener muchas versiones.

RoutineAssignment a CompletedTraining:

Una asignacion puede generar muchos entrenamientos realizados.

ScheduledActivity a Reservation:

Una actividad puede tener muchas reservas.

Member a Attendance:

Un alumno puede tener muchos registros de asistencia.

MediaFile a MediaAttachment:

Un archivo puede asociarse a muchas entidades mediante adjuntos, si las reglas futuras lo permiten.

MetricDefinition a MetricSnapshot:

Una metrica puede tener multiples snapshots calculados.

### Muchos a muchos

User y Organization:

Requiere UserOrganizationMembership porque un usuario puede pertenecer a muchas organizaciones y una organizacion puede tener muchos usuarios. La relacion necesita estado, alcance y auditoria.

Role y Permission:

Requiere RolePermission porque un rol puede tener muchos permisos y un permiso puede estar en muchos roles. La relacion necesita alcance y vigencia.

User y Role:

Requiere UserRoleAssignment porque los roles dependen del contexto de organizacion y pueden variar por tenant.

Member y StaffMember:

Requiere MemberStaffAssignment porque un alumno puede tener varios responsables y un staff puede atender muchos alumnos. La relacion necesita rol, estado y vigencia.

Routine y Exercise:

Requiere RoutineExercise porque una rutina contiene muchos ejercicios y un ejercicio puede aparecer en muchas rutinas. La relacion necesita orden, agrupacion y parametros conceptuales.

MediaFile y entidades del dominio:

Requiere MediaAttachment para evitar duplicar archivos y permitir asociarlos de forma controlada con distintas entidades.

### Relaciones opcionales

1. Member puede vincularse opcionalmente con User.
2. StaffMember puede vincularse opcionalmente con User.
3. Payment puede vincularse opcionalmente con Membership si el pago no nace de una membresia.
4. Attendance puede vincularse opcionalmente con Reservation.
5. ScheduledActivity puede vincularse opcionalmente con Location.
6. AIRequest puede vincularse opcionalmente con una entidad especifica del dominio.
7. MediaFile puede pertenecer a Organization o ser global si una fase futura aprueba archivos globales.

### Relaciones obligatorias

1. Member debe pertenecer a Organization.
2. StaffMember debe pertenecer a Organization.
3. Membership debe pertenecer a Member y Organization.
4. Payment debe pertenecer a Organization.
5. Routine debe pertenecer a Organization cuando no sea global.
6. RoutineAssignment debe pertenecer a Member, Organization y Routine o RoutineVersion.
7. CompletedTraining debe pertenecer a Member y Organization.
8. Reservation debe pertenecer a Member, Organization y ScheduledActivity.
9. AuditLog debe tener accion y contexto suficiente.
10. DomainEventRecord debe tener dominio origen y nombre de evento.

## Integridad

### Unicidad

1. Deben existir reglas de unicidad para evitar duplicados dentro de una organizacion.
2. La unicidad global solo debe usarse para datos realmente globales.
3. La identidad de usuario debe evitar duplicados peligrosos sin impedir pertenencia a multiples organizaciones.
4. Roles y permisos deben tener nombres o claves conceptuales unicas dentro de su alcance.
5. Planes, rutinas y ejercicios pueden requerir unicidad por organizacion segun reglas futuras.

### Integridad referencial

1. Ninguna entidad tenant-aware debe referenciar datos de otra organizacion sin regla explicita.
2. Entidades dependientes no deben existir sin su entidad propietaria cuando la relacion sea obligatoria.
3. Relaciones muchos a muchos deben validar existencia y alcance de ambos lados.
4. Eventos y auditoria pueden conservar referencias conceptuales aunque la entidad operativa sea archivada.

### Eliminacion logica o fisica

Eliminacion logica:

1. Debe ser la opcion por defecto para entidades con historial, auditoria, pagos, rutinas, alumnos y permisos.
2. Debe permitir ocultar del uso operativo sin perder trazabilidad.
3. Debe preservar integridad de reportes y auditoria.

Eliminacion fisica:

1. Debe reservarse para datos temporales, errores de carga, archivos expirados o casos legalmente requeridos.
2. Debe evaluarse con reglas de retencion y seguridad.
3. No debe romper historial relevante.

### Conservacion del historial

1. Rutinas asignadas deben conservar version o snapshot conceptual.
2. Pagos confirmados deben conservar eventos relevantes.
3. Membresias deben conservar cambios de estado.
4. Permisos y roles sensibles deben auditarse.
5. Entrenamientos realizados deben preservarse como historial del alumno.
6. Auditoria debe ser resistente a modificaciones no autorizadas.

### Datos huerfanos

1. No deben existir entidades operativas sin organizacion cuando la organizacion sea obligatoria.
2. No deben existir relaciones sin ambos extremos validos.
3. Archivos sin asociacion deben ser temporales, archivados o purgados por politica.
4. Eventos no procesados deben permanecer visibles para reintento o investigacion.
5. Entidades derivadas de analitica deben poder reconstruirse o invalidarse.

### Versionado

Requieren versionado conceptual:

1. Routine.
2. CommercialPlan cuando cambios afecten membresias vigentes o historicas.
3. Permission y Role cuando cambios afecten seguridad.
4. OrganizationSetting cuando cambios afecten comportamiento.
5. AI prompts o politicas futuras si influyen en resultados.

## Estrategia Multitenant

La arquitectura aprobada recomienda Shared Schema estricto con posibilidad de evolucion hibrida. El modelo de datos debe representar tenant de forma explicita.

### Representacion del tenant

Organization es el tenant principal.

Toda entidad operativa que pertenezca a una organizacion debe guardar referencia conceptual a Organization.

La referencia a Organization debe estar presente incluso cuando pueda inferirse por otra relacion si eso mejora aislamiento, validacion y rendimiento futuro.

### Entidades tenant-aware

1. Location.
2. OrganizationSetting.
3. UserOrganizationMembership.
4. Role cuando sea propio de una organizacion.
5. UserRoleAssignment.
6. StaffMember.
7. Member.
8. MemberStaffAssignment.
9. CommercialPlan.
10. Membership.
11. MembershipChange.
12. Payment.
13. PaymentEvent.
14. Exercise cuando sea propio de una organizacion.
15. Routine.
16. RoutineVersion.
17. RoutineExercise.
18. RoutineAssignment.
19. CompletedTraining.
20. TrainingEntry.
21. NutritionPlan.
22. NutritionLog.
23. ScheduledActivity.
24. Reservation.
25. Attendance.
26. Notification.
27. NotificationPreference cuando aplique a una organizacion.
28. MediaFile cuando no sea global.
29. MediaAttachment.
30. MetricSnapshot.
31. ReportRecord.
32. AIRequest.
33. AISuggestion cuando pertenezca a contexto tenant.
34. AIReview.
35. AuditLog.
36. DomainEventRecord.
37. OutboxMessage.

### Entidades globales

1. User.
2. Permission cuando represente una capacidad global del sistema.
3. MetricDefinition.
4. Ejercicios globales futuros, si se aprueban.
5. Configuraciones globales futuras, si se aprueban.

### Prevencion de mezcla accidental

1. Toda consulta operativa futura debera ejecutarse con contexto de Organization cuando aplique.
2. Relaciones entre entidades tenant-aware deben validar que pertenecen a la misma organizacion.
3. Relaciones cross-tenant quedan prohibidas salvo casos globales documentados.
4. Auditoria debe registrar accesos cross-tenant autorizados.
5. Las pruebas futuras deben cubrir aislamiento tenant.
6. Entidades derivadas de analitica deben respetar alcance tenant.

## Auditoria

### Historial completo

Requieren historial completo o conservacion fuerte:

1. Payment.
2. PaymentEvent.
3. MembershipChange.
4. RoutineVersion.
5. CompletedTraining.
6. TrainingEntry.
7. AuditLog.
8. DomainEventRecord cuando se use para trazabilidad.
9. AIRequest y AISuggestion cuando influyan en decisiones relevantes.

### Versionado

Requieren versionado:

1. Routine.
2. RoutineVersion.
3. CommercialPlan cuando afecte membresias.
4. Role.
5. Permission.
6. OrganizationSetting.
7. Plantillas o politicas de notificacion futuras.
8. Politicas o prompts IA futuros.

### Registro de cambios

Requieren registro de cambios:

1. User.
2. UserOrganizationMembership.
3. Role.
4. Permission.
5. UserRoleAssignment.
6. Organization.
7. Member.
8. StaffMember.
9. Membership.
10. Payment.
11. Routine.
12. RoutineAssignment.
13. MediaFile.

### Soft Delete

Requieren eliminacion logica por defecto:

1. Organization.
2. Location.
3. User.
4. StaffMember.
5. Member.
6. Role.
7. CommercialPlan.
8. Membership.
9. Exercise.
10. Routine.
11. ScheduledActivity.
12. MediaFile.

### Auditoria obligatoria

Requieren auditoria obligatoria:

1. Cambios de permisos.
2. Cambios de roles.
3. Accesos o acciones cross-tenant.
4. Cambios en pagos confirmados.
5. Cambios de membresia.
6. Archivado o eliminacion de alumnos.
7. Cambios en rutinas asignadas.
8. Acciones de soporte.
9. Uso de IA sobre datos sensibles o decisiones relevantes.
10. Acceso a archivos sensibles.

## Rendimiento

### Estrategia de indices

No se definen indices especificos en esta fase.

Principios:

1. Las entidades tenant-aware necesitaran acceso eficiente por Organization.
2. Entidades de alto volumen necesitaran estrategias de busqueda por tenant, estado y tiempo.
3. Relaciones criticas necesitaran caminos de acceso predecibles.
4. Indices deben responder a consultas reales o previstas por flujos aprobados.
5. No se deben crear indices por intuicion sin validar impacto.

### Consultas frecuentes esperadas

1. Buscar alumno dentro de una organizacion.
2. Consultar estado de membresia de un alumno.
3. Consultar pagos pendientes o confirmados.
4. Listar rutinas asignadas a un alumno.
5. Registrar y consultar entrenamientos realizados.
6. Consultar agenda de una organizacion o sede.
7. Confirmar reservas y asistencias.
8. Consultar permisos efectivos de un usuario.
9. Obtener archivos asociados a una entidad.
10. Consultar auditoria de acciones sensibles.

### Relaciones criticas

1. Organization con Member.
2. User con Organization mediante UserOrganizationMembership.
3. User con Role mediante UserRoleAssignment.
4. Role con Permission mediante RolePermission.
5. Member con Membership.
6. Member con RoutineAssignment.
7. RoutineAssignment con CompletedTraining.
8. ScheduledActivity con Reservation.
9. Payment con Membership.
10. MediaAttachment con entidad propietaria.

### Datos de alto volumen

1. CompletedTraining.
2. TrainingEntry.
3. Attendance.
4. Reservation.
5. PaymentEvent.
6. Notification.
7. AuditLog.
8. DomainEventRecord.
9. MediaFile y MediaAttachment.
10. MetricSnapshot.

### Particiones futuras

No se definen particiones especificas.

Candidatos conceptuales:

1. Por organizacion para entidades tenant-aware de alto volumen.
2. Por tiempo para auditoria, eventos, entrenamientos, notificaciones y metricas.
3. Por estado para colas conceptuales o mensajes pendientes.
4. Por tipo de archivo para media si el volumen lo justifica.

## Escalabilidad

### Miles de organizaciones

El modelo soporta miles de organizaciones mediante:

1. Organization como tenant explicito.
2. Entidades tenant-aware.
3. Separacion de datos globales y datos por organizacion.
4. Relaciones que evitan mezcla cross-tenant.
5. Posibilidad futura de aislamiento hibrido para tenants grandes.

### Millones de alumnos

El modelo soporta millones de alumnos mediante:

1. Member como entidad tenant-aware.
2. Separacion entre User y Member.
3. Soft delete y archivado para preservar historial.
4. Relaciones especificas para membresias, entrenadores, pagos y rutinas.
5. Estrategias futuras de particion o archivado.

### Millones de entrenamientos

El modelo soporta millones de entrenamientos mediante:

1. CompletedTraining como entidad de alto volumen.
2. TrainingEntry separado para detalle granular.
3. Relacion con RoutineAssignment.
4. Posibilidad de particion por organizacion o tiempo.
5. Analitica derivada separada del dato operativo.

### Grandes volumenes de auditoria

El modelo soporta auditoria masiva mediante:

1. AuditLog separado de entidades operativas.
2. Conservacion append-only conceptual.
3. Posible particion futura por tiempo, organizacion o criticidad.
4. Retencion diferenciada.
5. Separacion entre auditoria y logging tecnico.

### Grandes volumenes de archivos

El modelo soporta archivos masivos mediante:

1. MediaFile como metadato y referencia externa.
2. MediaAttachment para asociaciones.
3. Separacion de almacenamiento fisico.
4. Estados de procesamiento.
5. Politicas de retencion y temporales.

## Consistencia

### Consistencia fuerte

Debe priorizarse consistencia fuerte cuando se afecte:

1. Identidad.
2. Organizaciones.
3. Permisos.
4. Roles.
5. Membresias activas.
6. Pagos confirmados.
7. Rutinas asignadas.
8. Historial de entrenamiento.
9. Auditoria de acciones sensibles.
10. Aislamiento multitenant.

Justificacion:

Estos datos pertenecen al Core o afectan acceso, seguridad, dinero, historial o confianza.

### Consistencia eventual

Puede aceptarse consistencia eventual cuando se trate de:

1. Notificaciones.
2. Analitica.
3. MetricSnapshot.
4. ReportRecord.
5. Procesamiento de archivos.
6. Publicacion de eventos.
7. Tareas IA no criticas.
8. Integraciones externas no bloqueantes.

Justificacion:

Estos procesos pueden ejecutarse asincronicamente sin bloquear tareas principales, siempre que sean observables, reintentables y no oculten errores importantes.

### Reglas de consistencia cruzada

1. Una Reservation no debe confirmarse contra una ScheduledActivity inexistente.
2. Una Membership activa debe referenciar Member y Organization validos.
3. Un Payment confirmado debe mantener trazabilidad.
4. Un UserRoleAssignment debe coincidir con Organization y Role validos.
5. Una RoutineAssignment debe preservar la version de rutina usada.
6. Un MediaAttachment debe respetar permisos de la entidad asociada.

## Retencion de datos

No se definen plazos legales especificos en esta fase.

### Historial

1. Historial de entrenamiento debe conservarse mientras sea necesario para continuidad del alumno y analitica.
2. Historial de membresias debe conservarse para trazabilidad operativa.
3. Historial de cambios de permisos debe conservarse por seguridad.

### Archivos

1. Archivos permanentes deben conservarse segun entidad propietaria y permisos.
2. Archivos temporales deben expirar.
3. Archivos sensibles deben tener politicas diferenciadas.
4. Eliminacion fisica debe evaluarse con seguridad, auditoria y cumplimiento.

### Auditoria

1. Auditoria sensible debe tener retencion fuerte.
2. Auditoria debe ser consultable para investigacion.
3. Auditoria no debe exponer informacion sensible innecesaria.
4. Purgas futuras deben documentarse.

### Entrenamientos

1. Entrenamientos realizados forman parte del historial del alumno.
2. Correcciones deben ser trazables.
3. Archivado de alumnos no debe borrar entrenamientos automaticamente.

### Pagos

1. Pagos confirmados y eventos de pago deben conservarse.
2. Reembolsos o cancelaciones deben registrarse como eventos, no como desaparicion silenciosa.
3. Informacion financiera debe minimizarse y protegerse.

### Notificaciones

1. Notificaciones pueden tener retencion diferenciada por tipo.
2. Fallos importantes deben conservarse para soporte.
3. Contenido sensible debe minimizarse.

### Registros eliminados

1. Soft delete debe preservar trazabilidad.
2. Eliminacion fisica debe reservarse para temporales, requerimientos legales o datos sin valor historico.
3. Eliminaciones relevantes deben auditarse.

## Catalogo de entidades persistentes

### Criticidad Alta

User:

Dominio: Identity.

Proposito: Identidad de acceso.

UserOrganizationMembership:

Dominio: Identity.

Proposito: Vinculo usuario-organizacion.

Organization:

Dominio: Organizations.

Proposito: Tenant principal.

Role:

Dominio: Access Control.

Proposito: Agrupar responsabilidades de acceso.

Permission:

Dominio: Access Control.

Proposito: Definir capacidades autorizables.

RolePermission:

Dominio: Access Control.

Proposito: Relacionar roles y permisos.

UserRoleAssignment:

Dominio: Access Control.

Proposito: Asignar roles a usuarios por organizacion.

Member:

Dominio: Members.

Proposito: Alumno dentro de una organizacion.

Membership:

Dominio: Commerce.

Proposito: Relacion comercial u operativa de acceso.

Payment:

Dominio: Payments.

Proposito: Estado financiero operativo.

PaymentEvent:

Dominio: Payments.

Proposito: Historial de pago.

Routine:

Dominio: Training.

Proposito: Plan de entrenamiento.

RoutineVersion:

Dominio: Training.

Proposito: Versionar rutinas.

RoutineAssignment:

Dominio: Training.

Proposito: Asignar rutina a alumno.

CompletedTraining:

Dominio: Training.

Proposito: Historial de entrenamiento.

AuditLog:

Dominio: Cross-domain.

Proposito: Auditoria de acciones sensibles.

### Criticidad Media

UserSession:

Dominio: Identity.

Proposito: Gestion conceptual de sesiones.

Location:

Dominio: Organizations.

Proposito: Sede o unidad operativa.

OrganizationSetting:

Dominio: Organizations.

Proposito: Configuracion organizacional.

StaffMember:

Dominio: Members.

Proposito: Persona operativa interna.

MemberStaffAssignment:

Dominio: Members.

Proposito: Relacion alumno-staff.

CommercialPlan:

Dominio: Commerce.

Proposito: Oferta comercial.

MembershipChange:

Dominio: Commerce.

Proposito: Historial de membresia.

Exercise:

Dominio: Training.

Proposito: Unidad de entrenamiento.

RoutineExercise:

Dominio: Training.

Proposito: Relacion rutina-ejercicio.

TrainingEntry:

Dominio: Training.

Proposito: Detalle de entrenamiento realizado.

ScheduledActivity:

Dominio: Scheduling.

Proposito: Clase, turno o sesion planificada.

Reservation:

Dominio: Scheduling.

Proposito: Reserva de alumno.

Attendance:

Dominio: Scheduling.

Proposito: Presencia o participacion.

MediaFile:

Dominio: Media.

Proposito: Metadatos y referencia de archivo.

MediaAttachment:

Dominio: Media.

Proposito: Asociar archivo con entidad.

DomainEventRecord:

Dominio: Cross-domain.

Proposito: Trazabilidad de eventos.

OutboxMessage:

Dominio: Cross-domain.

Proposito: Procesamiento asincrono confiable.

### Criticidad Baja

NutritionPlan:

Dominio: Nutrition.

Proposito: Plan nutricional conceptual futuro.

NutritionLog:

Dominio: Nutrition.

Proposito: Registro nutricional futuro.

Notification:

Dominio: Notifications.

Proposito: Comunicacion transaccional u operativa.

NotificationPreference:

Dominio: Notifications.

Proposito: Preferencias de comunicacion.

MetricDefinition:

Dominio: Analytics.

Proposito: Definicion de metrica.

MetricSnapshot:

Dominio: Analytics.

Proposito: Valor calculado de metrica.

ReportRecord:

Dominio: Analytics.

Proposito: Resultado de reporte.

AIRequest:

Dominio: AI.

Proposito: Solicitud de asistencia IA.

AISuggestion:

Dominio: AI.

Proposito: Resultado asistivo IA.

AIReview:

Dominio: AI.

Proposito: Revision humana de IA.

## Riesgos del modelo

### Riesgo 1: Mezcla accidental entre organizaciones

Causa:

Falta de tenant explicito o validaciones insuficientes en relaciones.

Impacto:

Critico. Compromete seguridad y confianza.

Mitigacion:

1. Organization explicito en entidades tenant-aware.
2. Validacion de relaciones dentro del mismo tenant.
3. Pruebas de aislamiento futuras.
4. Auditoria de accesos sensibles.

### Riesgo 2: Crecimiento excesivo de tablas historicas futuras

Causa:

AuditLog, CompletedTraining, TrainingEntry, Notification y DomainEventRecord pueden crecer rapidamente.

Impacto:

Alto. Puede afectar rendimiento y costos.

Mitigacion:

1. Retencion diferenciada.
2. Particiones futuras por tiempo o tenant.
3. Separacion de datos operativos y analiticos.
4. Archivado conceptual.

### Riesgo 3: Rutinas sin versionado suficiente

Causa:

Modificar rutinas asignadas sin preservar estado historico.

Impacto:

Alto. Rompe confianza, historial y trazabilidad del entrenamiento.

Mitigacion:

1. RoutineVersion.
2. RoutineAssignment vinculada a version asignada.
3. Auditoria de cambios relevantes.

### Riesgo 4: Modelo de permisos demasiado simple

Causa:

Roles y permisos no contemplan contexto, organizacion o alcance.

Impacto:

Alto. Puede generar accesos excesivos o bloqueos operativos.

Mitigacion:

1. UserRoleAssignment con organizacion y alcance.
2. RolePermission separado.
3. Auditoria obligatoria.
4. ADR futuro para modelo de permisos detallado.

### Riesgo 5: Sobre-normalizacion

Causa:

Dividir demasiado pronto conceptos que aun no tienen necesidad real.

Impacto:

Medio. Aumenta complejidad y dificulta consultas.

Mitigacion:

1. Mantener modelo logico claro.
2. Evitar detalles fisicos prematuros.
3. Validar con casos de uso futuros.
4. Documentar justificaciones.

### Riesgo 6: Desnormalizacion prematura

Causa:

Duplicar datos para rendimiento sin medicion.

Impacto:

Medio-alto. Riesgo de inconsistencia.

Mitigacion:

1. Priorizar integridad.
2. Usar datos derivados solo en Analytics.
3. Documentar cualquier duplicacion futura.
4. Medir antes de optimizar.

### Riesgo 7: Archivos sin trazabilidad

Causa:

Guardar referencias sin propietario, estado o permisos.

Impacto:

Medio-alto. Riesgo de exposicion y costos.

Mitigacion:

1. MediaFile con propietario conceptual.
2. MediaAttachment.
3. Estados de procesamiento.
4. Politicas de retencion.

### Riesgo 8: IA sin auditoria suficiente

Causa:

No registrar solicitudes, sugerencias y revisiones.

Impacto:

Medio-alto. Reduce explicabilidad y confianza.

Mitigacion:

1. AIRequest.
2. AISuggestion.
3. AIReview.
4. Auditoria en usos sensibles.

### Riesgo 9: Analitica mezclada con datos operativos

Causa:

Usar reportes o metricas como fuente primaria.

Impacto:

Medio. Puede generar decisiones incorrectas.

Mitigacion:

1. Separar MetricSnapshot y ReportRecord.
2. Mantener entidades operativas como fuente primaria.
3. Documentar calculos futuros.

### Riesgo 10: Compatibilidad futura insuficiente

Causa:

Cambios destructivos en entidades centrales sin versionado o migracion conceptual.

Impacto:

Alto. Puede dificultar evolucion durante anos.

Mitigacion:

1. Versionado donde corresponde.
2. Soft delete por defecto en entidades criticas.
3. Decisiones mediante ADR.
4. Planes de migracion antes de romper compatibilidad.

## Decisiones pendientes

1. Motor de base de datos.
2. Tipos de datos.
3. Nombres fisicos de tablas.
4. Nombres fisicos de columnas.
5. Indices concretos.
6. Particiones concretas.
7. Estrategia fisica de migraciones.
8. Politicas legales de retencion con plazos.
9. Cifrado especifico.
10. Modelo detallado de permisos.
11. Modelo definitivo de ejercicios globales vs ejercicios por organizacion.
12. Estrategia definitiva para identidad compartida entre organizaciones.
13. Proveedor de archivos.
14. Proveedor de IA.
15. Estrategia de reporting fisico.

Estas decisiones se posponen porque requieren fases posteriores, validacion tecnica, requisitos legales, patrones de consulta reales, seleccion de tecnologia o ADR especificos.

## Done de esta fase

Este documento se considera Done cuando:

1. Presenta modelo conceptual derivado del Modelo de Dominio.
2. Define modelo logico de entidades persistentes.
3. Describe responsabilidad, dominio e informacion de cada entidad persistente.
4. Define relaciones uno a uno, uno a muchos, muchos a muchos, opcionales y obligatorias.
5. Justifica entidades intermedias.
6. Define reglas generales de integridad.
7. Define estrategia multitenant del modelo de datos.
8. Define auditoria, historial, versionado y soft delete.
9. Define principios de rendimiento.
10. Define principios de escalabilidad.
11. Define principios de consistencia fuerte y eventual.
12. Define retencion conceptual de datos.
13. Crea catalogo de entidades persistentes.
14. Identifica riesgos del modelo y mitigaciones.
15. No escribe SQL.
16. No genera scripts de creacion.
17. No escribe migraciones.
18. No elige motor de base de datos.
19. No define tipos de datos especificos.
20. No implementa repositorios.
21. No escribe codigo.
22. No disena APIs.
23. No implementa logica de negocio.

## Pendiente de aprobacion

Antes de avanzar, este Modelo de Datos debe ser revisado y aprobado. No se debe continuar automaticamente con APIs, implementacion, migraciones ni ninguna otra fase.
