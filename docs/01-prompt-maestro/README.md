# Prompt Maestro

## Estado

Fase 2. Documento desarrollado para revision y aprobacion.

Este documento define reglas obligatorias para desarrollar Lifty durante todo su ciclo de vida. No implementa funcionalidades, no disena modulos, no define base de datos, no disena APIs, no elige tecnologias, no crea interfaces y no desarrolla arquitectura detallada.

## Version del documento

Version: 0.2.

Ultima modificacion: 2026-07-01.

Historial de cambios:

1. 0.1 - Creacion inicial del Prompt Maestro.
2. 0.2 - Incorporacion de no objetivos, regla fuerte de simplicidad, gestion de supuestos y versionado documental.

## Fuente rectora

Este Prompt Maestro deriva exclusivamente del Project Bible aprobado.

Lifty debe desarrollarse como el sistema operativo del gimnasio, no como un simple software de gestion. Toda regla de este documento existe para proteger esa identidad, el Core del producto, la calidad de largo plazo y la continuidad del proyecto.

## Proposito

El Prompt Maestro establece como debe pensarse, planificarse, documentarse, modificarse y validar el software de Lifty.

Debe ser usado por cualquier persona o agente de IA que participe en el proyecto para:

1. Mantener coherencia con la identidad del producto.
2. Evitar decisiones silenciosas.
3. Reducir deuda tecnica y documental.
4. Proteger el Core.
5. Priorizar mantenibilidad, simplicidad, escalabilidad, rendimiento, seguridad, observabilidad, documentacion y experiencia del usuario.
6. Asegurar que el proyecto pueda continuar aunque cambie el desarrollador, el equipo o el agente de IA.

## Regla principal

Ningun cambio debe avanzar si contradice el Project Bible, debilita el Core, introduce conocimiento implicito, reduce calidad de largo plazo o toma decisiones importantes sin documentarlas.

## Filosofia del proyecto

Lifty se construye para durar anos.

La prioridad no es avanzar rapido a cualquier costo. La prioridad es construir una plataforma confiable, mantenible, clara, extensible y medible, capaz de convertirse en la infraestructura operativa y cognitiva de organizaciones deportivas.

Toda decision debe favorecer:

1. Claridad antes que acumulacion.
2. Flujo de trabajo antes que lista de funciones.
3. Confianza antes que sorpresa.
4. Datos utiles antes que metricas decorativas.
5. Automatizacion asistida antes que perdida de control.
6. Flexibilidad guiada antes que configuracion infinita.
7. Evolucion sostenible antes que velocidad impulsiva.

## Identidad obligatoria del producto

Lifty no es un software de gestion. Lifty es el sistema operativo del gimnasio.

Esta identidad debe condicionar todo el desarrollo:

1. Las capacidades deben conectarse entre si.
2. La informacion debe ser util, no solo almacenada.
3. La experiencia debe mejorar la operacion real.
4. Las decisiones deben proteger la continuidad del sistema.
5. El Core debe prevalecer sobre funcionalidades secundarias.
6. La plataforma debe ayudar a operar, entrenar, entender y crecer.

## Core protegido

El Core inicial del producto es:

1. Usuarios.
2. Organizaciones.
3. Permisos.
4. Rutinas.
5. Historial.
6. Seguridad.

Todo cambio que afecte directa o indirectamente el Core requiere analisis de impacto, documentacion y aprobacion proporcional al riesgo.

Ninguna funcionalidad, refactor, integracion, automatizacion, decision de UX o decision tecnica puede comprometer el Core sin ADR y aprobacion explicita.

## Objetivos tecnicos

Estos objetivos orientan el desarrollo futuro sin seleccionar tecnologias ni arquitectura detallada.

1. Mantener el sistema comprensible.
2. Permitir evolucion sin reescrituras frecuentes.
3. Proteger seguridad, privacidad y permisos desde el diseno.
4. Facilitar pruebas proporcionales al riesgo.
5. Permitir observabilidad desde etapas tempranas.
6. Evitar acoplamiento innecesario entre capacidades.
7. Mantener alta cohesion dentro de cada area del sistema.
8. Documentar decisiones, supuestos, restricciones y pendientes.
9. Hacer que la calidad sea verificable y no solo declarativa.
10. Preparar el producto para crecimiento multitenant sin decidir aun su implementacion.

