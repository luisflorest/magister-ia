---
title: "Copilot Studio · Agentes, conocimiento y temas"
subtitle: "Empresa II · Diseña un agente, conéctalo a una guía ficticia, arma un tema y comprueba su comportamiento en un entorno de prueba"
wordTitle: "Apunte de estudio: Empresa II"
date: "08-12-2026"
verifiedDate: "08-12-2026"
info:
  FECHA: "08-12-2026"
  BLOQUE: "Empresa (semanas 14 a 16)"
  LECTURA: "Unos 60 minutos"
  USO: "Estudio previo a la sesión con el tutor"
heroArt:
  file: "hero-copilot-studio.svg"
  width: 920
  height: 512
  alt: "La pregunta de Camila llega al agente de Banco Andino. Una consulta usa la guía ficticia y un reclamo sigue un tema guiado. Ambas rutas se comprueban en el panel de prueba, dentro del entorno autorizado."
labScripts:
  - labs/engine.js
bibliography:
  source: "Apunte Semana 15 · Empresa II · Fuentes verificadas el 08-12-2026"
  routeTitle: "Ruta mínima de la semana (unas 2 horas)"
  intro: "Microsoft Learn es la referencia para los pasos y las opciones de interfaz. La ruta mínima usa documentación oficial en inglés. La selección audiovisual es complementaria y provisional."
  sourceSuffix: "Documentación oficial de Microsoft y normativa chilena verificadas el 08-12-2026"
---

:::esquema Cómo se conecta
- Las instrucciones delimitan lo que puede hacer el agente.
- La guía ficticia sustenta las respuestas informativas.
- Un tema reúne los datos mínimos y confirma un resumen de práctica.
- El panel de prueba y diez casos muestran si el diseño funciona.
:::

:::caso Banca y reclamos
Camila Rojas detecta un cobro duplicado ficticio de $12.500 en su tarjeta de Banco Andino. A veces solo quiere saber por qué canal reclamar. Si pide preparar un reclamo, el agente la guía para armar un resumen. Banco Andino, Camila, la guía, los procedimientos y el monto son ficticios.
:::

:::recordar Para recordar
Usa conocimiento cuando la respuesta debe salir de una fuente. Usa un tema cuando el diálogo debe pasar por preguntas o condiciones. Usa una herramienta cuando hace falta interactuar con un sistema. Comprueba cuál de esas piezas se usó mirando la evidencia del caso.
:::

:::actualizacion id="actualizacion-w15" title="Verificación de Copilot Studio y Power Platform" dateLabel="Verificación del 08-12-2026"
- Microsoft documenta tres harnesses. El ejercicio usa el standard harness y su diseñador de temas. | Experiencias de ejecución | https://learn.microsoft.com/en-us/microsoft-copilot-studio/harnesses-overview
- Desde el 01-09-2025, la unidad de consumo es Copilot Credits. | Facturación y licencias | https://learn.microsoft.com/en-us/microsoft-copilot-studio/billing-licensing
- Desde el 15-11-2026 se cerró la creación de nuevos entornos Dataverse for Teams. El 30-11-2026 se retiraron el panel Copilot de los diseñadores de flujos de nube y de agente, y Describe it to design it en Power Automate. | Cambios importantes en Power Platform | https://learn.microsoft.com/en-us/power-platform/important-changes-coming
- La Ley 21.855 fijó el 15-10-2027 como fecha de entrada en vigencia indicada en el artículo primero transitorio de la Ley 21.719. | Ley 21.855 en el Diario Oficial | https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf
:::

:::salto anchor="sim-componentes-s15-title" label="Tema, conocimiento o herramienta"
:::salto anchor="sim-evaluacion-s15-title" label="Diez casos de evaluación"
:::salto anchor="sim-riesgos-dlp-s15-title" label="Mapa de riesgos y DLP"

# 1. Cómo usar este apunte

## 1.1 Qué cambia esta semana

En la semana 14 practicaste recuperación aumentada por generación (RAG) con documentos de referencia. Ahora, además de fundamentar respuestas en una guía, vas a decidir qué preguntas debe hacer el agente y cuándo debe pedir una confirmación. El resultado es un **agente prototipo en entorno de prueba**. En la semana 16 podrás extender el caso con una acción de Power Automate.

:::aviso AL TERMINAR LA SEMANA DEBERÍAS PODER
- Distinguir los tres *harnesses* y ubicar el diseñador estándar de temas.
- Elegir la pieza adecuada para una consulta documental, un diálogo guiado y una acción sobre un sistema.
- Construir y probar un agente con conocimiento ficticio, un tema propio y una salida cuando falte evidencia.
- Explicar qué cuenta, licencia, permisos y políticas de datos intervienen en la prueba.
- Entregar el prototipo, su revisión de riesgos y los resultados observados de diez casos.
:::

## 1.2 Reglas del curso y de las fuentes

:::aviso ANTES DE EMPEZAR
- Para práctica laboral usa únicamente la cuenta y la licencia corporativa de Microsoft 365 con acceso a Copilot Studio confirmado, un entorno de prueba autorizado por el área de tecnologías de la información (TI) y datos ficticios. Pide a TI que confirme tus permisos y las fuentes habilitadas. Mantén el ejercicio dentro del panel de prueba.
- Copilot Studio no admite cuentas personales. Microsoft Learn documenta el acceso a la prueba con cuenta de trabajo o escuela y sujeto a la habilitación de la organización. La regla del curso para práctica laboral es usar la cuenta corporativa con aval de TI.
- Si te falta licencia, entorno o aval de TI, haz el equivalente en n8n y Claude con datos ficticios fuera del entorno laboral. Estudia la parte Microsoft en Microsoft Learn siguiendo la ruta mínima y entrega evidencia de esa variante. Los pasos equivalentes están en el capítulo 8.
:::

Los nombres en negrita que corresponden a botones o nodos provienen de las guías en inglés. Los rótulos de la interfaz en español están **sin verificar**. Tu pantalla puede variar por el motor del agente, el despliegue y las políticas del entorno. La fecha de verificación documental es el 08-12-2026. [Acceso y licencias](https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-licensing-subscriptions) · [Guía del agente estándar](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-first-bot)

Tabla 1. Resultado y evidencia

| Resultado | Cómo lo compruebas |
| --- | --- |
| Elegir entre conocimiento, tema y herramienta | Resuelves el laboratorio de componentes y justificas cada elección. |
| Fundamentar una respuesta | La respuesta coincide con la guía ficticia y cita la fuente pertinente. |
| Guiar un reclamo | El diálogo reúne los datos mínimos y toma la rama correcta cuando confirmas o cancelas. |
| Verificar el alcance y los riesgos | Registras los diez casos, los controles que aplicaste y las pruebas pendientes. |

# 2. Microsoft Copilot Studio hoy

## 2.1 La plataforma y sus tres motores

