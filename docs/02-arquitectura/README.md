# Arquitectura General del Sistema

## Estado

Fase 3. Documento desarrollado para revision y aprobacion.

Este documento define la arquitectura general de Lifty a alto nivel. No escribe codigo, no elige frameworks, no elige lenguajes, no disena tablas, no disena APIs, no crea endpoints, no implementa modulos, no define componentes visuales y no disena pantallas.

## Version del documento

Version: 0.1.

Ultima modificacion: 2026-07-01.

Historial de cambios:

1. 0.1 - Creacion inicial de la Arquitectura General del Sistema.

## Fuente rectora

Este documento se basa exclusivamente en el Project Bible y el Prompt Maestro aprobados.

La arquitectura debe proteger la identidad de Lifty como sistema operativo del gimnasio, preservar el Core del producto, favorecer mantenibilidad, simplicidad, escalabilidad, rendimiento, seguridad, observabilidad, documentacion y experiencia del usuario.

## Objetivo

Definir la estructura global de la plataforma antes de iniciar implementacion.

La arquitectura debe permitir:

1. Escalar desde un gimnasio hasta miles de gimnasios.
2. Soportar millones de usuarios y registros.
3. Facilitar mantenimiento durante muchos anos.
4. Minimizar acoplamiento entre dominios.
5. Mantener alta cohesion interna.
6. Agregar funcionalidades sin reestructurar el sistema completo.
7. Trabajar incrementalmente por dominios.
8. Proteger usuarios, organizaciones, permisos, rutinas, historial y seguridad.

## Principios arquitectonicos rectores

1. Simplicidad primero.
2. Modularidad explicita.
3. Bajo acoplamiento.
4. Alta cohesion.
5. Seguridad desde el diseno.
6. Observabilidad desde el diseno.
7. Escalabilidad progresiva.
8. Decisiones reversibles cuando sea posible.
9. Deuda tecnica visible y documentada.
10. Documentacion sincronizada con decisiones.

## Vision General

Lifty se propone como una plataforma SaaS multitenant organizada alrededor de aplicaciones cliente, una capa backend modular, persistencia central, almacenamiento de archivos, autenticacion, notificaciones, capacidades de IA y servicios externos.

La arquitectura recomendada en esta fase es un Modular Monolith preparado para evolucionar hacia una arquitectura hibrida si el crecimiento real lo justifica.

Esto significa:

1. Un backend principal con dominios fuertemente separados.
2. Limites internos claros entre dominios.
3. Comunicacion interna controlada mediante contratos internos, eventos de dominio y casos de uso.
4. Persistencia inicial coordinada sin disenar aun tablas ni esquema definitivo.
5. Capacidad futura de extraer dominios a servicios independientes si existe evidencia operativa.

### Diagrama de contexto

```mermaid
flowchart TB
    Web["Frontend Web"]
    Mobile["Aplicacion movil"]
    Backend["Backend modular"]
    Auth["Sistema de autenticacion"]
    DB["Base de datos"]
    Files["Almacenamiento de archivos"]
    CDN["CDN"]
    Notifications["Sistema de notificaciones"]
    AI["Servicios de IA"]
    External["Servicios externos"]
    Observability["Observabilidad"]

    Web --> Backend
    Mobile --> Backend
    Backend --> Auth
    Backend --> DB
    Backend --> Files
    Files --> CDN
    Backend --> Notifications
    Backend --> AI
    Backend --> External
    Backend --> Observability
    Auth --> Observability
    Notifications --> Observability
    AI --> Observability
```

### Diagrama de capas de alto nivel

```mermaid
flowchart TB
    Clients["Clientes: Web y movil"]
    Edge["Entrada al sistema: entrega, seguridad, balanceo y politicas"]
    App["Backend modular: casos de uso y coordinacion"]
    Domains["Dominios: reglas, limites y eventos"]
    Data["Persistencia: datos operativos, historicos y auditoria"]
    Async["Procesamiento asincrono y colas"]
    Files["Archivos y media"]
    Integrations["Integraciones externas"]
    AI["IA asistiva y auditable"]
    Obs["Logging, metricas, trazabilidad y auditoria"]

    Clients --> Edge
    Edge --> App
    App --> Domains
    Domains --> Data
    App --> Async
    App --> Files
    App --> Integrations
    App --> AI
    App --> Obs
    Domains --> Obs
    Async --> Obs
```

### Relacion entre partes principales

Frontend Web:

1. Sera una aplicacion cliente para usuarios internos y posiblemente usuarios finales segun fases futuras.
2. No se definen pantallas ni componentes en esta fase.
3. Debera consumir capacidades del backend mediante contratos que se definiran en fases posteriores.

