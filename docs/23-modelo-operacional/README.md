# Modelo Operacional

## Estado

Fase 9. Documento desarrollado para revision y aprobacion.

Este documento define como funciona Lifty cuando esta ejecutandose a nivel conceptual.

No desarrolla infraestructura, no implementa monitoreo, no define herramientas, no define cloud, no define CI/CD, no define Docker, no define Kubernetes y no define mecanismos tecnicos de ejecucion.

## Version del documento

Version: 0.1.

Ultima modificacion: 2026-07-01.

Historial de cambios:

1. 0.1 - Creacion inicial del Modelo Operacional.

## Fuente rectora

Este documento se basa exclusivamente en:

1. [Project Bible](../00-project-bible/README.md).
2. [Prompt Maestro](../01-prompt-maestro/README.md).
3. [Arquitectura General](../02-arquitectura/README.md).
4. [Modelo de Dominio](../18-modelo-dominio/README.md).
5. [Modelo de Datos](../19-modelo-datos/README.md).
6. [Modelo de APIs](../20-modelo-apis/README.md).
7. [Modelo de Integraciones](../21-modelo-integraciones/README.md).
8. [Modelo de Seguridad](../22-modelo-seguridad/README.md).

Este documento no redefine arquitectura, APIs, integraciones ni seguridad. Define como debe vivir el sistema en ejecucion.

## Objetivo

Definir la operacion conceptual del sistema.

Este documento responde:

1. Como vive el sistema.
2. Que procesos existen.
3. Que procesos son interactivos.
4. Que procesos son automaticos.
5. Que procesos son asincronicos.
6. Que ocurre cuando algo falla.
7. Como se observa el sistema.
8. Que tareas periodicas existen.
9. Que tareas administrativas existen.

## Principios

1. El sistema debe seguir funcionando ante fallos parciales.
2. Ningun proceso pesado debe bloquear procesos interactivos.
3. Todo proceso importante debe ser observable.
4. Todo proceso automatico debe ser auditable cuando corresponda.
5. Los procesos deben ser reintentables cuando sea seguro.
6. La operacion debe ser desacoplada del proveedor tecnologico.
7. Los procesos criticos deben proteger el Core.
8. Los procesos asincronicos deben tener estado operacional claro.
9. Los fallos deben ser visibles, no silenciosos.
10. Las operaciones manuales deben dejar trazabilidad cuando afecten datos sensibles.

## Tipos de procesos

### Procesos interactivos

Son acciones iniciadas por un usuario y esperan una respuesta comprensible.

Ejemplos:

1. Crear alumno.
2. Editar alumno.
3. Crear rutina.
4. Asignar rutina.
5. Registrar asistencia.
6. Consultar membresia.
7. Registrar pago.
8. Crear reserva.
9. Subir archivo.
10. Solicitar IA simple.

Reglas:

1. Deben responder rapido.
2. No deben ejecutar trabajo pesado si puede diferirse.
3. Deben validar permisos y Organization.
4. Deben informar errores claros.
5. Deben dejar auditoria cuando sean sensibles.

### Procesos asincronicos

Son procesos que no requieren respuesta inmediata o que pueden tardar mas que una interaccion normal.

Ejemplos:

1. IA de mayor latencia.
2. Exportaciones.
3. Procesamiento multimedia.
4. Notificaciones.
5. Reportes.
6. Recalculo de metricas.
7. Importaciones.
8. Reintentos de integraciones.

Reglas:

1. Deben tener estado operacional.
2. Deben ser observables.
3. Deben ser reintentables cuando sea seguro.
4. Deben registrar fallos.
5. No deben corromper el Core si fallan.

### Procesos programados

Son procesos ejecutados automaticamente por calendario, regla o condicion temporal.

Ejemplos:

1. Vencer membresias.
2. Limpiar archivos temporales.
3. Recalcular metricas.
4. Expirar sugerencias IA.
5. Enviar recordatorios.
6. Detectar notificaciones pendientes.
7. Marcar reservas expiradas.
8. Aplicar retencion conceptual futura.

Reglas:

1. Deben ser idempotentes cuando sea posible.
2. Deben evitar duplicados.
3. Deben registrar resultado.
4. Deben permitir investigacion.
5. Deben respetar Organization y permisos del dominio.

### Procesos administrativos

Son operaciones internas necesarias para operar, reparar, auditar o mantener el sistema.

Ejemplos:

1. Auditoria.
2. Verificaciones.
3. Limpieza.
4. Reparacion.
5. Reprocesos.
6. Revision de fallos.
7. Intervencion manual.
8. Desactivacion de integraciones.
9. Revocacion de accesos.
10. Recuperacion operativa.

