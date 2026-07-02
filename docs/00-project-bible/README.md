# Project Bible

## Estado

Fase 1. Documento desarrollado para revision y aprobacion.

Este documento define la identidad del producto. No define arquitectura tecnica, backend, frontend, base de datos, APIs, pantallas, modulos funcionales ni logica de negocio implementable. Las decisiones tecnicas concretas deberan validarse en fases posteriores y registrarse donde corresponda.

## Proposito del documento

El Project Bible es la referencia principal para preservar coherencia durante la construccion y evolucion de Lifty.

Debe ayudar a responder:

1. Que producto estamos construyendo.
2. Para quien lo estamos construyendo.
3. Que problemas debe resolver.
4. Que principios no deben romperse.
5. Que queda fuera, aunque parezca atractivo.
6. Como reconocer si una decision esta alineada con el producto.

## Identidad del producto

Lifty no es un software de gestion. Lifty es el sistema operativo del gimnasio.

Esta frase no debe entenderse como marketing. Debe funcionar como una decision de identidad.

Un software de gestion resuelve tareas aisladas. Un sistema operativo organiza como vive, trabaja y evoluciona una organizacion completa. Lifty debe aspirar a ser la capa diaria donde se conectan personas, operaciones, entrenamiento, informacion, permisos, decisiones y experiencia.

Pensar Lifty como sistema operativo cambia el criterio de producto:

1. No alcanza con registrar informacion; hay que hacerla util.
2. No alcanza con tener funciones; deben trabajar juntas.
3. No alcanza con administrar clientes; hay que mejorar la relacion con ellos.
4. No alcanza con mostrar datos; hay que ayudar a decidir.
5. No alcanza con digitalizar procesos rotos; hay que volverlos mas claros.
6. No alcanza con construir modulos; hay que proteger el nucleo del sistema.

Lifty debe ser la infraestructura operativa y cognitiva de una organizacion deportiva moderna.

## Vision

Construir el sistema operativo mas completo, claro y confiable para gimnasios, entrenadores personales y centros deportivos.

Lifty aspira a convertirse en el sistema operativo diario de organizaciones deportivas: un lugar donde gestion, entrenamiento, comunicacion, seguimiento, datos y experiencia del cliente funcionen de forma integrada, ordenada y facil de usar.

La vision no es crear una herramienta mas de administracion, sino una plataforma que eleve el estandar de como se opera, se acompana y se escala un negocio deportivo.

## Mision

Ayudar a gimnasios, entrenadores personales y centros deportivos a trabajar mejor, crecer con mas control y ofrecer una experiencia superior a sus clientes.

Lifty debe reducir desorden operativo, informacion dispersa, tareas repetitivas y decisiones tomadas a ciegas. A cambio, debe ofrecer claridad, estructura, trazabilidad y herramientas que permitan dedicar mas energia a entrenar, atender, retener y hacer crecer comunidades deportivas.

## Problemas que resuelve

### Fragmentacion operativa

Muchas organizaciones deportivas trabajan con herramientas separadas para pagos, asistencia, rutinas, comunicacion, reservas, seguimiento y administracion. Esto genera duplicacion de datos, errores, perdida de contexto y baja visibilidad del negocio.

### Gestion manual excesiva

Tareas repetitivas como registrar alumnos, controlar pagos, enviar recordatorios, revisar asistencia o actualizar planes consumen tiempo operativo que podria invertirse en atencion, venta, entrenamiento o estrategia.

### Falta de visibilidad

Los responsables del negocio suelen carecer de informacion clara sobre retencion, actividad, ingresos, capacidad, rendimiento operativo y comportamiento de clientes.

### Experiencia inconsistente del cliente

Cuando la organizacion opera con procesos improvisados, la experiencia del usuario final se vuelve irregular: mensajes tardios, rutinas poco claras, pagos confusos, reservas manuales o seguimiento debil.

### Dificultad para escalar

Lo que funciona con pocos clientes suele romperse al crecer. Sin procesos, permisos, datos confiables y herramientas centralizadas, el crecimiento aumenta el caos.

### Baja profesionalizacion digital

Muchos negocios deportivos quieren operar con mayor nivel profesional, pero las herramientas existentes pueden ser incompletas, dificiles de usar, poco integradas o no adaptadas al contexto local y operativo real.

## Objetivos

### Objetivos de producto

1. Crear una plataforma integral para operar negocios deportivos de forma ordenada.
2. Unificar informacion clave sin obligar a procesos innecesariamente complejos.
3. Mejorar la experiencia de administradores, entrenadores, staff y clientes.
4. Permitir que organizaciones pequenas puedan empezar simple y crecer sin migraciones traumaticas.
5. Dar soporte a distintos tipos de operacion deportiva sin perder coherencia.
6. Facilitar decisiones con informacion clara, accionable y confiable.
7. Incorporar automatizacion e inteligencia artificial solo cuando aporten valor real.