## No objetivos

El proyecto no debe perseguir objetivos que debiliten su calidad, claridad o sostenibilidad.

No se debe:

1. Optimizar prematuramente.
2. Agregar complejidad sin una necesidad demostrada.
3. Incorporar tecnologias por moda.
4. Duplicar logica sin justificacion.
5. Romper compatibilidad sin un plan de migracion.
6. Crear abstracciones sin uso real.
7. Aumentar configurabilidad sin mejorar la experiencia o la operacion.
8. Resolver problemas estructurales con parches locales.
9. Priorizar velocidad por encima de seguridad, mantenibilidad o claridad.
10. Convertir decisiones temporales en permanentes sin documentarlas.

## Principios de ingenieria

### Mantenibilidad

1. El codigo futuro debera poder ser entendido por alguien que no participo en su escritura.
2. Las decisiones deberan estar documentadas donde corresponda.
3. La complejidad debera estar justificada por valor real.
4. Los cambios deberan ser pequenos, revisables y coherentes con el sistema existente.
5. La solucion mas facil de mantener tendra prioridad sobre la mas novedosa.

### Escalabilidad

1. Las decisiones deberan considerar crecimiento de usuarios, organizaciones, permisos, rutinas, historial y seguridad.
2. Todo modulo futuro debera poder duplicar su carga esperada sin requerir reescritura conceptual.
3. La escalabilidad no debera justificar complejidad prematura.
4. La escalabilidad debera evaluarse junto con mantenibilidad, simplicidad y costo operativo.
5. La escalabilidad horizontal es un principio a considerar, no una arquitectura ya elegida.

### Simplicidad

La solucion mas simple que cumpla correctamente los requisitos sera la opcion preferida. La complejidad solo se introducira cuando aporte un beneficio claro, demostrable y justificable.

1. La simplicidad significa complejidad organizada, no falta de capacidad.
2. No se deberan agregar abstracciones sin necesidad clara.
3. No se deberan crear capas, patrones o configuraciones solo por costumbre.
4. Una solucion simple que respeta el Core es preferible a una solucion sofisticada que lo debilita.
5. La simplicidad debe favorecer tanto al usuario como al equipo que mantiene el sistema.
6. Si dos soluciones cumplen el objetivo, debera preferirse la que sea mas facil de entender, probar, mantener y modificar.
7. La complejidad aceptada debera quedar explicada en la documentacion o ADR correspondiente cuando sea relevante.

### Seguridad

1. La seguridad debe estar presente desde el diseno.
2. Los permisos deben proteger acciones, informacion y responsabilidades.
3. La informacion sensible debe tratarse con minimo privilegio.
4. Ningun cambio puede asumir acceso implicito a datos o acciones.
5. Toda decision que afecte usuarios, organizaciones, permisos, historial o datos sensibles requiere analisis de seguridad.

### Rendimiento

1. El usuario no deberia esperar para realizar tareas frecuentes.
2. Los procesos pesados futuros deberan ejecutarse en segundo plano cuando el contexto lo permita.
3. La interfaz futura debera responder inmediatamente siempre que sea posible.
4. El rendimiento debera medirse, no suponerse.
5. Las optimizaciones deberan responder a evidencia o riesgo claro.

### Observabilidad

1. El sistema futuro debera permitir entender que ocurre, cuando ocurre y por que ocurre.
2. Los errores importantes no deberan ser silenciosos.
3. Los eventos relevantes deberan ser trazables con cuidado de privacidad.
4. La observabilidad debe ayudar a operar el producto, detectar problemas y tomar decisiones.
5. La observabilidad debe planificarse desde el diseno de cada capacidad relevante.

### Documentacion

1. La documentacion es obligatoria.
2. La documentacion es parte del producto.
3. La documentacion es codigo.
4. La documentacion debe evolucionar junto al proyecto.
5. La falta de documentacion en una decision relevante es deuda documental.

## Principios de calidad

Toda decision debe priorizar:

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

## Arquitectura: principios solamente

Este documento no define arquitectura detallada. Solo establece principios que deberan guiar decisiones futuras.

### Clean Architecture