Aplicacion movil:

1. Debera soportar contextos donde la movilidad sea central para entrenadores, staff o clientes.
2. No se define alcance funcional ni tecnologia.
3. Debera respetar permisos, seguridad y consistencia de experiencia.

Backend:

1. Sera el nucleo coordinador de casos de uso y dominios.
2. Debera organizarse modularmente.
3. Debera proteger el Core.
4. Debera separar dominio, aplicacion, infraestructura e interfaces.

Base de datos:

1. Sera responsable de persistencia transaccional y datos del producto.
2. No se disenan tablas, entidades fisicas ni indices en esta fase.
3. Debera soportar estrategia multitenant, historial, auditoria y crecimiento.

Almacenamiento de archivos:

1. Gestionara imagenes, videos, documentos y temporales.
2. Debera operar separado de la base de datos transaccional.
3. Debera integrarse con CDN y backups.

Sistema de autenticacion:

1. Gestionara identidad, sesiones y autenticacion.
2. Debera integrarse con permisos y organizaciones.
3. No se elige proveedor ni implementacion.

Servicios externos:

1. Incluiran pagos, comunicaciones, analitica externa, herramientas operativas u otros servicios futuros.
2. Deberan aislarse mediante adaptadores y limites claros.
3. No deberan contaminar el dominio.

IA:

1. Debera ser opcional, explicable, auditable y asistiva.
2. No debera reemplazar al entrenador ni tomar decisiones irreversibles.
3. Debera respetar permisos, privacidad, contexto y confirmacion humana.

Sistema de notificaciones:

1. Debera soportar comunicaciones transaccionales y operativas.
2. Debera desacoplarse mediante procesamiento asincrono cuando corresponda.
3. Debera evitar bloquear tareas principales.

## Estilo Arquitectonico

### Alternativa 1: Monolito tradicional

Ventajas:

1. Simplicidad inicial.
2. Menor costo operativo.
3. Menor complejidad de despliegue.
4. Desarrollo inicial mas directo.

Desventajas:

1. Riesgo alto de acoplamiento interno.
2. Limites de dominio poco claros si no se gobierna bien.
3. Dificultad para escalar equipos y capacidades a largo plazo.
4. Mayor riesgo de convertirse en un bloque dificil de modificar.

Evaluacion:

Puede ser rapido al inicio, pero no protege suficientemente la vision de sistema operativo del gimnasio durante anos si no se imponen limites modulares fuertes.

### Alternativa 2: Microservicios

Ventajas:

1. Escalabilidad independiente por servicio.
2. Despliegue independiente.
3. Aislamiento fuerte entre capacidades.
4. Puede favorecer equipos autonomos cuando existe escala organizacional.

Desventajas:

1. Alta complejidad operativa.
2. Costos altos de observabilidad, redes, despliegue, versionado y consistencia.
3. Riesgo de distribuir un dominio aun inmaduro.
4. Mayor dificultad para mantener consistencia transaccional.
5. Puede introducir sobreingenieria antes de validar necesidades reales.

Evaluacion:

No se recomienda como punto de partida. Contradice la regla de simplicidad si todavia no existen volumen, equipos, dominios estables ni cuellos de botella que lo justifiquen.

### Alternativa 3: Modular Monolith

Ventajas:

1. Mantiene simplicidad operativa inicial.
2. Permite limites internos claros.
3. Favorece alta cohesion y bajo acoplamiento.
4. Permite evolucion incremental por dominios.
5. Facilita pruebas integradas y gobernanza.
6. Reduce costo de coordinacion distribuida.
7. Permite extraer dominios en el futuro con menor dolor si los limites se respetan.

Desventajas:

1. Requiere disciplina arquitectonica fuerte.
2. Puede degradarse a monolito tradicional si no se gobiernan dependencias.
3. Escalado independiente por dominio no es inmediato.
4. Requiere reglas claras para comunicacion interna y propiedad de datos.

Evaluacion:

Es la mejor opcion inicial para Lifty porque equilibra mantenibilidad, simplicidad, escalabilidad progresiva y trabajo incremental.

### Alternativa 4: Arquitectura hibrida

Ventajas:

1. Permite mantener un nucleo modular y extraer capacidades especificas.
2. Puede aislar procesos pesados, notificaciones, IA o integraciones.
3. Favorece evolucion basada en evidencia.
4. Permite escalar partes criticas sin romper todo el sistema.

Desventajas:

1. Puede aumentar complejidad si se adopta demasiado temprano.
2. Requiere criterios claros para decidir extracciones.
3. Puede generar dos modelos operativos al mismo tiempo.

