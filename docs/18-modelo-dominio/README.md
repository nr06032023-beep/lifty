# Modelo de Dominio

## Estado

Fase 4. Documento desarrollado para revision y aprobacion.

Este documento modela el negocio de Lifty antes de disenar base de datos, APIs o implementacion. No define tablas, columnas, SQL, endpoints, tecnologias, interfaces ni logica tecnica.

## Version del documento

Version: 0.1.

Ultima modificacion: 2026-07-01.

Historial de cambios:

1. 0.1 - Creacion inicial del Modelo de Dominio.

## Fuente rectora

Este documento se basa en:

1. Project Bible.
2. Prompt Maestro.
3. Arquitectura General del Sistema aprobada.

La arquitectura aprobada define una plataforma SaaS multitenant, organizada como Modular Monolith preparado para evolucion hibrida, con dominios claros, bajo acoplamiento, alta cohesion, seguridad desde el diseno y proteccion del Core.

## Objetivo

Definir el dominio del negocio de Lifty de forma clara, desacoplada y preparada para escalar.

El modelo debe representar como funciona una plataforma para gimnasios, entrenadores, staff y alumnos sin convertir todavia este conocimiento en base de datos, APIs ni implementacion.

## Principios del modelo de dominio

1. El dominio debe proteger el Core: usuarios, organizaciones, permisos, rutinas, historial y seguridad.
2. Cada concepto debe tener una unica definicion oficial.
3. Cada entidad debe tener responsabilidad clara.
4. Las relaciones deben ser conceptuales, no fisicas.
5. Las reglas de negocio deben diferenciarse de decisiones tecnicas.
6. Los dominios deben tener alta cohesion y bajo acoplamiento.
7. El modelo debe poder evolucionar sin romper la identidad de Lifty.
8. La IA, si aparece en el dominio, debe ser asistiva, opcional, explicable y auditable.
9. Los datos sensibles deben tratarse con minimo privilegio.
10. Los supuestos deben quedar visibles.

## Supuestos de esta fase

1. Una organizacion deportiva representa el tenant principal del sistema.
2. Un usuario puede pertenecer a una o varias organizaciones.
3. Una persona puede ser usuario autenticado, miembro/alumno, staff o varias de estas cosas segun contexto.
4. El termino alumno se usara como nombre operativo principal para la persona que recibe servicios deportivos, aunque en algunos negocios pueda llamarse socio, cliente o deportista.
5. La membresia representa una relacion comercial u operativa activa o historica entre alumno y organizacion.
6. Las rutinas y su historial forman parte del Core y deben conservar trazabilidad.
7. Los pagos y reservas pueden existir como dominios separados aunque su profundidad se validara en fases posteriores.
8. Nutrition se mantiene como dominio candidato por estar en la arquitectura aprobada, pero su alcance debera validarse legal y funcionalmente.
9. La cardinalidad indicada en este documento es conceptual y no implica modelo fisico.
10. Todo supuesto queda pendiente de validacion con discovery de producto y fases posteriores.

## Dominios principales

### Identity

Objetivo:

Gestionar la identidad de quienes interactuan con Lifty y establecer la base para autenticacion, sesiones y asociacion con organizaciones.

Responsabilidades:

1. Representar usuarios.
2. Gestionar identidad autenticable.
3. Relacionar usuarios con organizaciones.
4. Servir como base para permisos.
5. Mantener estados generales de acceso.

Alcance:

1. Usuario.
2. Sesion conceptual.
3. Identidad externa futura, si existe.
4. Asociacion de usuario con organizacion.

Informacion que administra:

1. Identidad del usuario.
2. Estado de acceso.
3. Vinculos de usuario con organizaciones.
4. Senales necesarias para autenticacion y seguridad.

Fuera de su responsabilidad:

1. Definir reglas comerciales.
2. Gestionar membresias.
3. Crear rutinas.
4. Procesar pagos.
5. Decidir permisos especificos de cada dominio sin contexto.

### Organizations

Objetivo:

Representar organizaciones deportivas como unidad central de operacion y tenancy.

Responsabilidades:

1. Gestionar organizaciones deportivas.
2. Definir contexto de tenant.
3. Representar sedes o unidades operativas cuando corresponda.
4. Mantener configuraciones organizacionales conceptuales.
5. Relacionar staff, alumnos y operaciones con una organizacion.

Alcance:

1. Organizacion.
2. Sede o ubicacion operativa.
3. Relacion de staff con organizacion.
4. Contexto multitenant.

Informacion que administra:

1. Identidad organizacional.
2. Estado de la organizacion.
3. Estructura operativa.
4. Configuraciones conceptuales.

Fuera de su responsabilidad:

1. Procesar pagos.
2. Gestionar detalle de rutinas.
3. Ejecutar notificaciones.
4. Almacenar archivos fuera de referencias conceptuales.

### Access Control

Objetivo:

Proteger acciones, informacion y responsabilidades mediante roles, permisos y alcance de acceso.

Responsabilidades:

1. Definir roles conceptuales.
2. Asociar permisos a usuarios dentro de organizaciones.
3. Restringir acciones sensibles.
4. Proteger informacion por tenant y contexto.
5. Auditar cambios relevantes de acceso.

Alcance:

1. Rol.
2. Permiso.
3. Asignacion de rol.
4. Alcance de acceso.

Informacion que administra:

1. Que puede hacer un usuario.
2. Donde puede hacerlo.
3. Sobre que organizacion o contexto aplica.
4. Historial conceptual de cambios sensibles.

Fuera de su responsabilidad:

1. Autenticar credenciales.
2. Definir reglas comerciales internas de cada dominio.
3. Reemplazar validaciones especificas de negocio.

### Members

Objetivo:

Representar a las personas atendidas por una organizacion deportiva y su relacion operativa con ella.

Responsabilidades:

1. Gestionar alumnos, socios o clientes.
2. Mantener estado de relacion con la organizacion.
3. Relacionar alumnos con membresias, rutinas, reservas, pagos e historial.
4. Servir como punto de referencia para atencion y seguimiento.

Alcance:

1. Alumno.
2. Perfil operativo del alumno.
3. Relacion alumno-organizacion.
4. Estado general del alumno.

Informacion que administra:

1. Identidad operativa del alumno.
2. Estado de vinculacion con la organizacion.
3. Referencias a actividades, rutinas, membresias y pagos.

Fuera de su responsabilidad:

1. Autenticar usuarios.
2. Definir rutinas.
3. Procesar pagos.
4. Gestionar clases o turnos.

### Training

Objetivo:

Representar planificacion, asignacion, ejecucion e historial de entrenamiento.

Responsabilidades:

1. Gestionar rutinas.
2. Gestionar ejercicios como conceptos de entrenamiento.
3. Asignar rutinas a alumnos.
4. Registrar progreso y completitud.
5. Preservar historial de entrenamiento.

Alcance:

1. Rutina.
2. Ejercicio.
3. Bloque de entrenamiento conceptual.
4. Asignacion de rutina.
5. Entrenamiento realizado.
6. Historial de entrenamiento.

Informacion que administra:

1. Estructura conceptual de rutinas.
2. Relacion entre entrenador, alumno y rutina.
3. Estado de asignaciones.
4. Historial de ejecucion.

Fuera de su responsabilidad:

1. Diagnosticar condiciones medicas.
2. Reemplazar criterio del entrenador.
3. Procesar pagos.
4. Gestionar identidad.

### Nutrition

Objetivo:

Representar informacion nutricional futura cuando el producto la habilite, manteniendo limites claros y evitando decisiones medicas no autorizadas.

Responsabilidades:

1. Modelar pautas nutricionales no medicas si se validan.
2. Relacionar informacion nutricional con alumnos.
3. Mantener seguimiento conceptual cuando corresponda.

Alcance:

1. Plan nutricional conceptual.
2. Registro nutricional futuro.
3. Recomendaciones asistivas no medicas, si son aprobadas.

Informacion que administra:

1. Informacion nutricional operativa permitida.
2. Relacion con alumno.
3. Historial nutricional si se habilita.

Fuera de su responsabilidad:

1. Diagnosticar.
2. Prescribir tratamientos.
3. Sustituir profesionales de salud.
4. Tomar decisiones irreversibles.

### Scheduling

Objetivo:

Representar agenda, disponibilidad, clases, turnos y reservas.

Responsabilidades:

1. Gestionar actividades programadas.
2. Representar clases, turnos o sesiones.
3. Gestionar reservas.
4. Controlar capacidad conceptual.
5. Relacionar alumnos, entrenadores, sedes y horarios.

Alcance:

1. Actividad programada.
2. Turno.
3. Clase.
4. Reserva.
5. Asistencia.

Informacion que administra:

1. Horarios.
2. Cupos.
3. Reservas.
4. Estados de asistencia.

Fuera de su responsabilidad:

1. Procesar pagos.
2. Definir rutinas.
3. Gestionar identidad.
4. Enviar notificaciones por si mismo.

### Commerce

Objetivo:

Representar la oferta comercial de la organizacion deportiva.

Responsabilidades:

1. Gestionar planes.
2. Gestionar productos o servicios vendibles.
3. Representar condiciones comerciales.
4. Relacionar membresias con ofertas.

Alcance:

1. Plan comercial.
2. Producto o servicio.
3. Membresia como relacion comercial.
4. Promocion conceptual futura.

Informacion que administra:

1. Que vende la organizacion.
2. Condiciones generales de acceso.
3. Relacion entre oferta y membresia.

Fuera de su responsabilidad:

1. Ejecutar pagos.
2. Conciliar cobros.
3. Definir identidad.
4. Gestionar entrenamiento.

### Payments

Objetivo:

Representar cobros, pagos, estados financieros operativos y su trazabilidad.

Responsabilidades:

1. Gestionar pagos conceptuales.
2. Mantener estado de cobro.
3. Relacionar pagos con membresias, alumnos y organizacion.
4. Registrar eventos financieros relevantes.
5. Preparar integracion futura con proveedores.

Alcance:

1. Pago.
2. Cobro.
3. Estado de pago.
4. Historial financiero operativo.

Informacion que administra:

1. Obligaciones de pago.
2. Confirmaciones.
3. Fallos.
4. Reembolsos conceptuales si se habilitan.

Fuera de su responsabilidad:

1. Definir planes comerciales completos.
2. Almacenar credenciales sensibles sin controles especializados.
3. Gestionar permisos generales.

### Notifications

Objetivo:

Representar comunicaciones operativas y transaccionales originadas por eventos del negocio.

Responsabilidades:

1. Gestionar solicitudes de notificacion.
2. Representar preferencias de comunicacion futuras.
3. Mantener estado conceptual de envio.
4. Evitar bloqueo de flujos principales.

Alcance:

1. Notificacion.
2. Canal de comunicacion.
3. Plantilla conceptual.
4. Preferencia de contacto.

Informacion que administra:

1. Que se debe comunicar.
2. A quien se debe comunicar.
3. Por que canal.
4. Estado conceptual de la comunicacion.

Fuera de su responsabilidad:

1. Decidir la regla de negocio que origina una notificacion.
2. Ignorar permisos o consentimiento.
3. Resolver pagos, rutinas o reservas.

### Media

Objetivo:

Representar archivos y medios asociados a entidades del dominio.

Responsabilidades:

1. Gestionar referencias conceptuales a archivos.
2. Mantener metadatos de media.
3. Relacionar archivos con entidades propietarias.
4. Proteger acceso segun permisos.
5. Diferenciar archivos permanentes y temporales.

Alcance:

1. Archivo.
2. Imagen.
3. Video.
4. Documento.
5. Archivo temporal.

Informacion que administra:

1. Propiedad conceptual del archivo.
2. Tipo de archivo.
3. Estado de procesamiento.
4. Politica conceptual de acceso.

Fuera de su responsabilidad:

1. Definir el contenido de rutinas.
2. Decidir permisos de negocio sin consultar contexto.
3. Guardar datos transaccionales principales.

### Analytics

Objetivo:

Representar informacion derivada para entender operacion, uso, rendimiento y calidad del producto.

Responsabilidades:

1. Definir indicadores conceptuales.
2. Consumir eventos del negocio.
3. Generar reportes y metricas futuras.
4. Ayudar a medir si Lifty mejora la operacion.

Alcance:

1. Metrica.
2. Indicador.
3. Reporte.
4. Agregado analitico conceptual.

Informacion que administra:

1. Datos derivados.
2. Tendencias.
3. Mediciones de operacion.
4. Mediciones de experiencia cuando corresponda.

Fuera de su responsabilidad:

1. Ser fuente primaria de datos operativos.
2. Modificar el Core.
3. Mezclar datos entre tenants sin autorizacion.

### AI

Objetivo:

Representar capacidades asistivas de inteligencia artificial dentro de limites seguros, explicables y auditables.

Responsabilidades:

1. Gestionar solicitudes de asistencia IA.
2. Representar sugerencias o resultados generados.
3. Exigir explicabilidad.
4. Respetar permisos y contexto.
5. Mantener supervision humana en acciones relevantes.

Alcance:

1. Solicitud IA.
2. Sugerencia IA.
3. Explicacion IA.
4. Revision humana.
5. Evento de uso IA.

Informacion que administra:

1. Proposito de una asistencia.
2. Contexto permitido.
3. Resultado generado.
4. Estado de revision.