### Objetivos de organizacion del proyecto

1. Construir con documentacion viva y decisiones trazables.
2. Evitar crecimiento accidental de complejidad.
3. Mantener una identidad de producto consistente durante anos.
4. Separar claramente vision, decisiones, implementacion y operacion.
5. Validar supuestos antes de convertirlos en arquitectura o funcionalidades definitivas.

## Antiobjetivos

Lifty no debe convertirse en:

1. Un conjunto desordenado de funcionalidades sin criterio comun.
2. Un sistema dificil de usar que requiera capacitacion excesiva.
3. Una copia de herramientas existentes sin una propuesta superior.
4. Una plataforma que priorice configurabilidad extrema sobre claridad.
5. Un producto que agregue IA por moda sin utilidad comprobable.
6. Un sistema que fuerce a todos los negocios deportivos a operar igual.
7. Un software que sacrifique privacidad, seguridad o confianza por velocidad.
8. Un producto que dependa de decisiones tecnicas no documentadas.
9. Un proyecto que empiece a codificar antes de entender el dominio.
10. Una herramienta enfocada solo en administracion y desconectada de la experiencia real del entrenamiento.

## Publico objetivo

### Audiencias principales

1. Gimnasios independientes.
2. Cadenas de gimnasios pequenas o medianas.
3. Entrenadores personales.
4. Boxes, estudios boutique y centros de entrenamiento funcional.
5. Clubes y centros deportivos.
6. Estudios de pilates, yoga, indoor cycling u otras disciplinas guiadas.
7. Preparadores fisicos y equipos de entrenamiento.

### Usuarios internos del producto

1. Duenos y socios del negocio.
2. Administradores.
3. Recepcionistas o personal de atencion.
4. Entrenadores.
5. Coordinadores.
6. Responsables comerciales.
7. Responsables operativos.

### Usuarios finales indirectos

1. Socios o alumnos.
2. Deportistas.
3. Clientes de entrenamiento personalizado.
4. Familias o tutores, cuando aplique.
5. Empresas o grupos asociados, cuando aplique.

## Filosofia del producto

Lifty debe sentirse como una plataforma poderosa que no abruma.

La filosofia central es combinar profundidad operativa con claridad de uso. El producto debe poder crecer hacia escenarios complejos sin castigar a quien necesita empezar por lo esencial.

Cada decision debe favorecer:

1. Claridad antes que acumulacion.
2. Flujo de trabajo antes que lista de funciones.
3. Confianza antes que sorpresa.
4. Datos utiles antes que metricas decorativas.
5. Automatizacion asistida antes que perdida de control.
6. Flexibilidad guiada antes que configuracion infinita.
7. Evolucion sostenible antes que velocidad impulsiva.

## Core del producto

El Core es el conjunto de capacidades, conceptos y garantias que nunca pueden romperse.

Todo lo demas puede evolucionar, cambiar de forma, dividirse, simplificarse, reemplazarse o eliminarse. El Core debe permanecer confiable porque sostiene la identidad del producto y la confianza del usuario.

### Core conceptual inicial

1. Usuarios.
2. Organizaciones.
3. Permisos.
4. Rutinas.
5. Historial.
6. Seguridad.

### Garantias del Core

1. Un usuario debe estar correctamente identificado.
2. Una organizacion debe estar claramente delimitada.
3. Los permisos deben proteger acciones, informacion y responsabilidades.
4. Las rutinas deben preservar estructura, progreso y contexto.
5. El historial debe permitir entender que paso, cuando y por que.
6. La seguridad debe ser una propiedad permanente del sistema, no una capa posterior.

### Regla de proteccion del Core

Ninguna decision de producto, negocio, diseno o tecnologia deberia poner en riesgo el Core sin una decision explicita, revisada y documentada.

### Core pendiente de validacion

Esta definicion inicial debera validarse en fases posteriores. Puede refinarse, pero no deberia expandirse sin criterio. Si todo es Core, nada es Core.

## Valores

### Claridad

La plataforma debe ayudar a entender que esta pasando y que hacer despues.

### Confianza

Los datos, acciones y resultados del sistema deben ser consistentes, trazables y explicables.

### Cuidado

El producto debe respetar el tiempo, la privacidad y el contexto de las personas que lo usan.

### Profesionalismo

Lifty debe elevar la forma en que los negocios deportivos se gestionan y se presentan ante sus clientes.

### Simplicidad profunda

La simplicidad no significa falta de capacidad. Significa que la complejidad esta organizada, no expuesta sin criterio.

### Evolucion

El producto debe poder adaptarse a nuevos aprendizajes, mercados, disciplinas y modelos de negocio.

## Principios de diseno

