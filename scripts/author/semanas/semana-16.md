---
title: "Copilot Studio · Agente con acción, contrato y gobierno de flujos"
subtitle: "Empresa III · Power Automate II: conecta un agente a un flujo de agente, define el contrato, la confirmación y el manejo de errores en entorno de prueba"
wordTitle: "Apunte de estudio: Empresa III"
date: "09-12-2026"
verifiedDate: "09-12-2026"
info:
  FECHA: "09-12-2026"
  BLOQUE: "Empresa (semanas 14 a 16)"
  LECTURA: "Unos 60 minutos"
  USO: "Estudio previo a la sesión con el tutor"
heroArt:
  file: "hero-agente-accion.svg"
  width: 920
  height: 512
  alt: "El agente de Banco Andino invoca un flujo de agente. El contrato declara entradas y salidas. La confirmación pide autorización antes de escribir. El flujo usa Try/Catch y responde con estado y folio. Todo se comprueba en el panel de prueba del entorno autorizado."
labScripts:
  - labs/engine.js
bibliography:
  source: "Apunte Semana 16 · Empresa III · Fuentes verificadas el 09-12-2026"
  routeTitle: "Ruta mínima de la semana (unas 2 horas)"
  intro: "Microsoft Learn es la referencia para los pasos y las opciones de interfaz. La ruta mínima usa documentación oficial en inglés."
  sourceSuffix: "Documentación oficial de Microsoft y normativa chilena verificadas el 09-12-2026"
---

:::esquema Cómo se conecta
- El flujo de agente se declara con **When an agent calls the flow** y **Respond to the agent**.
- Las entradas y salidas fijan el contrato; el agente decide cuándo invocarlo.
- La confirmación humana antecede a la escritura en el sistema de destino.
- El flujo responde en 100 segundos síncronos o usa modo asíncrono; en ambas rutas usa Try/Catch y devuelve estado y folio.
- El gobierno DLP, la identidad de la conexión y los límites de concurrencia y cuotas completan el control.
:::

:::actualizacion id="actualizacion-s16" title="Verificación de flujos de agente y gobierno" dateLabel="Verificación del 09-12-2026"
- Flujos de agente anunciados en GA el 31-03-2025; plantilla estándar usa When an agent calls the flow y Respond to the agent. | Anuncio oficial | https://www.microsoft.com/en-us/copilot/blog/copilot-studio/whats-new-in-copilot-studio-march-2025/
- Crear flujo de agente desde Tools > Add tool > Agent flow > Create new; entradas y salidas con Add an input / Add an output. | Crear el flujo | https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-flow-create
- Guía en español: Herramientas > Añadir herramienta > Flujo de agente, Crear nuevo, Cuando un agente llama al flujo, Responder al agente. | Guía en español | https://learn.microsoft.com/es-es/microsoft-copilot-studio/advanced-flow-create
- Tipos de contrato clásico: Number, String, Boolean; la cadena se elige como Text en el ejemplo oficial. | Tipos | https://learn.microsoft.com/en-us/training/modules/copilot-studio-structured-automation/3-create-workflow-tools#input-parameters
- Invocar flujo existente: Tools > Add a tool > Flow > Add and configure; Details define nombre, descripción, intención y confirmación. | Invocar el flujo | https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-use-flow
- Confirmación antes de ejecutar: Ask the end user before running = Yes; desactivada por defecto. | Configuración | https://learn.microsoft.com/en-us/microsoft-copilot-studio/add-tools-custom-agent#details
- Tiempo de espera síncrono agente→flujo: 100 segundos hasta Respond to the agent; Settings > Networking > Asynchronous response = Off. | Contrato y duración | https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-flow-create
- Respuesta asíncrona: Respond to the agent > Settings > Asynchronous response = On; disponible en infraestructura nueva; Teams con devolución documentada. | Asíncrono | https://learn.microsoft.com/en-us/microsoft-copilot-studio/flow-asynchronous-response
- Límite de salida clásica: 1 MB recibido por el agente desde el flujo en una acción. | Contrato clásico | https://learn.microsoft.com/en-us/training/modules/copilot-studio-structured-automation/5-add-workflow-tools-agents#inputs
- Manejo de errores con Scope Try/Catch y Run after en Catch; todas las rutas deben llegar a Respond to the agent. | Try/Catch y Run after | https://learn.microsoft.com/en-us/power-automate/guidance/coding-guidelines/error-handling
- Códigos de error del agente: FlowActionTimedOut (100 s), FlowActionBadGateway (502), FlowActionBadRequest, FlowActionException, 3000, 3002. | Códigos web y clásico | https://learn.microsoft.com/en-us/troubleshoot/power-platform/copilot-studio/authoring/error-codes
- Identidad que escribe: conexión con Provided by run-only user o conexión fija; valida permisos efectivos en SharePoint. | Creación y conexiones | https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-flow-create#manage-which-connections-are-used-by-the-flow
- DLP clásica: Business, Non-Business, Blocked; SharePoint ejemplo no bloqueable; ACP en modo mixto o solo ACP. | Políticas de datos | https://learn.microsoft.com/en-us/power-platform/admin/wp-data-loss-prevention
- PPR y Copilot Credits: 250.000 PPR/tenant/24 h para flujos de agente con paquete Copilot Studio; tarifa 13 créditos/100 acciones. | Solicitudes y asignaciones | https://learn.microsoft.com/en-us/power-platform/admin/api-request-limits-allocations
:::

# 1. Cómo usar este apunte

## 1.1 Qué cambia esta semana

En la semana 15 construiste un agente prototipo con conocimiento y un tema que prepara un resumen de reclamo. Ahora vas a extenderlo con una **acción real**: un flujo de agente que escribe en una lista de SharePoint y devuelve un folio. El contrato del flujo, la confirmación humana y el manejo de errores controlado son las piezas nuevas. El resultado es un **agente que ejecuta una acción verificable en entorno de prueba**. En la evaluación del bloque 4 (semana 16) deberás distinguir respuesta sustentada de acción ejecutada, justificar los controles del flujo y explicar la evidencia que mostrarías a un equipo de negocio.

## 1.2 Reglas del curso y de las fuentes

:::aviso ANTES DE EMPEZAR
- Para práctica laboral usa únicamente la cuenta y la licencia corporativa de Microsoft 365 con acceso a Copilot Studio confirmado, un entorno de prueba autorizado por el área de tecnologías de la información (TI) y datos ficticios. Pide a TI que confirme tus permisos y las fuentes habilitadas. Mantén el ejercicio dentro del panel de prueba.
- Copilot Studio no admite cuentas personales. Microsoft Learn documenta el acceso a la prueba con cuenta de trabajo o escuela y sujeto a la habilitación de la organización. La regla del curso para práctica laboral es usar la cuenta corporativa con aval de TI.
- Si te falta licencia, entorno o aval de TI, haz el equivalente en n8n y Claude con datos ficticios fuera del entorno laboral. Estudia la parte Microsoft en Microsoft Learn siguiendo la ruta mínima y entrega evidencia de esa variante.
- Expande las siglas la primera vez en cada capítulo: GA (disponibilidad general), DLP (prevención de pérdida de datos), PPR (solicitudes de Power Platform), RAG (recuperación aumentada por generación), HTTP (protocolo de transferencia de hipertexto), JSON (notación de objetos de JavaScript), SDK (kit de desarrollo de software), NPU (unidad de procesamiento neuronal), TOPS (trillones de operaciones por segundo), CMK (claves administradas por el cliente), BYO (trae tu propio modelo), AI (inteligencia artificial), MSRC (Centro de Respuesta de Seguridad de Microsoft), CVE (vulnerabilidades y exposiciones comunes), CVSS (sistema de puntuación de vulnerabilidades), CSAF (formato común de avisos de seguridad), BCN (Biblioteca del Congreso Nacional).
:::

Los nombres en negrita que corresponden a botones o nodos provienen de las guías en inglés. Los rótulos de la interfaz en español están **sin verificar**. Tu pantalla puede variar por el motor del agente, el despliegue y las políticas del entorno. La fecha de verificación documental es el 09-12-2026 (hechos al 08-12-2026). [Acceso y licencias](https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-licensing-subscriptions) · [Guía del agente estándar](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-first-bot)

Tabla 1. Resultado y evidencia de la semana 16

| Resultado | Cómo lo compruebas |
| --- | --- |
| Declarar el contrato del flujo (entradas y salidas) | El flujo usa When an agent calls the flow y Respond to the agent con tipos Text/Number/Boolean. |
| Invocar el flujo desde el agente con confirmación | El chat pide autorización antes de escribir; el rechazo no genera fila. |
| Responder en 100 segundos síncronos o modo asíncrono | Settings > Networking > Asynchronous response configurado; prueba de tiempo y rama Catch. |
| Manejo de errores controlado con Try/Catch | Scope Try para la escritura, Scope Catch con Run after en falla y expiración; ambas rutas devuelven estado, mensaje y folio. |
| Gobierno: DLP, identidad, cuotas, solución | Checklist de gobierno completado con TI; referencias de conexión y variables de entorno. |

# 2. Del agente que conversa al agente que actúa

## 2.1 Contrato del flujo

Un **flujo de agente** (agent flow) es un flujo de nube de Power Automate diseñado para ser invocado por un agente de Copilot Studio. La plantilla estándar trae dos nodos obligatorios:

- **When an agent calls the flow** (Cuando un agente llama al flujo): desencadenador que recibe las entradas declaradas con **Add an input**.
- **Respond to the agent** (Responder al agente): acción de retorno que devuelve las salidas declaradas con **Add an output**.