Evaluacion:

Es deseable como destino evolutivo, no como punto de partida completo.

### Recomendacion

Se recomienda iniciar con un Modular Monolith preparado para evolucionar hacia arquitectura hibrida.

Justificacion tecnica:

1. Protege la simplicidad inicial.
2. Permite modularidad real sin complejidad distribuida prematura.
3. Favorece trabajo incremental por dominios.
4. Reduce acoplamiento si se gobiernan dependencias.
5. Mantiene cohesion del Core.
6. Permite escalar horizontalmente el backend completo en etapas tempranas.
7. Permite extraer dominios o procesos cuando haya evidencia de carga, autonomia o complejidad.
8. Es compatible con Clean Architecture, SOLID y Domain Driven Design como principios.

Condicion de aceptacion:

El Modular Monolith solo es aceptable si los limites internos se respetan. Si los dominios se acoplan libremente, la arquitectura fracasa aunque el despliegue funcione.

## Organizacion del Proyecto

La estructura del repositorio debera permitir separar aplicaciones, dominios, librerias compartidas, documentacion, infraestructura, pruebas, scripts y configuracion.

No se crean carpetas tecnicas en esta fase. Esta es una propuesta de organizacion futura.

### Estructura general propuesta

```text
/
  apps/
    web/
    mobile/
    backend/
  packages/
    shared-kernel/
    config/
    testing/
    observability/
  domains/
    identity/
    organizations/
    members/
    training/
    nutrition/
    scheduling/
    payments/
    commerce/
    analytics/
    notifications/
    media/
    ai/
  infrastructure/
    environments/
    deployment/
    observability/
    security/
  tests/
    acceptance/
    integration/
    performance/
    security/
  docs/
  scripts/
  config/
```

### Organizacion de carpetas

apps:

1. Contendra aplicaciones ejecutables.
2. Separara frontend web, aplicacion movil y backend.
3. No debera mezclar reglas de dominio con detalles de interfaz.

packages:

1. Contendra librerias compartidas.
2. Solo debera incluir codigo realmente reutilizable.
3. Debera evitar convertirse en un espacio generico sin propiedad clara.

domains:

1. Contendra dominios de negocio con limites explicitos.
2. Cada dominio debera tener responsabilidad definida.
3. Las dependencias entre dominios deberan estar controladas.

infrastructure:

1. Contendra definiciones futuras de ambientes, despliegue, observabilidad y seguridad.
2. No se eligen proveedores ni herramientas en esta fase.
3. Debera separar infraestructura de reglas del dominio.

tests:

1. Contendra pruebas transversales por tipo o nivel.
2. Las pruebas especificas de cada dominio podran vivir cerca del dominio cuando se defina la convencion final.
3. La estrategia definitiva se documentara en la fase correspondiente.

docs:

1. Contendra documentacion viva.
2. Debera versionarse y mantenerse sincronizada con cambios relevantes.
3. Seguira siendo parte del producto.

scripts:

1. Contendra automatizaciones de apoyo.
2. No debera ocultar conocimiento operacional no documentado.

config:

1. Contendra configuracion compartida del proyecto.
2. No debera almacenar secretos.
3. Su estructura definitiva dependera de tecnologias futuras.

## Division por Dominios

Esta division define limites y responsabilidades iniciales. No desarrolla modulos ni disena implementacion.

### Identity

Responsabilidad:

1. Identidad de usuarios.
2. Autenticacion.
3. Sesiones.
4. Vinculacion de usuarios con organizaciones.
5. Base del control de acceso.

Limites:

1. No decide reglas comerciales de membresia.
2. No gestiona rutinas.
3. No reemplaza autorizacion especifica de cada dominio.

### Organizations

Responsabilidad:

1. Organizaciones deportivas.
2. Estructura organizacional.
3. Contexto multitenant.
4. Roles organizacionales de alto nivel.
5. Configuraciones organizacionales futuras.

Limites:

1. No gestiona pagos en detalle.
2. No define rutinas.
3. No almacena archivos propios salvo referencias de negocio.

### Members

Responsabilidad:

1. Personas atendidas por una organizacion.
2. Relacion entre cliente, alumno, socio o deportista y organizacion.
3. Estado general de pertenencia.
4. Informacion operativa necesaria para atencion.

Limites:

1. No autentica usuarios.
2. No procesa cobros.
3. No define planes de entrenamiento.

### Training

Responsabilidad:

1. Rutinas.
2. Planes de entrenamiento.
3. Asignaciones.
4. Progreso.
5. Historial de entrenamiento.

Limites:

1. No diagnostica condiciones medicas.
2. No reemplaza criterio del entrenador.
3. No gestiona cobros.