1. El diseno debe estar al servicio de operaciones reales, no de demostraciones esteticas.
2. Las interfaces futuras deberan priorizar lectura rapida, accion clara y bajo esfuerzo cognitivo.
3. Cada flujo importante debera tener una jerarquia evidente.
4. Los estados del sistema deberan ser visibles y comprensibles.
5. La densidad de informacion debera ajustarse al contexto de uso.
6. La consistencia visual debera proteger la confianza del usuario.
7. El producto debera funcionar bien para uso frecuente, no solo para primera impresion.
8. La accesibilidad debera considerarse desde el inicio.
9. La experiencia movil debera ser tratada como parte central cuando el contexto operativo lo requiera.
10. El diseno debera evitar adornos que compitan con informacion o acciones importantes.

## Filosofia de calidad

La calidad no es una etapa final. Es una forma de tomar decisiones.

Toda decision del proyecto debera priorizar:

1. Mantenibilidad.
2. Simplicidad.
3. Escalabilidad.
4. Rendimiento.
5. Seguridad.
6. Observabilidad.
7. Documentacion.
8. Experiencia del usuario.

Sobre:

1. Velocidad de desarrollo sin control.
2. Moda tecnologica.
3. Soluciones rapidas que ocultan deuda.
4. Deuda tecnica no registrada.
5. Complejidad innecesaria.
6. Automatizacion prematura.
7. Optimizaciones sin evidencia.
8. Funcionalidades que debilitan el Core.

### Calidad como restriccion

Si una decision permite avanzar rapido pero vuelve el producto mas dificil de mantener, entender, operar, observar o proteger, esa decision debe tratarse como riesgo, no como progreso.

### Calidad como deuda explicita

Puede aceptarse deuda tecnica, documental o de producto solo si:

1. Esta identificada.
2. Tiene razon.
3. Tiene impacto entendido.
4. Tiene condicion de resolucion.
5. No compromete el Core.

### Calidad como ventaja competitiva

Lifty debe competir no solo por cantidad de funciones, sino por la calidad con la que esas funciones se conectan, se entienden y se sostienen en el tiempo.

## Principios tecnicos

Estos principios no seleccionan stack, arquitectura, proveedores ni herramientas. Funcionan como criterios para evaluar decisiones futuras.

1. Las decisiones tecnicas relevantes deberan ser explicitas, revisables y documentadas.
2. La arquitectura futura debera favorecer mantenibilidad a largo plazo.
3. La seguridad y privacidad deberan ser requisitos de base, no agregados posteriores.
4. La plataforma debera contemplar crecimiento multitenant desde el analisis inicial.
5. La observabilidad debera considerarse parte del diseno operativo del producto.
6. La automatizacion debera reducir riesgo, no ocultarlo.
7. La calidad debera validarse con pruebas proporcionales al impacto de cada cambio.
8. Los datos deberan tener propiedad, significado y ciclo de vida claros.
9. Las integraciones deberan disenar limites claros y fallos manejables.
10. La tecnologia debera elegirse por adecuacion al producto, no por tendencia.

## Filosofia de rendimiento

El usuario no deberia sentir que el sistema le hace esperar para hacer su trabajo.

La velocidad percibida es parte de la experiencia y de la confianza. Un sistema lento comunica desorden, aunque sus datos sean correctos.

### Principios de rendimiento

1. La interfaz futura debera responder inmediatamente siempre que sea posible.
2. Todo proceso pesado debera ejecutarse en segundo plano cuando el contexto lo permita.
3. Las acciones frecuentes deberan estar optimizadas antes que las acciones raras.
4. El sistema debera comunicar progreso cuando una espera sea inevitable.
5. El usuario no debera repetir una accion por falta de feedback.
6. El rendimiento debera medirse, no suponerse.
7. La experiencia debera mantenerse usable aun con volumen creciente de datos.
8. Las decisiones de producto deberan considerar costo operativo y tiempo de respuesta.

### Rendimiento pendiente de validacion

Los umbrales concretos de rendimiento se definiran en fases posteriores, cuando existan flujos, arquitectura y mediciones reales.

## Filosofia de crecimiento

Lifty debe crecer sin reescribirse cada vez que aumenta la carga, la complejidad o la cantidad de organizaciones.

El crecimiento debe ser una propiedad considerada desde el diseno del producto y de las decisiones futuras, no una reaccion tardia.

### Principios de crecimiento

1. Todo modulo futuro debera poder duplicar su carga esperada sin requerir reescritura conceptual.
2. Las capacidades nuevas no deberan degradar el Core.
3. El producto debera soportar aumento de usuarios, organizaciones, rutinas, historial y permisos sin perder claridad.
4. La escalabilidad debera evaluarse junto con mantenibilidad y simplicidad.
5. El crecimiento comercial no debera forzar decisiones tecnicas fragiles.
6. La configurabilidad debera crecer de forma guiada, no infinita.
7. Cada nueva capacidad debera justificar su costo de mantenimiento.