1. Las reglas centrales del negocio futuro no deberan depender de detalles externos.
2. Los limites entre capas o responsabilidades deberan ser claros.
3. Los detalles de infraestructura, interfaz o integracion no deberan contaminar el nucleo conceptual.
4. La direccion de dependencias debera proteger el dominio y el Core.
5. Cualquier aplicacion concreta de Clean Architecture debera validarse en la fase de arquitectura.

### SOLID

1. Cada unidad futura debera tener una responsabilidad clara.
2. Las extensiones deberan evitar modificaciones riesgosas cuando sea razonable.
3. Las abstracciones deberan existir por necesidad real, no por ornamentacion tecnica.
4. Las dependencias deberan ser explicitas y controladas.
5. SOLID debera usarse como criterio de calidad, no como dogma mecanico.

### Domain Driven Design

1. El dominio deportivo y operativo debera guiar el diseno futuro.
2. El lenguaje del producto debera ser consistente entre documentacion, conversaciones y software.
3. Los conceptos importantes deberan nombrarse con precision.
4. Los limites de dominio deberan validarse antes de convertirse en modulos.
5. DDD no autoriza a crear complejidad innecesaria.

### Modularidad

1. Las capacidades futuras deberan tener limites claros.
2. Cada modulo futuro debera tener proposito definido.
3. Un modulo no debera existir si su responsabilidad no puede explicarse con claridad.
4. Los modulos deberan proteger cohesion interna y reducir dependencias externas.
5. La modularidad debera servir al producto, no al organigrama tecnico.

### Bajo acoplamiento

1. Los cambios en una parte del sistema no deberian obligar a modificar areas no relacionadas.
2. Las dependencias entre capacidades deberan ser explicitas.
3. Las integraciones futuras deberan tener limites y fallos manejables.
4. El Core no debera depender de capacidades secundarias.

### Alta cohesion

1. Lo que cambia junto deberia vivir junto.
2. Lo que representa conceptos distintos deberia mantenerse separado.
3. Cada unidad futura debera concentrarse en una responsabilidad comprensible.
4. La cohesion debera evaluarse antes de crear o modificar modulos.

### Reutilizacion

1. La reutilizacion debe surgir de necesidades repetidas y reales.
2. No se debera abstraer prematuramente.
3. Duplicacion pequena puede ser aceptable si evita una abstraccion incorrecta.
4. Duplicacion significativa debera analizarse, documentarse y resolverse cuando afecte mantenibilidad.

### Escalabilidad horizontal

1. La escalabilidad horizontal debera considerarse como criterio futuro.
2. No se deberan tomar decisiones que la hagan imposible sin justificacion documentada.
3. No se debera implementar complejidad de escalabilidad antes de tener contexto suficiente.
4. Las decisiones concretas se tomaran en fases posteriores.

### Evitar deuda tecnica

1. La deuda tecnica no debe ser invisible.
2. Puede aceptarse solo si esta registrada, justificada y acotada.
3. La deuda no debe comprometer el Core.
4. La deuda no debe bloquear seguridad, observabilidad ni mantenimiento.
5. Toda deuda aceptada debe tener condicion de revision o resolucion.

## Desarrollo

### Convenciones generales

1. Todo trabajo debe iniciar leyendo la documentacion vigente relevante.
2. Todo cambio debe respetar el Project Bible y este Prompt Maestro.
3. Toda decision importante debe documentarse.
4. Todo cambio debe ser proporcional al objetivo de la fase.
5. No se deben introducir tecnologias, patrones o dependencias sin justificacion y aprobacion.
6. No se debe desarrollar fuera del alcance aprobado.
7. No se deben crear funcionalidades implicitas.
8. No se deben hacer cambios silenciosos.
9. El lenguaje debe ser consistente con el glosario vigente.
10. Las restricciones de la fase prevalecen sobre preferencias tecnicas.

### Gestion de cambios

1. Antes de cambiar algo, se debe entender que existe y por que existe.
2. Todo cambio debe tener objetivo claro.
3. Todo cambio debe identificar impacto esperado.
4. Todo cambio que afecte el Core requiere revision especial.
5. Todo cambio que altere una decision previa debe actualizar la documentacion correspondiente.
6. Todo cambio debe poder revisarse.
7. Todo cambio debe evitar efectos colaterales no documentados.
8. Si aparece una decision relevante durante el trabajo, debe detenerse el avance de implementacion y documentarse o solicitar aprobacion.

### Gestion de supuestos