### Nutrition

Responsabilidad:

1. Informacion nutricional futura.
2. Planes o pautas cuando sean parte del producto.
3. Seguimiento no medico si se habilita.

Limites:

1. No realiza diagnosticos medicos.
2. No prescribe tratamientos.
3. Su alcance debera validarse legal y funcionalmente.

### Scheduling

Responsabilidad:

1. Reservas.
2. Clases.
3. Turnos.
4. Disponibilidad.
5. Calendarios operativos.

Limites:

1. No procesa pagos.
2. No define identidad.
3. No gestiona entrenamiento salvo relacion con actividades programadas.

### Payments

Responsabilidad:

1. Pagos.
2. Cobros.
3. Estados de pago.
4. Integraciones de pago futuras.
5. Historial financiero operativo.

Limites:

1. No define precios comerciales completos si pertenecen a Commerce.
2. No almacena credenciales sensibles sin controles especializados.
3. No decide permisos generales.

### Commerce

Responsabilidad:

1. Planes comerciales.
2. Productos o servicios vendibles.
3. Suscripciones.
4. Promociones o reglas comerciales futuras.

Limites:

1. No ejecuta pagos por si mismo.
2. No define identidad.
3. No debe mezclar reglas comerciales con contabilidad externa sin limites claros.

### Analytics

Responsabilidad:

1. Indicadores.
2. Reportes.
3. Metricas operativas.
4. Analisis de uso.
5. Informacion para decisiones.

Limites:

1. No debe ser fuente primaria de datos operativos.
2. No debe modificar el Core.
3. No debe mezclar datos entre tenants.

### Notifications

Responsabilidad:

1. Notificaciones transaccionales.
2. Recordatorios.
3. Comunicaciones operativas.
4. Preferencias de comunicacion futuras.
5. Integracion con canales externos.

Limites:

1. No decide reglas de negocio origen.
2. No debe bloquear flujos principales.
3. No debe enviar informacion sin autorizacion y contexto.

### Media

Responsabilidad:

1. Imagenes.
2. Videos.
3. Documentos.
4. Archivos temporales.
5. Metadatos de archivos.

Limites:

1. No almacena datos transaccionales principales.
2. No decide permisos de negocio por si mismo.
3. No debe exponer archivos sin autorizacion.

### AI

Responsabilidad:

1. Capacidades asistivas de IA.
2. Generacion, resumen, explicacion o sugerencias.
3. Registro de uso relevante.
4. Politicas de supervision humana.
5. Integracion con proveedores futuros.

Limites:

1. No toma decisiones irreversibles.
2. No reemplaza al entrenador.
3. No ignora permisos.
4. No usa datos sensibles sin base y control.

## Comunicacion entre Dominios

La comunicacion entre dominios debera minimizar acoplamiento y mantener responsabilidades claras.

### Comunicacion sincrona

Uso recomendado:

1. Consultas o comandos que requieren respuesta inmediata.
2. Validaciones necesarias para completar una accion del usuario.
3. Coordinacion de casos de uso dentro del backend modular.

Reglas:

1. Debe atravesar limites explicitos.
2. No debe permitir acceso libre a detalles internos de otro dominio.
3. No debe crear ciclos de dependencia.
4. Debe ser preferida solo cuando la respuesta inmediata sea necesaria.

Justificacion:

La comunicacion sincrona es simple y clara para tareas de usuario, pero puede aumentar acoplamiento si se abusa.

### Comunicacion asincrona

Uso recomendado:

1. Procesos pesados.
2. Notificaciones.
3. Actualizacion de analiticas.
4. Procesamiento de archivos.
5. Integraciones externas.
6. Tareas de IA no inmediatas.

Reglas:

1. Debe ser idempotente cuando sea posible.
2. Debe permitir reintentos.
3. Debe registrar fallos observables.
4. No debe ocultar errores que requieren accion.
5. Debe proteger consistencia del Core.

Justificacion:

La comunicacion asincrona reduce bloqueo al usuario, mejora resiliencia y permite procesar carga variable.

### Eventos

Los eventos deberan representar hechos relevantes que ya ocurrieron.

Ejemplos conceptuales:

1. Usuario creado.
2. Organizacion creada.
3. Permiso modificado.
4. Rutina asignada.
5. Archivo procesado.
6. Notificacion solicitada.

Reglas:

1. Los eventos no deben contener informacion sensible innecesaria.
2. Los eventos no deben exponer detalles internos de implementacion.
3. Los consumidores no deben modificar el significado del evento.
4. Los eventos importantes deben ser observables.
5. La taxonomia definitiva de eventos se definira en fases posteriores.