### Crecimiento saludable

Crecer no significa agregar mas. Crecer significa aumentar valor, capacidad y alcance sin perder identidad.

## Principios de negocio

1. El producto debe generar valor operativo medible para las organizaciones.
2. La adopcion debe ser viable para negocios pequenos y escalable para organizaciones mas grandes.
3. El modelo futuro debe permitir crecimiento sostenible sin degradar soporte ni calidad.
4. Las capacidades pagas futuras deberan alinearse con valor real, no con bloqueos artificiales.
5. La retencion del cliente debe basarse en utilidad, confianza y experiencia, no en dependencia opaca.
6. El producto debe poder adaptarse a distintas realidades comerciales y regionales.
7. Las decisiones de negocio no deben comprometer seguridad, privacidad ni integridad del producto.

## Principios UX

La UX de Lifty debe ser exigente. No debe tolerar complejidad accidental.

1. Nunca mas de una accion principal por contexto.
2. Nunca mas de dos niveles de navegacion para tareas frecuentes, salvo excepcion aprobada.
3. Nunca esconder funciones importantes en lugares ambiguos.
4. Nunca romper consistencia entre flujos equivalentes.
5. Nunca pedir dos veces informacion que el sistema ya conoce.
6. Nunca hacer que el usuario adivine el estado de una accion.
7. Nunca usar lenguaje tecnico cuando exista una forma clara de decirlo.
8. Nunca priorizar una pantalla bonita sobre una tarea clara.
9. Nunca ocultar errores que requieren accion del usuario.
10. Nunca introducir IA de forma que el usuario no entienda sus limites.

### Reglas positivas de UX

1. El usuario debe entender rapidamente donde esta, que significa lo que ve y que puede hacer.
2. Las tareas frecuentes deben requerir menos esfuerzo que las tareas excepcionales.
3. Las acciones destructivas o sensibles deberan ser claras, confirmables y reversibles cuando sea posible.
4. El sistema debera comunicar errores con lenguaje util y accionable.
5. La experiencia debera acompanar distintos niveles de madurez digital.
6. Las configuraciones futuras deberan estar guiadas por contexto.
7. Los flujos deberan minimizar doble carga de informacion.
8. La informacion sensible debera mostrarse con cuidado y permisos adecuados.
9. La experiencia debe reforzar sensacion de control, no de dependencia del sistema.

## Filosofia IA

La inteligencia artificial en Lifty debe ser una capacidad de aumento, no de reemplazo.

La IA no debe sustituir el criterio profesional del entrenador, administrador o responsable del negocio. Debe reducir friccion, acelerar tareas, detectar patrones, explicar informacion y asistir decisiones, manteniendo siempre responsabilidad humana.

### Principios de IA

1. Toda IA debera ser opcional cuando afecte flujos importantes.
2. Toda IA debera explicar sus decisiones, recomendaciones o resultados en lenguaje comprensible.
3. La IA no debera reemplazar al entrenador.
4. La IA debera aumentar productividad sin quitar control.
5. La IA nunca debera tomar decisiones irreversibles por cuenta propia.
6. La IA no debera modificar informacion sensible sin confirmacion humana.
7. La IA debera respetar permisos, contexto y limites de cada organizacion.
8. La IA debera reconocer incertidumbre.
9. La IA debera ser auditable cuando influya en acciones relevantes.
10. La IA debera demostrar valor antes de convertirse en parte central de un flujo.

### Usos deseables de IA

1. Asistencia para redactar, resumir o explicar.
2. Ayuda para encontrar informacion.
3. Deteccion de patrones operativos.
4. Sugerencias revisables.
5. Automatizacion de tareas repetitivas con supervision.
6. Soporte para mejorar productividad del staff y entrenadores.

### Usos no deseables de IA

1. Diagnosticar condiciones medicas.
2. Prescribir decisiones criticas sin supervision.
3. Reemplazar relacion humana entre entrenador y cliente.
4. Ocultar fuentes, criterios o limites.
5. Tomar acciones irreversibles.
6. Usar datos sensibles sin base, permiso o control adecuados.

## Filosofia de documentacion

La documentacion es parte del producto. La documentacion es codigo.

Debe evolucionar junto al proyecto, no quedar como una fotografia vieja de decisiones que ya cambiaron.

### Principios de documentacion

