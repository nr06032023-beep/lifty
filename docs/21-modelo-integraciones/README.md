# Modelo de Integraciones

## Estado

Fase 7. Documento desarrollado para revision y aprobacion.

Este documento define el modelo conceptual de integracion de Lifty con servicios externos.

No implementa integraciones, no define SDKs, no define librerias, no define protocolos especificos, no define webhooks concretos, no escribe codigo, no define autenticacion tecnica y no define formatos JSON.

## Version del documento

Version: 0.1.

Ultima modificacion: 2026-07-01.

Historial de cambios:

1. 0.1 - Creacion inicial del Modelo de Integraciones.

## Fuente rectora

Este documento se basa exclusivamente en:

1. [Project Bible](../00-project-bible/README.md).
2. [Prompt Maestro](../01-prompt-maestro/README.md).
3. [Arquitectura General](../02-arquitectura/README.md).
4. [Modelo de Dominio](../18-modelo-dominio/README.md).
5. [Modelo de Datos](../19-modelo-datos/README.md).
6. [Modelo de APIs](../20-modelo-apis/README.md).

El Modelo de Integraciones no redefine dominio, datos ni APIs. Define como Lifty debe relacionarse conceptualmente con servicios externos sin acoplar el Core a proveedores.

## Objetivo

Definir como interactua Lifty con sistemas externos manteniendo desacoplamiento del Core.

Este documento establece:

1. Tipos de integraciones.
2. Responsabilidades.
3. Limites.
4. Direccion de las comunicaciones.
5. Eventos conceptuales.
6. Manejo de fallos.
7. Principios de resiliencia.
8. Auditoria.
9. Seguridad.
10. Riesgos.
11. Decisiones tecnicas pospuestas.

## Principios

1. Las integraciones nunca deben contener reglas de negocio del Core.
2. Toda integracion debe atravesar servicios del dominio.
3. Las integraciones no modifican directamente la base de datos.
4. Las integraciones deben poder reemplazarse sin afectar el dominio.
5. Los servicios externos nunca son autoridad del negocio.
6. Toda integracion debe poder auditarse.
7. Toda integracion debe ser observable.
8. Las integraciones deben ser desacopladas.
9. Los fallos externos no deben derribar el sistema completo.
10. Ningun proveedor externo debe imponer conceptos que contradigan el Modelo de Dominio.

## Limite entre Core e integraciones

El Core decide reglas de negocio.

Las integraciones ejecutan comunicacion, procesamiento o intercambio con terceros.

Una integracion puede informar un resultado, pero el dominio decide como interpretarlo.

Ejemplo:

1. Un proveedor de pago puede informar pago aprobado.
2. Payments valida contexto, idempotencia y reglas.
3. El dominio decide si el Payment pasa a confirmado.
4. Auditoria registra la accion relevante.

## Clasificacion de integraciones

### Comunicacion

Ejemplos:

1. Email.
2. SMS.
3. WhatsApp.
4. Push.

Proposito:

Enviar comunicaciones operativas, transaccionales o informativas.

Responsabilidad:

Entregar mensajes solicitados por el dominio Notifications.

Limite:

No decide a quien notificar ni por que. Solo ejecuta comunicacion autorizada.

### Pagos

Ejemplos:

1. PSP.
2. Facturacion.
3. Suscripciones.

Proposito:

Procesar o informar cobros, pagos, confirmaciones, fallos y reembolsos conceptuales.

Responsabilidad:

Intercambiar informacion financiera con servicios externos.

Limite:

El proveedor no decide estado final del negocio sin validacion del dominio Payments.

### IA

Ejemplos:

1. LLM.
2. OCR.
3. Voz.
4. Traduccion.

Proposito:

Asistir productividad, resumen, explicacion, procesamiento o sugerencias.

Responsabilidad:

Producir resultados asistivos bajo permisos y contexto.

Limite:

No reemplaza al entrenador, no toma decisiones irreversibles y no ignora permisos.

### Multimedia

Ejemplos:

1. Almacenamiento.
2. Procesamiento.
3. Imagenes.
4. Videos.

Proposito:

Gestionar archivos, transformaciones y disponibilidad de media.

Responsabilidad:

Procesar o almacenar archivos segun reglas del dominio Media.

Limite:

No decide permisos de negocio ni propiedad conceptual del archivo.

### Calendarios

Ejemplos:

1. Google Calendar.
2. Outlook.

Proposito:

Sincronizar actividades, turnos o recordatorios con calendarios externos.

Responsabilidad:

Reflejar informacion autorizada de Scheduling.