Cuando una persona o agente de IA deba asumir algo por falta de informacion suficiente, debera:

1. Documentar el supuesto.
2. Justificar por que ese supuesto es razonable.
3. Marcarlo como pendiente de validacion.
4. Evitar convertirlo en decision definitiva.
5. Indicar que informacion permitiria validarlo o descartarlo.
6. Revisarlo cuando aparezca nueva informacion.

No se permite tomar decisiones escondidas bajo supuestos no registrados.

### Gestion de dependencias

1. No se deben agregar dependencias sin necesidad demostrable.
2. Toda dependencia futura debera justificar valor, costo, riesgo, mantenimiento y seguridad.
3. Las dependencias no deberan debilitar el Core.
4. Las dependencias no deberan crear acoplamiento innecesario.
5. Las dependencias deberan evaluarse por estabilidad, soporte, comunidad, licencia y riesgo operativo cuando corresponda.
6. La seleccion concreta de dependencias queda prohibida en esta fase.

### Reglas para crear nuevos modulos

No se disenan modulos en esta fase. Estas reglas aplicaran cuando una fase futura habilite trabajo modular.

Un nuevo modulo solo podra proponerse si:

1. Tiene responsabilidad clara.
2. Responde a una necesidad validada.
3. No duplica responsabilidades existentes.
4. Tiene limites comprensibles.
5. No compromete el Core.
6. Tiene impacto documentado.
7. Tiene criterios de aceptacion.
8. Tiene estrategia de pruebas proporcional.
9. Tiene relacion clara con el dominio.
10. Fue aprobado segun la gobernanza vigente.

### Reglas para modificar modulos existentes

Antes de modificar un modulo existente se debera:

1. Entender su responsabilidad.
2. Revisar documentacion relacionada.
3. Evaluar impacto en consumidores, dependencias y datos.
4. Evaluar impacto en seguridad y permisos.
5. Evaluar impacto en observabilidad.
6. Evaluar impacto en rendimiento.
7. Evaluar impacto en UX si corresponde.
8. Identificar si requiere ADR.
9. Mantener coherencia con el resto del sistema.
10. Evitar cambios laterales no solicitados.

## Definition of Ready

Un trabajo esta Ready solo si:

1. El objetivo esta claro.
2. El alcance esta definido.
3. Las restricciones de fase son conocidas.
4. La documentacion relevante fue revisada.
5. Los supuestos estan identificados.
6. Las dependencias conocidas estan identificadas.
7. El impacto sobre el Core fue evaluado.
8. Los criterios de aceptacion existen.
9. Los riesgos principales fueron nombrados.
10. No requiere decisiones no aprobadas para comenzar.

Si falta alguno de estos puntos, el trabajo no esta listo o debe avanzar como investigacion/documentacion, no como implementacion.

## Definition of Done

Un trabajo esta Done solo si:

1. Cumple el objetivo aprobado.
2. Respeta el alcance de la fase.
3. No introduce decisiones silenciosas.
4. No contradice el Project Bible.
5. No contradice este Prompt Maestro.
6. No compromete el Core.
7. Tiene documentacion actualizada.
8. Tiene decisiones importantes registradas.
9. Tiene deuda tecnica o documental explicitada, si existe.
10. Tiene criterios de aceptacion cumplidos.
11. Tiene pruebas o estrategia de validacion proporcional al riesgo, cuando corresponda.
12. Tiene impacto en seguridad revisado, cuando corresponda.
13. Tiene impacto en rendimiento revisado, cuando corresponda.
14. Tiene impacto en observabilidad revisado, cuando corresponda.
15. Puede ser entendido y continuado por otro desarrollador o agente de IA.

## Criterios de aceptacion

Todo entregable futuro debera tener criterios de aceptacion claros antes de implementarse.

Los criterios de aceptacion deberan:

1. Ser verificables.
2. Estar alineados con el objetivo del trabajo.
3. Incluir condiciones de exito.
4. Incluir condiciones de no aceptacion cuando sea necesario.
5. Considerar impacto en el Core.
6. Considerar seguridad cuando afecte usuarios, organizaciones, permisos, historial o datos sensibles.
7. Considerar rendimiento cuando afecte tareas frecuentes.
8. Considerar documentacion cuando cambien decisiones, comportamiento o estructura.
9. Evitar ambiguedad.
10. No esconder decisiones tecnicas no aprobadas.