1. Toda decision importante debera dejar rastro.
2. Todo documento debera tener proposito, alcance y estado.
3. La documentacion debera distinguir hechos, decisiones, supuestos y pendientes.
4. La documentacion debera actualizarse junto con los cambios que la vuelven obsoleta.
5. La documentacion debera ser lo bastante clara para orientar a alguien nuevo.
6. La documentacion debera evitar volumen inutil.
7. La documentacion debera proteger la continuidad del proyecto durante anos.
8. La documentacion debera servir para decidir, no solo para archivar.
9. La falta de documentacion en una decision relevante debera tratarse como deuda.
10. Ninguna implementacion futura importante deberia considerarse Done si contradice o ignora la documentacion vigente.


## Alcance

### Alcance conceptual del producto

Lifty se orienta a cubrir la gestion integral de organizaciones deportivas, incluyendo areas como administracion, relacion con clientes, entrenamiento, seguimiento, operacion diaria, informacion de negocio y automatizacion.

Este alcance es conceptual. No implica que todas las capacidades se desarrollen al inicio ni que esten aprobadas como modulos.

### Alcance de la fase actual

La fase actual solo desarrolla la identidad del producto mediante este Project Bible.

Queda permitido:

1. Definir vision, mision y principios.
2. Definir publico objetivo y problemas principales.
3. Definir criterios de calidad.
4. Definir exclusiones y antiobjetivos.
5. Crear un glosario inicial de terminos rectores.

Queda fuera de esta fase:

1. Disenar arquitectura tecnica.
2. Disenar base de datos.
3. Disenar APIs.
4. Disenar pantallas.
5. Definir componentes visuales.
6. Definir modulos funcionales.
7. Escribir codigo.
8. Elegir stack tecnologico.
9. Crear roadmap detallado de implementacion.

## Exclusiones

Lifty no abordara en esta fase:

1. Implementacion de producto.
2. Prototipos visuales.
3. Logica de negocio detallada.
4. Modelos de datos.
5. Contratos de API.
6. Infraestructura.
7. Integraciones especificas.
8. Seleccion de proveedores.
9. Planes comerciales definitivos.
10. Politicas legales finales.
11. Estrategia de compliance final.
12. Automatizaciones concretas de IA.

Estas exclusiones no significan rechazo permanente. Significan que requieren analisis, validacion y documentacion en fases posteriores.

## Metricas de calidad del producto

Lifty debe poder demostrar que es bueno. No alcanza con que parezca completo.

Las metricas concretas deberan definirse y medirse en fases posteriores. Este capitulo establece que tipo de resultados importan.

### Pregunta rectora

Como sabemos si Lifty hace mejor la vida de una organizacion deportiva?

### Metricas operativas candidatas

1. Tiempo para registrar un alumno.
2. Tiempo para crear una rutina.
3. Tiempo para asignar una rutina.
4. Tiempo para encontrar informacion de un alumno.
5. Tiempo para registrar un cobro.
6. Tiempo para revisar estado de pagos.
7. Tiempo para confirmar asistencia.
8. Tiempo para resolver una consulta frecuente.
9. Tiempo para detectar un problema operativo.
10. Tiempo para entender el estado general del negocio.

### Metricas de experiencia candidatas

1. Cantidad de pasos para completar tareas frecuentes.
2. Cantidad de errores por flujo.
3. Cantidad de campos manuales requeridos.
4. Cantidad de veces que el usuario debe cambiar de contexto.
5. Tiempo hasta primera accion util.
6. Nivel de confianza del usuario al completar una tarea.
7. Claridad percibida de informacion importante.
8. Facilidad para recuperar o corregir errores.

### Metricas de negocio candidatas

1. Activacion de nuevas organizaciones.
2. Adopcion por parte del staff.
3. Retencion de organizaciones.
4. Retencion de clientes finales, cuando pueda medirse de forma valida.
5. Reduccion de tareas manuales.
6. Incremento de visibilidad operativa.
7. Reduccion de informacion duplicada.
8. Uso recurrente de capacidades Core.

### Regla de medicion

Las metricas deberan usarse para aprender, no para decorar presentaciones. Una metrica que no ayuda a decidir debera revisarse o eliminarse.

## Competidores

El analisis competitivo existe para aprender, no para copiar.

Lifty debera estudiar competidores y productos adyacentes para entender expectativas de mercado, errores comunes, oportunidades de diferenciacion y estandares de calidad.

Este capitulo contiene una lectura inicial sujeta a investigacion posterior. Las conclusiones definitivas deberan validarse con uso directo, entrevistas, demos, pricing, reviews, pruebas comparativas y analisis por segmento.

### Hevy

Que hace bien:

1. Enfoque fuerte en tracking de entrenamiento.
2. Experiencia simple para registrar workouts.
3. Progreso visible para usuarios individuales.
4. Comunidad y motivacion como parte del producto.

Que puede dejar espacio:

1. No parece orientado principalmente a operar gimnasios completos.
2. Su fortaleza esta mas en el atleta individual que en la gestion integral de organizaciones.
3. Puede no cubrir con profundidad administracion, permisos, staff, pagos y operacion compleja.