Fuera de su responsabilidad:

1. Tomar decisiones irreversibles.
2. Reemplazar al entrenador.
3. Diagnosticar.
4. Saltarse permisos.

## Entidades principales

### Usuario

Descripcion:

Persona autenticable que puede acceder a Lifty.

Proposito:

Representar identidad de acceso al sistema.

Responsabilidades:

1. Identificar a quien ingresa.
2. Mantener relacion con una o varias organizaciones.
3. Servir como sujeto de permisos.
4. Participar en auditoria de acciones.

Relaciones:

1. Puede pertenecer a muchas organizaciones.
2. Puede tener multiples roles segun organizacion.
3. Puede estar vinculado a un staff member.
4. Puede estar vinculado a un alumno si el alumno tiene acceso.

Reglas generales:

1. Un usuario debe estar correctamente identificado.
2. Un usuario no debe acceder a organizaciones sin vinculo autorizado.
3. Un usuario puede tener distinto nivel de acceso por organizacion.

Ciclo de vida:

1. Invitado o creado.
2. Activo.
3. Suspendido.
4. Desvinculado de una organizacion.
5. Desactivado.

### Organizacion

Descripcion:

Entidad deportiva que opera dentro de Lifty como tenant conceptual.

Proposito:

Delimitar contexto operativo, datos, permisos y configuracion.

Responsabilidades:

1. Representar gimnasio, entrenador, centro deportivo, estudio o club.
2. Agrupar staff, alumnos, rutinas, pagos, reservas y configuraciones.
3. Actuar como limite principal de aislamiento.

Relaciones:

1. Tiene usuarios vinculados.
2. Tiene staff.
3. Tiene alumnos.
4. Puede tener sedes.
5. Tiene planes, pagos, rutinas y actividades.

Reglas generales:

1. Toda informacion operativa debe pertenecer a una organizacion cuando aplique.
2. No debe haber mezcla accidental entre organizaciones.
3. Una organizacion puede estar activa, suspendida o cerrada.

Ciclo de vida:

1. Creada.
2. En configuracion.
3. Activa.
4. Suspendida.
5. Cerrada.

### Sede

Descripcion:

Ubicacion o unidad operativa de una organizacion.

Proposito:

Representar donde ocurren actividades, clases o atencion.

Responsabilidades:

1. Agrupar actividades por ubicacion.
2. Relacionar staff, horarios y capacidad.
3. Permitir operacion de organizaciones con multiples espacios.

Relaciones:

1. Pertenece a una organizacion.
2. Puede tener actividades programadas.
3. Puede estar asociada a reservas y asistencia.

Reglas generales:

1. Una sede no existe fuera de una organizacion.
2. Una organizacion puede operar sin sedes explicitas si su modelo es simple.

Ciclo de vida:

1. Creada.
2. Activa.
3. Inactiva.
4. Cerrada.

### Rol

Descripcion:

Conjunto conceptual de responsabilidades y permisos.

Proposito:

Expresar que puede hacer una persona dentro de una organizacion.

Responsabilidades:

1. Agrupar permisos.
2. Facilitar administracion de acceso.
3. Representar responsabilidades operativas.

Relaciones:

1. Se asigna a usuarios dentro de una organizacion.
2. Contiene permisos.
3. Puede tener alcance por sede o area futura.

Reglas generales:

1. Un rol debe tener proposito claro.
2. Un rol no debe otorgar mas acceso que el necesario.
3. Cambios de rol sensibles deben auditarse.

Ciclo de vida:

1. Definido.
2. Activo.
3. Modificado.
4. Retirado.

### Permiso

Descripcion:

Capacidad autorizada para realizar una accion o acceder a informacion.

Proposito:

Proteger acciones, datos y responsabilidades.

Responsabilidades:

1. Definir acceso granular.
2. Proteger el Core.
3. Evitar acciones no autorizadas.

Relaciones:

1. Pertenece a roles o asignaciones especificas.
2. Aplica sobre dominios, acciones o contextos.
3. Se evalua junto con usuario y organizacion.

Reglas generales:

1. Todo permiso debe tener significado claro.
2. Permisos sensibles requieren auditoria.
3. El acceso por defecto debe ser minimo.

Ciclo de vida:

1. Definido.
2. Asignado.
3. Revocado.
4. Auditado.

### Staff Member

Descripcion:

Persona que trabaja o colabora en una organizacion deportiva.

Proposito:

Representar operadores internos como propietarios, administradores, recepcionistas, entrenadores y soporte.

Responsabilidades:

1. Ejecutar tareas operativas.
2. Atender alumnos.
3. Gestionar actividades segun permisos.
4. Participar en acciones auditables.

Relaciones:

1. Pertenece a una organizacion.
2. Puede estar vinculado a un usuario.
3. Puede tener roles.
4. Puede ser entrenador de alumnos o actividades.

Reglas generales:

1. Todo staff member debe operar dentro de una organizacion.
2. Sus acciones deben limitarse por permisos.
3. Un staff member puede tener mas de un rol.

Ciclo de vida:

1. Invitado o registrado.
2. Activo.
3. Suspendido.
4. Desvinculado.

### Alumno

Descripcion:

Persona que recibe servicios deportivos de una organizacion.

Proposito:

Representar cliente, socio, deportista o alumno dentro de la operacion.

Responsabilidades:

1. Mantener relacion operativa con la organizacion.
2. Recibir rutinas, reservas, membresias y seguimiento.
3. Participar en historial de entrenamiento y asistencia.

Relaciones:

1. Pertenece a una organizacion.
2. Puede estar vinculado a un usuario.
3. Puede tener membresias.
4. Puede tener rutinas asignadas.
5. Puede tener pagos.
6. Puede tener reservas y asistencias.
7. Puede tener entrenador asignado.

Reglas generales:

1. Un alumno debe pertenecer a una organizacion.
2. Un alumno puede estar activo aunque no tenga usuario autenticado.
3. La informacion del alumno debe protegerse por permisos.
4. El historial relevante debe preservarse.

Ciclo de vida:

1. Prospecto.
2. Registrado.
3. Activo.
4. Pausado.
5. Inactivo.
6. Archivado.

### Membresia

Descripcion:

Relacion comercial u operativa entre un alumno y una organizacion.

Proposito:

Representar acceso, vigencia o condicion de servicio.

Responsabilidades:

1. Asociar alumno con plan comercial.
2. Representar estado de acceso.
3. Relacionarse con pagos y vencimientos.
4. Ayudar a determinar si el alumno puede acceder a servicios.

Relaciones:

1. Pertenece a un alumno.
2. Pertenece a una organizacion.
3. Puede estar asociada a un plan comercial.
4. Puede tener pagos relacionados.
5. Puede habilitar reservas o actividades.