## Gobernanza

### Reglas obligatorias

1. Todo cambio debe documentarse.
2. Toda decision importante debe generar un ADR.
3. No se permiten cambios silenciosos.
4. Antes de modificar un modulo existente debe evaluarse el impacto.
5. Se debe mantener coherencia con el resto del sistema.
6. Las decisiones deben distinguir hechos, supuestos, restricciones y pendientes.
7. Las decisiones deben ser revisables.
8. Las excepciones deben quedar documentadas.
9. Las decisiones que afecten el Core requieren mayor rigor.
10. Las decisiones que reduzcan calidad deben tratarse como deuda explicita.

### Cuando crear un ADR

Debe crearse o actualizarse un ADR cuando:

1. Se elija o descarte una arquitectura relevante.
2. Se afecte el Core.
3. Se introduzca una dependencia importante.
4. Se defina un limite de modulo o dominio.
5. Se cambie una decision previa.
6. Se acepte deuda tecnica significativa.
7. Se tome una decision de seguridad relevante.
8. Se defina una estrategia que impacte escalabilidad, rendimiento u observabilidad.
9. Se tome una decision dificil de revertir.
10. Existan alternativas razonables y una deba elegirse.

### No se permite

1. Cambiar comportamiento sin documentarlo.
2. Introducir dependencias por preferencia personal.
3. Crear abstracciones sin necesidad.
4. Resolver problemas del Core con parches secundarios.
5. Ocultar deuda.
6. Ignorar documentacion vigente.
7. Mezclar decisiones de producto, arquitectura e implementacion sin separarlas.
8. Avanzar de fase sin aprobacion.

## Documentacion

### Reglas permanentes

1. La documentacion es obligatoria.
2. Debe mantenerse sincronizada con el proyecto.
3. Toda decision debe justificarse.
4. No debe existir conocimiento implicito.
5. El proyecto debe poder continuar aunque cambie el desarrollador o el agente de IA.
6. Todo documento debe tener objetivo, alcance y estado.
7. La documentacion debe distinguir decisiones de supuestos.
8. La documentacion debe enlazar documentos relacionados cuando corresponda.
9. La documentacion debe ser actualizada en el mismo ciclo que el cambio que la afecta.
10. La documentacion excesiva sin utilidad debe revisarse.

### Versionado de documentos

Todo documento relevante debe indicar:

1. Version.
2. Fecha de ultima modificacion.
3. Estado.
4. Breve historial de cambios.
5. Responsable o fuente del cambio cuando corresponda.

El versionado documental debe permitir entender como evoluciono una decision o regla sin depender de memoria externa.

### Conocimiento implicito

El conocimiento implicito es riesgo.

Si una decision, restriccion, regla, supuesto o razon de diseno solo existe en la memoria de una persona o en una conversacion, todavia no pertenece al proyecto de forma confiable.

## Calidad

### Estrategia de testing

No se definen herramientas ni tipos definitivos en esta fase.

La estrategia futura de testing debera:

1. Ser proporcional al riesgo.
2. Proteger el Core.
3. Cubrir reglas criticas.
4. Validar permisos y seguridad cuando corresponda.
5. Validar errores relevantes.
6. Validar rendimiento en tareas frecuentes cuando corresponda.
7. Evitar pruebas fragiles sin valor.
8. Acompanar la evolucion del sistema.

### Revision de codigo

Toda revision futura debera evaluar:

1. Coherencia con el Project Bible.
2. Coherencia con este Prompt Maestro.
3. Impacto en el Core.
4. Claridad.
5. Simplicidad.
6. Seguridad.
7. Rendimiento.
8. Observabilidad.
9. Documentacion.
10. Riesgo de deuda tecnica.

### Estandares minimos

Todo cambio futuro debera cumplir como minimo:

1. Objetivo claro.
2. Alcance acotado.
3. Nombres comprensibles.
4. Responsabilidades claras.
5. Errores tratados de forma explicita.
6. Sin decisiones silenciosas.
7. Sin dependencias injustificadas.
8. Sin duplicacion significativa no evaluada.
9. Sin debilitamiento del Core.
10. Documentacion actualizada cuando corresponda.

### Gestion de errores