Que debe superar Lifty:

1. Mantener la claridad del tracking, pero conectarla con organizacion, permisos, historial y operacion.
2. Convertir el entrenamiento en parte del sistema operativo del gimnasio, no en una app aislada.

### Trainerize

Que hace bien:

1. Fuerte orientacion a entrenadores personales.
2. Programas, seguimiento de clientes y comunicacion.
3. Ecosistema pensado para coaching online e hibrido.
4. Integraciones y herramientas de crecimiento del negocio.

Que puede dejar espacio:

1. Puede sentirse mas centrado en personal training que en operacion completa de gimnasios.
2. La amplitud de funciones puede requerir buena organizacion para no aumentar complejidad.
3. La experiencia de organizacion multirole y multitenant debera analizarse en detalle.

Que debe superar Lifty:

1. Combinar potencia para entrenadores con una base operativa fuerte para gimnasios y centros.
2. Evitar que la amplitud funcional sacrifique claridad.

### My PT Hub

Que hace bien:

1. Propuesta all-in-one para entrenadores personales.
2. Gestion de clientes, entrenamientos, nutricion, pagos y comunicacion.
3. Enfoque en administrar el negocio de entrenamiento desde una sola app.

Que puede dejar espacio:

1. Su foco principal parece estar en el entrenador personal y el negocio de coaching.
2. Puede no resolver con igual profundidad operaciones de gimnasios con staff, sedes o roles complejos.
3. La diferenciacion futura de Lifty debera depender de experiencia, Core y operacion integral.

Que debe superar Lifty:

1. Lograr una experiencia integral sin perder simplicidad.
2. Ser fuerte tanto para entrenadores como para organizaciones deportivas con operacion diaria.

### Mindbody

Que hace bien:

1. Plataforma amplia para fitness, wellness y negocios con reservas, pagos, clientes y gestion.
2. Reconocimiento de mercado.
3. Cobertura de operaciones comerciales y administrativas.
4. Ecosistema con capacidades de marketing, reservas y punto de venta.

Que puede dejar espacio:

1. La amplitud puede traer complejidad.
2. Puede sentirse mas generalista para wellness que especificamente disenada para la profundidad del entrenamiento.
3. Puede ser menos accesible para negocios que necesitan simplicidad inicial.

Que debe superar Lifty:

1. Ofrecer profundidad operativa con una experiencia mas clara.
2. Unir gestion y entrenamiento como partes del mismo sistema.

### Zen Planner

Que hace bien:

1. Gestion de gimnasios, clases, membresias, pagos y reporting.
2. Enfoque en negocios fitness y estudios.
3. Herramientas de operacion y crecimiento.

Que puede dejar espacio:

1. La experiencia debera compararse en tareas frecuentes y claridad.
2. La profundidad del entrenamiento y del historial individual debera investigarse.
3. Puede existir oportunidad en una experiencia mas moderna, medible y centrada en Core.

Que debe superar Lifty:

1. Reducir friccion en tareas operativas repetidas.
2. Conectar mejor administracion, entrenamiento, historial y decisiones.

### ABC Fitness

Que hace bien:

1. Fuerte presencia en software para fitness.
2. Soluciones para operaciones, ventas, marketing, experiencia de miembros y reporting.
3. Capacidad para organizaciones de mayor escala.

Que puede dejar espacio:

1. Puede estar orientado a segmentos mas grandes o estructuras comerciales mas complejas.
2. La simplicidad para negocios pequenos o medianos debera compararse.
3. La experiencia especifica de entrenadores y rutinas debera analizarse por producto.

Que debe superar Lifty:

1. Ser accesible y claro para organizaciones pequenas sin perder capacidad de crecimiento.
2. Mantener una experiencia cohesionada desde el Core.

### GymMaster

Que hace bien:

1. Gestion de miembros, pagos, reservas, reportes y acceso.
2. Foco claro en operacion de gimnasios.
3. Capacidades relacionadas con control de acceso y autoservicio.

Que puede dejar espacio:

1. La profundidad de entrenamiento, rutinas e historial debera evaluarse.
2. La experiencia completa de usuario y staff debera compararse con metricas.
3. Puede existir oportunidad en IA, documentacion, observabilidad y claridad de producto.

Que debe superar Lifty:

1. Integrar operacion fisica y entrenamiento con mayor coherencia.
2. Medir y optimizar los flujos diarios mas importantes.

### PushPress

Que hace bien:

1. Foco en gimnasios y comunidades fitness.
2. Gestion de miembros, comunicaciones, planes, reservas y operacion.
3. Mensaje fuerte de simplicidad y herramientas conectadas.

Que puede dejar espacio:

1. La amplitud y profundidad deberan compararse contra necesidades de distintos tipos de organizaciones.
2. La estrategia multitenant, permisos, historial y rutinas debera evaluarse en detalle.
3. Puede existir oportunidad en una vision mas amplia de sistema operativo.

Que debe superar Lifty:

1. Igualar o superar simplicidad operativa sin perder profundidad.
2. Convertir el Core en ventaja estructural, no solo en conjunto de herramientas.

### Regla competitiva

Lifty no debe ganar por tener mas botones. Debe ganar porque el sistema completo ayuda mejor a operar, entrenar, entender y crecer.

## Glosario inicial

### Lifty

Nombre del producto SaaS en construccion. Su identidad rectora es ser el sistema operativo del gimnasio.

### SaaS

Modelo de software ofrecido como servicio, normalmente accesible por suscripcion y operado de forma centralizada.

### Tenant

Entidad organizacional que usara la plataforma de forma separada de otras. Su definicion exacta queda pendiente para la estrategia multitenant.

### Organizacion deportiva

Termino amplio para gimnasios, centros deportivos, estudios, boxes, clubes, entrenadores o entidades que gestionan actividad fisica, entrenamiento o servicios deportivos.

### Staff

Personas que operan internamente una organizacion deportiva, como administradores, recepcionistas, coordinadores o entrenadores.

### Cliente

Persona que compra, utiliza o recibe servicios de una organizacion deportiva.

### Alumno o socio

Cliente recurrente de una organizacion deportiva. El termino exacto podra variar segun contexto.

### Entrenador

Persona responsable de planificar, guiar, supervisar o evaluar entrenamiento.

### Operacion diaria

Conjunto de tareas recurrentes necesarias para que la organizacion funcione.

### Automatizacion

Uso de reglas, flujos o asistencia para reducir tareas repetitivas. No implica necesariamente inteligencia artificial.

### Inteligencia artificial

Capacidades futuras que podrian asistir analisis, recomendaciones, comunicacion, automatizacion o soporte. Su uso concreto queda pendiente de validacion.

### Done

Estado en el que un entregable cumple criterios acordados de calidad, revision, documentacion y aprobacion.

### Core

Conjunto de capacidades, conceptos y garantias que nunca pueden romperse sin una decision explicita y documentada.

### Sistema operativo del gimnasio

Idea rectora de producto: Lifty debe organizar la vida operativa de una organizacion deportiva, no solo administrar datos aislados.

### Observabilidad

Capacidad de entender el comportamiento, estado y problemas del sistema o del producto mediante informacion clara y accionable.

### Deuda tecnica

Costo futuro creado por una decision que acelera el presente pero reduce calidad, mantenibilidad, seguridad o claridad.

### Deuda documental

Desalineacion entre lo que el proyecto hace, decide o necesita y lo que su documentacion explica.

## Criterios de calidad

### Calidad de producto

1. Resuelve problemas reales y frecuentes.
2. Reduce friccion operativa.
3. Mejora claridad y control.
4. Es comprensible para usuarios no tecnicos.
5. Escala en complejidad sin perder orden.
6. Protege informacion sensible.
7. Mantiene coherencia entre capacidades.

### Calidad de decision

1. La decision tiene contexto documentado.
2. Las alternativas relevantes fueron consideradas.
3. Los riesgos estan identificados.
4. La decision es reversible o tiene costo de cambio entendido.
5. La decision esta alineada con vision, principios y alcance.
6. La decision tiene responsable o criterio de aprobacion.

### Calidad documental

1. El documento tiene objetivo claro.
2. El contenido evita ambiguedad innecesaria.
3. Las decisiones se distinguen de los supuestos.
4. Los terminos importantes estan definidos o marcados como pendientes.
5. La documentacion puede mantenerse con el tiempo.
6. Los documentos relacionados estan enlazados cuando corresponde.
7. La documentacion se actualiza junto con decisiones relevantes.
8. La documentacion permite reconstruir por que se tomo una decision.

### Calidad de experiencia

1. Los usuarios entienden el valor del producto.
2. Las acciones principales son claras.
3. Los errores futuros deberan ser recuperables y comprensibles.
4. La complejidad no se traslada innecesariamente al usuario.
5. La experiencia respeta distintos niveles de madurez digital.

### Calidad de rendimiento

1. Las tareas frecuentes responden con fluidez.
2. Los procesos pesados no bloquean innecesariamente al usuario.
3. El sistema comunica progreso cuando hay espera.
4. Las mejoras de rendimiento se basan en medicion.

### Calidad de crecimiento

1. El crecimiento no requiere reescritura conceptual constante.
2. Las nuevas capacidades no rompen el Core.
3. La complejidad adicional se justifica por valor real.
4. La plataforma puede evolucionar sin perder identidad.

### Calidad de IA