Reglas generales:

1. Una membresia debe tener estado claro.
2. Una membresia vencida puede limitar acceso segun reglas de la organizacion.
3. Cambios relevantes deben quedar en historial.

Ciclo de vida:

1. Pendiente.
2. Activa.
3. Pausada.
4. Vencida.
5. Cancelada.
6. Finalizada.

### Plan Comercial

Descripcion:

Oferta de servicios que una organizacion vende o asigna.

Proposito:

Representar condiciones comerciales generales.

Responsabilidades:

1. Definir que acceso o servicio se ofrece.
2. Relacionarse con membresias.
3. Servir como base para cobros.

Relaciones:

1. Pertenece a una organizacion.
2. Puede tener muchas membresias.
3. Puede relacionarse con pagos.

Reglas generales:

1. Un plan comercial debe pertenecer a una organizacion.
2. Cambios en un plan no deberian romper membresias historicas sin una regla explicita.
3. Un plan puede estar activo o inactivo.

Ciclo de vida:

1. Borrador.
2. Activo.
3. Inactivo.
4. Archivado.

### Pago

Descripcion:

Registro conceptual de una obligacion, intento o confirmacion de cobro.

Proposito:

Representar el estado financiero operativo vinculado a alumno, membresia u organizacion.

Responsabilidades:

1. Indicar si un cobro esta pendiente, confirmado o fallido.
2. Relacionarse con membresias y alumnos.
3. Mantener trazabilidad financiera operativa.

Relaciones:

1. Pertenece a una organizacion.
2. Puede pertenecer a un alumno.
3. Puede estar asociado a una membresia.
4. Puede tener eventos de pago.

Reglas generales:

1. Un pago confirmado no debe cambiarse silenciosamente.
2. Un pago fallido debe poder registrarse y revisarse.
3. La informacion financiera debe protegerse por permisos.

Ciclo de vida:

1. Pendiente.
2. En proceso.
3. Confirmado.
4. Fallido.
5. Cancelado.
6. Reembolsado.

### Ejercicio

Descripcion:

Actividad fisica individual que puede formar parte de una rutina.

Proposito:

Servir como unidad conceptual de entrenamiento.

Responsabilidades:

1. Representar movimientos o actividades.
2. Formar parte de rutinas.
3. Relacionarse con media explicativa si corresponde.

Relaciones:

1. Puede pertenecer a una biblioteca organizacional o global futura.
2. Puede estar incluido en rutinas.
3. Puede tener archivos asociados.

Reglas generales:

1. Un ejercicio debe tener significado claro para el entrenador.
2. Un ejercicio puede evolucionar sin romper rutinas historicas.
3. Un ejercicio no debe implicar prescripcion medica.

Ciclo de vida:

1. Creado.
2. Activo.
3. Revisado.
4. Archivado.

### Rutina

Descripcion:

Plan estructurado de entrenamiento.

Proposito:

Organizar ejercicios, objetivos y progresion para alumnos.

Responsabilidades:

1. Representar estructura de entrenamiento.
2. Ser asignable a alumnos.
3. Mantener version conceptual o historial cuando cambie.
4. Preservar contexto de entrenamiento.

Relaciones:

1. Pertenece a una organizacion.
2. Puede ser creada por un entrenador.
3. Contiene ejercicios o bloques conceptuales.
4. Puede tener asignaciones a alumnos.
5. Puede generar historial de entrenamiento.

Reglas generales:

1. Una rutina asignada no debe perder trazabilidad al modificarse.
2. Una rutina debe preservar historial relevante.
3. La IA no puede reemplazar la aprobacion del entrenador en decisiones relevantes.

Ciclo de vida:

1. Borrador.
2. Activa.
3. Asignada.
4. Pausada.
5. Finalizada.
6. Archivada.

### Asignacion de Rutina

Descripcion:

Vinculo entre una rutina y un alumno.

Proposito:

Representar que un alumno debe seguir una rutina determinada bajo contexto de una organizacion.

Responsabilidades:

1. Asociar rutina con alumno.
2. Definir estado operativo de la asignacion.
3. Relacionar entrenador, alumno y progreso.

Relaciones:

1. Pertenece a una rutina.
2. Pertenece a un alumno.
3. Puede tener entrenador responsable.
4. Genera entrenamientos realizados.

Reglas generales:

1. Una asignacion debe tener estado claro.
2. No debe existir fuera del contexto de organizacion.
3. Debe preservar historial aunque la rutina base cambie.

Ciclo de vida:

1. Programada.
2. Activa.
3. Pausada.
4. Completada.
5. Cancelada.

### Entrenamiento Realizado

Descripcion:

Registro conceptual de una sesion o ejecucion de entrenamiento.

Proposito:

Preservar historial de actividad, progreso y cumplimiento.

Responsabilidades:

1. Registrar que un alumno completo o inicio una sesion.
2. Relacionarse con asignacion de rutina.
3. Alimentar historial y analitica.

Relaciones:

1. Pertenece a un alumno.
2. Pertenece a una organizacion.
3. Puede relacionarse con una asignacion de rutina.
4. Puede generar eventos de progreso.

Reglas generales:

1. El historial de entrenamiento no debe perderse.
2. Correcciones deben ser trazables cuando correspondan.
3. Informacion sensible debe protegerse.

Ciclo de vida:

1. Iniciado.
2. En progreso.
3. Completado.
4. Omitido.
5. Cancelado.

### Actividad Programada

Descripcion:

Clase, turno, sesion o evento deportivo planificado.

Proposito:

Representar actividades que ocurren en un horario y contexto.

Responsabilidades:

1. Definir actividad planificada.
2. Relacionar entrenador, sede, cupo y alumnos.
3. Permitir reservas y asistencia.

Relaciones:

1. Pertenece a una organizacion.
2. Puede pertenecer a una sede.
3. Puede tener entrenador responsable.
4. Puede tener reservas.
5. Puede generar asistencias.

Reglas generales:

1. Una actividad debe tener estado.
2. La capacidad debe respetarse cuando aplique.
3. Cancelaciones deben comunicarse si corresponde.

Ciclo de vida:

1. Programada.
2. Abierta.
3. Completa.
4. En curso.
5. Finalizada.
6. Cancelada.

### Reserva

Descripcion:

Intencion o confirmacion de un alumno para participar en una actividad programada.

Proposito:

Controlar cupos, asistencia esperada y participacion.

Responsabilidades:

1. Vincular alumno con actividad.
2. Mantener estado de reserva.
3. Servir como base para asistencia o notificaciones.

Relaciones:

1. Pertenece a un alumno.
2. Pertenece a una actividad programada.
3. Puede relacionarse con membresia.

Reglas generales:

1. No debe exceder cupo si el cupo aplica.
2. Una reserva cancelada no debe contar como asistencia.
3. Reglas de cancelacion pueden variar por organizacion.

Ciclo de vida:

1. Solicitada.
2. Confirmada.
3. En lista de espera.
4. Cancelada.
5. Expirada.
6. Convertida en asistencia.

### Asistencia

Descripcion:

Registro conceptual de presencia o participacion.

Proposito:

Medir actividad real y alimentar operacion, historial y analitica.

Responsabilidades:

1. Registrar presencia.
2. Relacionar alumno con actividad o acceso.
3. Alimentar metricas de uso.

Relaciones:

1. Pertenece a un alumno.
2. Pertenece a una organizacion.
3. Puede relacionarse con una reserva o actividad.

Reglas generales:

1. Debe registrarse con contexto.
2. Correcciones deben ser trazables cuando corresponda.
3. Puede afectar reportes y membresia segun reglas futuras.

Ciclo de vida:

1. Registrada.
2. Confirmada.
3. Corregida.
4. Anulada.

### Notificacion

Descripcion:

Comunicacion generada por el sistema o por una accion operativa.

Proposito:

Informar eventos relevantes a usuarios, staff o alumnos.

Responsabilidades:

1. Representar mensaje a enviar.
2. Mantener estado conceptual de envio.
3. Respetar preferencias, permisos y contexto.

Relaciones:

1. Pertenece a una organizacion cuando aplique.
2. Tiene destinatario.
3. Puede originarse en eventos de dominio.
4. Puede usar canales externos.

Reglas generales:

1. No debe enviar informacion sin autorizacion.
2. Debe evitar duplicados innecesarios.
3. Fallos de envio no deben bloquear flujos principales salvo excepcion justificada.

Ciclo de vida:

1. Solicitada.
2. Programada.
3. Enviada.
4. Fallida.
5. Cancelada.

### Archivo

Descripcion:

Referencia conceptual a imagen, video, documento o temporal.

Proposito:

Asociar media con entidades del dominio sin mezclar archivos con datos transaccionales.

Responsabilidades:

1. Representar propiedad conceptual.
2. Controlar estado de procesamiento.
3. Respetar permisos de acceso.
4. Diferenciar tipos de media.

Relaciones:

1. Pertenece a una organizacion cuando aplique.
2. Puede asociarse a usuario, alumno, ejercicio, rutina, pago u otra entidad.
3. Puede generar eventos de procesamiento.

Reglas generales:

1. Un archivo no debe exponerse sin autorizacion.
2. Temporales deben expirar.
3. Archivos sensibles requieren controles adicionales.

Ciclo de vida:

1. Cargado.
2. En procesamiento.
3. Disponible.
4. Rechazado.
5. Archivado.
6. Eliminado.

### Registro de Auditoria

Descripcion:

Registro conceptual de accion relevante realizada en el sistema.

Proposito:

Permitir trazabilidad, investigacion y confianza.

Responsabilidades:

1. Registrar acciones sensibles.
2. Asociar actor, contexto y cambio conceptual.
3. Proteger integridad historica.

Relaciones:

1. Puede referenciar usuario actor.
2. Puede referenciar organizacion.
3. Puede referenciar entidad afectada.

Reglas generales:

1. No debe poder modificarse libremente.
2. Debe proteger datos sensibles.
3. Debe existir para cambios de permisos y acciones criticas.

Ciclo de vida:

1. Generado.
2. Conservado.
3. Consultado.
4. Retenido o purgado segun politica futura.

### Evento de Dominio

Descripcion:

Hecho relevante que ya ocurrio en el negocio.

Proposito:

Comunicar cambios importantes sin acoplar dominios.

Responsabilidades:

1. Representar hechos.
2. Activar procesos secundarios.
3. Alimentar notificaciones, analitica o auditoria.

Relaciones:

1. Pertenece a un dominio origen.
2. Puede ser consumido por otros dominios.
3. Puede relacionarse con auditoria.

Reglas generales:

1. Debe nombrar algo que ya ocurrio.
2. No debe exponer detalles tecnicos.
3. No debe contener informacion sensible innecesaria.

Ciclo de vida:

1. Producido.
2. Publicado conceptualmente.
3. Consumido.
4. Fallido o reprocesado conceptualmente.

### Solicitud IA

Descripcion:

Pedido de asistencia a capacidades de inteligencia artificial.

Proposito:

Representar interaccion asistiva con IA bajo control humano.

Responsabilidades:

1. Registrar proposito de asistencia.
2. Mantener contexto permitido.
3. Relacionarse con sugerencias.
4. Respetar permisos.

Relaciones:

1. Tiene usuario solicitante.
2. Pertenece a una organizacion cuando aplique.
3. Puede referenciar alumno, rutina, analitica u otra entidad.
4. Puede generar sugerencia IA.

Reglas generales:

1. Debe ser opcional.
2. Debe respetar permisos.
3. No debe ejecutar acciones irreversibles.
4. Debe poder explicarse cuando influya en decisiones.

Ciclo de vida:

1. Solicitada.
2. Procesada.
3. Respondida.
4. Revisada.
5. Descartada.

### Sugerencia IA

Descripcion:

Resultado asistivo generado por IA para revision humana.

Proposito:

Aumentar productividad sin reemplazar responsabilidad humana.

Responsabilidades:

1. Presentar recomendacion, resumen o explicacion.
2. Indicar limites o incertidumbre.
3. Requerir confirmacion humana cuando aplique.

Relaciones:

1. Proviene de una solicitud IA.
2. Puede referenciar entidades del dominio.
3. Puede ser aceptada, modificada o rechazada por una persona autorizada.

Reglas generales:

1. No debe tomar decisiones irreversibles.
2. No debe reemplazar al entrenador.
3. Debe ser explicable.
4. Debe respetar contexto y permisos.

Ciclo de vida:

1. Generada.
2. Presentada.
3. Aceptada.
4. Modificada.
5. Rechazada.
6. Expirada.

## Relaciones conceptuales

### Organizacion y Usuario

Una organizacion puede tener muchos usuarios vinculados.

Un usuario puede pertenecer a muchas organizaciones.

La relacion entre usuario y organizacion debe tener roles, permisos y estado. Esta relacion es central para el modelo multitenant.

### Organizacion y Alumno

Una organizacion puede tener muchos alumnos.

Un alumno pertenece operativamente a una organizacion. Si la misma persona asiste a dos organizaciones, la relacion debe tratarse con cuidado conceptual para no mezclar datos entre tenants.

### Usuario y Alumno

Un alumno puede existir sin usuario autenticado.

Un alumno puede vincularse a un usuario si se habilita acceso de alumno a la plataforma.

Un usuario puede representar tambien a un alumno dentro de una organizacion.

### Staff y Usuario