### Responsabilidades

1. Cada dominio es responsable de sus reglas.
2. Ningun dominio debe modificar datos internos de otro dominio directamente.
3. Las dependencias deben ser explicitas.
4. Los dominios Core requieren proteccion adicional.
5. La orquestacion de casos complejos debe vivir en una capa de aplicacion, no dispersa en dominios.

## Estrategia Multitenant

La estrategia multitenant debe permitir escalar desde un gimnasio hasta miles, protegiendo aislamiento, seguridad, operacion y costos.

### Alternativa 1: Shared Database

Descripcion:

Todos los tenants comparten una misma base de datos.

Ventajas:

1. Menor costo operativo inicial.
2. Administracion mas simple.
3. Migraciones centralizadas.
4. Escalamiento inicial mas directo.

Desventajas:

1. Requiere controles estrictos de aislamiento.
2. Mayor impacto potencial ante errores de autorizacion.
3. Puede complicar necesidades especiales de tenants grandes.
4. Riesgo de crecimiento desigual entre tenants.

### Alternativa 2: Shared Schema

Descripcion:

Todos los tenants comparten base y esquema, diferenciados por identificacion de tenant en los datos.

Ventajas:

1. Simple para operar al inicio.
2. Eficiente en costos.
3. Facilita analitica agregada si se gobierna correctamente.
4. Permite evolucion inicial rapida.

Desventajas:

1. Aislamiento logico depende de disciplina tecnica.
2. Errores de filtrado por tenant pueden ser graves.
3. Migraciones afectan a todos los tenants.
4. Requiere auditoria, testing y permisos muy estrictos.

### Alternativa 3: Schema per Tenant

Descripcion:

Cada tenant tiene un esquema separado dentro de una misma plataforma de base de datos.

Ventajas:

1. Mejor aislamiento que shared schema.
2. Puede facilitar exportaciones o mantenimiento por tenant.
3. Reduce algunos riesgos de mezcla accidental.
4. Permite cierta personalizacion operativa.

Desventajas:

1. Migraciones mas complejas.
2. Mayor carga operativa con miles de tenants.
3. Analitica transversal mas dificil.
4. Puede complicar automatizacion y despliegues.

### Alternativa 4: Database per Tenant

Descripcion:

Cada tenant tiene una base de datos independiente.

Ventajas:

1. Aislamiento fuerte.
2. Recuperacion por tenant mas simple.
3. Personalizacion avanzada posible.
4. Bueno para tenants grandes o regulados.

Desventajas:

1. Alto costo operativo.
2. Migraciones complejas a gran escala.
3. Mayor complejidad de monitoreo y provisionamiento.
4. Puede ser excesivo para gimnasios pequenos.

### Alternativa 5: Arquitectura hibrida

Descripcion:

Combina shared schema para la mayoria de tenants con aislamiento mayor para tenants especiales o datos altamente sensibles.

Ventajas:

1. Equilibra costo y aislamiento.
2. Permite iniciar simple y evolucionar.
3. Da salida futura para tenants grandes.
4. Permite aislar dominios o datos criticos si es necesario.

Desventajas:

1. Requiere reglas claras de clasificacion.
2. Mayor complejidad que una estrategia unica.
3. Requiere tooling operativo robusto.
4. Debe evitar inconsistencias entre modelos.

### Recomendacion multitenant

Se recomienda iniciar conceptualmente con Shared Schema estricto, disenado para evolucionar hacia una estrategia hibrida.

Justificacion tecnica:

1. Es la opcion mas simple para etapa inicial.
2. Permite menor costo operativo.
3. Facilita desarrollo incremental.
4. Es compatible con miles de tenants si se gobierna correctamente.
5. Puede evolucionar hacia aislamiento mayor para tenants grandes, datos especiales o necesidades regulatorias.
6. Evita complejidad prematura de database per tenant.

Condiciones obligatorias:

1. Todo dato tenant-aware debe estar asociado a tenant.
2. El aislamiento debe validarse con pruebas.
3. Los permisos deben evaluarse en cada operacion sensible.
4. La auditoria debe permitir investigar accesos y cambios.
5. No se debe permitir acceso cross-tenant sin autorizacion explicita y documentada.
6. La estrategia definitiva debera registrarse en ADR antes de implementarse.

## Gestion de Archivos

Los archivos no deben almacenarse como datos transaccionales principales. Deben gestionarse mediante almacenamiento especializado, metadatos controlados, permisos y politicas de ciclo de vida.

### Tipos de archivos

Imagenes:

1. Fotos de perfil.
2. Imagenes de ejercicios.
3. Imagenes organizacionales.
4. Evidencia visual futura cuando corresponda.