Reglas:

1. Deben estar restringidos.
2. Deben ser auditables si afectan datos, seguridad o Core.
3. Deben ser reversibles cuando sea posible.
4. Deben evitar acciones silenciosas.
5. Deben distinguir operacion normal de intervencion excepcional.

## Estados operacionales

Estos estados describen la ejecucion de procesos. No son estados de negocio.

### Pendiente

El proceso fue solicitado pero todavia no comenzo.

### En ejecucion

El proceso esta siendo procesado.

### Completado

El proceso termino correctamente.

### Fallido

El proceso no pudo completarse.

### Cancelado

El proceso fue detenido antes de completarse.

### Reintentando

El proceso fallo o quedo inconcluso y esta intentando ejecutarse nuevamente.

### Requiere intervencion

El proceso no puede resolverse automaticamente y necesita accion administrativa.

## Observabilidad

No se definen herramientas.

Debe poder saberse:

1. Que ocurrio.
2. Cuando ocurrio.
3. Quien lo inicio.
4. Que Organization estuvo involucrada.
5. Que recurso fue afectado.
6. Cuanto tardo.
7. Si fallo.
8. Si se reintento.
9. Si termino correctamente.
10. Si requiere intervencion.

### Reglas

1. Todo proceso critico debe emitir senales observables.
2. Los fallos no deben quedar ocultos.
3. Los procesos asincronicos deben poder consultarse por estado.
4. Los procesos programados deben registrar ejecuciones.
5. Los datos sensibles no deben exponerse en logs tecnicos.

## Recuperacion

El sistema debe tener capacidad conceptual de recuperacion.

### Capacidades

1. Reintentar.
2. Cancelar.
3. Continuar.
4. Recuperar.
5. Marcar como fallido.
6. Reprocesar.
7. Intervencion manual.

### Principios

1. No todo proceso debe reintentarse.
2. Solo deben reintentarse procesos seguros o idempotentes.
3. La recuperacion no debe duplicar efectos.
4. La intervencion manual debe ser auditada cuando afecte datos sensibles.
5. Los procesos fallidos deben conservar contexto suficiente para diagnostico.

## Disponibilidad

### Procesos criticos

Requieren mayor cuidado operacional:

1. Identidad.
2. Permisos.
3. Roles.
4. Organizaciones.
5. Membresias.
6. Pagos.
7. Rutinas asignadas.
8. Historial de entrenamiento.
9. Auditoria.

### Procesos degradables

Pueden fallar o demorarse sin detener todo el sistema:

1. Notificaciones.
2. Reportes.
3. Analytics.
4. Exportaciones.
5. Procesamiento multimedia no critico.
6. Integraciones de calendario.

### Procesos opcionales

Pueden no estar disponibles sin impedir operacion principal:

1. IA.
2. Traduccion.
3. OCR.
4. Reportes avanzados.
5. Analitica avanzada.

### Ejemplos

Si IA falla:

El sistema debe seguir funcionando.

Si WhatsApp falla:

El sistema debe seguir funcionando y la notificacion puede quedar fallida o pendiente.

Si Analytics falla:

El sistema debe seguir funcionando y los calculos pueden reintentarse.

Si Payments falla:

El estado operativo puede quedar pendiente o fallido, pero no debe corromper el Core ni confirmar pagos sin evidencia valida.

## Dependencias operacionales

### Notifications

Depende de:

1. Eventos de dominio.
2. Preferencias de comunicacion.
3. Integraciones de comunicacion.

No debe bloquear:

1. Registro de alumnos.
2. Reservas.
3. Pagos.
4. Rutinas.

### Analytics

Depende de:

1. Eventos.
2. Datos operativos.
3. Procesos de calculo.

No debe ser fuente primaria de datos operativos.

### Media

Depende de:

1. Almacenamiento externo conceptual.
2. Procesamiento multimedia.
3. Permisos de acceso.

No debe exponer archivos como disponibles antes de terminar procesamiento.

### AI

Depende de:

1. Contexto autorizado.
2. Permisos.
3. Integraciones IA.
4. Revision humana cuando corresponda.

No debe tomar decisiones irreversibles.

### Payments

Depende de:

1. Dominio Payments.
2. Integraciones de pago.
3. Idempotencia.
4. Auditoria.

No debe confirmar estados sin validacion.

## Operaciones criticas

Requieren especial cuidado:

1. Pagos.
2. Membresias.
3. Permisos.
4. Roles.
5. Auditoria.
6. Importaciones.
7. Exportaciones.
8. Acceso cross-tenant.
9. Acciones de soporte.
10. Procesamiento de archivos sensibles.
11. Solicitudes IA sobre datos sensibles.
12. Cambios en rutinas asignadas.