Un staff member puede estar vinculado a un usuario para operar dentro del sistema.

Un usuario puede representar staff en una o varias organizaciones.

Las acciones del staff deben limitarse por roles y permisos.

### Rol, Permiso y Usuario

Un rol agrupa permisos.

Un usuario recibe roles dentro del contexto de una organizacion.

Los permisos pueden requerir alcance adicional, como organizacion, sede o dominio.

### Alumno y Membresia

Un alumno puede tener una o varias membresias a lo largo del tiempo.

Una membresia pertenece a un alumno y a una organizacion.

La membresia puede determinar acceso a servicios, reservas o beneficios segun reglas futuras.

### Membresia, Plan Comercial y Pago

Un plan comercial puede originar muchas membresias.

Una membresia puede tener pagos asociados.

Un pago puede estar asociado a una membresia, alumno y organizacion.

El estado de pago puede afectar el estado operativo de la membresia.

### Alumno, Rutina y Asignacion de Rutina

Una rutina puede asignarse a muchos alumnos.

Un alumno puede tener muchas asignaciones de rutina a lo largo del tiempo.

La asignacion de rutina preserva el vinculo entre alumno, rutina, entrenador y estado.

### Rutina, Ejercicio e Historial

Una rutina puede contener multiples ejercicios o bloques conceptuales.

Un ejercicio puede aparecer en muchas rutinas.

El historial debe conservar lo que el alumno realizo, incluso si la rutina cambia luego.

### Alumno y Entrenamiento Realizado

Un alumno puede tener muchos entrenamientos realizados.

Un entrenamiento realizado puede estar asociado a una asignacion de rutina.

El entrenamiento realizado alimenta historial y analitica.

### Actividad Programada, Reserva y Asistencia

Una actividad programada puede tener muchas reservas.

Una reserva pertenece a un alumno y a una actividad.

Una asistencia puede originarse desde una reserva o registrarse directamente segun reglas futuras.

### Notificaciones y Eventos

Una notificacion puede originarse por un evento de dominio.

Un evento puede generar cero, una o muchas notificaciones.

Notificaciones no deben decidir reglas de negocio; solo comunican segun reglas de origen y preferencias.

### Archivos y Entidades

Un archivo puede asociarse a distintas entidades del dominio.

La entidad asociada conserva la regla de negocio.

Media administra referencia, estado, tipo y acceso conceptual.

### Auditoria y Acciones

Acciones sensibles deben generar registros de auditoria.

La auditoria puede referenciar usuario actor, organizacion, entidad afectada y tipo de accion.

Los registros de auditoria deben preservar integridad.

### IA y Entidades del Dominio

La IA puede asistir sobre entidades existentes, como rutinas, alumnos, analitica o comunicaciones.

La IA no debe convertirse en autoridad del dominio.

Toda sugerencia relevante debe poder ser revisada por una persona autorizada.

## Roles del sistema

### Superadministrador

Responsabilidades:

1. Operar la plataforma a nivel global.
2. Gestionar soporte avanzado.
3. Auditar problemas criticos.
4. Administrar configuraciones globales futuras.

Alcance:

Global, fuera del contexto normal de una sola organizacion.

Nivel de acceso:

Maximo y altamente restringido.

Casos de uso generales:

1. Investigar incidentes.
2. Gestionar organizaciones.
3. Revisar auditoria global.
4. Resolver problemas operativos criticos.

### Propietario del gimnasio

Responsabilidades:

1. Administrar la organizacion.
2. Gestionar staff y permisos.
3. Supervisar operacion, pagos, alumnos y reportes.
4. Tomar decisiones de negocio.

Alcance:

Organizacion propia y sedes asociadas.

Nivel de acceso:

Alto dentro de su organizacion.

Casos de uso generales:

1. Configurar organizacion.
2. Asignar roles.
3. Revisar indicadores.
4. Gestionar planes comerciales.
5. Supervisar pagos y alumnos.

### Administrador

Responsabilidades:

1. Gestionar operacion diaria.
2. Administrar alumnos.
3. Gestionar membresias, reservas y pagos segun permisos.
4. Coordinar staff.

Alcance:

Organizacion o sedes asignadas.

Nivel de acceso:

Alto o medio segun permisos.

Casos de uso generales:

1. Registrar alumnos.
2. Gestionar membresias.
3. Revisar pagos.
4. Coordinar agenda.
5. Consultar reportes operativos.

### Recepcionista

Responsabilidades:

1. Atender alumnos.
2. Registrar asistencia.
3. Gestionar reservas simples.
4. Consultar estado de membresia o pago segun permisos.

Alcance:

Operacion diaria y atencion.

Nivel de acceso:

Limitado a tareas operativas.

Casos de uso generales:

1. Registrar ingreso.
2. Confirmar asistencia.
3. Consultar alumno.
4. Ayudar con reservas.
5. Registrar pagos si tiene permiso.

### Entrenador

Responsabilidades:

1. Crear o asignar rutinas.
2. Acompanhar alumnos.
3. Revisar progreso.
4. Registrar entrenamientos o feedback.
5. Usar IA asistiva si esta habilitada y permitida.

Alcance:

Alumnos, rutinas y actividades asignadas.

Nivel de acceso:

Medio, centrado en Training y seguimiento.

Casos de uso generales:

1. Crear rutina.
2. Asignar rutina.
3. Revisar historial.
4. Registrar entrenamiento.
5. Gestionar clases o sesiones asignadas.

### Alumno

Responsabilidades:

1. Participar en actividades.
2. Seguir rutinas asignadas.
3. Consultar informacion propia.
4. Reservar turnos o clases si esta permitido.
5. Registrar progreso cuando corresponda.

Alcance:

Su propia informacion y acciones permitidas.

Nivel de acceso:

Limitado y personal.

Casos de uso generales:

1. Ver rutina.
2. Registrar entrenamiento.
3. Reservar clase.
4. Consultar estado de membresia.
5. Recibir notificaciones.

### Personal de soporte

Responsabilidades:

1. Ayudar a organizaciones con problemas operativos.
2. Investigar incidentes autorizados.
3. Escalar problemas tecnicos o de producto.

Alcance:

Limitado por politicas de soporte, auditoria y privacidad.

Nivel de acceso:

Restringido, temporal y auditable.

Casos de uso generales:

1. Revisar configuracion con autorizacion.
2. Ayudar a recuperar acceso.
3. Investigar errores reportados.
4. Escalar incidentes.

## Reglas de negocio generales

### Reglas de tenancy

1. Toda operacion debe ocurrir dentro de un contexto de organizacion cuando aplique.
2. Ningun usuario debe acceder a datos de una organizacion sin vinculo autorizado.
3. Datos de organizaciones distintas no deben mezclarse.
4. Acceso cross-tenant requiere autorizacion explicita, justificacion y auditoria.