Videos:

1. Videos de ejercicios.
2. Videos de tecnica.
3. Videos de progreso.
4. Contenido educativo futuro.

Documentos:

1. Adjuntos administrativos.
2. Documentos operativos.
3. Comprobantes o archivos asociados a procesos futuros.

Archivos temporales:

1. Cargas parciales.
2. Procesamientos intermedios.
3. Importaciones.
4. Exportaciones.

### Estrategia general

1. Usar almacenamiento de objetos o equivalente, sin elegir proveedor.
2. Guardar en la base de datos solo metadatos y referencias.
3. Proteger acceso mediante autorizacion.
4. Separar archivos permanentes y temporales.
5. Definir politicas de expiracion para temporales.
6. Procesar archivos pesados de forma asincrona.
7. Usar CDN para entrega eficiente cuando corresponda.
8. Mantener backups y versionado segun criticidad.
9. Auditar accesos sensibles.
10. Evitar exposicion publica accidental.

### CDN

La CDN debera utilizarse para mejorar rendimiento de entrega de archivos publicos o semipublicos, siempre respetando permisos.

No todo archivo debe estar en CDN. Los archivos sensibles deberan requerir controles adicionales.

### Backups

La estrategia de backups debera considerar:

1. Archivos criticos.
2. Metadatos asociados.
3. Restauracion por tenant cuando sea posible.
4. Retencion.
5. Borrado seguro.
6. Cumplimiento legal futuro.

## Seguridad de Alto Nivel

La seguridad es parte del Core.

### Autenticacion

1. Debe identificar usuarios de forma confiable.
2. Debe soportar sesiones seguras.
3. Debe permitir evolucion hacia mecanismos mas fuertes si el producto lo requiere.
4. No se elige proveedor ni mecanismo definitivo.

### Autorizacion

1. Debe evaluar permisos por usuario, organizacion, rol y contexto.
2. Debe aplicar minimo privilegio.
3. Debe proteger acciones y datos.
4. Debe impedir acceso cross-tenant no autorizado.
5. Debe ser consistente entre aplicaciones cliente y backend.

### Gestion de sesiones

1. Las sesiones deben poder invalidarse.
2. Las sesiones deben tener controles de expiracion.
3. Las sesiones deben protegerse contra uso indebido.
4. Los cambios sensibles pueden requerir validaciones adicionales.

### Auditoria

1. Las acciones relevantes deben dejar registro.
2. Los cambios en permisos deben auditarse.
3. Los accesos sensibles deben ser rastreables.
4. La auditoria debe proteger privacidad.
5. La auditoria no debe ser editable por usuarios no autorizados.

### Proteccion de datos

1. Los datos sensibles deben minimizarse.
2. El acceso debe ser explicito.
3. Los datos deben separarse por tenant.
4. La exposicion en logs debe evitarse.
5. El cifrado y politicas de retencion se definiran posteriormente.

## Escalabilidad

La arquitectura debe crecer de forma progresiva, no sobredisenada.

### Crecimiento horizontal

1. El backend debera poder ejecutarse en multiples instancias cuando sea necesario.
2. Las sesiones no deberian depender de memoria local no compartida.
3. Los procesos pesados deberan separarse de solicitudes interactivas.
4. Los dominios con alta carga podran extraerse si existe evidencia.

### Crecimiento vertical

1. Puede ser suficiente en etapas iniciales.
2. No debe ser la unica estrategia de largo plazo.
3. Debe usarse mientras sea simple, seguro y costo-efectivo.

### Cache

1. La cache debera aplicarse donde reduzca latencia o carga real.
2. No debe usarse para ocultar problemas de modelo o consultas.
3. Debe tener reglas claras de invalidacion.
4. No debe comprometer permisos ni aislamiento tenant.
5. No se elige tecnologia de cache en esta fase.

### Colas

1. Deberan usarse para procesos asincronos.
2. Deberan permitir reintentos.
3. Deberan registrar fallos.
4. Deberan evitar bloquear la experiencia del usuario.
5. No se elige tecnologia de colas en esta fase.

### Procesamiento asincrono

Aplicara especialmente a:

1. Notificaciones.
2. Procesamiento de archivos.
3. Exportaciones.
4. Importaciones.
5. Analiticas.
6. Tareas de IA.
7. Integraciones externas.

### Balanceo de carga

1. Debera distribuir trafico entre instancias.
2. Debera integrarse con health checks.
3. Debera soportar despliegues sin interrupciones cuando sea posible.
4. No se elige proveedor ni implementacion.

## Observabilidad

La observabilidad debe permitir operar Lifty con confianza.

