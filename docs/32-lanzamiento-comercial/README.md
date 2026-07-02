# Etapa 8 - Lanzamiento Comercial

## Estado

Implementada para revision tecnica y preparacion operativa.

## Objetivo

Preparar, validar y publicar la primera version estable de Lifty para que pueda ser utilizada por gimnasios reales bajo un entorno de produccion.

Esta etapa deja el producto preparado dentro del repositorio. La publicacion real en servidores, dominios, certificados y servicios externos requiere credenciales, proveedores y decisiones operativas fuera del entorno local.

## Fuente rectora

Esta etapa se apoya en:

- Project Bible.
- Prompt Maestro.
- Arquitectura General.
- Modelo de Dominio.
- Modelo de Datos.
- Modelo de APIs.
- Modelo de Integraciones.
- Modelo de Seguridad.
- Modelo Operacional.
- Modelo de Calidad.
- Etapas implementativas 1 a 7.

## Fase 8.1 - Infraestructura de Produccion

Preparado:

- Variables de entorno ampliadas para produccion.
- Readiness endpoint conceptual para verificar configuracion.
- Checklist documental para servidores, base de datos, archivos, dominios, SSL, CDN, backups y recuperacion.

Pendiente fuera del repo:

- Seleccion de proveedor.
- Provisionamiento real.
- Dominio real.
- Certificados reales.
- Backups automatizados reales.
- Plan de recuperacion probado.

## Fase 8.2 - Seguridad

Preparado:

- Helmet activo.
- CORS configurable por variable de entorno.
- HTTPS obligatorio configurable por `REQUIRE_HTTPS`.
- Rate limiting basico configurable por `RATE_LIMIT_WINDOW_MS` y `RATE_LIMIT_MAX`.
- Validacion global de DTOs.
- Auditoria funcional existente en modulos previos.

Pendiente:

- WAF o proteccion perimetral real.
- Gestion externa de secretos.
- Auditoria formal de dependencias antes del release.
- Prueba de permisos por rol en entorno productivo.

## Fase 8.3 - Calidad Final

Validaciones esperadas:

- Flujos administrativos.
- Flujos de entrenador.
- Flujos de alumno.
- APIs principales.
- PWA.
- Mobile.
- Compatibilidad de navegadores.
- Rendimiento.
- Offline donde aplique.

Se incorporo una pantalla de validacion de produccion para registrar checks por area, estado, severidad y notas.

## Fase 8.4 - Migracion Inicial

Preparado:

- Registro de gimnasio existente.
- Suscripcion comercial por organizacion.
- Onboarding por organizacion.
- Seguimiento de pasos iniciales.

El alta guiada queda soportada por la pantalla de onboarding y los datos de progreso.

## Fase 8.5 - Sistema de Suscripciones

Preparado:

- Suscripcion SaaS asociada a una organizacion.
- Estado de licencia.
- Estado de pago.
- Historial de pagos.
- Suspension, reactivacion y cancelacion mediante estado.

Regla comercial:

- No existen limites por cantidad de alumnos, entrenadores, sucursales o funcionalidades.
- La condicion de uso comercial es que la suscripcion este activa.

## Fase 8.6 - Onboarding

Preparado:

- Bienvenida.
- Creacion de administrador.
- Configuracion del gimnasio.
- Invitacion de entrenadores.
- Invitacion de empleados.
- Configuracion inicial recomendada.
- Estado general del onboarding.

## Fase 8.7 - Sitio Web Comercial

Preparado:

- Pagina comercial interna de Lifty.
- Propuesta de valor.
- Beneficios.
- Plan de suscripcion.
- Contacto comercial.
- Acceso a registro.

Pendiente:

- Capturas definitivas del sistema.
- Politica de privacidad legal final.
- Terminos y condiciones legales finales.
- Dominio publico definitivo.

## Fase 8.8 - Centro de Ayuda

Preparado:

- Articulos por rol.
- Categorias.
- Contenido textual.
- Campo para videos futuros.
- Consulta de articulos publicados.

Roles contemplados:

- Administrador.
- Entrenador.
- Alumno.
- Soporte.
- Superadministrador.

## Fase 8.9 - Monitoreo Operativo

Preparado:

- Eventos tecnicos existentes.
- Readiness endpoint.
- Registro conceptual de validaciones.

Pendiente:

- Herramienta APM real.
- Alertas externas.
- Monitoreo de infraestructura.
- Uptime externo.
- Centralizacion de logs en produccion.

## Fase 8.10 - Versionado y Publicacion

Preparado:

- Registro de notas de version.
- Version inicial documentable.
- Checklist de publicacion.
- Build de produccion verificable.

Pendiente:

- Etiqueta Git real.
- Publicacion oficial.
- Release firmado o aprobado.

## Fase 8.11 - Validacion en Produccion

Preparado:

- Checklist editable de validaciones.
- Clasificacion por severidad.
- Estado por item.
- Fecha de aprobacion cuando corresponde.

Flujos minimos a validar:

- Registro de nuevos gimnasios.
- Inicio de sesion.
- Gestion de alumnos.
- Gestion de entrenadores.
- Membresias.
- Rutinas.
- Entrenamientos.
- Suscripciones.
- Notificaciones.
- Reportes.

## Entregables Implementados

- Modulo backend `launch`.
- Modelos persistentes de suscripciones, pagos, onboarding, ayuda, releases, validacion y contactos comerciales.
- Endpoints conceptuales de lanzamiento.
- Pantallas funcionales de sitio comercial, suscripciones, onboarding, centro de ayuda y preparacion de release.
- Variables de entorno productivas base.
- Seguridad configurable de lanzamiento.
- Documento oficial de la etapa.

## Riesgos

- Declarar version estable sin infraestructura real probada.
- Confiar en rate limiting en memoria para produccion distribuida.
- No validar permisos finales con usuarios reales.
- No probar backups y recuperacion antes del primer cliente.
- Publicar sin terminos legales revisados.
- Lanzar sin monitoreo externo y alertas.

## Decisiones Pendientes

- Proveedor cloud.
- Motor final de produccion.
- Proveedor de archivos.
- CDN.
- Dominio.
- Certificados.
- Proveedor de monitoreo.
- Proveedor de secretos.
- Politica legal final.
- Etiquetado de version final.

## Done

La etapa queda lista para revision cuando:

- El backend expone capacidades de lanzamiento.
- El frontend permite gestionar lanzamiento, suscripciones, ayuda y onboarding.
- La seguridad productiva basica es configurable.
- La documentacion de lanzamiento esta disponible.
- La generacion Prisma pasa.
- El build web pasa.
- La verificacion del monorepo pasa.

La etapa queda lista para produccion real solo cuando se completen y prueben los elementos externos pendientes.