### Reglas de usuarios y acceso

1. Un usuario debe estar autenticado para operar acciones protegidas.
2. Un usuario puede tener roles distintos en organizaciones distintas.
3. El acceso debe evaluarse por usuario, organizacion, rol, permiso y contexto.
4. El minimo privilegio es la regla por defecto.
5. Cambios de permisos deben auditarse.

### Reglas de alumnos

1. Un alumno debe pertenecer a una organizacion.
2. Un alumno puede estar activo, pausado, inactivo o archivado.
3. La informacion de alumno debe estar protegida.
4. Un alumno puede tener historial aunque ya no este activo.
5. El historial no debe eliminarse silenciosamente.

### Reglas de membresias

1. Una membresia debe tener estado claro.
2. Una membresia activa puede habilitar acceso a servicios.
3. Una membresia vencida puede restringir reservas o acceso segun reglas futuras.
4. Cambios relevantes deben preservar trazabilidad.

### Reglas de pagos

1. Un pago debe tener estado claro.
2. Un pago confirmado no debe modificarse sin trazabilidad.
3. Fallos de pago deben poder registrarse.
4. Pagos sensibles requieren permisos adecuados.
5. Integraciones de pago futuras no deben contaminar reglas del dominio.

### Reglas de entrenamiento

1. Una rutina debe pertenecer a una organizacion o contexto autorizado.
2. Una rutina asignada debe preservar historial.
3. El entrenador mantiene responsabilidad sobre decisiones de entrenamiento.
4. La IA puede sugerir, pero no reemplazar al entrenador.
5. Entrenamientos realizados deben alimentar historial.

### Reglas de agenda

1. Una actividad programada debe tener estado.
2. Una reserva debe pertenecer a alumno y actividad.
3. La capacidad debe respetarse cuando aplique.
4. Cancelaciones deben modificar estados de forma trazable.
5. Asistencia debe registrarse con contexto suficiente.

### Reglas de notificaciones

1. Una notificacion debe tener origen justificable.
2. No se debe notificar informacion sensible sin permiso y contexto.
3. Fallos de notificacion no deben bloquear flujos principales salvo excepcion.
4. Preferencias y consentimiento deberan respetarse cuando existan.

### Reglas de archivos

1. Un archivo debe tener propietario conceptual.
2. Archivos sensibles deben protegerse.
3. Archivos temporales deben tener ciclo de vida limitado.
4. Archivos asociados a entidades deben respetar permisos de esas entidades.

### Reglas de IA

1. La IA debe ser opcional en decisiones relevantes.
2. La IA debe explicar recomendaciones.
3. La IA no debe tomar decisiones irreversibles.
4. La IA no debe reemplazar al entrenador.
5. La IA debe respetar permisos y contexto tenant.

## Estados de entidades importantes

### Alumno

Prospecto:

Persona interesada o precargada que aun no tiene relacion operativa plena.

Registrado:

Alumno creado en la organizacion, pero no necesariamente activo.

Activo:

Alumno con relacion operativa vigente.

Pausado:

Alumno temporalmente suspendido sin cierre definitivo.

Inactivo:

Alumno sin actividad operativa actual.

Archivado:

Alumno conservado por historial, sin uso operativo cotidiano.

### Rutina

Borrador:

Rutina en preparacion, no lista para uso.

Activa:

Rutina disponible para uso o asignacion.

Asignada:

Rutina vinculada a uno o mas alumnos.

Pausada:

Rutina temporalmente detenida.

Finalizada:

Rutina completada o cerrada.

Archivada:

Rutina conservada por historial o referencia.

### Membresia

Pendiente:

Membresia creada pero todavia no efectiva.

Activa:

Membresia vigente.

Pausada:

Membresia suspendida temporalmente.

Vencida:

Membresia fuera de vigencia.

Cancelada:

Membresia terminada antes de su ciclo esperado.

Finalizada:

Membresia cerrada por cumplimiento natural.

### Turno o actividad programada

Programada:

Actividad creada para fecha u horario futuro.

Abierta:

Actividad disponible para reservas.

Completa:

Actividad sin cupos disponibles.

En curso:

Actividad ocurriendo actualmente.

Finalizada:

Actividad concluida.

Cancelada:

Actividad anulada antes o durante su ejecucion.

### Reserva

Solicitada:

Pedido de participacion registrado.

Confirmada:

Reserva aceptada.

En lista de espera:

Reserva condicionada por cupo.

Cancelada:

Reserva anulada.

Expirada:

Reserva perdio vigencia.

Convertida en asistencia:

Reserva derivo en presencia registrada.

### Pago

Pendiente:

Pago esperado o creado, aun sin confirmacion.

En proceso:

Pago en gestion o pendiente de respuesta.

Confirmado:

Pago validado.

Fallido:

Pago no completado.

Cancelado:

Pago anulado antes de confirmarse.

Reembolsado:

Pago devuelto total o parcialmente segun reglas futuras.

### Archivo

Cargado:

Archivo recibido por el sistema.

En procesamiento:

Archivo pendiente de validacion, conversion o preparacion.

Disponible:

Archivo listo para uso autorizado.

Rechazado:

Archivo no aceptado por reglas futuras.

Archivado:

Archivo conservado sin uso activo.

Eliminado:

Archivo removido segun politica futura.

### Notificacion

Solicitada:

Existe intencion de comunicar.

Programada:

Comunicacion diferida.

Enviada:

Comunicacion entregada al canal correspondiente conceptualmente.

Fallida:

Comunicacion no pudo completarse.

Cancelada:

Comunicacion anulada antes de envio.

### Sugerencia IA

Generada:

La IA produjo una respuesta.

Presentada:

La respuesta fue mostrada a una persona autorizada.

Aceptada:

La persona autorizada aprueba su uso.

Modificada:

La sugerencia fue ajustada por una persona.

Rechazada:

La sugerencia no se usa.

Expirada:

La sugerencia perdio vigencia.

## Eventos del negocio

### Identity y Access Control

1. Usuario creado.
2. Usuario activado.
3. Usuario suspendido.
4. Usuario desactivado.
5. Usuario vinculado a organizacion.
6. Usuario desvinculado de organizacion.
7. Rol asignado.
8. Rol revocado.
9. Permiso modificado.
10. Sesion iniciada conceptualmente.
11. Sesion finalizada conceptualmente.

### Organizations

1. Organizacion creada.
2. Organizacion activada.
3. Organizacion suspendida.
4. Organizacion cerrada.
5. Sede creada.
6. Sede desactivada.
7. Configuracion organizacional modificada.

### Members