### Reglas

1. Deben validar permisos.
2. Deben respetar Organization.
3. Deben ser auditables.
4. Deben evitar duplicacion.
5. Deben tener estrategia de recuperacion conceptual.
6. Deben registrar fallos relevantes.

## Tareas periodicas conceptuales

1. Vencer membresias.
2. Expirar reservas.
3. Enviar recordatorios.
4. Limpiar archivos temporales.
5. Expirar sugerencias IA.
6. Recalcular metricas.
7. Reintentar notificaciones fallidas.
8. Revisar pagos pendientes.
9. Generar reportes programados.
10. Aplicar retencion futura.

No se define scheduler, cron, worker ni herramienta.

## Tareas administrativas conceptuales

1. Revisar procesos fallidos.
2. Reprocesar tareas seguras.
3. Cancelar procesos atascados.
4. Revisar auditoria.
5. Investigar incidentes.
6. Desactivar integraciones.
7. Revocar accesos.
8. Reparar inconsistencias bajo control.
9. Exportar informacion autorizada.
10. Revisar estados operacionales.

## Riesgos

### Procesos bloqueantes

Riesgo:

Un proceso pesado bloquea una accion interactiva.

Mitigacion:

1. Asincronia para procesos pesados.
2. Estados operacionales.
3. Feedback al usuario.

### Procesos huerfanos

Riesgo:

Un proceso queda sin seguimiento ni resultado.

Mitigacion:

1. Estados operacionales.
2. Observabilidad.
3. Tareas administrativas de revision.

### Procesos duplicados

Riesgo:

Un reintento o evento repetido genera efectos duplicados.

Mitigacion:

1. Idempotencia.
2. Deteccion conceptual de duplicados.
3. Auditoria.

### Procesos infinitos

Riesgo:

Un proceso se reintenta indefinidamente.

Mitigacion:

1. Limites conceptuales de reintentos.
2. Estado requiere intervencion.
3. Observabilidad.

### Dependencias circulares

Riesgo:

Dominios o procesos dependen entre si de forma que bloquean ejecucion.

Mitigacion:

1. Limites de dominio.
2. Eventos para procesos secundarios.
3. Revisiones arquitectonicas.

### Procesos sin observabilidad

Riesgo:

No se puede saber que fallo ni por que.

Mitigacion:

1. Senales obligatorias.
2. Registro de resultado.
3. Correlacion conceptual de procesos.

### Procesos sin recuperacion

Riesgo:

Un fallo requiere intervencion improvisada o deja datos inconsistentes.

Mitigacion:

1. Reintentos seguros.
2. Cancelacion.
3. Intervencion manual auditada.

### Procesos inconsistentes

Riesgo:

Un proceso actualiza parcialmente informacion critica.

Mitigacion:

1. Consistencia fuerte en Core.
2. Estados intermedios claros.
3. Auditoria.
4. Recuperacion controlada.

## Decisiones pendientes

Quedan fuera de esta fase:

1. Herramientas.
2. Docker.
3. Kubernetes.
4. Cloud.
5. Workers.
6. Cron.
7. Queues.
8. RabbitMQ.
9. Kafka.
10. Redis.
11. Monitoreo.
12. Prometheus.
13. Grafana.
14. Sentry.
15. OpenTelemetry.
16. CI/CD.
17. Escalado.
18. Auto Scaling.
19. Balanceadores.
20. Infraestructura.
21. Proveedores.
22. Implementacion.

Estas decisiones se posponen porque pertenecen a fases tecnicas posteriores y deberan evaluarse con ADR cuando corresponda.

## Done de esta fase

Este documento se considera Done cuando:

1. Define la operacion conceptual del sistema.
2. Describe procesos interactivos.
3. Describe procesos asincronicos.
4. Describe procesos programados.
5. Describe procesos administrativos.
6. Define estados operacionales.
7. Define principios de observabilidad.
8. Define principios de recuperacion.
9. Define disponibilidad conceptual.
10. Identifica dependencias operacionales.
11. Identifica operaciones criticas.
12. Define tareas periodicas conceptuales.
13. Define tareas administrativas conceptuales.
14. Identifica riesgos operacionales.
15. Enumera decisiones tecnicas pospuestas.
16. No desarrolla infraestructura.
17. No implementa monitoreo.
18. No define herramientas.
19. No define cloud.
20. No define CI/CD.
21. No define Docker.
22. No define Kubernetes.

## Pendiente de aprobacion

Antes de avanzar, este Modelo Operacional debe ser revisado y aprobado. No se debe continuar automaticamente con infraestructura, DevOps, CI/CD, implementacion ni ninguna otra fase.