Limite:

El calendario externo no es fuente principal de agenda salvo decision futura documentada.

### Autenticacion externa

Ejemplos:

1. OAuth.
2. SSO.
3. Proveedores externos.

Proposito:

Permitir identidad o acceso mediante proveedores externos.

Responsabilidad:

Asistir autenticacion o vinculacion de identidad.

Limite:

Identity conserva la autoridad conceptual sobre el usuario dentro de Lifty.

### Analitica

Ejemplos:

1. BI.
2. Data Warehouse.
3. Herramientas de medicion.

Proposito:

Exportar, procesar o consultar informacion derivada.

Responsabilidad:

Apoyar reporting, analitica y medicion.

Limite:

Analytics no debe convertirse en fuente primaria de datos operativos.

### Exportaciones

Ejemplos:

1. CSV.
2. Excel.
3. PDF.

Proposito:

Permitir salida controlada de informacion.

Responsabilidad:

Generar archivos o resultados exportables segun permisos.

Limite:

No debe saltar reglas de acceso, privacidad ni retencion.

## Modelo conceptual de integracion

Cada integracion futura debera definirse con:

1. Nombre.
2. Proposito.
3. Responsabilidad.
4. Informacion intercambiada.
5. Direccion.
6. Dependencias.
7. Impacto.

No debe incluir SDK, libreria, proveedor, protocolo, endpoint, formato JSON ni implementacion.

## Flujo conceptual

Flujo permitido:

```text
Usuario
  -> Core
  -> Dominio
  -> Integracion
  -> Servicio externo
```

Flujo prohibido:

```text
Usuario
  -> Servicio externo
  -> Base de datos
```

Reglas:

1. El usuario no debe saltar el dominio para modificar datos.
2. El servicio externo no debe escribir directamente en la base de datos.
3. Toda respuesta externa debe ser interpretada por el dominio correspondiente.
4. Toda accion sensible debe ser auditable.

## Direccion de comunicacion

### Saliente

Lifty inicia comunicacion hacia un servicio externo.

Ejemplos:

1. Enviar notificacion.
2. Solicitar procesamiento de archivo.
3. Solicitar asistencia IA.
4. Crear intento de pago.
5. Exportar reporte.

### Entrante

Un servicio externo informa algo a Lifty.

Ejemplos:

1. Pago aprobado.
2. Pago fallido.
3. Archivo procesado.
4. Respuesta IA disponible.
5. Evento calendario.
6. Estado de mensaje externo.

### Bidireccional

Lifty envia solicitudes y recibe respuestas o eventos posteriores.

Ejemplos:

1. Pagos.
2. WhatsApp.
3. Procesamiento multimedia.
4. IA.
5. Calendarios.

## Eventos que pueden originar integraciones

Estos eventos son conceptuales y se basan en el Modelo de Dominio.

1. Alumno registrado.
2. Usuario vinculado a organizacion.
3. Reserva creada.
4. Reserva cancelada.
5. Asistencia registrada.
6. Rutina publicada.
7. Rutina asignada.
8. Entrenamiento completado.
9. Membresia activada.
10. Membresia vencida.
11. Pago creado.
12. Pago confirmado.
13. Pago fallido.
14. Archivo cargado.
15. Archivo procesado.
16. Notificacion solicitada.
17. Notificacion enviada.
18. IA solicitada.
19. Sugerencia IA generada.
20. Reporte solicitado.

No se define mecanismo tecnico de eventos en esta fase.

## Eventos recibidos desde afuera

Eventos externos conceptuales:

1. Pago aprobado.
2. Pago rechazado.
3. Pago cancelado.
4. Reembolso informado.
5. Webhook de canal de comunicacion.
6. Mensaje entregado.
7. Mensaje fallido.
8. Archivo procesado.
9. Procesamiento de archivo fallido.
10. Respuesta IA disponible.
11. Error de proveedor IA.
12. Evento calendario creado.
13. Evento calendario modificado.
14. Evento calendario cancelado.
15. Exportacion completada.
16. Exportacion fallida.

Regla:

Un evento externo no modifica el negocio por si mismo. Debe ser validado e interpretado por el dominio responsable.

## Integraciones sincronas

### Cuándo son aceptables

Son aceptables cuando:

1. El usuario necesita respuesta inmediata.
2. La operacion es liviana.
3. El servicio externo es confiable para ese caso.
4. Existe timeout claro.
5. La falla puede comunicarse sin dejar el dominio inconsistente.

Ejemplos conceptuales:

1. Validar disponibilidad externa simple.
2. Obtener estado puntual de un recurso externo.
3. Solicitar una respuesta IA rapida no critica.

### Cuándo no son aceptables

No son aceptables cuando:

1. El proceso puede ser lento.
2. El proveedor tiene latencia variable.
3. La operacion afecta pagos, archivos grandes o procesos masivos.
4. El usuario no necesita esperar.
5. La falla externa puede bloquear flujos principales.

## Integraciones asincronas

### Cuándo convienen

Convienen cuando:

1. El proceso es pesado.
2. Requiere reintentos.
3. Depende de proveedores inestables.
4. Puede completarse despues.
5. Debe desacoplarse de la experiencia del usuario.

Ejemplos:

1. Notificaciones.
2. Procesamiento de archivos.
3. Pagos con confirmacion posterior.
4. Exportaciones.
5. Reportes.
6. IA de mayor costo o latencia.

### Principios

1. Estado observable.
2. Reintentos seguros.
3. Idempotencia cuando aplique.
4. Auditoria en operaciones sensibles.
5. No bloquear el flujo principal si no es necesario.

## Reintentos

Principios:

1. Los reintentos deben ser seguros.
2. No deben duplicar efectos.
3. Deben tener limite conceptual.
4. Deben registrar fallos.
5. Deben permitir intervencion manual si agotan intentos.
6. Deben diferenciar errores temporales de errores permanentes.

No se define estrategia tecnica de reintentos en esta fase.

## Timeouts

Principios:

1. Toda integracion sincrona debe tener timeout.
2. Un timeout no debe dejar el Core inconsistente.
3. El usuario debe recibir estado comprensible cuando corresponda.
4. Timeouts repetidos deben ser observables.
5. Procesos largos deben preferir asincronia.

No se definen valores concretos.

## Idempotencia

### Integraciones que deberan soportarla

1. Pagos.
2. Webhooks futuros.
3. Notificaciones.
4. Procesamiento de archivos.
5. Exportaciones.
6. Importaciones.
7. Reintentos de mensajes asincronos.
8. Operaciones masivas.
9. Eventos recibidos desde proveedores.
10. Confirmaciones externas.

### Principios

1. El mismo evento externo no debe aplicar dos veces el mismo efecto.
2. Una misma solicitud reintentada no debe duplicar datos.
3. Los duplicados deben detectarse y registrarse.
4. La estrategia tecnica se definira posteriormente.

## Auditoria

### Deben auditarse

1. Operaciones externas sobre pagos.
2. Cambios de estado derivados de proveedores.
3. Acciones de autenticacion externa relevantes.
4. Envios masivos de comunicacion.
5. Acceso o exportacion de datos sensibles.
6. Solicitudes IA sobre datos sensibles.
7. Respuestas IA aceptadas o aplicadas.
8. Procesamiento de archivos sensibles.
9. Eventos externos rechazados por validacion.
10. Intervenciones manuales sobre integraciones.

### Principios

1. Registrar actor cuando exista.
2. Registrar Organization cuando aplique.
3. Registrar proveedor conceptual.
4. Registrar resultado.
5. Registrar motivo de fallo si corresponde, sin exponer secretos.
6. Diferenciar auditoria de logs tecnicos.

## Seguridad

Principios:

1. Las integraciones deben respetar permisos del dominio.
2. No deben exponer secretos.
3. No deben registrar informacion sensible innecesaria.
4. Deben validar origen de eventos entrantes.
5. Deben minimizar informacion compartida con terceros.
6. Deben respetar aislamiento por Organization.
7. Deben permitir revocacion o desactivacion.
8. Deben ser auditables.
9. Deben degradar de forma segura ante fallos.
10. No se define autenticacion tecnica en esta fase.

## Disponibilidad y degradacion

Si un servicio externo falla, Lifty debe elegir segun criticidad:

1. Degradacion controlada.
2. Reintento.
3. Cola o procesamiento posterior.
4. Cancelacion segura.
5. Intervencion manual.
6. Mensaje claro al usuario.
7. Alerta operativa.

### Ejemplos conceptuales

Notificaciones:

Si falla el proveedor, el flujo principal no deberia bloquearse. La notificacion puede reintentarse y marcarse como fallida si corresponde.

Pagos:

Si falla el proveedor, el pago no debe confirmarse sin evidencia valida. Puede quedar en estado pendiente, fallido o requerir revision.

IA:

Si falla el proveedor, el usuario debe poder continuar sin IA cuando la IA no sea obligatoria.

Archivos:

Si falla el procesamiento, el archivo debe reflejar estado fallido o pendiente, sin exponerlo como disponible.

## Observabilidad

Toda integracion debe permitir entender:

1. Que se intento.
2. Cuando se intento.
3. Con que proveedor conceptual.
4. Cual fue el resultado.
5. Si hubo reintentos.
6. Si requiere accion manual.
7. Si impacto una operacion sensible.

No se definen herramientas de observabilidad.

## Riesgos

### Dependencia excesiva de un proveedor

Riesgo:

El dominio queda condicionado por capacidades o limites de un proveedor.

Mitigacion:

1. Adaptadores conceptuales.
2. Contratos internos estables.
3. Proveedores reemplazables.
4. ADR antes de dependencia fuerte.

### Bloqueo por APIs externas

Riesgo:

Un proveedor lento o caido bloquea flujos principales.

Mitigacion:

1. Preferir asincronia en procesos lentos.
2. Timeouts.
3. Degradacion controlada.
4. Colas futuras.

### Cambios de contratos externos

Riesgo:

Un proveedor cambia su API o comportamiento.

Mitigacion:

1. Encapsular integraciones.
2. Monitorear fallos.
3. Versionar adaptadores futuros.
4. Pruebas de contrato futuras.

### Costos inesperados

Riesgo:

Uso alto de IA, mensajes, archivos o procesamiento genera costos no previstos.

Mitigacion:

1. Metricas de uso.
2. Limites futuros.
3. Alertas.
4. Revision de costos por proveedor.

### Latencia

Riesgo:

Integraciones lentas degradan experiencia.

Mitigacion:

1. Procesamiento asincrono.
2. Timeouts.
3. Estados intermedios.
4. No bloquear al usuario innecesariamente.

### Limites de uso

Riesgo:

Proveedores limitan volumen, frecuencia o concurrencia.

Mitigacion:

1. Reintentos controlados.
2. Backoff conceptual futuro.
3. Cola.
4. Priorizacion.

### Perdida de eventos

Riesgo:

Eventos externos o internos no se procesan.

Mitigacion:

1. Registro durable conceptual.
2. Observabilidad.
3. Reintentos.
4. Intervencion manual.

### Duplicacion de eventos

Riesgo:

Un proveedor envia el mismo evento mas de una vez.

Mitigacion:

1. Idempotencia.
2. Deteccion de duplicados.
3. Auditoria.
4. Estado de procesamiento.

### Exposicion de datos sensibles

Riesgo:

Se envia mas informacion de la necesaria a terceros.

Mitigacion:

1. Minimizar datos.
2. Revisar permisos.
3. Auditar integraciones sensibles.
4. Evitar logs con secretos o datos privados.

## Decisiones pendientes

Quedan fuera de esta fase:

1. SDK.
2. REST.
3. GraphQL.
4. gRPC.
5. RabbitMQ.
6. Kafka.
7. Redis.
8. Proveedores especificos.
9. Webhooks concretos.
10. OAuth.
11. JWT.
12. APIs concretas.
13. URLs.
14. Formatos JSON.
15. Contratos de payload.
16. Estrategia tecnica de colas.
17. Estrategia tecnica de reintentos.
18. Valores de timeout.
19. Rate limits.
20. Implementacion.

Estas decisiones se posponen porque requieren seleccion tecnica, evaluacion de proveedores, requisitos operativos, costos, seguridad detallada y ADR cuando corresponda.

## Done de esta fase

Este documento se considera Done cuando:

1. Identifica las categorias de integraciones del sistema.
2. Define responsabilidades y limites.
3. Establece limites entre Core y servicios externos.
4. Define flujo conceptual de comunicacion.
5. Identifica eventos conceptuales de salida.
6. Identifica eventos conceptuales de entrada.
7. Define criterios para integraciones sincronas y asincronas.
8. Define principios de reintentos, timeouts e idempotencia.
9. Define principios de auditoria.
10. Define principios de seguridad.
11. Define criterios de disponibilidad y degradacion.
12. Define observabilidad conceptual.
13. Identifica riesgos.
14. Enumera decisiones tecnicas pospuestas.
15. No implementa integraciones.
16. No define SDKs.
17. No define librerias.
18. No define protocolos especificos.
19. No define webhooks concretos.
20. No escribe codigo.
21. No define autenticacion tecnica.
22. No define formatos JSON.

## Pendiente de aprobacion

Antes de avanzar, este Modelo de Integraciones debe ser revisado y aprobado. No se debe continuar automaticamente con proveedores, SDKs, webhooks, implementacion ni ninguna otra fase.