1. Alumno registrado.
2. Alumno activado.
3. Alumno pausado.
4. Alumno inactivado.
5. Alumno archivado.
6. Alumno vinculado a usuario.
7. Entrenador asignado a alumno.

### Commerce y Payments

1. Plan comercial creado.
2. Plan comercial activado.
3. Plan comercial archivado.
4. Membresia creada.
5. Membresia activada.
6. Membresia pausada.
7. Membresia vencida.
8. Membresia cancelada.
9. Pago creado.
10. Pago confirmado.
11. Pago fallido.
12. Pago reembolsado.

### Training

1. Ejercicio creado.
2. Rutina creada.
3. Rutina publicada.
4. Rutina asignada.
5. Rutina pausada.
6. Rutina finalizada.
7. Entrenamiento iniciado.
8. Entrenamiento completado.
9. Progreso registrado.
10. Historial de entrenamiento actualizado.

### Scheduling

1. Actividad programada.
2. Actividad abierta.
3. Actividad completa.
4. Actividad cancelada.
5. Reserva solicitada.
6. Reserva confirmada.
7. Reserva cancelada.
8. Asistencia registrada.
9. Asistencia corregida.

### Notifications

1. Notificacion solicitada.
2. Notificacion programada.
3. Notificacion enviada.
4. Notificacion fallida.
5. Preferencia de comunicacion modificada.

### Media

1. Archivo cargado.
2. Archivo procesado.
3. Archivo disponible.
4. Archivo rechazado.
5. Archivo archivado.
6. Archivo eliminado.

### Analytics

1. Metrica calculada.
2. Reporte generado.
3. Indicador actualizado.
4. Anomalia operativa detectada conceptualmente.

### AI

1. Solicitud IA creada.
2. Sugerencia IA generada.
3. Sugerencia IA presentada.
4. Sugerencia IA aceptada.
5. Sugerencia IA modificada.
6. Sugerencia IA rechazada.
7. Uso IA auditado.

## Glosario del dominio

### Access Control

Dominio responsable de roles, permisos y alcance de acceso.

### Actividad Programada

Clase, turno, sesion o evento deportivo planificado dentro de una organizacion.

### Alumno

Persona que recibe servicios deportivos de una organizacion. Puede llamarse socio, cliente o deportista segun contexto, pero Alumno es el termino oficial del dominio.

### Archivo

Referencia conceptual a imagen, video, documento o archivo temporal asociado a entidades del dominio.

### Asignacion de Rutina

Vinculo entre una rutina y un alumno, con estado e historial propio.

### Asistencia

Registro conceptual de presencia o participacion de un alumno en una actividad.

### Auditoria

Registro de acciones relevantes para trazabilidad, seguridad e investigacion.

### Commerce

Dominio responsable de planes comerciales, productos o servicios vendibles y condiciones comerciales.

### Core

Conjunto de capacidades, conceptos y garantias que nunca pueden romperse: usuarios, organizaciones, permisos, rutinas, historial y seguridad.

### Dominio

Area coherente del negocio con responsabilidades, lenguaje y limites propios.

### Ejercicio

Unidad conceptual de actividad fisica que puede formar parte de una rutina.

### Entrenador

Persona responsable de planificar, guiar, supervisar o evaluar entrenamiento.

### Entrenamiento Realizado

Registro conceptual de una sesion o ejecucion de entrenamiento realizada por un alumno.

### Evento de Dominio

Hecho relevante que ya ocurrio en el negocio y puede ser usado para comunicar cambios entre dominios.

### Identity

Dominio responsable de identidad, autenticacion conceptual, sesiones y vinculacion de usuarios con organizaciones.

### Membresia

Relacion comercial u operativa entre un alumno y una organizacion que puede habilitar acceso a servicios.

### Modular Monolith

Estilo arquitectonico aprobado donde el sistema se mantiene unido operativamente pero separado internamente por dominios claros.

### Notificacion

Comunicacion generada por un evento o accion del negocio para informar a un destinatario.

### Organizacion

Entidad deportiva que opera dentro de Lifty como tenant conceptual.

### Pago

Registro conceptual de obligacion, intento o confirmacion de cobro.

### Permiso

Capacidad autorizada para realizar una accion o acceder a informacion.

### Plan Comercial

Oferta de servicios que una organizacion vende o asigna.

### Reserva

Intencion o confirmacion de un alumno para participar en una actividad programada.

### Rol

Conjunto conceptual de responsabilidades y permisos asignado a un usuario en una organizacion.

### Rutina

Plan estructurado de entrenamiento asignable a alumnos y protegido como parte del Core.

### Sede

Ubicacion o unidad operativa de una organizacion.

### Solicitud IA

Pedido de asistencia a capacidades de inteligencia artificial bajo permisos y contexto.

### Staff Member

Persona que trabaja o colabora en una organizacion deportiva.

### Sugerencia IA

Resultado asistivo generado por IA para revision humana.

### Tenant

Contexto de aislamiento de una organizacion dentro del SaaS.

### Usuario

Persona autenticable que puede acceder a Lifty.

## Decisiones pendientes

1. Definicion final de si una misma persona fisica compartira identidad entre organizaciones o se modelara separadamente por tenant.
2. Detalle del modelo de permisos.
3. Reglas especificas de membresias.
4. Reglas especificas de pagos y reembolsos.
5. Alcance definitivo de Nutrition.
6. Taxonomia final de eventos de dominio.
7. Reglas de retencion de historial.
8. Reglas de archivado y eliminacion.
9. Relacion definitiva entre alumno y usuario autenticado.
10. Alcance de IA por dominio.
11. Politicas de auditoria por tipo de accion.
12. Modelo de sedes para organizaciones simples y complejas.

Estas decisiones se posponen porque requieren descubrimiento de producto, validacion operativa, estrategia de seguridad, diseno de permisos o fases posteriores de arquitectura detallada.

## Done de esta fase

Este documento se considera Done cuando:

1. Define dominios principales.
2. Describe objetivo, responsabilidades, alcance, informacion administrada y limites de cada dominio.
3. Define entidades principales.
4. Describe proposito, responsabilidades, relaciones, reglas y ciclo de vida de cada entidad.
5. Explica relaciones conceptuales.
6. Define roles del sistema.
7. Documenta reglas generales de negocio.
8. Define estados de entidades importantes.
9. Identifica eventos de negocio.
10. Crea glosario oficial del dominio.
11. No disena base de datos.
12. No define tablas ni columnas.
13. No escribe SQL.
14. No disena APIs.
15. No escribe codigo.
16. No implementa funcionalidades.
17. No elige tecnologias.
18. No disena interfaces.

## Pendiente de aprobacion

Antes de avanzar, este Modelo de Dominio debe ser revisado y aprobado. No se debe continuar automaticamente con base de datos, APIs, implementacion ni ninguna otra fase.