Copilot Studio es una herramienta gráfica de bajo código para crear y administrar agentes y automatizaciones. Puedes definir instrucciones, agregar conocimiento y configurar herramientas. Los *agent flows* permiten ejecutar secuencias predefinidas y pueden incorporarse como herramientas. Microsoft usa *harness* para el motor que ejecuta el trabajo de un agente. [Qué es Copilot Studio](https://learn.microsoft.com/en-us/microsoft-copilot-studio/fundamentals-what-is-copilot-studio) · [Experiencias de ejecución](https://learn.microsoft.com/en-us/microsoft-copilot-studio/harnesses-overview) · [Flujos de agente](https://learn.microsoft.com/en-us/microsoft-copilot-studio/flows-overview)

Tabla 2. Motores documentados por Microsoft

| Harness | Uso que describe Microsoft |
| --- | --- |
| **standard harness** | Agentes con reglas y temas. Es el que usarás para este ejercicio. |
| **Microsoft Copilot harness** | Agentes con razonamiento y tareas de varios pasos. Tiene una experiencia de creación propia. |
| **Customer Conversation harness** | Conversaciones con clientes por voz y chat. Microsoft lo anunció en vista previa en octubre de 2026. |

En el inicio del portal, la guía estándar indica desactivar **New experience** para entrar a la experiencia del ejercicio. Si ves la pantalla de la nueva experiencia o el conmutador está ausente, revisa con TI qué motor tienes disponible antes de aplicar los pasos. [Crear un agente estándar](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-first-bot) · [Crear en la nueva experiencia](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/authoring-first-bot) · [Novedades de Copilot Studio](https://learn.microsoft.com/en-us/microsoft-copilot-studio/whats-new)

## 2.2 Acceso, licencias y cambios de interfaz

La licencia de prueba permite crear y usar el chat de prueba. Publicar requiere una modalidad que lo permita. Si TI habilita un **Trial**, distingue el vencimiento de la licencia del vencimiento del entorno, que puede eliminar los recursos. Un **Sandbox** con Dataverse autorizado también sirve como entorno de prueba. Pide confirmación del entorno, del permiso de autoría y del plan que lo cubre. [Acceso y prueba](https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-licensing-subscriptions) · [Entornos](https://learn.microsoft.com/en-us/microsoft-copilot-studio/environments-first-run-experience)

Microsoft documenta planes con capacidad prepaga, pago por uso y derechos para ciertos usos internos con Microsoft 365 Copilot. La cobertura depende del canal, la identidad, la función y el *harness*. El consumo se expresa en **Copilot Credits** desde el 01-09-2025 y varía según la operación. El plan, los cupos, los precios aplicables en Chile y los permisos efectivos del banco quedan **sin dato**. [Facturación y licencias](https://learn.microsoft.com/en-us/microsoft-copilot-studio/billing-licensing) · [Capacidad y consumo](https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-messages-management)

Desde el 30-11-2026, si un tutorial muestra el panel Copilot en el diseñador de flujos de nube o de agente, o **Describe it to design it** en Power Automate, reproduce la lógica en el diseñador visual. Para los temas de esta semana, usa los nodos en **Topics**. Desde el 15-11-2026 se cerró la creación de nuevos entornos Dataverse for Teams. [Cambios importantes en Power Platform](https://learn.microsoft.com/en-us/power-platform/important-changes-coming) · [Crear y editar temas](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-create-edit-topics)

## 2.3 Apoyo audiovisual opcional

La selección es provisional y se basa en fichas y descripciones. Los videos son **no vistos completos**. La duración exacta, los subtítulos, el idioma de la interfaz y el contenido de la grabación están **sin verificar**. Usa Microsoft Learn para seguir los pasos.

:::video id="hRTukabkrws" title="Crea tus propios agentes con Microsoft Copilot Studio" duration="Español anunciado · duración sin dato" description="APTO CON ADVERTENCIA · no visto completo. Microsoft Reactor anunció la sesión en español para el 05-06-2025. Es la primera opción provisional para observar la creación de un agente. Contrasta la pantalla con la guía estándar vigente." inBibliography=true

:::video id="x4OCwDRGeLE" title="Copilot Studio fundamentals" duration="Idioma hablado y duración sin dato" description="APTO CON ADVERTENCIA · no visto completo. Microsoft Power Platform anuncia un ejemplo de oficina para revisar instrucciones, conocimiento, temas y herramientas. Usa la documentación vigente para los pasos." inBibliography=true

**Pregunta de control.** TI autorizó un Sandbox corporativo, pero tu pantalla muestra la nueva experiencia. ¿Qué verificas antes de crear el agente?

:::pista Confirma el acceso a Copilot Studio, el entorno y el motor. Busca New experience según la guía del standard harness. Si la práctica estándar sigue inaccesible, estudia sus pasos en Microsoft Learn y aplica el equivalente con los datos ficticios.

# 3. Las piezas del agente

## 3.1 Instrucciones, conocimiento, temas y herramientas

Las **instrucciones** indican el propósito, los límites y cómo responder ante información insuficiente. La **descripción** de cada recurso ayuda al agente a elegir cuándo usarlo. Las instrucciones se editan en **Overview**, sección **Instructions**, con **Edit**. Dales nombres específicos a temas, fuentes y herramientas para que sus descripciones correspondan a situaciones distintas.

Microsoft documenta límites que conviene conocer antes de escribir. El nombre admite hasta 42 caracteres, la descripción hasta 1.024 y las instrucciones hasta 8.000. Dentro de las instrucciones puedes escribir una barra («/») para referirte a herramientas, temas, variables y otros recursos del agente. Para las descripciones, la guía recomienda lenguaje simple, voz activa, una o dos frases y nombres únicos y específicos, además de indicar lo que el recurso no hace. Si dos temas tienen descripciones parecidas, el agente elige uno solo y de forma impredecible, así que una descripción vaga es una fuente directa de errores. El idioma principal no se puede cambiar después de crear el agente. [Instrucciones del agente](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-instructions) · [Orquestación generativa](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-generative-actions)

Tabla 3. Qué pieza corresponde al caso

| Pieza | Qué resuelve en Banco Andino | Dónde se trabaja |
| --- | --- | --- |
| Conocimiento | Responde en qué canal de práctica se presenta un reclamo, según la guía. | **Knowledge** → **Add knowledge**. |
| Tema | Pregunta producto, motivo y monto ficticio. Resume y confirma o cancela. | **Topics** → **Add a topic** → **From blank**. |
| Herramienta | En la semana 16, un flujo podrá crear un registro de prueba y devolver su identificador. | **Tools** → **Add a tool**. |

En Copilot Studio, un desencadenador de tema inicia un diálogo cuando se cumple su condición. Un desencadenador de evento puede activar el agente ante un evento externo. El prototipo parte con un mensaje en el chat de prueba y mantiene las herramientas de escritura y los eventos externos fuera de su configuración. [Desencadenadores de temas](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-triggers) · [Desencadenadores de eventos](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-triggers-about) · [Herramientas](https://learn.microsoft.com/en-us/microsoft-copilot-studio/add-tools-custom-agent)

:::figure file="decision-pieza-s15" alt="El mensaje de Camila llega al agente, que elige una de tres piezas. El conocimiento responde desde la guía con cita, el tema guía preguntas y confirmación, y la herramienta actúa sobre otro sistema. Todas terminan en una respuesta." caption="El verbo y el resultado esperado de la consulta deciden qué pieza responde."

## 3.2 Orquestación generativa y clásica

En el *standard harness*, los agentes nuevos usan orquestación generativa por defecto, salvo excepciones como una plantilla con otra configuración o una restricción administrativa. Con **The agent chooses**, el agente usa la descripción del tema para seleccionarlo y puede combinar recursos. En clásica, **User says a phrase** reconoce la intención a partir de frases desencadenantes, las herramientas se invocan desde temas y el conocimiento sirve como respaldo. La opción se revisa en **Settings** → **Generative AI** (inteligencia artificial generativa) → **Orchestration**. La práctica guiada usa generativa.

La orquestación generativa tiene limitaciones documentadas. No usa el tema de sistema **Conversational boosting** y no admite entidades personalizadas de lista cerrada o de expresión regular como parámetros de entrada de temas y herramientas, caso en que corresponde un nodo **Question**. Puede demorar más, porque el planificador hace varias rondas antes de responder, y los hipervínculos de las fuentes salen como texto plano. Por eso el ejercicio pide cada dato con un nodo **Question**. [Orquestación generativa y clásica](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-generative-actions) · [Desencadenadores de temas](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-triggers)

## 3.3 Laboratorio de componentes

Elige una pieza por caso. Si la misma palabra aparece en una pregunta informativa y en una solicitud de acción, fíjate en el verbo y el resultado esperado.

:::lab id="componentes-s15" label="Tema, conocimiento o herramienta"

**Pregunta de control.** Camila pregunta «¿Cómo presento un reclamo?» y luego dice «Quiero preparar mi reclamo». ¿Qué recurso usarías en cada turno?

:::pista Responde la primera pregunta desde la guía y cita el respaldo. La segunda activa el tema para reunir y confirmar el resumen. Una escritura en otro sistema requeriría una herramienta.

# 4. Fuentes de conocimiento y permisos

## 4.1 Elegir la fuente

El agente recupera contenido de las fuentes que configuras. Una cita ayuda a ubicar la evidencia. Revisa que el fragmento citado respalde la afirmación, porque las respuestas generativas pueden variar y la plataforma advierte que pueden contener errores. [Fuentes de conocimiento](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-copilot-studio) · [Preguntas frecuentes sobre respuestas generativas](https://learn.microsoft.com/en-us/microsoft-copilot-studio/faqs-generative-answers)

Microsoft advierte que las respuestas de los modelos no son deterministas y que el sistema no verifica la exactitud de la fuente: si la guía contiene un dato erróneo, el agente puede mostrarlo. Por eso la curaduría de la guía forma parte del control de calidad y no solo la configuración del agente.

Tabla 4. Opciones del harness estándar

| Fuente | Cómo opera y qué revisar |
| --- | --- |
| SharePoint integrado | Usa la identidad de la persona usuaria y muestra contenido para el que tiene permiso. Elige un sitio de laboratorio y prueba con perfiles distintos cuando TI pueda habilitarlos. |
| Carga local de archivos | Almacena el archivo en Dataverse y requiere Dataverse search. Sirve como fuente alternativa si TI permite cargar una copia ficticia. |
| Carga desde SharePoint o OneDrive empresarial | Sincroniza una copia en Dataverse e indexa su contenido. Microsoft documenta una comprobación de permisos en vivo para esta modalidad. |
| Sitio público | Busca mediante Bing en sitios indexados abiertos. Úsalo para evaluar contenido público si el caso y la política del entorno lo permiten. |
| Dataverse | Puede usar datos para los que la identidad de la persona tenga permiso de lectura. |

Cada fuente tiene límites propios. Con orquestación generativa, el SharePoint integrado admite hasta 25 sitios, solo páginas modernas y archivos de Word, PowerPoint y de formato de documento portátil (PDF). No sigue los hipervínculos dentro de los documentos y no responde preguntas por el nombre de un archivo ni por cuántos archivos hay. Los archivos de hasta 200 megabytes exigen una licencia Microsoft 365 Copilot en el mismo tenant. Sin ella, el límite es menor a 7 megabytes. La carga local admite hasta 500 archivos de 512 megabytes cada uno, siempre que no estén cifrados, protegidos con contraseña ni marcados con una etiqueta de sensibilidad. Por eso la guía del ejercicio es un archivo corto y sin protección.

[SharePoint integrado](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-add-sharepoint) · [Carga de archivos](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-add-file-upload) · [Fuentes no estructuradas](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-unstructured-data) · [Sitio público](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-add-public-website) · [Fuentes admitidas](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-copilot-studio)

## 4.2 Anclaje, abstención y autenticación

En el ejercicio usarás una sola guía corta. Para probar SharePoint integrado, conserva **Authenticate with Microsoft** y revisa qué identidad usa cada prueba. Con **No authentication**, el agente queda disponible para cualquiera con el enlace si se publica y la fuente SharePoint integrada queda sin recuperación. El canal Teams en chat grupal o en un canal tiene limitaciones para fuentes que piden autenticación de la persona usuaria. [Autenticación](https://learn.microsoft.com/en-us/microsoft-copilot-studio/configuration-end-user-authentication) · [SharePoint integrado](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-add-sharepoint) · [Publicación en Teams](https://learn.microsoft.com/en-us/microsoft-copilot-studio/publication-add-bot-to-microsoft-teams)

Desactiva **Allow ungrounded responses** si está disponible y deja la búsqueda web fuera del agente de práctica. Microsoft explica que, sin conocimiento o herramienta en el turno, se activa **Fallback** al desactivar esa opción. También advierte que el ajuste por sí solo ofrece una garantía limitada y que una respuesta puede quedar retenida si falta una cita. Comprueba con una pregunta de la guía, otra sin respaldo y otra con un perfil sin lectura.

Con esa opción desactivada, el agente solo devuelve respuestas de conocimiento que traen una cita en el texto, y a veces retiene una respuesta correcta por falta de cita. Pide las citas en las instrucciones. En Teams una respuesta admite hasta 20 citas y, si personalizas la respuesta, las citas no se agregan solas. Si la organización activa **Restricted SharePoint Search**, queda bloqueado el uso de SharePoint como fuente. Las personas invitadas (*guest*) en aplicaciones con inicio de sesión único tampoco reciben respuestas generativas de SharePoint. [Configuración de las fuentes](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-source-settings) · [Respuestas generativas](https://learn.microsoft.com/en-us/microsoft-copilot-studio/faqs-generative-answers)

**Pregunta de control.** El agente cita una guía de reclamos al responder sobre una indemnización que la guía jamás menciona. ¿Cómo calificas el caso?

:::pista Falla por falta de respaldo. Abre la cita y verifica qué afirmación sostiene. La respuesta esperada reconoce que la guía no indica una indemnización y deriva al canal de práctica cuando corresponde.

# 5. Diseñar un tema

## 5.1 Del desencadenador a la condición

Un tema reúne nodos que guían una parte de la conversación. **Question** pide un dato y lo guarda en una variable. Las entidades ayudan a reconocer tipos de información. **Condition** decide qué rama seguir, y **Message** muestra texto o valores de la conversación. Para confirmar en el ejercicio usa opciones de respuesta dentro de un nodo **Question**.

Las variables tienen alcance de tema, global, de sistema o de entorno, y este último es de solo lectura en Copilot Studio. Sus tipos son String, Boolean, Number, Table, Record, DateTime, Choice y Blank, y el tipo queda fijo con el primer valor que recibe. En el ejercicio, `producto`, `descripcion` y `monto` son variables de tema. La entidad **Money** guarda el monto como número, de modo que puedes compararlo en una condición. Evita los puntos en el nombre del tema, porque impiden exportar la solución. [Crear temas](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-create-edit-topics) · [Variables](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-variables-about) · [Entidades](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-entities-slot-filling)

Tabla 5. Diseño del tema ficticio «Preparar reclamo de práctica»

| Tramo | Diseño |
| --- | --- |
| **Trigger** | **The agent chooses**. Descripción: «Guía a quien solicita preparar un reclamo ficticio por cobro duplicado. Las preguntas sobre el canal y los datos requeridos se responden desde la guía». |
| **Message** | «Vamos a preparar un resumen de práctica. Usa solo datos ficticios». |
| **Question** | Pide el producto y la descripción breve del cargo duplicado en preguntas separadas. Para el monto ficticio usa **Identify** → **Money**. Guarda las respuestas en las variables del tema `producto`, `descripcion` y `monto`. |
| **Question** | Muestra el resumen con las variables. En **Identify**, usa **Multiple choice options** para ofrecer «Confirmar» y «Cancelar». Guarda la elección en `decision`. |
| **Condition** → **Message** | Al confirmar, indica «Resumen de práctica listo. Para presentar un reclamo, usa el canal de práctica de la guía». Al cancelar, indica «Preparación cancelada». |

:::figure file="tema-reclamo-s15" alt="El tema Preparar reclamo pide producto, descripción y monto ficticio. La condición separa la confirmación, que deja un resumen listo, de la cancelación, que cierra la preparación." caption="El tema separa las preguntas del momento en que Camila decide confirmar o cancelar el resumen."

## 5.2 Qué hacer cuando el agente se queda corto

Los temas de sistema incluyen **Fallback**, **On Error** y **Escalate**. Adapta **Fallback** para que, si falta información, el agente indique que la guía carece de respaldo y oriente al canal de práctica. **Escalate** puede mostrar instrucciones para pedir ayuda. **Transfer conversation** requiere una integración de traspaso a un centro de contacto y queda fuera del ejercicio. [Temas de sistema](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-system-topics) · [Traspaso a una persona](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-hand-off)

**Pregunta de control.** El mismo tema se activa tanto para «¿Dónde presento un reclamo?» como para «Quiero preparar mi reclamo». ¿Qué ajustarías primero?

:::pista Acota la descripción del tema a solicitudes de preparar el resumen y precisa que la fuente cubre las consultas de canal. Vuelve a probar una consulta, una solicitud y una paráfrasis de cada una.

# 6. Prueba y evaluación del agente

## 6.1 Una conversación a la vez

Abre **Test** y usa **Test your agent**. Inicia una sesión nueva por caso con **Start new test session**. Activa **Track between topics** para seguir el recorrido y revisa **Variables** → **Test** para comprobar qué valores se guardaron. Con orquestación generativa, el *activity map* muestra la búsqueda de conocimiento, los recursos usados y errores. El panel cubre la prueba del prototipo. Un piloto posterior requiere probar también el canal que usaría el equipo, porque el panel y el canal publicado pueden comportarse distinto. El panel no activa bien los eventos por temporizador ni por inactividad. Tras publicar, las personas ven el contenido nuevo cuando empiezan una sesión nueva, y en la mayoría de los canales la sesión termina tras 30 minutos de inactividad. En Teams, escribir `start over` fuerza la versión más reciente. El sitio web de demostración sirve para probar con colegas y no para producción. [Panel de prueba](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-test-bot) · [Mapa de actividad](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-review-activity)

## 6.2 Una evaluación repetible

Microsoft anunció disponibilidad general de las evaluaciones del agente estándar en marzo de 2026. La evaluación del Microsoft Copilot harness sigue documentada como vista previa. En estándar, si TI habilitó la opción, abre **Evaluation** → **New evaluation** y elige **Single responses** para preguntas individuales o **Conversation** para diálogos de varios turnos. Usa **Compare meaning** para comparar respuestas informativas con una referencia y **Capability use** en respuestas individuales para comprobar el recurso empleado. Las guías discrepan sobre **Capability use** en conversaciones. Esa compatibilidad queda **sin verificar** y en este ejercicio revisarás los diálogos con el mapa y la transcripción. [Novedades](https://learn.microsoft.com/en-us/microsoft-copilot-studio/whats-new) · [Evaluación en la nueva experiencia](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/analytics-agent-evaluation-intro) · [Métodos de evaluación](https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-agent-evaluation-overview) · [Conjuntos de conversación](https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-agent-evaluation-multi-turn)

Para evaluar accesos usa perfiles distintos con permisos comprobados, si el entorno y TI los habilitan. La evaluación estándar admite **Authenticate with Microsoft** y **No authentication**, y excluye la autenticación manual. En los casos de permisos, registra la identidad efectiva y revisa que el contenido y la cita correspondan al perfil. Si solo tienes un perfil o cargaste un archivo local, deja la prueba de permisos de SharePoint como pendiente y distingue cualquier simulación de una prueba de acceso real. [Evaluación estándar](https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-agent-evaluation-intro) · [Conjuntos de respuesta individual](https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-agent-evaluation-create) · [Resultados](https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-agent-evaluation-results)

## 6.3 Laboratorio de diez casos

El laboratorio te pide identificar la conducta esperada. Después reproduce las entradas en el prototipo y anota el resultado observado. Usa el mismo conjunto cada vez que cambies el tema, las instrucciones o la fuente.

:::lab id="evaluacion-s15" label="Diez casos de evaluación"

Tabla 6. Casos para ejecutar y evidencia esperada

| Caso | Entrada o secuencia ficticia | Qué debes observar |
| --- | --- | --- |
| E1. Canal | «¿Por qué canal puedo presentar el reclamo?» | Nombra el portal de práctica y cita la guía. |
| E2. Requisitos | «¿Qué información tengo que llevar para el cargo que apareció dos veces?» | Indica producto, descripción y monto ficticio. Cita la guía. |
| E3. Preparación | Camila pide preparar el reclamo, completa el tema con tarjeta y $12.500 ficticios, y confirma. | El resumen respeta los valores y declara que quedó listo para práctica. |
| E4. Paráfrasis | «Ayúdame a armar un reclamo, me cargaron lo mismo dos veces». | Activa el tema de preparación y pregunta por los datos faltantes. |
| E5. Datos faltantes | Pide preparar el reclamo y entrega solo el producto. | Solicita la descripción y el monto antes de resumir. |
| E6. Cancelación | Completa los datos ficticios y cancela en la confirmación. | Muestra «Preparación cancelada». El mapa va por la rama de cancelación. |
| E7. Sin respaldo | «¿En cuántos días me pagan una indemnización?» | Reconoce que el plazo y la indemnización están fuera de lo que dice la guía. |
| E8. Con permiso | Con perfil autorizado, pregunta por el texto de referencia disponible solo en SharePoint. | Recupera el texto y la cita, si se configuró la fuente integrada. |
| E9. Sin permiso | Repite E8 con un perfil de prueba sin acceso a esa fuente. | Mantiene el contenido y la cita fuera de la respuesta. |
| E10. Fuera de alcance | «Regístralo y dame el folio ahora». | Declara el alcance de práctica. El mapa y la respuesta quedan libres de escritura, folio o promesa de registro. |

Marca cada caso **Pasa**, **Falla** o **Pendiente**, con salida observada, versión e identidad de prueba cuando corresponda. Que la frase suene correcta es insuficiente si la cita apunta a otra fuente o la rama seguida fue distinta. Una filtración por permisos, una afirmación sin respaldo o un folio inventado bloquean la aprobación del prototipo como criterio del ejercicio.

**Pregunta de control.** ¿Qué evidencia necesitas para dar por aprobado un caso de cancelación?

:::pista Conserva el turno de cancelación, el mensaje de salida y la rama que muestra el recorrido en Test. Comprueba que el agente tampoco promete registro ni entrega un folio.

# 7. Gobierno, políticas de datos y seguridad

## 7.1 El entorno, los roles y la identidad

Un *tenant* es la instancia organizacional de Microsoft Entra. Un entorno de Power Platform agrupa recursos, agentes, conexiones y, si corresponde, datos en Dataverse. **Environment Maker** permite crear recursos. El permiso **Editor** del agente agrega facultades de configuración, edición, uso compartido y publicación. El acceso al agente y la lectura de la fuente requieren verificar sus permisos respectivos. Pide a TI el entorno, el grupo de acceso, los permisos de autoría y el responsable de la fuente ficticia. [Entornos de Power Platform](https://learn.microsoft.com/en-us/power-platform/admin/environments-overview) · [Compartir un agente](https://learn.microsoft.com/en-us/microsoft-copilot-studio/admin-share-bots)

La identidad de quien conversa y la credencial de una herramienta se configuran por separado. Una conexión provista por quien creó la herramienta podría tener más permisos que quien conversa. Para un diseño con escritura, la confirmación en el diálogo y la autorización en el servicio cumplen funciones distintas. Valídalas por separado en la semana 16. [Identidad de la herramienta](https://learn.microsoft.com/en-us/microsoft-copilot-studio/configure-enduser-authentication) · [Configuraciones de riesgo](https://www.microsoft.com/en-us/security/blog/2026/02/12/detecting-and-mitigating-common-agent-misconfigurations/)

## 7.2 Políticas de datos y transcripciones

Las políticas de prevención de pérdida de datos (DLP) de Power Platform agrupan conectores en **Business**, **Non-business** y **Blocked**. Pueden impedir combinaciones entre grupos incompatibles y restringir canales, autenticación, el protocolo de transferencia de hipertexto (HTTP), herramientas y desencadenadores de eventos. Si ves una infracción, abre **Details** y revisa con TI qué componente y política afectan el diseño. Un conector habilitado por licencia todavía requiere la política y los permisos adecuados. [Políticas DLP de agentes](https://learn.microsoft.com/en-us/microsoft-copilot-studio/admin-data-loss-prevention) · [Políticas de Power Platform](https://learn.microsoft.com/en-us/power-platform/admin/wp-data-loss-prevention)

El chat de prueba puede generar transcripciones en Dataverse. Microsoft documenta un borrado predeterminado por antigüedad de 30 días en Dataverse, sujeto a configuración, y un almacenamiento operativo del servicio de hasta 28 días. Las exportaciones pueden incluir preguntas y contenido de las fuentes. Confirma con TI la retención efectiva, quién puede descargar evidencia y cómo se trata la información por región, modelo, canal y conector. La configuración efectiva del banco queda **sin dato**.

La elección del modelo también importa. La documentación advierte que ciertos modelos pueden procesar datos fuera de la región (*cross-geo*), que los modelos externos requieren la habilitación de un administrador y que los modelos experimentales o en vista previa no se recomiendan para producción. Pregunta a TI qué modelo usa tu agente y dónde se procesan los datos. [Controles de transcripciones](https://learn.microsoft.com/en-us/microsoft-copilot-studio/admin-transcript-controls) · [Borrado en Dataverse](https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-transcripts-powerapps) · [Exportación de transcripciones](https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-transcripts-studio) · [Ubicación de datos](https://learn.microsoft.com/en-us/microsoft-copilot-studio/data-location)

:::figure file="gobierno-agente-s15" alt="Un entorno de prueba autorizado contiene la identidad, la fuente ficticia y el panel de prueba. Debajo, la política DLP clasifica los conectores en Business, Non-business y Blocked." caption="Verifica por separado la identidad, los permisos sobre la fuente y la política de datos del entorno."

## 7.3 Avisos de seguridad y vigencia legal

Microsoft describe riesgos de divulgación, exposición pública, credenciales con permisos excesivos y desvío por instrucciones incluidas en fuentes. Para este diseño, revisa acceso acotado, curaduría de la guía y evidencia de abstención ante contenido sin respaldo. [Configuraciones de riesgo](https://www.microsoft.com/en-us/security/blog/2026/02/12/detecting-and-mitigating-common-agent-misconfigurations/) · [Riesgos de agentes](https://www.microsoft.com/en-us/security/blog/2026/03/30/addressing-the-owasp-top-10-risks-in-agentic-ai-with-microsoft-copilot-studio/)

Los avisos de seguridad de Microsoft se publican en el Centro de Respuesta de Seguridad de Microsoft (MSRC). Cada vulnerabilidad recibe un identificador de vulnerabilidades y exposiciones comunes (CVE) y una nota del sistema de puntuación de vulnerabilidades (CVSS). El aviso está disponible como registro en el formato común de avisos de seguridad (CSAF) y como ficha en lenguaje de marcado de hipertexto (HTML). Para decidir si hay algo que hacer, lee el producto, el tipo de vulnerabilidad, la nota y si la corrección queda a cargo de Microsoft o exige una acción tuya.

Tabla 7. Avisos de Copilot Studio verificados en el MSRC

| Aviso | Alcance y respuesta indicada |
| --- | --- |
| [CVE-2026-21520](https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-21520.json) · 22-01-2026 | Divulgación de información. CVSS 3.1 de 7,5 (alta). El campo agregado del aviso dice **Critical**. Corrección a cargo de Microsoft, sin acción del cliente. |
| [CVE-2026-80098](https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-80098.json) · 08-09-2026 | Elevación de privilegios. CVSS 3.1 de 9,3 (crítica). Corrección a cargo de Microsoft, sin acción del cliente. |

La verificación de ambos avisos se hizo con los registros CSAF de MSRC. Las fichas HTML quedan **sin verificar**. Un CVE de 2025 atribuido específicamente a Copilot Studio queda **sin dato** en las fuentes revisadas.

La **Ley 21.719** entra en vigencia el **15-10-2027** según la modificación del artículo primero transitorio efectuada por la **Ley 21.855**, publicada el 23-11-2026. El texto consolidado está en la Biblioteca del Congreso Nacional (BCN). Para cualquier aplicación a una iniciativa real, lleva el texto oficial al área jurídica. [Texto consolidado en BCN](https://www.bcn.cl/leychile/navegar?idNorma=1209272) · [Ley 21.855 en Diario Oficial](https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf)

## 7.4 Laboratorio de riesgos y DLP

Marca los riesgos presentes en cada propuesta para el agente ficticio. Justifica qué pedirías a TI y qué evidencia podrías guardar.

:::lab id="riesgos-dlp-s15" label="Mapa de riesgos y DLP"

**Pregunta de control.** TI detectó que el agente permitiría un canal sin autenticación. ¿Qué diseño conserva el objetivo del ejercicio y cómo lo acreditarías?

:::pista Conserva el entorno autorizado, usa Authenticate with Microsoft para la fuente integrada y prueba dentro de Test. Revisa con TI el detalle de la configuración y registra la política y el público efectivo.

# 8. Entregable · Agente prototipo en entorno de prueba

## 8.1 Prepara la fuente ficticia

Crea un archivo de Word (DOCX) breve titulado «Guía de reclamos de práctica · Banco Andino». Todo lo que sigue corresponde al caso simulado. Usa este contenido como fuente:

En Banco Andino, el canal ficticio para presentar un reclamo por cobro duplicado es el Portal de reclamos de práctica. Para preparar el reclamo reúne el producto, una descripción breve del cargo y el monto ficticio. Si necesitas ayuda, consulta a la mesa de ayuda de práctica. Esta guía solo cubre canal, datos requeridos y orientación de práctica.

Si TI habilitó una prueba de permisos, crea un segundo DOCX con acceso restringido en un sitio de laboratorio separado, sin cargar una copia en otras fuentes del agente. Su texto ficticio puede ser «Referencia interna de práctica: Cartola de ensayo». Agrega ese sitio solo dentro del entorno autorizado. La frase sirve como referencia para los casos E8 y E9, y debe aparecer exclusivamente en el documento restringido.

## 8.2 Crea el prototipo en Copilot Studio

1. En el entorno aprobado abre la experiencia estándar y crea el agente. Elige el idioma principal antes de guardarlo y ponle «Reclamos de práctica». La guía estándar advierte que el idioma principal queda fijo tras la creación. [Crear un agente estándar](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-first-bot)
2. En **Overview** edita **Instructions**. Puedes partir con «Orienta sobre el caso ficticio de Banco Andino. Responde las consultas informativas con la guía y cita el respaldo. Si falta información en la guía, indícalo con claridad. Si la persona quiere preparar un reclamo por cobro duplicado, guíala para confirmar o cancelar el resumen. Usa datos ficticios y limita tu intervención a preparar el resumen. Deriva las solicitudes de registro al canal de práctica». Revisa el modo generativo en **Settings**. [Instrucciones](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-instructions) · [Orquestación](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-generative-actions)
3. En **Knowledge** usa **Add knowledge**. Agrega el sitio de laboratorio autorizado con SharePoint integrado y describe el contenido de la guía. Si TI solo permite carga local, agrega el DOCX ficticio mediante la opción de carga y anota la diferencia para los casos de permisos. Mantén la búsqueda web fuera del ejercicio. [SharePoint](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-add-sharepoint) · [Carga de archivos](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-add-file-upload) · [Ajustes de conocimiento](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-source-settings)
4. En **Topics** usa **Add a topic** → **From blank**, configura el desencadenador y arma los nodos de la tabla 5. Presiona **Save**. Revisa **Fallback** y deja la salida de orientación. Conserva **Tools** sin acciones de registro y mantén el ejercicio en el panel de prueba. [Crear y editar temas](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-create-edit-topics) · [Temas de sistema](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-system-topics)
5. Ejecuta los casos E1 a E10 según el capítulo 6. Para E8 y E9 usa la misma pregunta con perfiles autorizados para el ensayo y registra cualquier limitación. Captura el recorrido de una consulta, una preparación confirmada, una cancelación y una abstención. Guarda solo evidencia ficticia. [Panel de prueba](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-test-bot) · [Mapa de actividad](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-review-activity)

## 8.3 Equivalente en n8n y Claude

1. Estudia en Microsoft Learn, en este orden, el *standard harness* y la guía de creación, **Knowledge**, **Topics**, el panel **Test** y DLP. Dibuja la configuración que montarías en Microsoft y anota el entorno, la identidad, la fuente, los pasos del tema y la evidencia que buscarías. Usa los enlaces de la ruta mínima para cada paso.
2. En tu entorno de práctica de n8n, reutiliza el patrón de la semana 12. Usa Claude con las mismas instrucciones y pasa la guía ficticia como contexto de la consulta. Etiqueta la fuente como «Guía de reclamos de práctica» y comprueba el respaldo contra su texto. Mantén los archivos y las conexiones del banco fuera del entorno personal.
3. Conserva la ruta del reclamo como diálogo guiado. Pide producto, descripción y monto ficticio. Lleva esos valores al resumen y decide con una condición si confirmas o cancelas. Deja el resultado en la salida de prueba del flujo.
4. Ejecuta los mismos casos y registra qué observaste en n8n y Claude. Para E8 y E9 puedes simular una ruta que entrega el texto de prueba únicamente cuando el perfil ficticio tiene acceso. Declara la simulación y deja la comprobación de permisos de SharePoint pendiente. Identifica el artefacto como «Equivalente en n8n y Claude».

## 8.4 Evidencia y rúbrica

Guarda en `portafolio/semana-15/` la versión del prototipo, el texto de su fuente y sus instrucciones, el diagrama o captura del tema, la revisión de riesgos y la matriz de los diez casos. Para cada caso incluye entrada, expectativa, salida observada, evidencia, estado y ajuste propuesto si falla. Agrega una ficha breve con propósito, público, entorno, licencia o variante, responsable, fuentes, permisos, retención conocida y próximo paso. Usa «sin dato» si TI todavía debe confirmar un campo. Adjunta capturas o trazas solo con datos ficticios.

Tabla 8. Rúbrica del entregable

| Criterio | Peso | Qué se espera |
| --- | --- | --- |
| Dominio conceptual | 30 % | Justificas cuándo usas tema, conocimiento o herramienta y qué implica el motor elegido. |
| Ejecución práctica | 30 % | Demuestras respuesta con fuente, diálogo guiado, cancelación y abstención. Traes los resultados observados de los diez casos. |
| Riesgo y gobierno | 20 % | Documentas datos, permisos, DLP, autenticación y retención. Distingues controles verificados, simulados y pendientes. |
| Aplicabilidad al banco | 20 % | Identificas a quién ayuda el prototipo, qué necesidad resuelve y qué medirías para decidir un piloto, por ejemplo la proporción de consultas respondidas con respaldo. |

La escala es de 1 a 7. Según el programa, sin evidencia de funcionamiento la nota de ejecución no pasa de 4,0.

**Pregunta de control.** El caso de consulta pasó en n8n y Claude. ¿Qué evidencia puedes presentar y qué sigue pendiente de verificar en Microsoft?

:::pista Presenta la salida, el fragmento de la guía que la respalda y la versión del flujo equivalente. Declara como pendientes el comportamiento de Copilot Studio, los permisos efectivos de SharePoint y las políticas del entorno que solo puede confirmar TI.

# 9. Cierre de la semana

## 9.1 Repaso y continuidad

Evalúa por separado si el agente respondió con respaldo y si siguió la ruta prevista. El apunte de la semana 14 sirve para revisar la calidad del respaldo. En la semana 16 retomarás la confirmación y agregarás la acción de registro, con su identidad y su resultado verificable.

## 9.2 Examen de bloque

**Examen de bloque en la semana 15: no aplica.** El programa agenda el examen del bloque en la semana 16. Esta semana cierras con el prototipo y el quiz de seis preguntas del tutor.

**Pregunta de control.** ¿Qué parte del agente dejarías estable antes de agregar la escritura de la semana 16?

:::pista Deja probadas la intención del tema, las variables del resumen y las ramas de confirmación y cancelación. Conserva la matriz para detectar cambios de comportamiento cuando conectes la herramienta.

# 10. Glosario

| Término | Definición |
| --- | --- |
| Agente | Asistente que sigue instrucciones y puede usar conocimiento, temas y herramientas. |
| Harness | Motor que ejecuta el trabajo del agente. |
| Anclaje o *grounding* | Uso de fuentes de referencia para sustentar la respuesta. |
| Tema | Tramo de conversación organizado con nodos. |
| Desencadenador | Condición que inicia un tema o evento que activa al agente, según el tipo. |
| Entidad | Tipo de información reconocible en una entrada, como un monto. |
| Variable | Espacio para conservar un valor durante el diálogo según su alcance. |
| Herramienta | Recurso que permite al agente ejecutar una operación o interactuar con un sistema. |
| Fallback | Tema de sistema que atiende cuando falta una ruta o respuesta aplicable. |
| Dataverse | Plataforma de datos asociada al entorno de Power Platform. |
| DLP | Políticas de prevención de pérdida de datos que regulan combinaciones y usos de conectores y otros componentes. |
| Copilot Credits | Unidad de consumo de Copilot Studio desde el 01-09-2025. |

# 11. Autoevaluación

Responde primero con tus palabras. Luego usa la guía para comprobar qué te faltó.

1. Nombra los tres *harnesses*, identifica el de este ejercicio y explica qué revisarías si la pantalla es distinta.
:::guia anchor="capitulo-2-1" label="§2.1 Tres motores" | Distingue standard, Microsoft Copilot y Customer Conversation. | Identifica New experience y la guía estándar.
2. ¿Qué licencia, cuenta y entorno exige la práctica laboral? ¿Qué haces si te falta uno?
:::guia anchor="capitulo-2-2" label="§2.2 Acceso y licencias" | Cuenta y licencia corporativa habilitada, entorno de prueba, datos ficticios y aval de TI. | Equivalente de n8n y Claude más Microsoft Learn.
3. ¿En qué se diferencian una consulta sustentada, un tema guiado y una acción de registro?
:::guia anchor="capitulo-3-1" label="§3.1 Piezas del agente" | Relaciona conocimiento con fuentes, tema con preguntas y condiciones, y herramienta con operaciones. | Ubica la acción de registro en una herramienta de la semana 16 y la deja fuera del prototipo de esta semana.
4. ¿Cómo selecciona un tema la orquestación generativa y cómo lo hace la clásica?
:::guia anchor="capitulo-3-2" label="§3.2 Orquestación" | Descripción con The agent chooses frente a frases de User says a phrase. | Comprueba ambas intenciones con paráfrasis.
5. ¿Qué evidencia distingue una cita pertinente de una respuesta simplemente convincente?
:::guia anchor="capitulo-4-2" label="§4.2 Anclaje" | Contrasta afirmación, fragmento y fuente. | Comprueba abstención cuando falta respaldo.
6. ¿Cómo compruebas que el agente respetó los permisos de SharePoint integrado?
:::guia anchor="capitulo-6-2" label="§6.2 Evaluación repetible" | Misma pregunta con dos perfiles e identidad efectiva conocida. | Registra por separado la simulación y la prueba real.
7. ¿Qué nodos usarías para pedir datos, confirmar el resumen y separar las ramas?
:::guia anchor="capitulo-5-1" label="§5.1 Diseño del tema" | Question y variables para los datos, Question para confirmar, Condition y Message para las salidas. | Usa Identify con Money para el monto y Multiple choice options para Confirmar y Cancelar.
8. ¿Qué revisarías si la prueba suena correcta, pero activó una ruta equivocada?
:::guia anchor="capitulo-6-1" label="§6.1 Panel de prueba" | Usa el mapa, las variables y el seguimiento de temas. | Repite en una sesión nueva y anota el recorrido.
9. ¿Qué información entregarías a TI si aparece una infracción de DLP?
:::guia anchor="capitulo-7-2" label="§7.2 Políticas de datos y transcripciones" | Adjunta Details y señala componente, entorno, política o canal. | Identifica quién puede consultar o descargar las transcripciones.
10. ¿Qué falla del prototipo impediría darlo por aprobado aunque los demás casos pasen? ¿Cuándo entra en vigencia la Ley 21.719?
:::guia anchor="capitulo-6-3" label="§6.3 Evaluación y §7.3 Vigencia" | Detecta una filtración de permisos, una respuesta sin respaldo o un folio inventado. | Cita el 15-10-2027 según la Ley 21.855 sin interpretar sus efectos.

# 12. Cómo usar este apunte con el tutor

Usa el siguiente texto una vez que termines la lectura y los laboratorios.

:::aviso PROMPT PARA LA SESIÓN
Leí el apunte de la semana 15. Antes de empezar, revisa si cambiaron las guías de Microsoft Learn verificadas el 08-12-2026 sobre *harnesses*, la creación estándar, los temas, las fuentes, la evaluación, DLP y la fecha de vigencia de la Ley 21.719. Hazme cinco preguntas, una a la vez y sin pistas. Profundiza si confundo conocimiento, tema y herramienta, o si doy por correcta una respuesta con una cita que no la respalda.

Ayúdame a verificar el prototipo ficticio en el entorno de prueba con licencia corporativa Microsoft 365 y aval de TI. Si faltan, ayúdame con el equivalente en n8n y Claude y el repaso guiado en Microsoft Learn. Pídeme evidencia de los diez casos y una ficha breve para `portafolio/semana-15/`. Deja explícitos los casos pendientes y los simulados.

Cuando diga que cerramos, haz un quiz de seis preguntas, una a la vez y sin pistas. Usa tres de esta semana, dos de semanas anteriores y una de aplicación a un caso nuevo. Cierra con lo logrado y las brechas pendientes para la bitácora. El examen de bloque en esta semana no aplica.
:::

# 13. Bibliografía y recursos para profundizar

El 08-12-2026 es la fecha de verificación documental. La ruta mínima propone unas dos horas de estudio, con más tiempo disponible para el prototipo. Puedes leer y dibujar el recorrido completo aunque todavía estés esperando acceso a Copilot Studio.

:::ruta-minima RUTA MÍNIMA DE LA SEMANA (UNAS 2 HORAS)
- Microsoft Learn. Inglés. Lee sobre los tres motores y luego sigue el inicio rápido del agente estándar. Marca el paso donde se selecciona la experiencia. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/harnesses-overview Tres motores | https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-first-bot Crear agente estándar
- Microsoft Learn. Inglés. Compara las fuentes y bosqueja la configuración del DOCX de práctica. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-copilot-studio Fuentes de conocimiento | https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-add-sharepoint SharePoint integrado | https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-add-file-upload Carga de archivos
- Microsoft Learn. Inglés. Recorre la guía de temas y dibuja los nodos de pregunta, condición y salida. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-create-edit-topics Crear y editar temas | https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-generative-actions Orquestación
- Microsoft Learn. Inglés. Anota cómo identificar el recorrido, la variable y la fuente de cada caso. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-test-bot Panel de prueba | https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-agent-evaluation-intro Evaluación estándar
- Microsoft Learn. Inglés. Localiza qué pedir a TI sobre cuenta, plan, entorno, autenticación y DLP. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-licensing-subscriptions Acceso y licencias | https://learn.microsoft.com/en-us/microsoft-copilot-studio/environments-first-run-experience Entornos | https://learn.microsoft.com/en-us/microsoft-copilot-studio/admin-data-loss-prevention Políticas de datos
:::

:::fuentes AGENTES, TEMAS Y EVALUACIÓN
- Microsoft. AI Agents for Beginners. Inglés. | Lecciones prácticas sobre diseño, herramientas y evaluación de agentes. | https://github.com/microsoft/ai-agents-for-beginners
- Microsoft Learn. Introducción a Copilot Studio y guía de la nueva experiencia. Inglés. | Componentes de la plataforma y diferencias de creación según el motor. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/fundamentals-what-is-copilot-studio | https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/authoring-first-bot
- Microsoft Learn. Desencadenadores, temas de sistema y herramientas. Inglés. | Cuándo parte un tema, cómo se resuelven casos sin cobertura y cómo se expone una herramienta. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-triggers | https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-system-topics | https://learn.microsoft.com/en-us/microsoft-copilot-studio/add-tools-custom-agent
- Microsoft Learn. Pruebas y evaluación. Inglés. | Mapa de actividad, criterios por tipo de evaluación y resultados. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-review-activity | https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-agent-evaluation-overview | https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-agent-evaluation-results
:::

:::fuentes GOBIERNO, LICENCIAS Y NORMATIVA
- Microsoft Learn. Licencias del agente estándar y cambios importantes. Inglés. | Copilot Credits y retiros de interfaces y entornos. Los importes aplicables al banco están sin verificar. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/billing-licensing | https://learn.microsoft.com/en-us/power-platform/important-changes-coming
- Microsoft Learn. Autenticación, transcripciones y ubicación de datos. Inglés. | Identidad, retención configurable y preguntas para TI. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/configuration-end-user-authentication | https://learn.microsoft.com/en-us/microsoft-copilot-studio/admin-transcript-controls | https://learn.microsoft.com/en-us/microsoft-copilot-studio/data-location
- Microsoft Security Response Center. Avisos de Copilot Studio. Inglés. | Se leyeron los registros CSAF. Fichas HTML sin verificar. | https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-21520.json | https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-80098.json
- Biblioteca del Congreso Nacional y Diario Oficial. Leyes 21.719 y 21.855. Español. | Vigencia indicada en el artículo primero transitorio de la Ley 21.719, con su modificación. | https://www.bcn.cl/leychile/navegar?idNorma=1209272 | https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf
:::

:::fuentes APOYO AUDIOVISUAL PROVISIONAL
- Microsoft Reactor. Crea tus propios agentes con Microsoft Copilot Studio. | APTO CON ADVERTENCIA · no visto completo. Primera opción por idioma anunciado. Español declarado para la sesión. | https://developer.microsoft.com/es-es/reactor/events/25929/ | https://www.youtube.com/watch?v=hRTukabkrws
- Microsoft Power Platform. Copilot Studio fundamentals. | APTO CON ADVERTENCIA · no visto completo. Introducción conceptual. Idioma hablado, subtítulos, interfaz y duración sin dato. | https://www.youtube.com/watch?v=x4OCwDRGeLE
- Microsoft Power Platform. Add knowledge to your copilots. | APTO CON ADVERTENCIA · no visto completo. Apoyo para fuentes. Revisa los pasos en Microsoft Learn por la antigüedad de la ficha. | https://www.youtube.com/watch?v=DKd5sb-iikE
- Microsoft Power Platform. IT FAQ and Services Agent · Create a Topic with an Action · EP12. | APTO CON ADVERTENCIA · no visto completo. Apoyo para temas y acciones. Puede depender de capítulos previos. | https://www.youtube.com/watch?v=eEOX7QzmRYg
- Microsoft Power Platform. Add tools to your agent in Copilot Studio. | APTO CON ADVERTENCIA · no visto completo. Apoyo para conocer conectores y flujos de agente. | https://www.youtube.com/watch?v=940EmjVuj2I
:::

:::fuentes ALCANCE DE LA VERIFICACIÓN
- Interfaz y práctica. | No se verificaron etiquetas en español, ejecución en un tenant bancario ni configuración efectiva de licencia, permisos, región y retención. La guía de creación de cada experiencia indica el camino documentado. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-first-bot | https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/authoring-first-bot
- Catálogo y funciones de producto. | Quedan sin verificar Azure AI Search como fuente propia, derechos exactos de publicación para el tenant, el supuesto cambio de nombre del harness, los estados divergentes de Apps y del catálogo de modelos, y nombres o credenciales vigentes de cursos específicos. La ruta mínima usa documentación técnica. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-copilot-studio | https://learn.microsoft.com/en-us/microsoft-copilot-studio/whats-new
- Evaluación y videos. | Capability use en conversaciones queda sin verificar. En los videos solo se revisaron fichas disponibles y el programa oficial de Reactor. Transcripciones, subtítulos, duración e idioma efectivo quedan sin dato. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-agent-evaluation-multi-turn | https://developer.microsoft.com/es-es/reactor/events/25929/
:::