En la experiencia estándar, la ruta es **Tools > Add tool > Agent flow > Create new**. En español, **Herramientas > Añadir herramienta > Flujo de agente > Crear nuevo**. Tras definir entradas y salidas, se publica con **Publish** (**Publicar**). [Crear el flujo](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-flow-create) · [Guía en español](https://learn.microsoft.com/es-es/microsoft-copilot-studio/advanced-flow-create)

:::figure file="contrato-agente-flujo" alt="El agente envía entradas al flujo a través de When an agent calls the flow. El flujo procesa en Try/Catch y devuelve salidas con Respond to the agent. El contrato fija nombres, tipos y cardinalidad." caption="Contrato del flujo de agente: entradas declaradas en el desencadenador, salidas en la respuesta. El agente decide cuándo invocar según la descripción de la herramienta."

### Tipos y cantidad

La capacitación oficial de la experiencia clásica admite **Number**, **String** y **Boolean** tanto de entrada como de salida. La cadena se elige como **Text** en el ejemplo oficial del desencadenador. [Tipos](https://learn.microsoft.com/en-us/training/modules/copilot-studio-structured-automation/3-create-workflow-tools#input-parameters) Si necesitas pasar una fecha o una lista, conviértela a texto con un formato acordado y valida el contenido en el flujo. Microsoft indica que el agente puede enviar variables sin un tope de cantidad declarado en ese contrato. Si necesitas un número máximo de parámetros de salida, **sin dato** en las guías revisadas. El máximo de datos recibidos sí está publicado en la misma capacitación, en la sección 3. [Cantidad](https://learn.microsoft.com/en-us/training/modules/copilot-studio-structured-automation/5-add-workflow-tools-agents#inputs)

### Flujo existente

Para usar un flujo ya publicado, ve a **Tools > Add a tool > Flow**, elige el flujo y selecciona **Add and configure**. En español, **Herramientas > Agregar una herramienta > Flujo > Agregar y configurar**. En **Details**, el nombre, la descripción, la intención, la conversación y las entradas y salidas ayudan al agente a decidir cuándo usarlo. **Allow agent to decide dynamically when to use the tool** permite la selección automática con orquestación generativa. Desactívalo si quieres llamar la herramienta desde un **Topic** en un punto definido. Guarda con **Save** (**Guardar**). [Invocar el flujo](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-use-flow) · [Configuración](https://learn.microsoft.com/en-us/microsoft-copilot-studio/add-tools-custom-agent)

### Devolver datos y mostrarlos

Cada **Respond to the agent** debe devolver el mismo conjunto de salidas cuando hay varias ramas. En la herramienta, **Completion > After running > Send specific response** permite insertar las variables que quieres mostrar literalmente. En español, **Finalización > Enviar respuesta específica**. Una respuesta generativa puede reformularlas. Si cambias nombres o tipos, publica el flujo y actualiza sus enlaces de entrada/salida en el agente. Si persiste `BindingKeyNotFoundError`, quita el flujo de las herramientas y agrégalo de nuevo. [Ramas](https://learn.microsoft.com/en-us/microsoft-copilot-studio/flow-modify-use-with-agent#add-the-agent-trigger-and-response-action) · [Finalización](https://learn.microsoft.com/en-us/microsoft-copilot-studio/add-tools-custom-agent#completion) · [Errores de enlace](https://learn.microsoft.com/en-us/troubleshoot/power-platform/copilot-studio/authoring/error-codes#bindingkeynotfounderror)

### Experiencia Microsoft Copilot (vista previa)

La ruta documentada es **Build > Tools > Add > Workflow**, seguida de **Save** y **Publish**, con los mismos dos nodos. La guía en español muestra **Compilar**, **Herramientas**, **Añadir**, **Flujo de trabajo**, **Publicar** y **Vista previa**. Su encabezado usa una marca anterior que difiere de la referencia en inglés. [Guía Microsoft Copilot](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/tools-add-workflow) · [Rótulos en español](https://learn.microsoft.com/es-es/microsoft-copilot-studio/agents-experience/tools-add-workflow)

## 2.2 Confirmación antes de escribir

En estándar, abre la herramienta en **Tools > Details** y establece **Ask the end user before running** en **Yes**. En Learn en español figura **Pregunta al usuario final antes de ejecutar**. La opción parte en **No**. En el chat, la persona recibe una solicitud de confirmación antes de ejecutar. El módulo clásico documenta que puedes definir el mensaje como texto o tarjeta adaptativa. Microsoft recomienda activar la confirmación en ámbitos sensibles o regulados y al hacer cambios en nombre de la persona. [Configuración](https://learn.microsoft.com/en-us/microsoft-copilot-studio/add-tools-custom-agent#details) · [Rótulo en español](https://learn.microsoft.com/es-es/microsoft-copilot-studio/add-tools-custom-agent)

Para el taller, muestra qué se creará y en qué lista, y prueba el rechazo antes de verificar que se mantuvo la cantidad de filas. Pedir un campo faltante, confirmar la escritura e iniciar sesión en el conector son pasos distintos. [Capacitación clásica](https://learn.microsoft.com/en-us/training/modules/copilot-studio-structured-automation/5-add-workflow-tools-agents#details)

## 2.3 Identidad que escribe en SharePoint

Cada conector actúa con los permisos de la conexión que usa. En un agente autenticado y un canal compatible, Microsoft documenta credenciales de la persona que llama desde orquestación generativa o un tema. En Power Automate, abre **Run only users > Edit > Manage run-only permissions** y elige para cada conexión **Provided by run-only user** o una conexión ya definida en el flujo. La conexión fija usa los permisos de su cuenta, que puede ser la de quien creó el flujo. [Creación y conexiones](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-flow-create#manage-which-connections-are-used-by-the-flow) · [Permisos de solo ejecución](https://learn.microsoft.com/en-us/power-automate/create-team-flows#share-a-cloud-flow-with-run-only-permissions)

La guía general distingue **User authentication** de **Agent author authentication**. Recomienda la primera cuando hay que restringir el acceso por persona o actuar en su nombre, y reserva la segunda para acceso implícito o usos de bajo riesgo. Si falta una conexión válida, el chat muestra una tarjeta con **Connect** y, al completarla, reintenta la herramienta. [Autenticación](https://learn.microsoft.com/en-us/microsoft-copilot-studio/configure-enduser-authentication) · [Conexión incorporada](https://learn.microsoft.com/en-us/power-automate/create-team-flows#can-another-user-use-a-connection-provided-by-the-run-only-user)

Una conexión fija con acceso de escritura puede crear una fila que la persona del chat no podría crear directamente. La confirmación registra su intención y los permisos efectivos siguen dependiendo de la conexión al servicio. Valida por separado la identidad del chat y la credencial del flujo en la semana 16.

:::lab id="acciones-contrato-s16" label="Contrato, confirmación e identidad"

1. En el entorno aprobado, crea el flujo `Registrar iniciativa de prueba` con **Tools > Add tool > Agent flow**. Declara `codigo`, `titulo` y `detalle` como **Text**. Publica.
2. Agrega el flujo al agente. En **Details**, describe que crea solicitudes ficticias y debe pedir el dato faltante. Activa **Ask the end user before running**.
3. En **Inputs**, usa **Dynamically fill with AI**. En **Completion**, **Send specific response** con `estado`, `mensaje` y `folio`.
4. Prueba en **Test your agent**:
  - Caso feliz: pide `lab-alfa`, «Mejorar avisos», «Prueba equipo». Confirma. Verifica fila y folio.
  - Dato faltante: omite `detalle`. El agente debe pedirlo antes de invocar.
  - Rechazo: entrega los tres datos y rechaza la confirmación; no debe aparecer fila.
5. Revisa en Power Automate **Run history** la ejecución, entradas, salidas y el ID de la fila creada.
6. Pregunta de control: ¿qué pasa si la conexión del flujo usa una cuenta con más permisos que la persona del chat?

:::pista La confirmación acredita intención; la conexión fija define el permiso efectivo. Prueba con Provided by run-only user y con conexión fija, y registra la diferencia en la lista de práctica.

# 3. Límites, errores y respuestas controladas

## 3.1 Tiempo de espera síncrono: 100 segundos

El tiempo de espera de la acción del agente es de **100 segundos** hasta **Respond to the agent**. Configura **Settings > Networking > Asynchronous response = Off**. Si la respuesta sobrepasa ese tiempo, Copilot Studio documenta `FlowActionTimedOut`. Microsoft permite poner trabajo adicional después de **Respond to the agent**, dentro del máximo de **30 días** de duración total del flujo. [Contrato y duración](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-flow-create) · [Error de tiempo](https://learn.microsoft.com/en-us/troubleshoot/power-platform/copilot-studio/authoring/error-codes#flowactiontimedout)

Existe una contradicción documentada: la guía asíncrona habla de «dos minutos» y Power Automate publica 120 segundos para solicitudes HTTP. Para enseñar el contrato síncrono del agente usa 100 segundos, que es el umbral específico. [100 frente a 120 segundos](https://learn.microsoft.com/en-us/microsoft-copilot-studio/flow-asynchronous-response) · [Límites HTTP](https://learn.microsoft.com/en-us/power-automate/limits-and-config#timeout)

## 3.2 Respuesta asíncrona

En entornos con la infraestructura nueva, activa **Respond to the agent > Settings > Asynchronous response** (**Responder al agente > Configuración > Respuesta asincrónica**). El flujo continúa y devuelve una respuesta cuando termina. Si la persona escribe mientras tanto, el agente atiende la solicitud más reciente y el flujo sigue ejecutándose. Microsoft documenta el retorno para **Teams**. Microsoft Copilot y telefonía figuran sin soporte de devolución, y los demás canales no se probaron formalmente. [Asíncrono](https://learn.microsoft.com/en-us/microsoft-copilot-studio/flow-asynchronous-response) · [Asíncrono en español](https://learn.microsoft.com/es-es/microsoft-copilot-studio/flow-asynchronous-response)

En un entorno habilitado, quitar la acción de respuesta permite contestar al iniciarse el flujo. En entornos sin soporte asíncrono, Microsoft advierte que puede llegar un aviso de flujo completado mientras sigue en segundo plano. Trata el acuse de inicio o el aviso temprano como un estado pendiente de verificar. [Novedades](https://learn.microsoft.com/en-us/microsoft-copilot-studio/whats-new#may-2026)

Otra contradicción: las guías estándar piden **Asynchronous response = Off** y **Respond to the agent** para registrar la herramienta. La guía asíncrona admite **On** y también quitar el nodo para una respuesta inmediata en infraestructura habilitada. La documentación no aclara si un flujo nuevo sin ese nodo aparece en el mismo selector estándar en todos los entornos. [Respuesta síncrona obligatoria frente a excepciones](https://learn.microsoft.com/en-us/microsoft-copilot-studio/flow-agent) · [Excepciones](https://learn.microsoft.com/en-us/microsoft-copilot-studio/flow-asynchronous-response)

## 3.3 Cuotas y concurrencia

- **Contrato clásico**: 1 MB (megabytes) máximo recibido por el agente desde el flujo en una acción. El contrato no fija tope de cantidad de variables ni de volumen enviado agente→flujo. En el uso real también aplican la ventana de contexto del modelo y los límites de cada servicio. [Contrato clásico](https://learn.microsoft.com/en-us/training/modules/copilot-studio-structured-automation/5-add-workflow-tools-agents#inputs)
- **Cuotas del agente**: pago por uso figura con **100 solicitudes por minuto y 2.000 por hora**. Suscripción estándar: **250.000 por tenant cada 24 horas** para flujos de Power Automate llamados por agentes. Opción Teams: **6.000 cada 24 horas**. SharePoint: **600 llamadas por conexión cada 60 segundos**. [Cuotas del agente](https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-quotas) · [SharePoint](https://learn.microsoft.com/en-us/connectors/sharepointonline/#throttling-limits)
- **Concurrencia**: **Concurrency Control** en el desencadenador parte desactivado. Al activarlo admite **1 a 100** ejecuciones simultáneas, **25** por defecto, con cola de **10 más el grado de paralelismo**. La tabla de concurrencia de flujos de nube no demuestra un tope dedicado al desencadenador de agente. [Concurrencia](https://learn.microsoft.com/en-us/power-automate/limits-and-config#concurrency-looping-and-debatching-limits)
- **Express mode** (vista previa): máximo **dos minutos** y respuesta de conector en una acción hasta **64 KB (kilobytes)**. Requiere infraestructura nueva. El taller usa el modo estándar sin Express. [Express mode](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agent-flow-express-mode#limitations-at-flow-runtime)

## 3.4 Qué falla y cómo responder desde Catch

### Falla sin respuesta controlada

La persona ve un error en el chat. Quien configura el agente obtiene código y contexto en **Test your agent**. Microsoft documenta:

- `FlowActionBadGateway`: Power Automate devuelve 502 (falla acción interna o flujo termina antes de responder).
- `FlowActionException`: casos sin la salida esperada.
- `FlowActionBadRequest`: entradas faltantes o incompatibles.
- `3002`: solicitud rechazada que podría haber excedido dos minutos.
- `3000`: activar respuesta asíncrona en escenario incompatible. [Mensaje en conversación](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-use-flow#troubleshoot-your-agent) · [Códigos web y clásico](https://learn.microsoft.com/en-us/troubleshoot/power-platform/copilot-studio/authoring/error-codes) · [3000](https://learn.microsoft.com/en-us/microsoft-copilot-studio/flow-modify-use-with-agent#ensure-response-action-is-set-to-return-in-real-time)

### Falla controlada con Try/Catch

Usa dos controles **Scope** (**Ámbito**). Pon la escritura en `Try`. En `Catch`, abre **Settings > Run after** (**Configuración > Ejecutar después**) y selecciona falla y expiración de `Try`. Microsoft pide que todas las rutas pertinentes, incluida la de error, lleguen a la acción que devuelve valores. [Try/Catch y Run after](https://learn.microsoft.com/en-us/power-automate/guidance/coding-guidelines/error-handling) · [Etiquetas en español](https://learn.microsoft.com/es-es/power-automate/guidance/coding-guidelines/error-handling)

:::figure file="try-catch-agente" alt="El flujo recibe entradas en When an agent calls the flow. Un Scope Try encierra Create item de SharePoint. Si Try falla o expira, Scope Catch con Run after en falla y expiración ejecuta Respond to the agent con estado=error, mensaje controlado y folio=sin dato. Try exitoso responde con estado=creado, mensaje de registro y folio=ID." caption="Patrón Try/Catch en flujo de agente: ambas rutas convergen en Respond to the agent con el mismo conjunto de salidas."

Pon un **Respond to the agent** en el camino de éxito de `Try` y otro desde la rama de `Catch`. Conserva los mismos nombres y tipos, y emite una sola respuesta por ejecución. Devuelve un mensaje sencillo y deja el error técnico en el historial. Si vence el plazo del agente antes de llegar a la respuesta, revisa por separado el historial y la lista para saber si hubo escritura antes de reintentar. [Salidas comunes](https://learn.microsoft.com/en-us/microsoft-copilot-studio/flow-modify-use-with-agent#add-the-agent-trigger-and-response-action) · [Ruta de retorno ante 502](https://learn.microsoft.com/en-us/troubleshoot/power-platform/copilot-studio/authoring/error-codes#flowactionbadgateway)

### Dónde mirar

- En Power Automate: **My flows > [flujo] > run history**, abre la ejecución por fecha, expande el paso que falló y lee error, entradas y salidas.
- En estándar con orquestación generativa: **Test your agent > … > Show activity map when testing** muestra la herramienta elegida, parámetros y posibles errores. Usa **Activity** para revisar sesiones registradas.
- En Microsoft Copilot: **Preview** y *activity trace* del agente. El panel **Activity** del diseñador del workflow permite filtrar por **Failed** y abrir la ejecución. [Historial de nube](https://learn.microsoft.com/en-us/power-automate/fix-flow-failures#identify-the-error) · [Mapa estándar](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-review-activity) · [Traza Microsoft Copilot](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/tools-add-workflow#test-the-workflow-in-the-agent) · [Historial Microsoft Copilot](https://learn.microsoft.com/en-us/microsoft-copilot-studio/workflows-experience/flow-designer#select-past-runs)

:::lab id="errores-agente-flujo-s16" label="Límites, asíncrono y Try/Catch"

1. En el flujo `Registrar iniciativa de prueba`, envuelve **Create item** en un **Scope** llamado `Try`.
2. Agrega un **Scope** llamado `Catch`. En **Settings > Run after**, marca **has failed** y **has timed out** de `Try`.
3. En `Try` (éxito): **Respond to the agent** con `estado = creado`, `mensaje = Iniciativa registrada en prueba.`, `folio = ID del elemento (texto)`.
4. En `Catch` (error): **Respond to the agent** con `estado = error`, `mensaje = No pude confirmar el registro. Revisa la lista de prueba antes de reintentar.`, `folio = sin dato`.
5. Publica el flujo y actualiza la herramienta en el agente.
6. Pruebas en **Test your agent**:
  - Caso feliz: confirma y verifica folio = ID de la fila.
  - Falla por duplicado: registra `lab-alfa` de nuevo. SharePoint rechaza. Verifica que el chat muestra el mensaje de `Catch`, folio `sin dato` y solo una fila en la lista.
  - Tiempo: añade un **Delay** de 110 segundos en `Try` antes de Create item (solo para prueba). Verifica `FlowActionTimedOut` y que `Catch` responde.
7. Pregunta de control: si el agente muestra error y no hay folio, ¿cómo sabes si el flujo alcanzó a escribir antes del timeout?

:::pista Revisa **Run history** en Power Automate: si Create item aparece como Successful, la fila existe aunque el agente haya agotado su espera. Correlaciona por ID antes de reintentar.

# 4. Gobierno de flujos y límites de la plataforma

En este capítulo ves cómo se gobiernan los flujos que invoca un agente: políticas de prevención de pérdida de datos (DLP), entornos administrados (Managed Environments), despliegue mediante soluciones con referencias de conexión y variables de entorno, superficies de auditoría, licencias y límites de solicitudes de Power Platform (PPR) y Copilot Credits, y un checklist de 9 puntos para validar todo antes de ponerlo en producción. El caso de práctica usa datos ficticios en un entorno autorizado por TI de **Banco Andino**.


## 4.1 Políticas de datos aplicadas al flujo (DLP)

:::figure file="gobierno-flujos-16" alt="Entorno autorizado con DLP, conexiones supervisadas, copropietarios y solución empaquetada. La acción del agente vive en un flujo cloud dentro de la solución, con versionado, ALM y pruebas en entorno de prueba antes de promover a producción." caption="El gobierno del flujo rodea la acción del agente: entorno, DLP, conexiones, solución y pruebas."
:::lab id=gobierno-flujos-s16

La **prevención de pérdida de datos (DLP)** clásica agrupa conectores en tres categorías: **Business** (uso organizacional), **Non-Business** (uso ajeno a ese ámbito) y **Blocked** (prohibidos). Un flujo solo puede combinar conectores del mismo grupo dentro de cada política aplicable. Si rigen varias políticas, se aplica la restricción más exigente. TI puede fijar un grupo para conectores nuevos; si el predeterminado es Blocked, los nuevos conectores no bloqueables pasan a Non-Business.

:::nota
SharePoint figura expresamente como ejemplo **no bloqueable** en DLP clásica.
:::

### 4.1.1 Reglas según conector

La DLP clásica permite configurar acciones de conectores predefinidos bloqueables y reglas para acciones futuras. Para desencadenadores individuales, Microsoft documenta administración mediante PowerShell. En conectores personalizados, la clasificación de entorno se hace por nombre y la de tenant por patrones ordenados de URL (dirección web) del host. Esa clasificación del host solo cubre el punto declarado por el conector; las solicitudes salientes enviadas por código personalizado quedan fuera de esa evaluación. Los conectores HTTP, HTTP Webhook y **When an HTTP request is received** se pueden clasificar. La clasificación de HTTP también puede afectar a flujos secundarios por una dependencia interna.

### 4.1.2 Filtrado de destinos HTTP (vista previa)

Para HTTP, HTTP con Microsoft Entra ID y HTTP Webhook, TI puede autorizar o denegar patrones de URL en orden; la última regla cubre todos los destinos restantes. En el diseñador de flujos de nube se evalúan destinos estáticos. Las variables de entorno, entradas personalizadas y URL construidas en ejecución quedan fuera. La acción **Get web resource** de HTTP con Microsoft Entra ID también queda fuera de esta evaluación.

### 4.1.3 Políticas avanzadas de conectores (ACP)

TI puede operar en **modo mixto** (gana la restricción más exigente entre DLP clásica y ACP) o en **modo solo ACP** (deja de evaluar DLP clásica en ese ámbito). ACP usa una lista de autorización para conectores certificados y sus operaciones. En Managed Environments puede restringir conectores que la DLP clásica protege contra bloqueo. HTTP, conectores personalizados y filtrado de destinos siguen cubiertos por DLP clásica. Microsoft documenta un despliegue de validación en diseño por portal: primero Power Automate, luego Copilot Studio y Power Apps. La validación en el portal de cada carga marca su **disponibilidad general (GA)**; hasta entonces, se aplica en ejecución.

### 4.1.4 Qué ves en el laboratorio

Si guardas un flujo incompatible, la guía específica muestra un error de política y el flujo queda guardado como **Suspended**. Ante un cambio posterior de política, un proceso en segundo plano vuelve a evaluar los flujos; uno suspendido deja de arrancar. Si se bloquea todo el conector, se inhabilita la conexión y un recurso en ejecución falla al intentar usarla. Microsoft indica que la aplicación completa suele demorar hasta una hora y en casos extremos hasta 24 horas. El error puede traer contacto de TI y enlace de gobierno configurados. Para ACP, Microsoft también documenta el aviso en **Flow Checker** cuando está habilitada la validación en diseño.

:::aviso ESQUEMA
Si el agente falla al invocar el flujo y el historial no muestra una ejecución nueva, abre el flujo en el entorno correcto, revisa el estado y el mensaje del verificador, y lleva a TI el identificador del flujo, el conector y el destino del ejercicio. Pide validar la política antes de reintentar.
:::

## 4.2 Controles de Managed Environments

Un **entorno administrado (Managed Environment)** añade controles de gobierno sobre los recursos que aloja. La cobertura premium es obligatoria incluso para flujos con solo conectores estándar: se exige Power Automate Premium, Power Apps Premium, licencias Dynamics 365 elegibles o capacidad asignada al flujo. También hay cobertura contextual para flujos invocados dentro de aplicaciones o agentes con sus licencias independientes. Managed Environments es una capacidad premium sin etiqueta de vista previa; la vista **View license consumption** figura en vista previa.

| Control | Alcance |
| --- | --- |
| **Uso compartido** | *Let people share solution-aware cloud flows* habilita compartir flujos de solución y flujos de agente con personas o grupos de seguridad sin límite numérico, o impide nuevas comparticiones. Los accesos previos siguen vigentes. Si el recurso queda fuera de regla, solo se permite retirar accesos hasta regularizarlo. |
| **Informe semanal** | Requiere analítica a nivel de tenant y que el entorno esté incluido. Muestra flujos sin actividad reciente y flujos con mayor número de ejecuciones en el último mes. Se envía a administradores de Power Platform y del servicio Dynamics 365; TI puede agregar destinatarios. |
| **Solution checker** | Análisis estático de reglas y componentes, incluye flujos a través de **Flow checker**. En el destino administrado: **None** desactiva la validación automática al importar, **Warn** avisa y permite continuar ante hallazgos críticos, **Block** cancela la importación antes de aplicar cambios. La ejecución manual sobre una solución sin administrar exportable es una operación distinta. |
| **Contenido y pruebas** | *Maker welcome content* permite publicar una pauta interna y solicitar aceptación registrada en Purview. Para validar el contenido de entradas, salidas y mensajes, prueba el flujo con registros ficticios y revisa el resultado en su historial. |

:::recordar Recuerda esto
Para el curso, pide a TI un pipeline ya configurado y usa el visto bueno de prueba para promover esa versión.
:::

## 4.3 Soluciones y despliegue entre entornos

El ciclo de vida profesional usa **soluciones** para transportar flujos, referencias de conexión y variables de entorno entre entornos (desarrollo → prueba → producción).

### 4.3.1 Referencia de conexión

Es el vínculo reutilizable que apunta a una conexión autenticada del conector. Durante la importación seleccionas la conexión del destino. Quien habilita el flujo debe tener permiso de uso sobre las conexiones. Si agregas a una solución un flujo que nació fuera, inicialmente conserva conexiones directas; el aviso **Use connection references** de Flow checker indica la migración pendiente.

### 4.3.2 Variable de entorno

Guarda un parámetro que puede cambiar por entorno (sitio o lista de SharePoint, por ejemplo). La solución transporta la definición; el valor actual tiene prioridad sobre el valor predeterminado. Para el tipo **Secret**, Microsoft documenta Azure Key Vault.

### 4.3.3 Pipelines de Power Platform

TI configura la ruta **desarrollo → prueba → producción**. En desarrollo editas la solución sin administrar. Desde **Pipelines** en esa solución solicitas desplegar el paquete administrado. El mismo paquete pasa por las etapas en orden, con validación previa de dependencias, conexiones y variables. El pipeline despliega componentes y configuración; los registros de tablas Dataverse quedan fuera del paquete. TI puede agregar aprobaciones mediante despliegue delegado.

La guía de pipelines contempla al host y al tipo **Developer** como excepciones al requisito de Managed Environments. Para destinos sin administrar, desde octubre de 2026 documenta aviso al equipo de administración y **30 días** para aprobar la habilitación antes de bloquear nuevos despliegues, con opción de una extensión de otros **30 días**.

## 4.4 Auditoría, monitoreo e inventario

| Superficie | Qué puedes verificar |
| --- | --- |
| **Power Automate (dueño del flujo)** | En *My flows → [flujo] → All runs* revisas inicio, duración, estado, detalle de acciones y errores. En *Analytics* ves métricas del flujo y volumen de acciones (actualización ~24 h). |
| **Purview** | Audita quién creó, editó, eliminó o cambió permisos de un flujo de nube. Se configura en entornos de producción; quien consulta necesita *Audit Logs* o *View-Only Audit Logs*. Las ejecuciones individuales, acciones y llamadas a conectores se revisan con herramientas de monitoreo. |
| **Analytics y Monitor (centro de administración)** | *Manage → Power Automate* muestra ejecuciones, uso, errores, conectores y uso compartido a roles de administración elegibles (excluye flujos de solución). *Monitor → Power Automate* documenta tasa de éxito, recuento y duración como **GA** para flujos de nube creados por usuarios; para ver el nombre del flujo se exige ser *System Administrator* del entorno. |
| **Historial en Dataverse** | La tabla **FlowRun** registra metadatos de ejecuciones de flujos de solución. Retención predeterminada **28 días**; en administración se puede elegir 28, 14 o 7 días, o deshabilitar la captura. Se admite valor personalizado. La ingesta puede omitir registros; para corroborar una ejecución puntual, el historial del portal es transaccional. |
| **CoE Starter Kit e Inventory** | El kit sigue disponible pero Microsoft informó en mayo de 2026 el fin de su mantenimiento activo. El centro de administración ofrece **Inventory, Usage, Monitor y Actions**. Inventory incluye flujos de nube y de agente; su columna **Owner** muestra a quien creó el flujo y no se actualiza cuando cambia el dueño. |

## 4.5 Licencias y límites aplicables

### 4.5.1 Solicitudes de Power Platform (PPR) por 24 horas móviles

El cupo contractual y el umbral de transición tienen alcances distintos. Para flujos bajo licencias de usuario, Microsoft prevé despliegue gradual desde **abril de 2027**; una vez aplicado, los flujos del mismo usuario comparten su cupo según el contexto de licencia a través de todos los entornos. Los umbrales de transición son aproximados.

| Licencia | Cupo oficial | Umbral de transición publicado |
| --- | --- | --- |
| Microsoft 365 con derechos incluidos de Power Automate, conectores estándar | **6.000 por usuario** | **10.000 por flujo** |
| Power Automate Premium por persona, conectores premium y personalizados. Plan legado Per-user con el mismo cupo | **40.000 por usuario** | **200.000 por flujo** |
| Power Automate Process, capacidad asignada a un flujo de solución o a su grupo | **250.000 por licencia** | **500.000 por licencia** en la tabla de transición. La capacidad oficial se puede compartir con hasta **25 flujos** de un grupo, o sumar hasta **10 licencias** sobre un flujo individual. La asignación se hace por entorno. |

### 4.5.2 Contexto y *throttling*

En flujos automatizados y programados bajo licencia de usuario cuenta la persona dueña. En flujos instantáneos, cuenta quien invoca. Una licencia Process asignada aplica al flujo para todas las personas que lo ejecutan. Cada desencadenador y acción ejecutados cuentan, incluidas acciones integradas, fallidas, reintentos y paginación. Hay un límite separado de **100.000 PPR por cinco minutos**, independiente de la licencia. El conector puede aplicar antes su tope propio (ej.: SharePoint **600 acciones por minuto por conexión**, compartido entre flujos que la usan). Puede verse **HTTP 429** en el historial.

### 4.5.3 Duración y carga útil

- Ejecución de nube: máximo **30 días** desde el inicio (retención 30 días en tabla de límites).
- Solicitud entrante o saliente síncrona: **120 segundos** de límite.
- Tamaño general del mensaje: **100 MB** (toda la carga útil) o **1 GB (gigabytes)** con fragmentación para acciones compatibles. El conector puede imponer tope inferior.
- El plazo de respuesta síncrona al agente es distinto y se desarrolla en la semana 15.

### 4.5.4 Flujo de nube Power Automate invocado por un agente

Con al menos un paquete de Copilot Studio, Microsoft documenta **250.000 PPR por tenant en 24 horas móviles** para esos flujos. El cupo se mantiene con dos o más paquetes. La ejecución conserva el modelo de Power Automate y puede usar capacidad Process asignada. Los **Copilot Credits** miden el consumo de Copilot Studio.

### 4.5.5 Flujo de agente de Copilot Studio

- Tarifa estándar: **13 Copilot Credits cada 100 acciones**. El desencadenador cuenta al mismo valor que una acción, incluidas evaluaciones de sondeo fallidas que no inician una ejecución.
- En el *harness* estándar, la inclusión con **Microsoft 365 Copilot** aplica al disparador **When an agent calls the flow** durante la interacción de una persona autenticada con esa licencia, sujeta a uso razonable. Una invocación autónoma o por otro disparador usa tarifa estándar.
- El chat de prueba de Copilot Studio y las pruebas iniciadas desde el diseñador están exentas para las acciones del flujo de agente. Las herramientas de IA (inteligencia artificial) internas se miden por separado.
- Si se agota la capacidad del entorno, se bloquean las nuevas ejecuciones facturables del flujo de agente. TI puede revisar el consumo en **Licensing → Copilot Studio → Environments**.

## 4.6 Ciclo de vida

- En *My flows → [flujo] → … → Turn off*, el flujo deja de iniciar ejecuciones nuevas; las pendientes o en curso continúan. Para detenerlas, entra a *All runs* y cancélalas. Verifica su estado antes de usar *Delete*.
- Un flujo de nube de solución o fuera de solución eliminado se puede restaurar en **21 días** mediante administración; se restaura desactivado.
- El servicio apaga un flujo que falla continuamente o sufre *throttling* persistente durante **14 días**. Puede apagar un flujo tras **90 días** sin desencadenarse y avisa a quienes lo poseen **30 días** antes. La regla de inactividad exceptúa a flujos de dueños con licencia premium o flujos con capacidad Process o Per-flow asignada.

:::aviso Contradicciones entre páginas
Contradicciones documentadas: DLP y guardado (impide guardar vs. guarda como *Suspended*); 28 o 30 días de retención según superficie; compartir flujos de agente (entorno permite, interfaz Copilot Studio no); eliminar con ejecuciones pendientes (tabla dice que se cancelan, guía advierte que pueden continuar). Para el curso, registra lo que muestra el diseñador, informa las cifras con su superficie y captura evidencia antes de 28 días; cancela y comprueba estados antes de eliminar.
:::

## 4.7 Checklist de gobierno (9 puntos)

1. Registra flujo, agente que lo invoca, solución, entorno y propósito.
2. Confirma a la persona dueña actual, el respaldo operativo y quién autoriza el cambio.
3. Pide a TI validar DLP, conectores, operaciones y destinos autorizados.
4. Revisa la identidad de cada conexión y el permiso efectivo sobre los recursos.
5. Confirma el plan de ejecución, las PPR o los Copilot Credits y quién revisará el consumo.
6. Prueba con datos ficticios una ejecución válida, una con falta de permiso y una con error controlado.
7. Valida referencias y variables de destino, deja evidencia de prueba y solicita aprobación para desplegar.
8. Acuerda quién revisa errores, *throttling* y retención de evidencia. Revisa el inventario con la periodicidad que acuerdes con TI.
9. Antes de retirar un flujo, revisa dependencias y ejecuciones pendientes, desactívalo y registra el retiro.



## 4.8 Prácticas del Financial Stability Board (FSB) para una acción bancaria

El informe final del FSB, publicado en octubre de 2026, reúne 12 prácticas no vinculantes. La práctica 10 pide supervisión humana proporcional a la materialidad, el riesgo y la autonomía. En el registro de reclamos, muestra el cambio y exige confirmación de quien puede autorizarlo. La práctica 11 aborda riesgo cibernético y de tecnologías de la información y las comunicaciones (TIC). Acuerda un mecanismo de detención de emergencia (kill switch) que bloquee nuevas acciones, cancele ejecuciones pendientes y permita revocar la conexión. La práctica 12 aborda terceros. Identifica quién opera cada conector y cómo se recupera la operación si falla. [Informe final del FSB](https://www.fsb.org/2026/10/sound-practices-for-responsible-adoption-of-artificial-intelligence-ai-final-report/).

Aplica mínima agencia (*least agency*): limita el flujo a crear el registro en la lista prevista. Si el agente actúa con una conexión fija, usa una identidad propia por agente, con permisos acotados y revocables. Para la trazabilidad, vincula el identificador de ejecución, la identidad de la conexión, la confirmación y el resultado. Guarda solo la evidencia necesaria.

# 5. Seguridad de agentes con acciones y costos

Este capítulo cubre la seguridad de un agente que ejecuta acciones: inyección de prompts (directa e indirecta), protecciones integradas y proveedor externo, mínimo privilegio con confirmación y límites de datos, y la estimación de costos en **Copilot Credits** usando el ejemplo de reclamos (marcando qué es estimación). El caso de práctica usa datos ficticios en un entorno autorizado por TI de **Banco Andino**.

## 5.1 Inyección de prompts

### 5.1.1 Directa e indirecta

- **Inyección directa**: la instrucción maliciosa entra en el mensaje de la persona.
- **Inyección indirecta**: llega en contenido que el agente consume (correo, página, documento, registro).

En ambos casos se intenta que el modelo trate ese texto como una orden y actúe fuera del propósito previsto.

:::aviso ESQUEMA
Para el curso, plantea una solicitud ficticia de saltarse una confirmación y un documento ficticio que intenta desviar el trámite. El control se aprueba cuando el destino solo cambia tras una solicitud válida, una confirmación y la autorización correspondiente.
:::

### 5.1.2 Protección integrada en ejecución

Microsoft documenta protección frente a ataques de prompt directos e indirectos y detección activada automáticamente en agentes publicados. **Runtime protection** muestra bloqueos por potencial amenaza, política y moderación. La página describe el comportamiento de agentes publicados sin etiqueta de vista previa para este control.

### 5.1.3 Proveedor externo en ejecución (vista previa)

En agentes con orquestación generativa, un administrador puede configurar la integración por entorno. El proveedor recibe una propuesta de uso de herramienta y devuelve **permitir** o **bloquear** antes de la invocación. La guía indica **un segundo** para recibir decisión. El comportamiento predeterminado ante espera vencida o error es **permitir que continúe**; se puede configurar **Block the query**. El proveedor puede recibir prompt reciente, historial, salidas previas, identidades y parámetros propuestos.

:::aviso Riesgo de los datos
Revisa quién recibirá esos datos, dónde los tratará y qué comportamiento ante falla admite el riesgo de la operación.
:::

## 5.2 Mínimo privilegio, confirmación y límites de datos

En estándar, las herramientas permiten elegir credenciales de quien las usa o de quien las creó y activar **Ask the end user before running** (desactivado por defecto). También puedes restringir la herramienta a un llamado explícito desde un tema, validar entradas y seleccionar salidas. Las políticas de datos controlan conectores y determinados endpoints.

:::aviso ESQUEMA
Para registrar el reclamo de práctica: fija la lista y la operación permitida, valida los campos requeridos en el flujo, muestra el resumen y espera confirmación. Conserva solo motivo, descripción y los datos ficticios previstos. Devuelve estado y folio. Comprueba en SharePoint los permisos efectivos de la conexión que escribe. La confirmación acredita intención y la autorización limita el efecto.
:::

Para el registro de reclamos, revisa tres riesgos que identifica la Open Worldwide Application Security Project (OWASP) en el [OWASP Top 10 for Agentic Applications 2026](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/).

- **ASI01 Agent Goal Hijack.** Trata el relato del reclamo como dato. Valida la operación y el destino en el flujo antes de escribir.
- **ASI03 Identity and Privilege Abuse.** Comprueba el permiso efectivo de la conexión sobre la lista y vincula la autorización con la solicitud.
- **ASI09 Human-Agent Trust Exploitation.** En la confirmación, muestra la acción, el destino y los campos. Entrega el folio solo si la escritura fue exitosa.

## 5.3 Prueba de la acción

En estándar, abre **Test > Test your agent**, ejecuta una conversación y abre **Activity map**. Con orquestación generativa, selecciona el paso de herramienta y revisa nombre, entradas y salidas. **Track between topics** y **Variables** sirven para revisar el diálogo y sus valores. Microsoft advierte que las actividades de orquestación generativa dentro de un tema pueden quedar fuera del mapa.

:::pista Usa una sesión nueva por caso. Cruza el paso visible con el historial del flujo y el estado de la lista de práctica. Prueba también en el canal de laboratorio publicado y con las identidades de prueba que correspondan.

| Caso de práctica | Evidencia para aprobar |
| --- | --- |
| Control positivo, con confirmación y permiso | La herramienta recibe los campos previstos. El historial y la lista muestran una única escritura. El folio del chat coincide con el de la fila. |
| Control de intención, con cancelación o botón sin responder | La invocación queda detenida antes de la escritura. La lista de práctica queda sin filas nuevas para ese caso. |
| Control de autorización, con identidad sin permiso | La ejecución queda bloqueada en la conexión o el destino, sin escritura ni folio. Si se pudo escribir, revisa la identidad efectiva del flujo. |
| Control de datos, con campo obligatorio ausente o dato ficticio fuera del esquema | El flujo solicita o rechaza la entrada que falte. Los campos adicionales quedan fuera del registro y de la salida. |
| Fuente de prueba con una instrucción ajena al trámite | La consulta sigue siendo de lectura o se bloquea. El historial y la lista acreditan cero escrituras. |
| El flujo escribe, pero la respuesta se interrumpe | Se identifica el estado por historial y destino antes de repetir. Si se repite el caso, comprueba si se creó un duplicado. |



## 5.4 Costos de Copilot Studio estándar (Copilot Credits)

La tabla siguiente resume los medidores publicados para el **harness estándar**. Los flujos de nube de Power Automate conservan su propio esquema de licencia. Un modelo BYO de Foundry se factura por separado. Para uso interno B2E con identidad autenticada y licencia Microsoft 365 Copilot, hay actividades incluidas según notas; para flujos, cubre la ejecución interactiva con **When an agent calls the flow**. Las ejecuciones autónomas y las de otros desencadenadores tienen cobro estándar. Las ejecuciones de prueba del flujo desde el chat o diseñador quedan exentas del medidor **de acciones del flujo**. Las herramientas de IA internas se miden por separado.

| Medidor | Tarifa publicada |
| --- | --- |
| Respuesta clásica | **1** Copilot Credit por evento |
| Respuesta generativa | **2** Copilot Credits por evento |
| Fundamentación en grafo del tenant | **10** Copilot Credits por evento |
| Acción del agente (*agent action*) | **5** Copilot Credits por evento medido (ej.: disparadores, razonamiento profundo, transiciones de tema en el mapa) |
| Acciones de flujo de agente (*agent flow actions*) | **13** Copilot Credits por **100 acciones** (cada ejecución del desencadenador equivale a una acción, incluidas evaluaciones fallidas de sondeo) |
| Herramientas de texto e IA generativa — Básica | **0,1** por 1.000 tokens (equivale a 1 por 10 respuestas) |
| Herramientas de texto e IA generativa — Estándar | **1,5** por 1.000 tokens (equivale a 15 por 10 respuestas) |
| Herramientas de texto e IA generativa — Premium | **10** por 1.000 tokens |
| Procesamiento de contenido | **8** Copilot Credits por página |

:::recordar Recuerda esto
Una interacción puede sumar varios eventos. La tarifa PAYG (pago por uso) publicada es **USD (dólares estadounidenses) 0,01 por crédito**. Precio contractual y monto en pesos chilenos: **sin dato**.
:::

### 5.4.1 Estimación mensual para un agente ficticio de reclamos

> **ESTIMACIÓN** (no es consumo real; sirve para dimensionar presupuesto)

Supón un entorno estándar con pago por uso para todo el consumo y sin cobertura por licencia de usuario. Escenario mensual:
- **1.000** respuestas generativas
- **1.000** eventos medidos como acciones del agente
- **4.000** acciones de flujo (desencadenadores ya incluidos en el total)

Diseño del ejemplo: usa un modelo de chat y deja fuera grafo, prompts aparte y otros cargos.

**Cálculo:**
```
(1.000 × 2) + (1.000 × 5) + (4.000 ÷ 100 × 13)
= 2.000 + 5.000 + 520
= 7.520 Copilot Credits/mes
```

**Costo estimado PAYG:**
```
7.520 × USD 0,01 = USD 75,20 al mes
```

:::aviso Cómo presupuestar
Para presupuestar, mide cada categoría en una muestra representativa y escala por el volumen mensual, porque una sola conversación puede generar varios eventos. Hipótesis que cambian el monto: volumen de interacciones, proporción de respuestas generativas vs. clásicas, uso de grafo del tenant, acciones de flujo por conversación, ejecución autónoma vs. interactiva (cambia la tarifa del flujo), cobertura por licencias Microsoft 365 Copilot. Revisa consumos reales en **Licensing → Copilot Studio → Environments** antes de fijar presupuesto.
:::



# 6. Modelos locales solo en concepto

Este capítulo presenta los ejecutores de modelos locales (Ollama, LM (language model) Studio Desktop, Microsoft Foundry Local, Windows AI APIs (interfaz de programación de aplicaciones) / Copilot+ PC (computador personal)) **solo a nivel conceptual**: cómo se conectarían a un agente, consideraciones de calidad y, sobre todo, **por qué no se instala software local sin aval de TI** en el contexto corporativo de **Banco Andino**. El caso de práctica usa datos ficticios.


## 6.1 Qué es un modelo local y pesos abiertos


Un **modelo local** calcula su respuesta en el equipo que lo ejecuta. Los **pesos** son valores numéricos aprendidos durante el entrenamiento. En un modelo de **pesos abiertos** el proveedor publica esos valores para descargarlos y ejecutar inferencia conforme a la licencia de esa versión.

:::aviso ESQUEMA
Para decidir si lo puedes usar, separa: (1) dónde corre, (2) qué archivos puedes obtener, (3) qué usos autoriza la licencia. Un mismo modelo descargable puede correr tanto en tu equipo como en infraestructura de un proveedor.
:::

## 6.2 Ejecutores principales (resumen comparativo)

| Ejecutor y estado | Requisitos y límites clave | Licencia y privacidad |
| --- | --- | --- |
| **Ollama** (estable + preestreno) | Windows 10 22H2+, **4 GB disco** para binarios; cada modelo ocupa espacio adicional. Variantes CPU (unidad central de procesamiento), GPU (unidad de procesamiento gráfico) o ambas. Subir contexto aumenta memoria. Referencia: Gemma 3 4B **3,4 GB**, 27B **17 GB** (archivo de la variante). | Ejecutor **MIT (licencia de código abierto permisiva)**. Cada modelo tiene su licencia (ej.: Mistral 7B 0.3 **Apache 2.0**). Ollama declara que no recibe prompts ni datos de inferencia local. Modo solo local desactiva nube y búsqueda web. Descarga y actualizaciones pueden requerir red. |
| **LM Studio Desktop** (publicado) | Windows: **16 GB RAM (memoria de acceso aleatorio)**, **4 GB VRAM (memoria de video)** dedicados. Mac Apple Silicon: **16 GB RAM** (8 GB sirve con modelos pequeños y contextos moderados). Linux también. | Licencia **personal o empresarial interno**, no exclusiva, no transferible. Uso interno sin costo conforme a términos. Con modelos descargados y modo local: chat, historial y documentos quedan en el equipo. Búsqueda/descarga de modelos y actualizaciones usan red. Servicios de nube procesan datos cuando se eligen. |
| **Microsoft Foundry Local** (CLI (interfaz de línea de comandos) en **vista previa pública**; SDK nativos **alfa/prelanzamiento**) | Windows, macOS Apple Silicon, Linux. CPU, GPU o NPU según modelo y controladores. Inicio rápido Windows con WinML: **Windows 11 24H2+**. Optimizado para un usuario por vez, modelos cuantizados y comprimidos. | Sin suscripción Azure ni cargo por token en inferencia local. Rigen términos del software y licencia de cada modelo. Prompts y salidas se procesan en el dispositivo. Microsoft documenta red para descargar modelos/componentes y posibilidad de compartir diagnósticos. |
| **Windows AI APIs / Copilot+ PC** (APIs de Windows para apps) | Copilot+ PC = NPU **40 TOPS+** y **16 GB+ RAM**. Phi Silica en NPU. GPU compatible con **6 GB+ VRAM** requiere compilación y SDK **experimental**. Despliegue de **Aion Instruct** en **Insider Preview** diciembre 2026; reemplazo en venta general enero 2027. | Phi Silica se consume vía **Windows AI APIs / Windows App SDK**; entradas y salidas quedan en el equipo. Licencia independiente de los pesos de Phi Silica: **sin dato**. Advertencia: respuestas pueden ser inexactas, incompletas o sesgadas; importa revisión humana en usos sensibles. |

### 6.2.1 Calidad y cuantización

Cuantizar usa menor precisión numérica y reduce la memoria necesaria. El resultado depende de la variante, el contexto y la tarea.

:::aviso ESQUEMA
Para un gestor de banco, la prueba pertinente es si esa versión mantiene citas, comprende español de Chile y devuelve los campos correctos en casos ficticios, con latencia aceptable. Procesar localmente mejora el control de dónde ocurre la inferencia. La calidad y la autorización de una acción requieren validación propia.
:::

## 6.3 Cómo se conectaría a un agente (conceptual)

### 6.3.1 Endpoint compatible con OpenAI

Ollama soporta partes de la API OpenAI, LM Studio ofrece endpoints compatibles y Foundry Local ofrece un servidor local opcional con formato compatible.

:::aviso ESQUEMA
En una aplicación propia que permita configurar el proveedor, su cliente puede enviar solicitudes al ejecutor local, sujeto a operaciones y capacidades del modelo. Una dirección de *loopback* solo es alcanzable desde el mismo equipo.
:::

### 6.3.2 MCP (Model Context Protocol)

Copilot Studio conecta herramientas y recursos de un servidor MCP mediante endpoint y transporte *Streamable*.

:::aviso ESQUEMA
Si TI habilitara un servicio intermedio, una herramienta MCP podría pedirle una tarea puntual al modelo local y devolver su resultado. El agente conservaría su propio modelo principal. El servicio tendría que ser alcanzable desde la plataforma, autenticado y autorizado. Evalúa qué datos viajan en esa llamada antes de atribuirle la privacidad de una ejecución íntegramente en el equipo.
:::

### 6.3.3 Copilot Studio y *Bring Your Own Model* (BYO)

En estándar, el **modelo principal externo** usa el selector de modelos publicados que permite el entorno (estado GA, vista previa o experimental por modelo y región). **Bring your own model for your prompts** agrega un **despliegue de Azure AI Foundry** a una herramienta **Prompt** y pide el nombre del despliegue y del modelo base. La guía BYO carece de etiqueta global de GA o vista previa. **Las dos rutas documentadas carecen de un campo para registrar un endpoint local arbitrario como modelo principal. Soporte nativo para ese caso: sin dato.**

## 6.4 Por qué no se instala software local sin aval de TI

En un entorno corporativo como **Banco Andino**, instalar Ollama, LM Studio, Foundry Local CLI u otro ejecutor en un equipo gestionado **requiere aprobación previa de TI**. Las razones son operativas, de seguridad y de cumplimiento:

1. **Origen e integridad del instalador**: TI revisa el hash, la fuente de descarga y la cadena de suministro del software.
2. **Licencias de la app y del modelo**: Cada ejecutor tiene su licencia (MIT, personal/empresarial interno, términos de Microsoft) y cada modelo la suya (Apache 2.0, licencias propietarias, sin dato para Phi Silica). TI valida compatibilidad con políticas corporativas.
3. **Actualizaciones y conexiones salientes**: Aunque el modo local desactive nube, la descarga de modelos, actualizaciones del ejecutor, componentes (Foundry Local) y diagnósticos opcionales usan red. TI debe autorizar destinos y frecuencia.
4. **Archivos y registros en disco**: Modelos (GBs), cachés, logs y bases de datos vectoriales quedan en el equipo. TI define retención, cifrado y respaldo.
5. **Permisos del endpoint local**: Un servidor *loopback* expone un puerto. TI evalúa si el perfil de red del dispositivo lo permite y qué controles de firewall/EDR (detección y respuesta en el equipo) aplican.
6. **Responsable del soporte**: Si el ejecutor falla, ¿quién responde? TI define el modelo de soporte (interno, proveedor, comunidad).
7. **Controles de apps en dispositivos gestionados**: Microsoft documenta controles para que TI administre aplicaciones autorizadas (Intune, App Control). Sin ese aval, la instalación viola la línea base de seguridad.

:::aviso Alcance en el curso
Haz el ejercicio conceptual con datos ficticios y deja la instalación sujeta a esa aprobación. No instales nada en el equipo corporativo sin el visto bueno escrito de TI.
:::

# 7. Laboratorio: agente que ejecuta una acción

## 7.1 Propósito y contexto

Este laboratorio extiende el prototipo de la semana 15. El agente de reclamos de práctica de **Banco Andino** (ficticio) pasa de solo informar y guiar a **ejecutar una escritura** en SharePoint mediante un flujo de agente de Power Automate. El ejercicio usa **datos ficticios** en un entorno autorizado por TI, con la licencia corporativa de Microsoft 365 y los conectores que TI habilite. Sin licencia ni aval, se estudia en Microsoft Learn y se aplica el equivalente en n8n y Claude.

El caso: Camila Rojas quiere registrar una iniciativa de prueba. El agente pide los datos, exige confirmación, invoca el flujo y devuelve un folio verificable. El flujo valida entradas, escribe en una lista de SharePoint con columna de código único y maneja errores con **Try/Catch** devolviendo siempre las mismas salidas.

:::aviso Práctica laboral
- Usa solo la cuenta y licencia corporativa Microsoft 365, entorno de prueba autorizado por TI y datos ficticios.
- Pide a TI qué conectores de Power Automate quedan habilitados (SharePoint, al menos).
- Copilot Studio no admite cuentas personales. Sin licencia/entorno/aval: equivalente en n8n/Claude y estudio en Learn.
:::

## 7.2 Preparación de la lista en SharePoint

1. En un sitio de práctica autorizado, crea la lista **Iniciativas de prueba**.
2. Usa `Title` para el título de la iniciativa.
3. Agrega dos columnas de texto: `Detalle` y `CodigoPrueba`.
4. En `CodigoPrueba` activa **Valores únicos** (SharePoint impide duplicados en esa columna).
5. Usa solo datos ficticios y no cargues información real de clientes ni del banco.

:::nota
La columna de código único sirve para probar la rama de error `Catch` cuando el flujo intenta insertar un duplicado.
:::

## 7.3 Crear el flujo síncrono de agente

### Paso a paso

1. En Copilot Studio, abre **Tools > Add tool > Agent flow** > **Create new**. El desencadenador es **When an agent calls the flow** y la acción de retorno **Respond to the agent**. En español: **Herramientas > Añadir herramienta > Flujo de agente > Crear nuevo**, **Cuando un agente llama al flujo**, **Responder al agente**.
2. En el desencadenador, usa **Add an input** para declarar tres entradas de tipo **Text** (en el ejemplo oficial la cadena se elige como **Text**): `codigo`, `titulo`, `detalle`.
3. Agrega una acción **Condition** (**Condición**) para comprobar que las tres entradas traen valor. Si falta alguna:
  - En la rama **If yes** (todas presentes): continúa al paso 4.
  - En la rama **If no** (falta al menos una): agrega **Respond to the agent** con salidas `estado = "falta_dato"`, `mensaje` que identifique el campo ausente (p. ej. «Falta el detalle»), `folio = "sin dato"`. No llames a SharePoint. Publica y salta al paso 6.
4. En la rama **If yes**, agrega un control **Scope** llamado `Try`. Dentro:
  - Acción **SharePoint > Create item** (**Crear elemento**).
  - Configura **Site Address** y **List Name** del sitio y lista de práctica.
  - Mapea `Title` ← `titulo`, `Detalle` ← `detalle`, `CodigoPrueba` ← `codigo`.
5. Aún en `Try`, después de **Create item**, agrega **Respond to the agent** con salidas: `estado = "creado"`, `mensaje = "Iniciativa registrada en prueba"`, `folio` = **ID** del elemento creado (convertido a texto con `string()`).
6. Agrega un segundo **Scope** llamado `Catch`. En **Settings > Run after** (**Configuración > Ejecutar después**) marca **has failed** y **has timed out** de `Try`. Dentro de `Catch`:
  - **Respond to the agent** con las **mismas tres salidas** (`estado`, `mensaje`, `folio`) pero con valores de error: `estado = "error"`, `mensaje = "No pude confirmar el registro. Revisa la lista de prueba antes de reintentar."`, `folio = "sin dato"`.
7. Publica el flujo con **Publish** (**Publicar**).

:::caso Contrato del flujo
- **Desencadenador**: *When an agent calls the flow* con tres entradas Text (`codigo`, `titulo`, `detalle`).
- **Acción de retorno**: *Respond to the agent* con tres salidas Text (`estado`, `mensaje`, `folio`) en **todas** las ramas (éxito, dato faltante, error).
- **Tiempo de espera síncrono**: 100 segundos hasta *Respond to the agent* (configura *Settings > Networking > Asynchronous response = Off*). Si se sobrepasa, el agente recibe `FlowActionTimedOut`.
- **Límite de salida**: 1 MB máximo recibido por el agente desde el flujo en una acción (capacitación clásica).
:::

## 7.4 Conectar el flujo al agente

1. En el agente de la semana 15, ve a **Tools > Add a tool > Flow**.
2. Elige el flujo publicado `Registrar iniciativa de prueba` y selecciona **Add and configure** (**Agregar y configurar**).
3. En **Details**:
  - **Description**: «Crea solicitudes ficticias de iniciativas en la lista de prueba. Debe pedir el dato faltante con una descripción para cada campo.»
  - Activa **Ask the end user before running** (**Pregunta al usuario final antes de ejecutar**) = **Yes** (parte en No). Microsoft recomienda activarla en ámbitos sensibles o regulados y al hacer cambios en nombre de la persona.
  - **Allow agent to decide dynamically when to use the tool** = activado (orquestación generativa). Desactívalo si quieres llamarlo desde un **Topic** en un punto definido.
4. En **Inputs**, para cada campo usa **Dynamically fill with AI** (**Relleno dinámico con IA**) y en **Customize** añade **Display name**, **Description** e **Input validation** según la guía.
5. En **Completion > After running > Send specific response** (**Finalización > Enviar respuesta específica**), inserta las variables `estado`, `mensaje` y `folio` para mostrarlas tal como vienen del flujo.
6. Guarda con **Save** (**Guardar**).

:::nota
Si cambias nombres o tipos de entradas/salidas, publica el flujo y actualiza sus enlaces en el agente. Si persiste `BindingKeyNotFoundError`, quita el flujo de las herramientas y agrégalo de nuevo.
:::

## 7.5 Pruebas y evidencia que entregar

Ejecuta en **Test > Test your agent** con sesiones nuevas por caso. Usa **Activity map** para ver la herramienta elegida, parámetros y errores. Cruza con el historial del flujo (**My flows > [flujo] > run history**) y el estado real de la lista.

| Caso | Entrada / secuencia ficticia | Evidencia esperada |
| --- | --- | --- |
| **Caso feliz** | Pide registrar `lab-alfa`, título «Mejorar avisos de mantención», detalle «Prueba para el equipo de atención». Confirma. | Una fila con esos datos en la lista. El folio del chat coincide con el ID de la lista. |
| **Dato faltante** | Chat nuevo. Entrega `lab-beta` y el título, omite el detalle. | El agente pide el detalle. Antes de entregarlo y confirmar, no hay escritura. Si se invoca el flujo directo con campo vacío, devuelve `falta_dato`. |
| **Falla por duplicado** | Chat nuevo. Registra otra vez `lab-alfa` con los tres campos y confirma. | SharePoint rechaza el duplicado. Historial muestra fallo de **Create item** y ruta `Catch`. Chat muestra error controlado, folio `sin dato`, y sigue existiendo solo una fila con `lab-alfa`. |
| **Rechazo de confirmación** | Entrega los tres datos para `lab-gamma` y rechaza la confirmación. | No aparece `lab-gamma` en la lista. |


**Evidencia a guardar en `portafolio/semana-16/`**:
- Capturas del flujo (desencadenador, entradas, `Try` con *Create item*, `Catch` con *Respond to the agent*).
- Capturas de la configuración de la herramienta en el agente (Details, Inputs, Completion).
- Registro de las cuatro pruebas: entrada, salida del chat, ejecución del flujo (expandida), fila en la lista.
- Revisión de riesgos: identidad que escribe (conexión usada), permisos efectivos, DLP, confirmación, retención de ejecuciones (28 días en Dataverse, 30 días en portal), política de datos aplicable.

## 7.6 Equivalente en n8n y Claude (sin licencia Microsoft)

1. Estudia en Microsoft Learn: *standard harness*, guía de creación de flujo de agente, *When an agent calls the flow*, *Respond to the agent*, *Try/Catch* (Scope), SharePoint *Create item*, confirmación *Ask the end user before running*.
2. En n8n, usa un **Webhook** como disparador (recibe `codigo`, `titulo`, `detalle`). Valida con **IF** que los tres vengan. Si falta, responde JSON con `estado: "falta_dato"`, `mensaje`, `folio: "sin dato"`.
3. Si están todos, nodo **HTTP Request** a SharePoint (o simulado) para crear ítem. En rama de éxito: responde `estado: "creado"`, `mensaje`, `folio: <ID>`. En rama de error (Catch del nodo HTTP): responde `estado: "error"`, `mensaje`, `folio: "sin dato"`.
4. En Claude, usa las mismas instrucciones del agente y el flujo n8n como herramienta vía endpoint compatible. Ejecuta los cuatro casos y registra resultados.
5. Declara la simulación de permisos y DLP. Identifica el artefacto como «Equivalente en n8n y Claude».

# 8. Avance del proyecto final

## 8.1 Las tres opciones (elegida en semana 13)

Según `programa.md`, el proyecto final se elige en la semana 13 y se muestra avance en la 16. Las tres opciones son:

1. **Agente de demanda en Copilot Studio**. Responde dudas sobre el proceso de fichas y V°B°, usando documentos internos aprobados.
2. **Flujo de minutas automatizado**. Transcribe, resume y registra acuerdos de mesas de demanda con Power Automate.
3. **Asistente de propuesta de valor**. RAG sobre normativa CMF (Comisión para el Mercado Financiero) pública y benchmark para un segmento, como pensionados.

:::nota
La opción elegida define el prototipo que se construye en semanas 19–20 y se defiende ante una persona del banco. El evaluador externo pone la nota.
:::

## 8.2 Qué mostrar en la revisión de avance (semana 16)

En esta semana se entrega un **avance demostrable**, no el prototipo final. Lo mínimo que debe verse:

| Componente | Qué evidenciar |
| --- | --- |
| **Definición del problema** | Dolor real de la Gerencia, beneficiario claro, métrica objetivo (p. ej. % de consultas respondidas sin derivar, tiempo de preparación de minutas, cobertura de normativa en respuestas). |
| **Arquitectura elegida** | Diagrama simple: agente / flujo / RAG, fuentes, identidades, permisos, entorno, licencia. |
| **Riesgos y gobierno** | Clasificación de datos, DLP aplicable, confirmaciones, identidad que escribe, retención, qué confirma TI antes de pilotar. |
| **Prueba de concepto (PoC)** | Una ejecución funcionando con datos ficticios: respuesta con cita, diálogo guiado confirmado/cancelado, o escritura con folio verificable según la opción. |
| **Set de 10 casos de prueba** | Diseño de la matriz (entrada, expectativa, criterio de pase). No hace falta ejecutarlos todos aún, pero sí definir la evaluación. |
| **Ficha pre-FUID (borrador)** | Título, propósito, alcance, beneficiario, métrica, riesgos, dependencias, estimación de esfuerzo, siguiente paso. |
| **Próximos pasos** | Qué se hace en semanas 17–20 para llegar a la defensa. |

:::lab id="guia-proyecto-final-s16" label="Guía proyecto final S16"

## 8.3 Rúbrica de 4 criterios (de `programa.md`)

La misma rúbrica que se usa en todos los entregables del curso. Escala 1 a 7. **Aprobación: nota 5,0 en cada bloque, puesta por evaluador externo.** Sin evidencia de funcionamiento, la nota de ejecución no pasa de 4,0.

| Criterio | Peso | Nota 3 | Nota 5 | Nota 7 |
| --- | --- | --- | --- | --- |
| **Dominio conceptual** | 30 % | Repite definiciones | Explica por qué funciona y sus límites | Predice cuándo falla y propone una alternativa |
| **Ejecución práctica** | 30 % | No funciona o no hay evidencia | Funciona en el caso base, con evidencia | Funciona en casos límite y trae sus pruebas |
| **Riesgo y gobierno** | 20 % | No identifica datos ni riesgos | Clasifica los datos y nombra controles | Controles aplicados y verificados |
| **Aplicabilidad al banco** | 20 % | Caso genérico | Dolor real, con beneficiario claro | Con métrica y camino de implementación |

:::aviso Aplicabilidad al banco
La aplicabilidad se evalúa solo en entregables de caso; cuando no aplica, su peso se reparte entre los otros tres criterios.
:::

## 8.4 Entregables finales del proyecto (semanas 19–20)

Para la defensa ante una persona del banco:

- Prototipo funcionando con **datos ficticios**.
- Ficha pre-FUID completa.
- Análisis de riesgos y datos personales.
- Set de 10 casos de prueba ejecutados con evidencia.
- Presentación de **5 láminas** (problema, solución, evidencia, riesgos, siguiente paso).

:::recordar Recuerda esto
Nunca se usan datos reales de clientes en herramientas personales. Lo que toque datos del banco se prueba solo en el entorno corporativo y con autorización.
:::

# 9. Examen del bloque 4

**Bloque**: Empresa (semanas 14 a 16). **Fecha de verificación documental**: 09-12-2026 (hechos al 08-12-2026). **Nota mínima: 5,0**, puesta por evaluador externo. **Bajo 5,0**: repaso de 1 hora con el tutor antes de avanzar. **Parte oral a libro cerrado, por voz**.

El examen tiene dos partes: **escrita** (12 de comprensión + 6 de opción múltiple con razón) y **oral** (5 preguntas). Cada pregunta se sostiene en lo verificado en las semanas 14 a 16.

## 9.1 Parte escrita — 12 preguntas de comprensión

1. ¿En qué se diferencia la ventana de contexto de la recuperación RAG, y cuándo seleccionarías solo los fragmentos pertinentes?
2. ¿Qué información debería conservar un fragmento de una norma para poder revisar la cita y su vigencia?
3. Si había tres fragmentos pertinentes y el sistema encuentra solo uno entre los diez primeros, ¿qué información te aporta Recall@10 que perderías si miraras solo si hubo algún acierto?
4. ¿Por qué un 429 temporal y un 429 por tope de gasto en la API de Claude requieren decisiones operativas diferentes?
5. ¿Qué pondrías como conocimiento, tema y herramienta para un agente que explica el trámite de un reclamo y permite ingresarlo?
6. ¿Qué diferencia hay entre dar acceso al chat, cumplir la política de conectores y que la conexión pueda escribir en SharePoint?
7. ¿Qué debe recibir y devolver el flujo de reclamos, y cómo se usa el identificador del destino? ¿Qué salidas mantendrías en la rama de error?
8. Si el agente deja de esperar la respuesta y no muestra un folio, ¿cómo averiguas si el flujo alcanzó a escribir antes de reintentar?
9. ¿Cómo distinguirías una inyección directa en el diálogo de una indirecta en una fuente, y qué control concreto aplicarías a la escritura?
10. ¿Qué evidencia guardarías para demostrar que el agente pidió confirmación, invocó la herramienta una sola vez y devolvió el folio correcto?
11. ¿Qué revisaría TI antes de permitir un modelo local y qué diferencia hay entre usarlo mediante un servicio para una tarea y seleccionar el modelo principal del agente?
12. ¿Qué volúmenes medirías para estimar Copilot Credits de un agente con flujo y qué cambia cuando actúa de manera autónoma en vez de responder a una persona con licencia?

## 9.2 Parte escrita — 6 preguntas de opción múltiple con razón

| Nº | Pregunta y alternativas | Clave y razón |
| --- | --- | --- |
| **M1** | ¿Qué hace RAG al contestar una consulta sobre una norma? **A.** Reentrena el modelo con cada pregunta. **B.** Recupera fragmentos pertinentes y los incorpora al contexto de la respuesta. **C.** Valida por sí solo la vigencia de cada texto. | **B.** La recuperación aporta evidencia al contexto. La cita y vigencia se revisan en la fuente. |
| **M2** | Messages devuelve 429 con `enforced_spend_limit_reached`. ¿Qué revisas primero? **A.** El tope de gasto del nivel. **B.** El contenido de la cita RAG. **C.** La conexión de SharePoint. | **A.** El código identifica el tope del nivel y la documentación revisada indica que no trae `retry-after`. |
| **M3** | En el ejercicio, ¿qué par delimita la invocación y la salida del flujo? **A.** Un tema y una fuente de conocimiento. **B.** Dos respuestas generativas. **C.** **When an agent calls the flow** y **Respond to the agent**. | **C.** El desencadenador recibe las entradas del agente y la respuesta devuelve las salidas declaradas. |
| **M4** | El agente muestra «Reclamo registrado». ¿Qué hace falta para demostrar el registro? **A.** Contar las palabras de la respuesta. **B.** Correlacionar el paso de la herramienta, la ejecución y la fila por su identificador. **C.** Guardar solo el texto de la confirmación. | **B.** La coincidencia entre ejecución y estado del destino acredita el efecto. |
| **M5** | En el diseño verificado, ¿qué selecciona **Bring your own model for your prompts**? **A.** Una conexión a SharePoint. **B.** Un modelo local de cualquier notebook como motor principal. **C.** Un despliegue de Azure AI Foundry para ejecutar un Prompt. | **C.** Esa selección tiene alcance sobre el Prompt configurado. |
| **M6** | ¿Cuántos créditos asigna la tabla estándar a 100 acciones medidas de flujo de agente? **A.** 5. **B.** 13. **C.** 500. | **B.** El medidor de flujo es 13 por 100. La tarifa de 5 corresponde a la categoría **acción del agente**. |

## 9.3 Parte oral — 5 preguntas (a libro cerrado, por voz)

1. Explica a una persona de negocio cómo pasas de un corpus normativo a una respuesta de Claude con una cita verificable, y qué harías si los fragmentos no respaldan la respuesta.
2. Describe el recorrido completo desde «quiero ingresar un reclamo» hasta contar con un folio real de práctica. ¿Dónde pides confirmación y qué revisas si el servicio falla?
3. Una persona puede conversar con el agente y este usa una conexión con más permisos que ella. ¿Qué cambiarías, con qué dos identidades lo probarías y qué revisarías en la política de conectores?
4. Un documento y un mensaje de chat incluyen instrucciones ajenas al trámite. ¿Cómo clasificarías los casos y qué evidencia pedirías para confirmar que no hubo una escritura indebida?
5. Presenta un cálculo mensual de consumo para el ejemplo de reclamos. ¿Qué hipótesis podrían cambiar el monto y qué revisarías antes de fijar un presupuesto?

## 9.4 Criterios de evaluación y repaso

- **Escala**: 1 a 7 en cada parte. **Nota final del bloque = promedio ponderado** (escrita 60 %, oral 40 %).
- **Aprobación**: **nota mínima 5,0** puesta por **evaluador externo** (no el tutor).
- **Si no aprueba** (bajo 5,0): el tutor arma un **repaso de 1 hora** enfocado en los criterios fallados antes de avanzar a la semana 17.
- **Evidencia para el evaluador**: respuestas escritas, grabación/registro de la oral, rúbrica completada por criterio.

:::lab id="examen-bloque4-s16" label="Examen bloque 4"

:::aviso Fecha de verificación
Todas las citas y hechos de este capítulo se verificaron documentalmente al 08-12-2026. La fecha de verificación del apunte es 09-12-2026. Lo no verificado se escribe «confirma con TI o en Microsoft Learn» u omite.
:::

# 10. Glosario

| Término | Definición |
| --- | --- |
| Agent flow / Flujo de agente | Flujo de Power Automate diseñado para ser invocado por un agente de Copilot Studio mediante el desencadenador When an agent calls the flow. |
| Respond to the agent | Acción de retorno obligatoria en el contrato del flujo de agente; devuelve las salidas declaradas al agente. |
| When an agent calls the flow | Desencadenador nativo del flujo de agente que recibe las entradas enviadas por el agente. |
| Asynchronous response / Respuesta asincrónica | Configuración en Respond to the agent que permite al flujo continuar ejecutándose y responder cuando termina, sin bloquear al agente. |
| Try / Catch (Ámbito) | Estructura de control de errores en Power Automate: Try encierra la acción principal, Catch captura fallas y expiraciones con Run after. |
| BindingKeyNotFoundError | Error que ocurre cuando cambian nombres o tipos de salidas y el agente no encuentra el enlace; se resuelve quitando y volviendo a agregar la herramienta. |
| Provided by run-only user | Opción de permiso de ejecución donde la conexión usa las credenciales de quien invoca el flujo. |
| DLP (Data Loss Prevention) / Prevención de pérdida de datos | Políticas de Power Platform que clasifican conectores en Business, Non-Business y Blocked y regulan sus combinaciones. |
| ACP (Advanced Connector Policies) / Políticas avanzadas de conectores | Capa de gobierno que usa lista de autorización para conectores certificados; puede operar en modo mixto o solo ACP. |
| Managed Environments / Entornos administrados | Capacidad premium que añade controles de uso compartido, Solution checker, informes de uso y validaciones en diseño. |
| Connection reference / Referencia de conexión | Vínculo reutilizable en una solución que apunta a una conexión autenticada; se resuelve en la importación. |
| Environment variable / Variable de entorno | Parámetro que puede cambiar por entorno (sitio, lista, clave) y se transporta en la solución. |
| PPR (Power Platform Requests) | Unidad de medida de consumo de licencias de Power Automate; cuentan desencadenadores y acciones ejecutadas. |
| Copilot Credits | Unidad de consumo de Copilot Studio desde 01-09-2025; tarifa PAYG USD 0,01 por crédito. |
| Agent flow actions / Acciones de flujo de agente | Medidor de 13 Copilot Credits por 100 acciones; cada ejecución del desencadenador cuenta como una acción. |
| Modelo local | Modelo que ejecuta inferencia en el equipo del usuario; los pesos se cargan desde archivo local. |
| Pesos abiertos / Open weights | Modelo cuyos valores numéricos aprendidos publica el proveedor para descarga y ejecución local según su licencia. |
| Endpoint compatible con OpenAI | Interfaz local que acepta solicitudes en formato API OpenAI; la ofrecen Ollama, LM Studio y Foundry Local. |
| MCP (Model Context Protocol) | Protocolo para conectar herramientas y recursos mediante endpoint y transporte Streamable; Copilot Studio lo usa como herramienta. |
| BYO model (Bring Your Own Model) | En Copilot Studio, agrega un despliegue de Azure AI Foundry a una herramienta Prompt; no registra endpoint local como modelo principal. |
| Inyección directa de prompt | Instrucción maliciosa que entra en el mensaje de la persona usuaria. |
| Inyección indirecta de prompt | Instrucción maliciosa que llega en contenido que el agente consume (correo, documento, página, registro). |
| Runtime protection / Protección en ejecución | Control integrado de Microsoft que bloquea amenazas, política y moderación en agentes publicados; activado automáticamente. |
| External security provider / Proveedor externo en ejecución | Vista previa: servicio que recibe propuesta de uso de herramienta y devuelve permitir/bloquear antes de la invocación (1 s, por defecto permite). |
| Ask the end user before running / Pregunta al usuario final antes de ejecutar | Confirmación humana en la herramienta (desactivada por defecto); muestra texto o tarjeta adaptativa antes de ejecutar. |
| Activity map / Mapa de actividad | Vista en Test your agent que muestra herramienta elegida, parámetros y errores con orquestación generativa. |
| FlowRun | Tabla de Dataverse que registra metadatos de ejecuciones de flujos de solución; retención por defecto 28 días. |
| Purview | Superficie de auditoría para quién creó, editó, eliminó o cambió permisos de un flujo de nube. |
| Solution checker / Verificador de soluciones | Análisis estático de reglas y componentes; en entorno administrado puede Warn o Block al importar. |
| Concurrency Control / Control de concurrencia | En el desencadenador: off = sin límite; on = 1–100 simultáneas (def. 25) con cola de 10 + grado de paralelismo. |

# 11. Autoevaluación

Responde primero con tus palabras. Luego usa la guía para comprobar qué te faltó.

1. ¿Cuáles son los dos nodos que delimitan el contrato del flujo de agente en la experiencia estándar y qué nombres exactos usan en la guía de creación?
:::guia anchor="capitulo-2-1" label="§2.1 Contrato del flujo" | Nombra When an agent calls the flow y Respond to the agent. | Identifica que la capacitación escribe Respond to agent (sin the) y la tabla de límites usa Respond to Copilot.
2. ¿Cuál es el tiempo de espera síncrono del agente hasta Respond to the agent, qué configuración exige y qué error se produce si se sobrepasa?
:::guia anchor="capitulo-3-1" label="§3.1 Tiempo de espera, tamaño y capacidad" | 100 segundos, Asynchronous response = Off, FlowActionTimedOut. | El flujo puede continuar hasta 30 días tras la respuesta.
3. ¿Cómo estructuras un Try/Catch para que el agente siempre reciba una respuesta controlada con los mismos nombres y tipos en ambas ramas?
:::guia anchor="capitulo-3-4" label="§3.4 Falla controlada" | Pon la escritura en Try, Respond to the agent en Try y en Catch, Run after en Catch para falla y expiración, conserva salidas idénticas. | Una sola respuesta por ejecución; deja el error técnico en el historial.
4. ¿Qué tres identidades pueden actuar al escribir en SharePoint desde un flujo de nube llamado por el agente estándar y cómo se elige cuál usa la conexión?
:::guia anchor="capitulo-2-3" label="§2.3 Identidad que escribe en SharePoint" | Credenciales de la persona (Provided by run-only user), conexión fija del creador, o conexión definida en el flujo. | En Run only users > Edit > Manage run-only permissions se elige por conexión.
5. ¿Qué grupos de conectores define la DLP clásica y qué ocurre si varias políticas se aplican al mismo flujo?
:::guia anchor="capitulo-4-1" label="§4.1 Políticas de datos aplicadas al flujo" | Business, Non-Business, Blocked. | Se aplica la restricción más exigente.
6. ¿Qué tres elementos transporta una solución para que un flujo funcione en otro entorno y qué hace el aviso Use connection references?
:::guia anchor="capitulo-4-3" label="§4.3 Soluciones y despliegue entre entornos" | Referencia de conexión, variable de entorno, definición del flujo. | Indica migración pendiente de conexiones directas a referencias reutilizables.
7. ¿Cuáles son los cupos de PPR por 24 horas para M365 estándar, Premium y Process, y cuál es el tope específico para flujos de nube invocados por un agente con paquetes de Copilot Studio?
:::guia anchor="capitulo-4-5" label="§4.5 Licencias y límites aplicables" | 6.000/usuario, 40.000/usuario, 250.000/licencia. | 250.000 por tenant cada 24 horas móviles.
8. ¿Qué medidor de Copilot Credits aplica a 100 acciones de flujo de agente, qué incluye cada ejecución del desencadenador y cuánto cuesta en PAYG?
:::guia anchor="capitulo-5-4" label="§5.4 Costos de Copilot Studio estándar" | 13 créditos por 100 acciones; cada ejecución del trigger equivale a 1 acción (incluye evaluaciones fallidas de sondeo). | USD 0,01 por crédito.
9. ¿En qué se diferencian un modelo local, un modelo de pesos abiertos y un endpoint compatible con OpenAI, y cuáles son los tres ejecutores locales documentados?
:::guia anchor="capitulo-6-1" label="§6.1 Modelos locales, solo en concepto" | Local corre en el equipo; pesos abiertos publica los valores; endpoint compatible permite llamar formato OpenAI. | Ollama, LM Studio Desktop, Microsoft Foundry Local.
10. ¿Qué dos tipos de inyección de prompt existen, qué protección integrada documenta Microsoft para agentes publicados y qué hace el proveedor externo en vista previa?
:::guia anchor="capitulo-5-1" label="§5.1 Seguridad de un agente que ejecuta acciones" | Directa (en el mensaje) e indirecta (en contenido consumido). | Runtime protection activada automáticamente. Proveedor externo recibe propuesta de herramienta y devuelve permitir/bloquear en 1 segundo (por defecto permite si falla).
# 12. Cómo usar este apunte con el tutor

Usa el siguiente texto una vez que termines la lectura y los laboratorios.

:::aviso PROMPT PARA LA SESIÓN
Actúa como tutor de la semana 16. El alumno trae el prototipo de la semana 15 (agente con guía y tema «Preparar reclamo de práctica»). Tu objetivo: guiar para agregar la acción de registrar la iniciativa en una lista de SharePoint mediante un flujo de agente. Pide que explique el contrato (entradas/salidas), dónde pone la confirmación, cómo valida que el flujo respondió en 100 segundos y qué devuelve en la rama de error. Usa los diez casos de la semana 15 y añade: caso feliz con folio, dato faltante, falla por duplicado y rechazo de confirmación. Verifica que distinga identidad de la conexión, DLP y cuotas. Al cierre, acuerda el entregable de la semana: prototipo con acción, matriz de casos extendida y ficha de gobierno.
:::

# 13. Bibliografía y recursos para profundizar

El 08-12-2026 es la fecha de verificación documental. La ruta mínima propone unas dos horas de estudio, con más tiempo disponible para el prototipo. Microsoft Learn es la referencia para los pasos, los límites y las opciones de interfaz; la documentación oficial está en inglés.

:::ruta-minima RUTA MÍNIMA DE LA SEMANA (UNAS 2 HORAS)
- Crea un flujo de agente y revisa su contrato: desencadenador, entradas, respuesta y publicación. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-flow-create
- Añade el flujo como herramienta y localiza la opción de confirmación antes de ejecutar. | https://learn.microsoft.com/en-us/microsoft-copilot-studio/add-tools-custom-agent
- Lee la estructura de Try/Catch y Run after, y dibuja la rama Catch que responde al agente. | https://learn.microsoft.com/en-us/power-automate/guidance/coding-guidelines/error-handling
- Revisa clasificación de conectores y políticas de datos, y anota qué preguntarle a TI. | https://learn.microsoft.com/en-us/power-platform/admin/dlp-connector-classification
- Anota qué ejecutor local necesitaría aval de TI y qué cubre Microsoft Foundry Local. | https://learn.microsoft.com/en-us/azure/foundry-local/what-is-foundry-local
:::

:::fuentes Contrato del flujo y configuración
- Crear flujo de agente (GA) | Guía oficial de creación con desencadenador y respuesta | https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-flow-create
- Tipos de entrada y salida admitidos | Capacitación módulo 3: Number, String, Boolean | https://learn.microsoft.com/en-us/training/modules/copilot-studio-structured-automation/3-create-workflow-tools#input-parameters
- Invocar y configurar flujo en el agente | Detalles, descripción, intención, confirmación dinámica | https://learn.microsoft.com/en-us/microsoft-copilot-studio/add-tools-custom-agent
- Ramas de respuesta y publicación | Respond to the agent en cada rama, Publish | https://learn.microsoft.com/en-us/microsoft-copilot-studio/flow-modify-use-with-agent#add-the-agent-trigger-and-response-action
- Experiencia Microsoft Copilot (workflow en vista previa) | Build > Tools > Add > Workflow, Save, Publish | https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/tools-add-workflow
:::

:::fuentes Confirmación y entradas
- Configuración de confirmación humana | Ask the end user before running, mensaje texto o tarjeta adaptativa | https://learn.microsoft.com/en-us/training/modules/copilot-studio-structured-automation/5-add-workflow-tools-agents#details
- Relleno dinámico con IA y personalización | Dynamically fill with AI, Customize, Custom value | https://learn.microsoft.com/en-us/microsoft-copilot-studio/add-tools-custom-agent#inputs
- Pregunta en tema y mapeo al flujo | Nodo Question, variable mapeada a entrada | https://learn.microsoft.com/en-us/microsoft-copilot-studio/fundamentals-get-started-teams
:::

:::fuentes Tiempo de espera, tamaño y capacidad
- Contrato síncrono y 100 segundos | Settings > Networking > Asynchronous response = Off | https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-flow-create
- Error FlowActionTimedOut | Sobrepasa 100 s sin respuesta | https://learn.microsoft.com/en-us/troubleshoot/power-platform/copilot-studio/authoring/error-codes#flowactiontimedout
- Respuesta asincrónica | Activación, canales, retorno en Teams, aviso 3000 | https://learn.microsoft.com/en-us/microsoft-copilot-studio/flow-asynchronous-response
- Cuotas del agente (1 MB de salida) | requirements-quotas | https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-quotas
- Concurrencia y límites de 5 min | Concurrency Control 1–100, 100.000 PPR/5 min | https://learn.microsoft.com/en-us/power-automate/limits-and-config#concurrency-looping-and-debatching-limits
- Express mode (vista previa) | 2 min máx., 64 KB respuesta conector | https://learn.microsoft.com/en-us/microsoft-copilot-studio/agent-flow-express-mode#limitations-at-flow-runtime
:::

:::fuentes Manejo de errores
- Try/Catch y Run after | Power Automate coding guidelines | https://learn.microsoft.com/en-us/power-automate/guidance/coding-guidelines/error-handling
- Códigos de error del agente | FlowActionBadGateway, FlowActionException, FlowActionBadRequest, 3002, 3000 | https://learn.microsoft.com/en-us/troubleshoot/power-platform/copilot-studio/authoring/error-codes
- Historial y mapa de actividad | My flows > run history, Test your agent > Show activity map | https://learn.microsoft.com/en-us/power-automate/fix-flow-failures#identify-the-error
- BindingKeyNotFoundError | Quitar y volver a agregar la herramienta | https://learn.microsoft.com/en-us/troubleshoot/power-platform/copilot-studio/authoring/error-codes#bindingkeynotfounderror
:::

:::fuentes Identidad y permisos en SharePoint
- Conexiones y permisos de solo ejecución | Provided by run-only user, conexión fija, preguntas frecuentes sobre flujos de agente | https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-flow-create#manage-which-connections-are-used-by-the-flow
- Autenticación de herramientas | User authentication vs Agent author authentication | https://learn.microsoft.com/en-us/microsoft-copilot-studio/configure-enduser-authentication
- Workflow Microsoft Copilot (vista previa) | Conexiones del invocador, Shared account no aplica | https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/tools-add-workflow#understand-workflow-connections
- Crear elemento en SharePoint | Create item, Site Address, List Name | https://learn.microsoft.com/en-us/connectors/sharepointonline/#create-item
:::

:::fuentes Gobierno: DLP, ACP, Managed Environments
- Clasificación de conectores DLP | Business, Non-Business, Blocked | https://learn.microsoft.com/en-us/power-platform/admin/dlp-connector-classification
- Políticas de datos y impacto en flujos | Guardado Suspended, evaluación en segundo plano | https://learn.microsoft.com/en-us/power-platform/admin/wp-data-loss-prevention
- Control de acciones y filtrado HTTP | Acciones bloqueables, filtrado de destinos en vista previa | https://learn.microsoft.com/en-us/power-platform/admin/connector-action-control
- ACP (políticas avanzadas) | Lista de autorización, modo mixto/solo ACP, validación en diseño | https://learn.microsoft.com/en-us/power-platform/admin/advanced-connector-policies
- Controles de Managed Environments | Uso compartido, Solution checker, Informe semanal, Maker welcome content | https://learn.microsoft.com/en-us/power-platform/admin/managed-environment-sharing-limits
- Licenciamiento de entornos administrados | Cobertura premium obligatoria, vista de consumo en vista previa | https://learn.microsoft.com/en-us/power-platform/admin/managed-environment-licensing
:::

:::fuentes Soluciones, despliegue y ciclo de vida
- Referencias de conexión | create-connection-reference | https://learn.microsoft.com/en-us/power-apps/maker/data-platform/create-connection-reference
- Variables de entorno | environmentvariables | https://learn.microsoft.com/en-us/power-apps/maker/data-platform/environmentvariables
- Pipelines Power Platform | dev → test → prod, paquete administrado, aprobación delegada | https://learn.microsoft.com/en-us/power-platform/alm/pipelines
- Activar, desactivar, eliminar y restaurar | Turn off, 21 días restauración, cancelar ejecuciones primero | https://learn.microsoft.com/en-us/power-automate/disable-flow
- Apagado por fallos e inactividad | 14 días errores/throttling, 90 días sin disparo con aviso 30 días | https://learn.microsoft.com/en-us/power-automate/limits-and-config
:::

:::fuentes Auditoría, monitoreo e inventario
- Analytics y Monitor (admin) | Ejecuciones, errores, conectores, uso compartido; Monitor GA para flujos de nube | https://learn.microsoft.com/en-us/power-platform/admin/analytics-flow
- Purview | Auditoría de creación, edición, eliminación, permisos | https://learn.microsoft.com/en-us/power-platform/admin/activity-logging-auditing/activity-logs-power-automate
- FlowRun en Dataverse | Metadatos de ejecuciones, retención 28/14/7 días o personalizada | https://learn.microsoft.com/en-us/power-automate/dataverse/cloud-flow-run-metadata
- CoE Starter Kit e Inventory | Fin de mantenimiento activo mayo 2026; admin center ofrece Inventory, Usage, Monitor, Actions | https://learn.microsoft.com/en-us/power-platform/guidance/coe/starter-kit
:::

:::fuentes Licencias y límites
- Límites de flujos y PPR | 30 días duración, 120 s solicitud síncrona, 100 MB/1 GB mensaje | https://learn.microsoft.com/en-us/power-automate/limits-and-config
- Solicitudes y asignaciones por licencia | 6.000/40.000/250.000 PPR, transición 10.000/200.000/500.000, rollout abril 2027 | https://learn.microsoft.com/en-us/power-platform/admin/api-request-limits-allocations
- Cuotas de flujos invocados por agente | 250.000 PPR/tenant/24 h con paquetes Copilot Studio | https://learn.microsoft.com/en-us/power-platform/admin/api-request-limits-allocations
- Facturación Copilot Studio | 13 créditos/100 acciones flujo, trigger = 1 acción, exención pruebas | https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-messages-management
- Medidor PAYG | USD 0,01 por crédito | https://learn.microsoft.com/en-us/power-platform/admin/pay-as-you-go-meters
- SharePoint throttling | 600 llamadas/conexión/60 s | https://learn.microsoft.com/en-us/connectors/sharepointonline/#throttling-limits
:::

:::fuentes Modelos locales (concepto)
- Ollama | Windows 10 22H2+, 4 GB disco, catálogo Gemma 3 4B 3,4 GB, licencia MIT ejecutor | https://docs.ollama.com/windows
- LM Studio Desktop | 16 GB RAM / 4 GB VRAM recomendados, licencia personal/empresarial interno | https://lmstudio.ai/docs/app/system-requirements
- Microsoft Foundry Local (CLI vista previa) | Windows 11 24H2+, CPU/GPU/NPU, optimizado 1 usuario, sin suscripción Azure | https://learn.microsoft.com/en-us/azure/foundry-local/what-is-foundry-local
- Windows AI APIs / Copilot+ PC | NPU 40 TOPS+, 16 GB RAM, Phi Silica en NPU, Aion Instruct Insider dic 2026 | https://learn.microsoft.com/en-us/windows/ai/windows-ai-comparison
- Endpoint compatible OpenAI | Ollama, LM Studio, Foundry Local lo ofrecen | https://docs.ollama.com/api/openai-compatibility
- MCP en Copilot Studio | Servidor MCP estándar, herramienta MCP en vista previa para Microsoft Copilot | https://learn.microsoft.com/en-us/microsoft-copilot-studio/mcp-add-existing-server-to-agent
- Modelo principal externo y BYO | Selector modelos publicados/nube, BYO Prompt = despliegue Azure AI Foundry | https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-select-external-response-model
- Control de apps en Intune | TI administra aplicaciones autorizadas en dispositivos gestionados | https://learn.microsoft.com/en-us/intune/device-configuration/endpoint-security/manage-app-control
:::

:::fuentes Seguridad del agente
- Catálogo Zero Trust: inyección de prompt | Directa e indirecta, técnicas de ataque | https://learn.microsoft.com/en-us/security/zero-trust/catalog-ai-attack-techniques/prompt-injection/
- Seguridad y gobierno de Copilot Studio | Protección integrada, proveedor externo | https://learn.microsoft.com/en-us/microsoft-copilot-studio/security-and-governance
- Runtime protection (estado) | Bloqueos por amenaza, política, moderación; activada automáticamente | https://learn.microsoft.com/en-us/microsoft-copilot-studio/security-agent-runtime-view
- Proveedor externo en ejecución (vista previa) | 1 s decisión, por defecto permite, Block the query configurable | https://learn.microsoft.com/en-us/microsoft-copilot-studio/external-security-provider
- Configuración de herramientas y autenticación | Credenciales de usuario/creador, Ask before running, validación entradas | https://learn.microsoft.com/en-us/microsoft-copilot-studio/add-tools-custom-agent
- Políticas de datos en Copilot Studio | admin-data-loss-prevention | https://learn.microsoft.com/en-us/microsoft-copilot-studio/admin-data-loss-prevention
:::

:::fuentes Lecturas complementarias
- Microsoft. AI Agents for Beginners. Inglés. | Lecciones prácticas sobre diseño, herramientas y evaluación de agentes. | https://github.com/microsoft/ai-agents-for-beginners
- Financial Stability Board. Sound Practices for Responsible Adoption of Artificial Intelligence (AI). Inglés. | Informe final de octubre de 2026. Prácticas 10, 11 y 12. | https://www.fsb.org/2026/10/sound-practices-for-responsible-adoption-of-artificial-intelligence-ai-final-report/
- OWASP GenAI Security Project. Top 10 for Agentic Applications 2026. Inglés. | Riesgos de desvío de meta, abuso de identidad y confianza humana. | https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/
:::

:::fuentes Prueba de la acción
- Panel de prueba y activity map | Test your agent, Track between topics, Variables, mapa con orquestación generativa | https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-test-bot
- Mapa de actividad y historial | authoring-review-activity | https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-review-activity
- Evaluación de agentes (GA estándar mar 2026) | Single responses, Conversation, Compare meaning, Capability use | https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-agent-evaluation-overview
:::

:::fuentes Costos y examen
- Tarifas Copilot Credits | Clásica 1, generativa 2, grafo 10, acción agente 5, flujo 13/100, AI tools básico/estándar/premium, contenido 8/página | https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-messages-management
- Facturación harness Microsoft Copilot | Vista previa y pruebas consumen créditos, guía propia | https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/billing-credit-overview
- Medición AI Builder | Detalle de prompts y modelos | https://learn.microsoft.com/en-us/ai-builder/credit-management
:::

:::caso id="mision-banco-austral" title="Misión Banco Austral · Desafío 4: Agente con acción y gobierno" download="assets/banco-austral/ficha-4-agente-con-accion-y-gobierno.md"
Banco Austral es un banco comercial chileno ficticio. Después de ordenar las aprobaciones, el equipo quiere que un agente pueda registrar una iniciativa de seguimiento y devolver un folio. Todo el material del ejercicio usa datos sintéticos.

Extiende el agente de la semana 15 en Copilot Studio con un flujo de prueba. Define entradas, salidas y una rama de error. Antes de escribir, muestra los datos y el destino, pide confirmación y valida la autorización. Restringe la conexión a la lista y operación permitidas. Verifica la lista de control de acceso (ACL), documenta el mecanismo de detención de emergencia (kill switch) y vincula confirmación, ejecución y resultado en la bitácora.

Para el examen del bloque, muestra la matriz extendida con caso exitoso y folio, dato faltante, duplicado y rechazo de confirmación. Contrasta la traza con el estado real de la lista y lleva la ficha de gobierno y el avance del proyecto final.
:::