### Logging

1. Registrar eventos tecnicos relevantes.
2. Registrar errores accionables.
3. Evitar informacion sensible innecesaria.
4. Incluir contexto suficiente para diagnostico.
5. Diferenciar logs tecnicos de auditoria.

### Metricas

1. Rendimiento de tareas frecuentes.
2. Latencia de operaciones criticas.
3. Errores por dominio.
4. Uso de recursos.
5. Procesamiento asincrono.
6. Uso de capacidades Core.
7. Indicadores de salud por tenant cuando corresponda.

### Monitoreo

1. Detectar caidas.
2. Detectar degradacion.
3. Detectar errores recurrentes.
4. Detectar colas acumuladas.
5. Detectar problemas de integraciones.

### Trazabilidad

1. Seguir una operacion entre capas.
2. Correlacionar solicitudes, eventos y procesos asincronos.
3. Respetar privacidad.
4. Ayudar a diagnosticar incidentes.

### Auditoria

1. Registrar acciones relevantes de usuarios.
2. Registrar cambios de permisos.
3. Registrar cambios sensibles.
4. Soportar investigacion de incidentes.
5. Mantener integridad de registros.

## Gestion de Errores

### Principios generales

1. Los errores no deben ocultarse.
2. Los errores deben clasificarse.
3. Los errores recuperables deben permitir recuperacion.
4. Los errores no recuperables deben informar claramente el estado.
5. Los errores sensibles no deben exponer datos privados.
6. Los fallos importantes deben ser observables.
7. La experiencia del usuario debe recibir mensajes utiles y accionables.

### Recuperacion

1. Reintentos para operaciones idempotentes.
2. Compensaciones cuando existan procesos distribuidos futuros.
3. Estados intermedios claros en procesos largos.
4. Posibilidad de reprocesar tareas fallidas cuando sea seguro.

### Resiliencia

1. Fallos de servicios externos no deben derribar el sistema completo.
2. Las integraciones deben tener limites y timeouts.
3. Las colas deben absorber picos cuando sea razonable.
4. La degradacion controlada es preferible a fallo total.

### Consistencia

1. El Core requiere consistencia fuerte cuando afecte identidad, permisos, organizaciones, rutinas, historial o seguridad.
2. Procesos secundarios pueden aceptar consistencia eventual cuando este justificado.
3. La consistencia eventual debe ser visible y comprensible cuando afecte experiencia.

## Riesgos Arquitectonicos

### Riesgo 1: Monolito modular degradado a monolito acoplado

Causa:

Limites internos debiles, dependencias directas entre dominios y falta de gobernanza.

Impacto:

Alto. Dificulta mantenimiento, pruebas, escalabilidad y extraccion futura.

Probabilidad:

Media.

Mitigacion:

1. Reglas estrictas de dependencia.
2. ADR para limites relevantes.
3. Revisiones de arquitectura.
4. Tests de integracion por contratos internos cuando corresponda.
5. Documentacion viva.

### Riesgo 2: Aislamiento multitenant insuficiente

Causa:

Errores de autorizacion, filtrado incompleto por tenant o permisos inconsistentes.

Impacto:

Critico. Puede comprometer datos y confianza.

Probabilidad:

Media.

Mitigacion:

1. Modelo de permisos desde el diseno.
2. Pruebas de aislamiento.
3. Auditoria.
4. Revisiones de seguridad.
5. Reglas obligatorias para acceso a datos tenant-aware.

### Riesgo 3: Sobreingenieria temprana

Causa:

Adoptar microservicios, herramientas o patrones complejos antes de necesidad demostrada.

Impacto:

Alto. Aumenta costos, lentitud y deuda operativa.

Probabilidad:

Media.

Mitigacion:

1. Regla de simplicidad.
2. Decisiones por evidencia.
3. ADR para cambios estructurales.
4. Postergar tecnologias hasta fases correspondientes.

### Riesgo 4: Dominio mal dividido

Causa:

Definir limites antes de comprender suficientemente procesos reales.

Impacto:

Alto. Genera duplicacion, acoplamiento y redisenos.

Probabilidad:

Media.

Mitigacion:

1. Tratar dominios iniciales como candidatos.
2. Validar con descubrimiento de producto.
3. Evitar implementacion prematura.
4. Ajustar mediante ADR.

### Riesgo 5: Observabilidad tardia

Causa:

Construir funcionalidades sin capacidad de diagnostico.

Impacto:

Alto. Dificulta operacion, soporte y mejora.

Probabilidad:

Media.

Mitigacion:

1. Incluir observabilidad en Definition of Done.
2. Definir eventos, logs y metricas por capacidad critica.
3. Separar auditoria de logging tecnico.