1. La IA es opcional en decisiones relevantes.
2. La IA explica sus recomendaciones.
3. La IA no reemplaza responsabilidad humana.
4. La IA no ejecuta acciones irreversibles sin confirmacion.
5. La IA respeta permisos, privacidad y contexto.

## Definicion de Done

### Done para este Project Bible

Este documento se considera Done cuando:

1. Incluye vision, mision, problemas, objetivos y antiobjetivos.
2. Define a Lifty como sistema operativo del gimnasio.
3. Define publico objetivo y filosofia del producto.
4. Explicita valores y principios rectores.
5. Define el Core inicial del producto.
6. Incluye filosofia de calidad, UX, IA, rendimiento, crecimiento y documentacion.
7. Delimita alcance y exclusiones.
8. Incluye un glosario inicial.
9. Define criterios de calidad.
10. Define metricas candidatas para evaluar si Lifty es bueno.
11. Incluye analisis competitivo inicial sujeto a validacion.
12. Explica que significa Done.
13. No introduce decisiones tecnicas definitivas.
14. No disena backend, frontend, base de datos, APIs, pantallas, modulos ni logica de negocio.
15. Es revisado y aprobado antes de avanzar a la siguiente fase.

### Done para fases futuras

Un entregable futuro solo deberia considerarse Done si:

1. Cumple el objetivo de la fase correspondiente.
2. Respeta las restricciones vigentes.
3. Tiene documentacion suficiente para ser mantenido.
4. Explicita decisiones, supuestos y pendientes.
5. Fue validado contra el Project Bible.
6. No contradice decisiones aprobadas sin registrar el cambio.
7. Tiene una revision proporcional a su impacto.
8. No compromete el Core del producto.
9. Considera impacto en mantenibilidad, simplicidad, escalabilidad, rendimiento, seguridad, observabilidad, documentacion y experiencia del usuario.
10. Define como se medira su calidad cuando corresponda.

## Riesgos principales

1. Intentar construir demasiadas capacidades antes de validar prioridades.
2. Confundir producto integral con producto sobrecargado.
3. Tomar decisiones tecnicas prematuras por entusiasmo.
4. Subestimar privacidad, permisos y aislamiento entre organizaciones.
5. Crear documentacion extensa pero poco usada.
6. Perder foco entre necesidades de gimnasios, entrenadores y centros deportivos.
7. Incorporar IA sin criterios claros de valor, seguridad y control.
8. Debilitar el Core por agregar capacidades secundarias.
9. Confundir sistema operativo del gimnasio con suite de funciones desconectadas.
10. No medir tareas criticas y basar decisiones en percepcion.
11. Copiar competidores en lugar de aprender de ellos.
12. Priorizar velocidad sobre calidad de largo plazo.

## Supuestos pendientes de validacion

1. Los segmentos objetivo comparten suficientes problemas comunes como para sostener una plataforma coherente.
2. La gestion integrada aporta mas valor que herramientas separadas en los segmentos principales.
3. Los usuarios aceptaran una plataforma amplia si la experiencia se mantiene clara.
4. La estrategia multitenant sera central para el modelo SaaS.
5. La IA podra aportar valor, pero solo despues de definir casos de uso y controles adecuados.
6. El mercado valorara calidad de diseno, confianza y profundidad operativa.
7. El concepto de sistema operativo del gimnasio sera una posicion de producto mas fuerte que software de gestion.
8. El Core inicial propuesto es suficiente para orientar fases tempranas.
9. Las metricas candidatas reflejan tareas criticas reales.
10. El analisis competitivo inicial debera validarse con investigacion directa y actualizada.

## Fuentes competitivas iniciales

Estas fuentes se usaron solo como orientacion inicial del capitulo de competidores. No reemplazan una investigacion competitiva formal.

1. Hevy: https://www.hevyapp.com/features/
2. Trainerize: https://www.trainerize.com/
3. My PT Hub: https://www.mypthub.net/
4. Mindbody: https://www.mindbodyonline.com/
5. Zen Planner: https://zenplanner.com/
6. ABC Fitness: https://abcfitness.com/
7. GymMaster: https://www.gymmaster.com/gym-management-software/
8. PushPress: https://www.pushpress.com/

## Relacion con otros documentos

Este documento debera orientar, sin reemplazar, los siguientes documentos:

1. Prompt Maestro.
2. Arquitectura.
3. Roadmap.
4. Gobernanza.
5. Estrategia de documentacion.
6. Convenciones del proyecto.
7. ADR.
8. Estrategia de seguridad.
9. Estrategia multitenant.
10. Estrategia IA.
11. Glosario general.

## Pendiente de aprobacion

Antes de avanzar, este Project Bible debe ser revisado y aprobado. Cualquier cambio de identidad, alcance, principios o definicion de calidad debera ajustarse aqui antes de continuar con nuevas fases.