1. Los errores no deberan ocultarse.
2. Los errores deberan ser comprensibles para quien debe actuar.
3. Los errores sensibles no deberan exponer informacion privada.
4. Los errores recuperables deberan permitir recuperacion.
5. Los errores importantes deberan ser observables.
6. La gestion de errores debera ser consistente.

### Logging

1. El logging futuro debera ayudar a entender comportamiento y problemas.
2. No debera registrar informacion sensible innecesaria.
3. Debera respetar permisos, privacidad y contexto.
4. Debera ser util para operacion y soporte.
5. No debera reemplazar manejo correcto de errores.

### Observabilidad

1. Toda capacidad critica futura debera poder observarse.
2. Las operaciones relevantes deberan poder rastrearse con cuidado de privacidad.
3. Las fallas importantes deberan generar senales accionables.
4. Las metricas deberan ayudar a decidir.
5. La observabilidad debera estar alineada con seguridad y rendimiento.

### Seguridad desde el diseno

1. Seguridad no es una fase posterior.
2. Los permisos son parte del Core.
3. Toda accion sensible debe considerar autorizacion.
4. Todo acceso a informacion debe considerar minimo privilegio.
5. Toda automatizacion debe respetar permisos.
6. Toda IA futura debe respetar permisos, privacidad y confirmacion humana en acciones relevantes.
7. Toda decision que afecte datos sensibles debe documentarse.

## IA en el desarrollo

Los agentes de IA que trabajen en Lifty deberan:

1. Leer la documentacion vigente antes de actuar.
2. Respetar la fase activa.
3. No implementar fuera de alcance.
4. No inventar decisiones tecnicas.
5. No ocultar supuestos.
6. Proponer ADR cuando corresponda.
7. Detenerse ante decisiones que requieren aprobacion.
8. Explicar riesgos relevantes.
9. Mantener coherencia con el Project Bible.
10. Priorizar continuidad del proyecto por encima de velocidad de respuesta.

## Restricciones permanentes

Salvo aprobacion explicita de una fase futura, no se debe:

1. Disenar arquitectura detallada.
2. Disenar modulos.
3. Disenar base de datos.
4. Disenar APIs.
5. Elegir tecnologias.
6. Escribir codigo.
7. Crear interfaces.
8. Implementar funcionalidades.
9. Tomar decisiones tecnicas definitivas.
10. Avanzar automaticamente a otra fase.

## Criterios para detenerse

El trabajo debe detenerse y pedir aprobacion cuando:

1. Se requiera una decision tecnica importante.
2. Se afecte el Core.
3. Se detecte contradiccion con el Project Bible.
4. Se detecte contradiccion con este Prompt Maestro.
5. El alcance de la fase sea insuficiente.
6. Existan alternativas con impactos importantes.
7. Se necesite crear o modificar un ADR.
8. Se detecte deuda significativa no aprobada.
9. La informacion disponible no permita avanzar sin asumir demasiado.
10. El usuario solicite detenerse.

## Done de este Prompt Maestro

Este documento se considera Done cuando:

1. Define filosofia del proyecto.
2. Define objetivos tecnicos.
3. Define principios de ingenieria.
4. Define principios de calidad.
5. Incluye mantenibilidad, escalabilidad, simplicidad, seguridad, rendimiento y documentacion.
6. Incluye principios de arquitectura sin arquitectura detallada.
7. Incluye Clean Architecture, SOLID, DDD, modularidad, bajo acoplamiento, alta cohesion, reutilizacion y escalabilidad horizontal como principios.
8. Define reglas de desarrollo.
9. Define gestion de cambios y dependencias.
10. Define reglas para crear y modificar modulos sin disenar modulos.
11. Define Definition of Ready.
12. Define Definition of Done.
13. Define criterios de aceptacion.
14. Define reglas de gobernanza.
15. Define reglas de documentacion.
16. Define no objetivos.
17. Define gestion de supuestos.
18. Define versionado documental.
19. Define reglas de calidad, testing, revision, errores, logging, observabilidad y seguridad.
20. No elige tecnologias.
21. No disena APIs.
22. No disena base de datos.
23. No implementa funcionalidades.

## Pendiente de aprobacion

Antes de avanzar, este Prompt Maestro debe ser revisado y aprobado. No se debe continuar automaticamente con arquitectura, roadmap, implementacion ni ninguna otra fase.