### Riesgo 6: IA incorporada sin control

Causa:

Agregar IA por moda, sin permisos, explicabilidad, auditoria ni supervision humana.

Impacto:

Alto. Puede afectar confianza, privacidad y seguridad.

Probabilidad:

Media.

Mitigacion:

1. IA opcional.
2. Explicabilidad.
3. Confirmacion humana.
4. Auditoria.
5. ADR especificos para capacidades IA.

### Riesgo 7: Archivos sin gobierno

Causa:

Guardar archivos sin politicas claras de permisos, ciclo de vida, backups y CDN.

Impacto:

Medio-alto. Puede afectar costos, seguridad y rendimiento.

Probabilidad:

Media.

Mitigacion:

1. Separar archivos de datos transaccionales.
2. Definir metadatos y permisos.
3. Politicas de temporales.
4. Backups y auditoria.

### Riesgo 8: Dependencia prematura de proveedores

Causa:

Elegir servicios concretos antes de validar necesidades y restricciones.

Impacto:

Medio-alto. Puede generar lock-in, costos o migraciones.

Probabilidad:

Media.

Mitigacion:

1. Postergar seleccion de proveedores.
2. Definir interfaces conceptuales.
3. Evaluar alternativas con ADR.
4. Documentar criterios de salida.

## Decisiones Pendientes

Estas decisiones no deben tomarse en esta fase.

### Lenguajes y frameworks

Se pospone porque todavia no se ha definido la fase tecnica de implementacion, criterios de equipo, ecosistema, tooling ni restricciones operativas.

### Proveedor cloud

Se pospone porque la arquitectura debe mantenerse portable hasta comparar costos, regiones, servicios, seguridad, observabilidad y operacion.

### Base de datos especifica

Se pospone porque aun no se disena modelo de dominio ni patrones de consulta, consistencia, auditoria y escalabilidad.

### Modelo fisico de datos

Se pospone porque esta fase no disena tablas, indices, entidades persistentes ni migraciones.

### APIs y endpoints

Se pospone porque primero deben validarse dominios, casos de uso y contratos de alto nivel.

### Framework de autenticacion o proveedor de identidad

Se pospone porque primero deben definirse requisitos concretos de identidad, sesiones, permisos y compliance.

### Proveedor de archivos y CDN

Se pospone porque primero deben definirse volumen, sensibilidad, patrones de acceso, costos y politicas de retencion.

### Proveedor de IA

Se pospone porque la IA debe evaluarse por casos de uso, privacidad, explicabilidad, auditoria, costo y control humano.

### Tecnologia de colas

Se pospone porque aun no se conocen volumenes, tipos de tareas, garantias de entrega ni requerimientos operativos.

### Tecnologia de cache

Se pospone porque la cache debe responder a mediciones o riesgos concretos, no a optimizacion prematura.

### Estrategia definitiva multitenant

Se recomienda una direccion conceptual, pero la decision definitiva requiere ADR, validacion de seguridad, costos, migraciones y escenarios de tenants grandes.

### Extraccion a servicios independientes

Se pospone porque debe basarse en evidencia de carga, autonomia, despliegue, limites de dominio y costo operativo.

### Modelo de permisos detallado

Se pospone porque requiere analisis especifico del Core, roles, acciones, organizaciones y experiencia.

### Estrategia de backups definitiva

Se pospone porque depende de datos, archivos, compliance, proveedor e impacto operativo.

### Estrategia de observabilidad con herramientas

Se pospone porque no se han elegido tecnologias ni entorno operativo.

## Done de esta fase

Este documento se considera Done cuando:

1. Explica vision general con diagramas de alto nivel.
2. Compara estilos arquitectonicos.
3. Recomienda Modular Monolith preparado para evolucion hibrida.
4. Propone organizacion general del repositorio.
5. Define dominios principales sin desarrollarlos.
6. Define comunicacion entre dominios.
7. Analiza estrategia multitenant y recomienda una direccion.
8. Define gestion de archivos.
9. Define seguridad de alto nivel.
10. Define escalabilidad.
11. Define observabilidad.
12. Define gestion de errores.
13. Identifica riesgos arquitectonicos.
14. Lista decisiones pendientes.
15. No escribe codigo.
16. No elige frameworks, lenguajes ni proveedores.
17. No disena base de datos detallada.
18. No disena APIs.
19. No implementa modulos.

## Pendiente de aprobacion

Antes de avanzar, esta Arquitectura General del Sistema debe ser revisada y aprobada. No se debe continuar automaticamente con modelo de dominio, base de datos, APIs, implementacion ni ninguna otra fase.
