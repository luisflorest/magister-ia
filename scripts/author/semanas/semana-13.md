---
title: "Power Automate I con Microsoft 365 · Flujos y aprobaciones"
subtitle: "Power Automate con Outlook, Teams, SharePoint, Excel y Forms: las piezas de un flujo, aprobaciones, errores, seguridad y gobierno, y el cierre del bloque de Automatización"
wordTitle: "Apunte de estudio: Automatización IV"
date: "07-12-2026"
verifiedDate: "07-12-2026"
info:
  FECHA: "07-12-2026"
  BLOQUE: "Automatización (semanas 10 a 13)"
  LECTURA: "Unos 80 minutos"
  USO: "Estudio previo a la sesión con el tutor"
heroArt:
  file: "hero-power-automate.svg"
  width: 920
  height: 512
  alt: "Un formulario dispara un flujo que guarda en una lista, pide una aprobación y termina en un aviso por correo o Teams. Abajo se muestran un reloj para la espera y los reintentos, y un candado para los permisos y la política DLP."
labScripts:
  - labs/engine.js
bibliography:
  source: "Fuente: Apunte_Semana13_AutomatizacionIV_20261207.docx · Enlaces verificados el 07-12-2026"
  routeTitle: "Ruta mínima de la semana (unas 2 horas)"
  intro: "Recursos verificados en internet el 07-12-2026: documentación oficial de Microsoft (Power Automate, Power Platform, conectores, avisos de seguridad y Microsoft Learn), videos, el programa de estudios y normas chilenas. La documentación está en inglés, con traducción automática al español en parte de las páginas; se indica el idioma de cada recurso. La ruta mínima basta para la semana; el resto queda para profundizar."
  sourceSuffix: "Documentación oficial de Microsoft, avisos de seguridad y normativa verificados el 07-12-2026"
---

:::esquema Cómo se conecta
- Formulario ficticio (Forms) que dispara el flujo
- Registro en una lista de SharePoint
- Aprobación con el conector Approvals
- Aviso por Outlook o Teams y revisión de riesgos
:::

:::caso Banca y seguimiento de reclamos
En el Banco Andino (ficticio), el equipo de reclamos recibe la solicitud ficticia de revisión del cobro duplicado de 12.500 pesos (ficticio) de la clienta ficticia Camila Rojas. Hoy la solicitud llega por correo y se pierde entre otros mensajes. Un flujo de Power Automate la recoge desde un formulario, la registra en una lista de SharePoint, pide la aprobación de una jefatura ficticia y avisa el resultado por correo o por Teams. Si algo falla, el flujo lo dice en lugar de callar.
:::

:::recordar Para recordar
Un flujo útil no es el que funciona el día de la demostración, sino el que sigue funcionando cuando alguien no responde, una conexión caduca o su dueño se va. Piensa siempre en cinco piezas: qué lo dispara, qué datos toca, quién aprueba, qué pasa si falla y quién es responsable de él. Esta semana no hay modelos de lenguaje ni agentes: cada paso es una regla fija que tú diseñas y puedes explicar.
:::

:::actualizacion id="actualizacion-w13" title="Verificación de fuentes de Power Automate y Microsoft 365" dateLabel="Verificación del 07-12-2026"
- Al 07-12-2026 la aplicación móvil de Power Automate para iOS y Android está deprecada desde el 31-08-2026: salió de las tiendas de aplicaciones, no recibe actualizaciones ni soporte y no envía notificaciones push. Los flujos y las aprobaciones existentes siguen funcionando. | Cambios importantes en Power Platform | https://learn.microsoft.com/en-us/power-platform/important-changes-coming
- Copilot en el diseñador de flujos de nube y la función «Describe it to design it» se retiraron el 30-11-2026; los flujos existentes no se tocan. | Cambios importantes en Power Platform | https://learn.microsoft.com/en-us/power-platform/important-changes-coming
- Desde el 15-11-2026, registrarse en el Developer Plan ya no crea un entorno de desarrollador; los entornos de desarrollador no administrados se suspenden desde el 15-12-2026 y se eliminan desde el 15-01-2027. | Developer Plan | https://learn.microsoft.com/en-us/power-apps/maker/developer-plan
- Power Automate Premium cuesta US$15,00 por usuario al mes con pago anual, según la página de precios del 07-12-2026; el precio en pesos chilenos no se pudo verificar. La prueba gratuita figura con 30 días en la página de precios y con 90 días en la documentación de licencias, y esa diferencia no se resolvió. | Precios de Power Automate | https://www.microsoft.com/en-us/power-platform/products/power-automate/pricing
- El 08-09-2026 Microsoft publicó dos avisos de seguridad sobre Power Automate, con su CVE (*Common Vulnerabilities and Exposures*, el identificador público de una vulnerabilidad): CVE-2026-65818, ya mitigado por Microsoft, y CVE-2026-77897, de Power Automate for desktop, que se corrige actualizando. | Aviso CVE-2026-77897 | https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-77897.json
:::

:::salto anchor="sim-aprobacion-tipo-title" label="Elector de tipo de aprobación"
:::salto anchor="sim-errores-pa-title" label="Simulador de errores en un flujo"
:::salto anchor="sim-riesgos-pa-title" label="Mapa de riesgos de un flujo"

# 1. Cómo usar este apunte

## 1.1 Qué cambia esta semana

Esta es la cuarta y última semana del bloque de Automatización. En la semana 10 construiste tu primer escenario en Make y aprendiste las bases que sostienen cualquier automatización: la API (*application programming interface*, interfaz de programación de aplicaciones, la forma en que un programa pide servicios a otro), el protocolo HTTP (*HyperText Transfer Protocol*, protocolo de transferencia de hipertexto, con sus métodos y códigos de estado), los webhooks (avisos automáticos entre sistemas) y el formato JSON (*JavaScript Object Notation*, un formato de texto para datos). En las semanas 11 y 12 llevaste esas ideas a n8n, primero sin inteligencia artificial (IA) y luego con ella. Ahora cambias de herramienta: Power Automate, el servicio de Microsoft para crear flujos entre las aplicaciones de Microsoft 365 y otros servicios.

El cambio de herramienta importa menos que lo que se repite. Un flujo siempre tiene un disparador, datos que viajan de un paso a otro, credenciales que permiten tocar sistemas ajenos, errores que hay que prever y un responsable. Por eso el capítulo 9 cierra el bloque comparando las cuatro herramientas y te prepara para el examen de bloque 3. Esta semana, además, no hay agentes. En este apunte, como en el programa, *agente* significa un modelo que decide qué herramientas usar y ejecuta acciones con ellas, y aquí cada paso del flujo lo defines tú de antemano. Lo único que lleva «agente» en el nombre son los flujos de agente de Copilot Studio, que veremos en el capítulo 2 y que la documentación oficial describe como deterministas.

La lectura toma unos 80 minutos, más tres ejercicios interactivos. El capítulo 2 explica qué es Power Automate hoy, con sus licencias, límites y cambios de 2026. El capítulo 3 enseña las piezas de un flujo; el 4, los conectores de Microsoft 365 que usarás; el 5, las aprobaciones; el 6, los errores y las buenas prácticas; el 7, la seguridad y el gobierno, con avisos de seguridad de 2026 y la Ley 21.719; el 8, el entregable, y el 9, el cierre del bloque con el examen y la elección del tema del proyecto final.

## 1.2 Reglas del curso y de las fuentes

Los nombres de la interfaz de Power Automate aparecen en inglés y en español según el idioma de tu cuenta, y las páginas de Microsoft Learn en español de Chile son, en parte, traducciones automáticas. Por eso escribo cada pieza con su nombre en inglés, que es el que encontrarás en la mayoría de los tutoriales, y con una descripción en español; si tu pantalla dice otra cosa, guíate por el ícono y por la posición. Las versiones, los precios y las normas son del 07-12-2026 y cambian: abre la fuente del día antes de repetir una cifra. Lo que no se pudo verificar se declara como no verificado, y cuando dos páginas oficiales se contradicen, el apunte te lo muestra sin elegir una.

:::aviso AL TERMINAR LA SEMANA DEBERÍAS PODER
- Explicar qué tipos de flujo existen en Power Automate y cuál usarás en cada caso, y leer las condiciones de licencia y los límites con su fecha.
- Armar un flujo con desencadenador, acciones, contenido dinámico, condiciones y un bucle, y leer su historial de ejecuciones.
- Usar los conectores de Outlook, Teams, SharePoint, Excel Online (Business) y Forms conociendo sus límites.
- Diseñar una aprobación: elegir el tipo, saber dónde responde el aprobador y qué pasa si nadie responde.
- Manejar errores con run after, Try y Catch con Scope, reintentos y Terminate.
- Explicar qué hacen las políticas de datos, los entornos y las soluciones, qué ocurre cuando el dueño de un flujo se va y cómo leer un aviso de seguridad.
- Entregar un flujo de aprobación o seguimiento con datos ficticios, con su revisión de riesgos, y elegir el tema de tu proyecto final.
:::

:::aviso ANTES DE EMPEZAR
- Practica solo con datos ficticios. Usarás la licencia corporativa de Microsoft 365, porque es la que tendrás, y únicamente si seguridad y TI (tecnologías de la información) del banco permiten crear flujos en tu entorno. No conectes correos, listas, canales ni cuentas reales del banco: si algo toca datos reales, se pide aparte a TI y se aprueba antes.
- Los casos son ficticios (Banco Andino y la clienta ficticia Camila Rojas). Este apunte no enseña a conectar cuentas, correos ni canales reales del banco.
- Usarás la licencia corporativa de Microsoft 365. Antes de empezar, confirma con TI qué conectores quedan habilitados y que tu cuenta abre Power Automate y puede crear listas de SharePoint, como prevé el programa: la lista exacta de planes de Microsoft 365 que lo incluyen no se verificó (sección 2.3). Si TI no lo habilita a tiempo, el programa prevé estudiar la parte de Microsoft en Microsoft Learn y hacer el entregable con un equivalente en n8n, en tu computador personal y con datos ficticios.
:::

Esta semana cubre la brecha de tu diagnóstico sobre automatización con herramientas de Microsoft y retoma el flujo con datos ficticios de las semanas 10 a 12. Los ejercicios interactivos son tres: el Elector de tipo de aprobación (sección 5.3), el Simulador de errores en un flujo (sección 6.3) y el Mapa de riesgos de un flujo (sección 7.4).

Tabla 1. Resultado de la semana y cómo comprobarlo

| **Resultado** | **Cómo lo compruebas** |
| --- | --- |
| **Elegir tipo de flujo y leer licencias con fecha** | Tabla de tipos y de límites del capítulo 2, con la fecha de cada cifra |
| **Elegir el tipo de aprobación correcto** | Elector de tipo de aprobación: cada caso con su tipo y su razón |
| **Prever fallos de un flujo** | Simulador de errores: cada falla con el mecanismo que corresponde |
| **Reconocer los riesgos de gobierno de un flujo** | Mapa de riesgos de un flujo: cada riesgo con su control |
| **Construir un flujo con datos ficticios** | Entregable: el flujo registra, pide aprobación, avisa y falla de forma controlada |
| **Elegir el tema del proyecto final** | Ficha de una página con el tema, el dolor, los datos y el riesgo |

# 2. Power Automate hoy

## 2.1 Qué es y qué tipos de flujo existen

Según [la guía de inicio](https://learn.microsoft.com/en-us/power-automate/getting-started), Power Automate sirve para optimizar procesos y automatizar tareas repetitivas creando flujos entre aplicaciones y servicios: sincronizar archivos, enviar notificaciones o recoger datos. La unidad de trabajo es el flujo (*flow*), y lo primero que debes saber es de qué tipo es, porque el tipo decide cómo parte y qué licencia pide.

Los flujos de nube, que son los de esta semana, tienen tres variantes, según [la descripción oficial](https://learn.microsoft.com/en-us/power-automate/overview-cloud). El flujo automatizado se dispara con un evento, como la llegada de un correo. El flujo instantáneo se inicia con un botón, cuando tú decides. El flujo programado corre a una hora o con una frecuencia, por ejemplo una carga diaria a SharePoint. Junto a ellos existen otros tipos que conviene reconocer para no confundirse con los tutoriales:

- **Flujos de escritorio** (Power Automate for desktop): automatizan tareas en un computador mediante RPA (*robotic process automation*, automatización robótica de procesos). Según [la página de licencias](https://learn.microsoft.com/en-us/power-platform/admin/power-automate-licensing/types), tienen modo atendido, con una persona presente, y no atendido; el plan Premium trae un robot atendido y los planes Process y de prueba, uno no atendido.
- **Flujos de proceso de negocio** (*business process flows*): su [página oficial](https://learn.microsoft.com/en-us/power-automate/business-process-flows-overview) existe y está activa. Solo comprobé que carga; no extraje su definición ni sus requisitos, así que no los describo.
- **Flujos de agente** (*agent flows*): según [la documentación de Copilot Studio](https://learn.microsoft.com/en-us/microsoft-copilot-studio/flows-overview), forman parte de Copilot Studio, tienen un desencadenador y al menos una acción, se gestionan como agentes clásicos y son deterministas. Un dato de búsqueda web indicaba que convertir un flujo de nube a flujo de agente es irreversible y mueve la facturación a Copilot Studio; no lo encontré en esa página, así que no lo afirmo: léela antes de convertir cualquier flujo.

Tampoco encontré una fuente oficial que confirme un cambio de marca hacia «Workflows en Microsoft 365 Copilot». Si lo ves en un artículo, trátalo como no verificado hasta que lo veas en una página de Microsoft. La documentación en inglés abrevia la inteligencia artificial como AI (*artificial intelligence*, inteligencia artificial) y usa esa sigla en nombres como AI hub.

Tabla 2. Tipos de flujo y para qué sirven en este curso

| **Tipo** | **Cómo parte** | **Uso esta semana** |
| --- | --- | --- |
| **Flujo automatizado en la nube** | Un evento, como una respuesta nueva en un formulario | El entregable: se dispara al llegar una solicitud |
| **Flujo de nube instantáneo** | Un botón que pulsas tú | Para probar un tramo sin esperar el evento |
| **Flujo de nube programado** | Una hora o una frecuencia | Un recordatorio periódico de solicitudes pendientes |
| **Flujo de escritorio** | Una persona o un robot en un computador | Fuera del alcance; se revisa su aviso de seguridad en el capítulo 7 |
| **Flujo de agente** | Lo define Copilot Studio | Solo como lectura; no se usa esta semana |

:::video id="yTrKVpcYHuk" title="Power Automate desde CERO: Automatiza tu Trabajo SIN Código" duration="Español · duración no verificada" description="Video en español según su título, publicado por el canal Founderz AI Business School. Se comprobó el 07-12-2026 con oEmbed (el servicio de YouTube que entrega los datos básicos de un video) únicamente el título y el canal. La duración, la fecha de publicación y el contenido no están verificados: no se escuchó el audio ni se revisó la pantalla. Úsalo como introducción y contrasta cada nombre de la interfaz con la documentación de Microsoft, porque puede mostrar versiones anteriores." inBibliography=true

## 2.2 Los nombres en la interfaz

La barra de la izquierda del portal es tu mapa, y [la guía de inicio](https://learn.microsoft.com/en-us/power-automate/getting-started) lista sus nombres en inglés: Home, Create, Templates, Learn, My flows, Approvals, Solutions, Process mining, AI hub y More. Además puedes anclar Tables, Cloud flow activity y Connections. La versión en español de Chile de [la guía de inicio](https://learn.microsoft.com/es-cl/power-automate/getting-started) y de [la página de flujos de nube](https://learn.microsoft.com/es-cl/power-automate/overview-cloud) usa «Crear», «Plantillas», «Mis flujos», «Aprobaciones», «Soluciones» y «Más», y llama a los tipos «Flujo automatizado en la nube», «Flujo de nube instantáneo» y «Flujo de nube programado». Esa traducción es automática en parte, y tu interfaz real puede variar.

Tabla 3. Nombres del menú y de los tipos de flujo

| **Inglés** | **Español de la documentación** | **Para qué lo usas** |
| --- | --- | --- |
| **Create** | Crear | Empezar un flujo nuevo, en blanco o desde un tipo |
| **Templates** | Plantillas | Partir desde un ejemplo ya armado |
| **My flows** | Mis flujos | Ver, editar y revisar el historial de tus flujos |
| **Approvals** | Aprobaciones | Responder o revisar las aprobaciones que te llegan |
| **Solutions** | Soluciones | Empaquetar flujos para moverlos entre entornos |
| **Automated, Instant, Scheduled cloud flow** | Flujo automatizado, instantáneo y programado | Elegir cómo parte el flujo |

## 2.3 Licencias, precios y límites

Power Automate admite licencias de usuario y de capacidad, y [la página de tipos de licencia](https://learn.microsoft.com/en-us/power-platform/admin/power-automate-licensing/types) distingue tres niveles que te interesan. El plan Free permite que las cuentas de trabajo o escolares de un directorio de Microsoft Entra ID (el servicio de identidad de Microsoft) creen y ejecuten flujos de nube sin compartirlos, y flujos de escritorio locales atendidos, solo con conectores estándar. Premium da conectores premium, minería de procesos, AI Builder, entornos administrados y almacenamiento Dataverse (la base de datos de Power Platform). Otras licencias, como las de Microsoft 365, incluyen un conjunto limitado de capacidades de Power Automate. [Las preguntas frecuentes](https://learn.microsoft.com/en-us/power-platform/admin/power-automate-licensing/faqs) agregan que los usuarios con el plan Free o con licencias de Microsoft 365 solo acceden a conectores estándar, y que las licencias de Office 365 seleccionadas incluyen derechos limitados para productividad personal, mientras que para escenarios empresariales se recomienda Premium.

Eso responde a una pregunta práctica: con la licencia corporativa de Microsoft 365 esperarás usar conectores estándar, no premium, y TI (tecnologías de la información) decide cuáles quedan habilitados. Las páginas oficiales confirman que [el conector de Outlook](https://learn.microsoft.com/en-us/connectors/office365/) y [el de aprobaciones](https://learn.microsoft.com/en-us/power-automate/get-started-approvals) son estándar; de los de Teams, SharePoint, Excel Online (Business) y Forms no verifiqué la clasificación, así que lee la etiqueta de cada uno en su página antes de diseñar. Tampoco verifiqué la lista exacta de planes de Office 365 o Microsoft 365 que incluyen Power Automate, así que comprueba con tu cuenta que el portal abre. La documentación habla de cuentas de trabajo o escolares; con una cuenta personal, como una de Outlook.com, no encontré un plan gratuito de flujos de nube, aunque eso último es una inferencia y no una frase explícita de la página.

Tabla 4. Licencias y precios de Power Automate al 07-12-2026

| **Plan** | **Precio de lista** | **Qué incluye** |
| --- | --- | --- |
| **Free** | Sin costo | Flujos de nube y de escritorio atendidos; solo conectores estándar |
| **Microsoft 365 (según plan)** | Incluido en tu suscripción | Capacidades limitadas y conectores estándar |
| **Premium** | US$15,00 por usuario al mes, pago anual | Conectores premium, 250 MB (megabytes) de Dataverse, 2 GB (gigabytes) de archivos, 5.000 créditos de AI Builder al mes y 50 MB de minería de procesos |
| **Process** | US$150,00 por robot al mes, pago anual | Un robot no atendido por licencia |
| **Hosted Process** | US$215,00 por robot al mes, pago anual | Robot no atendido en modalidad hospedada |

Los precios salen de [la página de precios](https://www.microsoft.com/en-us/power-platform/products/power-automate/pricing) y las capacidades de [la página de tipos de licencia](https://learn.microsoft.com/en-us/power-platform/admin/power-automate-licensing/types), ambas leídas el 07-12-2026. La página de precios indicaba que el producto no estaba disponible en el mercado desde donde se consultó, así que el valor en dólares es una referencia y el precio en pesos chilenos (CLP) no está verificado. La prueba gratuita merece un aviso aparte: la página de precios habla de una prueba de 30 días con conectores estándar, y la documentación de licencias describe una licencia de prueba de usuario de 90 días con las capacidades de Premium, sin créditos de AI Builder ni almacenamiento. Las dos cifras difieren y no las resolví; una puede referirse a la prueba del producto y la otra a la licencia de prueba, pero esa explicación es una lectura mía.

Además del plan, hay límites que explican por qué un flujo se detiene o se vuelve lento. Según [la página de límites de solicitudes](https://learn.microsoft.com/en-us/power-platform/admin/api-request-limits-allocations), por cada 24 horas Premium permite 40.000 solicitudes por usuario, Process permite 250.000 por licencia, y Free y Microsoft 365 permiten 6.000 por usuario. Existe además un tope de 100.000 solicitudes por cinco minutos, independiente de la licencia. Desde abril de 2027 comienza el fin del periodo de transición y los flujos de un mismo usuario compartirán sus límites entre entornos; hoy el periodo de transición da 10.000 por flujo a Free y Office 365 y 200.000 por flujo a Premium. Otros límites vienen de [la tabla de límites y configuración](https://learn.microsoft.com/en-us/power-automate/limits-and-config): la recurrencia mínima de un flujo programado es de 60 segundos, y un flujo que no se dispara en 90 días puede apagarse, con aviso 30 días antes, salvo que el dueño tenga una licencia premium o de capacidad.

Tabla 5. Límites que más te afectan, al 07-12-2026

| **Límite** | **Valor** | **Qué significa para ti** |
| --- | --- | --- |
| **Solicitudes por 24 horas, Free y Microsoft 365** | 6.000 por usuario | Un flujo con bucles largos puede consumirlas |
| **Solicitudes por 24 horas, Premium** | 40.000 por usuario | Casi siete veces el margen de un usuario Free |
| **Tope por 5 minutos** | 100.000 | No depende de la licencia |
| **Recurrencia mínima de un flujo programado** | 60 segundos | No puedes programar algo más frecuente |
| **Inactividad que puede apagar un flujo** | 90 días, con aviso 30 días antes | Un flujo olvidado se apaga, salvo licencia premium o de capacidad del dueño |

Para practicar fuera de una empresa, [el Programa de Desarrolladores de Microsoft 365](https://developer.microsoft.com/en-us/microsoft-365/dev-program) sigue activo, pero su página lo limita a suscriptores de Visual Studio Professional o Enterprise y a miembros de programas calificados; ya no se presenta como abierto a cualquiera. Por eso, para este curso, tu licencia propia es la vía principal.

## 2.4 Los cambios de 2026

Varias cosas cambiaron este año y verás tutoriales desactualizados. [La página de cambios importantes de Power Platform](https://learn.microsoft.com/en-us/power-platform/important-changes-coming) reúne los que importan. La aplicación móvil de Power Automate se deprecó el 31-08-2026: salió de App Store y Google Play, no tiene actualizaciones ni soporte, no envía notificaciones push y su widget de inicio no funciona, aunque los flujos y las aprobaciones existentes siguen funcionando; para aprobar desde un teléfono, la página sugiere la aplicación Approvals de Teams, el portal en el navegador móvil o la aplicación móvil de Power Apps. Copilot en el diseñador de flujos de nube y de agente, y la función «Describe it to design it», se retiraron el 30-11-2026; los flujos existentes no se tocan y la alternativa que la página menciona es usar el complemento de Power Automate en un asistente de inteligencia artificial (IA) aprobado, las plantillas o el editor de expresiones. El chatbot de ayuda del portal se retiró el 09-09-2026, y ahora se usa el menú de ayuda «?».

También cambiaron las vías para practicar. Según [la página del Developer Plan](https://learn.microsoft.com/en-us/power-apps/maker/developer-plan), desde el 15-11-2026 registrarse ya no crea un entorno de desarrollador; los entornos no administrados se suspenden desde el 15-12-2026 y se eliminan desde el 15-01-2027, y mientras existe, su límite es de 750 ejecuciones de flujo al mes y 2 GB de base de datos. Los entornos de prueba estándar siguen disponibles, expiran a los 30 días y son uno por usuario, según [la página de entornos](https://learn.microsoft.com/en-us/power-platform/admin/environments-overview). Por último, Dataverse for Teams se depreca: no se podrán crear nuevos entornos desde el 15-11-2026, se suspenden el 15-09-2027 y se retiran después si no se actualizan antes del 30-10-2027, según la misma página de cambios. Dataverse importa porque las aprobaciones se guardan allí, como verás en el capítulo 5.

Dos datos más sobre el panorama. El complemento de capacidad de AI Builder ya no se vende a clientes nuevos, que deben comprar créditos de Copilot (Copilot Credits), según [la página de créditos de AI Builder](https://learn.microsoft.com/en-us/ai-builder/credit-management); no usarás AI Builder esta semana. Y el plan de lanzamientos de la primera ola de 2026 quedó archivado y remite al mapa de ruta (*roadmap*); no encontré una página de la segunda ola, y [la página de novedades](https://learn.microsoft.com/en-us/power-automate/whats-new) solo remite a las actualizaciones de servicio y al mapa de ruta. Si necesitas saber qué viene, mira esas fuentes el día que lo necesites.

Tabla 6. Cambios de 2026 y su fecha

| **Cambio** | **Fecha** | **Efecto para ti** |
| --- | --- | --- |
| **App móvil de Power Automate deprecada** | 31-08-2026 | No esperes notificaciones push; aprueba desde Teams o el navegador |
| **Chatbot de ayuda del portal retirado** | 09-09-2026 | Usa el menú de ayuda «?» |
| **Copilot en el diseñador y «Describe it to design it» retirados** | 30-11-2026 | Diseña a mano o desde plantillas |
| **Registro en el Developer Plan sin entorno** | 15-11-2026 | Practica con tu licencia o con una prueba |
| **Entornos de desarrollador no administrados suspendidos** | 15-12-2026 | No planifiques sobre ellos |
| **Entornos de desarrollador no administrados eliminados** | 15-01-2027 | Respalda lo que construyas |

**Pregunta de control.** Un tutorial te dice que uses Copilot en el diseñador y que te registres en el Developer Plan para tener un entorno gratis. ¿Qué de eso sigue vigente al 07-12-2026, qué vas a usar tú y qué cifras de licencia declararás con su fecha?

:::pista Copilot en el diseñador se retiró el 30-11-2026 y registrarse en el Developer Plan ya no crea un entorno desde el 15-11-2026, así que ese tutorial está desactualizado. Usa la licencia corporativa de Microsoft 365, con datos ficticios y con aval de TI, con conectores estándar y declara con fecha el límite de 6.000 solicitudes por 24 horas, el precio de lista de Premium (US$15,00 por usuario al mes, sin precio en pesos verificado) y la discrepancia de la prueba gratuita (30 frente a 90 días).

# 3. Las piezas de un flujo

## 3.1 Desencadenadores y acciones

Todo flujo se lee de arriba hacia abajo: parte con un desencadenador (*trigger*, el evento que lo inicia) y sigue con acciones (*actions*, las tareas que hace). [La guía de aprobaciones](https://learn.microsoft.com/en-us/power-automate/modern-approvals) usa esos mismos términos: el desencadenador es lo que pone en marcha el flujo y la acción es lo que este hace después. Elegir bien el desencadenador es la primera decisión de diseño, porque define cuánto tarda el flujo en enterarse y qué puede perder por el camino.

Hay tres hechos de los conectores que debes tener presentes. Según [la página del conector de Teams](https://learn.microsoft.com/en-us/connectors/teams/), sus desencadenadores consultan cada cinco minutos, así que un flujo que parte de un mensaje en Teams no reacciona al instante. Según [la página del conector de Outlook](https://learn.microsoft.com/en-us/connectors/office365/), el desencadenador de correo puede perder mensajes si llegan muchos a la vez, algo que la documentación describe como poco frecuente; por eso no conviene que un proceso crítico dependa solo de un correo entrante. Y según [la página de Forms](https://learn.microsoft.com/en-us/connectors/microsoftforms/), el desencadenador «When a new response is submitted» avisa que llegó una respuesta, pero para leer sus datos debes agregar la acción «Get response details». Son dos pasos, no uno, y es un error clásico olvidar el segundo.

Tabla 7. Las piezas de un flujo y su ejemplo en el caso

| **Pieza** | **Qué es** | **En el caso del Banco Andino (ficticio)** |
| --- | --- | --- |
| **Desencadenador** | El evento que inicia el flujo | Llega una respuesta nueva al formulario de solicitudes |
| **Acción** | Una tarea que el flujo ejecuta | Crear un elemento en la lista de SharePoint |
| **Contenido dinámico** | Un dato que sale de un paso anterior | El nombre de la clienta ficticia Camila Rojas, tomado del formulario |
| **Expresión** | Una fórmula que calcula un valor | Comprobar que el monto no venga vacío |
| **Condición** | Una bifurcación según una regla | Si la aprobación fue positiva, avisar con una cosa; si no, con otra |
| **Bucle** | Repetir pasos por cada elemento de una lista | Avisar a cada responsable de una lista |
| **Scope** | Un contenedor que agrupa acciones | El bloque Try con todo el trabajo y el bloque Catch con el aviso de error |

:::video id="TEYTbsZCrzE" title="Microsoft Power Automate | FULL COURSE for Beginners [2026]" duration="Inglés · duración no verificada" description="Video en inglés según su título, publicado por el canal Powercademy. Se comprobó el 07-12-2026 con oEmbed únicamente el título y el canal; la duración, la fecha de publicación y el contenido no están verificados, y la etiqueta [2026] es del título, no una comprobación. No se escuchó el audio ni se revisó la pantalla. No tiene subtítulos en español comprobados; úsalo como complemento y contrasta lo que muestre con la documentación de Microsoft." inBibliography=true

## 3.2 Contenido dinámico y expresiones

El contenido dinámico es la lista de datos disponibles que el diseñador te ofrece cada vez que configuras una acción: lo que produjeron los pasos anteriores. [La guía de aprobaciones](https://learn.microsoft.com/en-us/power-automate/modern-approvals) lo ilustra con campos como el nombre del aprobador y sus comentarios, que en el diseñador aparecen como «Responses Approver name» y «Responses comments». Cuando el dato no alcanza tal como viene, usas una expresión.

Las expresiones de Power Automate se escriben en el lenguaje de definición de flujos de trabajo (*Workflow Definition Language*), que es su nombre oficial. Su referencia de funciones vive en [la documentación de Azure Logic Apps](https://learn.microsoft.com/en-us/azure/logic-apps/workflow-definition-language-functions-reference) y, según esa página, vale para ambos productos. No encontré una página oficial que declare aplicable a los flujos de nube otro lenguaje de fórmulas, Power Fx, y por eso en este apunte las expresiones son siempre del primer tipo. Si un tutorial te muestra fórmulas de otro estilo, compruébalas con la referencia antes de copiarlas.

Para esta semana te bastan unas pocas funciones. [La página de expresiones en condiciones](https://learn.microsoft.com/en-us/power-automate/use-expressions-in-conditions) muestra cómo combinar varias comprobaciones con `or`, `and`, `empty`, `greater` y `less`. Con ellas puedes decidir, por ejemplo, si un campo vino vacío o si un monto supera un límite. La sintaxis exacta con el contenido dinámico la arma el editor de expresiones del diseñador, que te propone las funciones y los campos disponibles.

Tabla 8. Funciones de expresión que usarás esta semana

| **Función** | **Qué comprueba** | **Ejemplo ficticio** |
| --- | --- | --- |
| **empty** | Si un valor viene vacío | Rechazar una solicitud sin monto |
| **greater, less** | Si un número es mayor o menor que otro | Pedir una segunda aprobación si el monto supera un límite ficticio |
| **and, or** | Combina dos o más comprobaciones | Exigir monto con valor y responsable informado |

## 3.3 Variables, condiciones y ciclos

Tres piezas organizan la lógica de un flujo: las variables, las condiciones y los ciclos. Las páginas de guía específicas de variables y del control Switch no las pude localizar el 07-12-2026: las direcciones que probé devolvieron el error 404. Por eso lo que sigue sobre ellas describe su uso general y no cita una página; compruébalo en el diseñador, donde cada acción tiene su descripción.

Una variable guarda un valor con un nombre mientras dura la ejecución, para usarlo en varios pasos o para acumular un resultado. La condición (*Condition*) evalúa una regla y manda la ejecución por una de dos ramas, y se apoya en las funciones de la sección anterior. El control Switch sirve cuando hay más de dos caminos según el valor de un dato, como el tipo de solicitud. En el caso, una condición separa la aprobación positiva de la negativa, y un Switch podría repartir las solicitudes según su categoría.

El ciclo es el control Apply to each: repite sus acciones por cada elemento de una lista. Tiene límites que debes conocer. Según [la tabla de límites y configuración](https://learn.microsoft.com/en-us/power-automate/limits-and-config), un Apply to each admite hasta 5.000 elementos con el perfil de rendimiento Low y hasta 100.000 en los demás, y la concurrencia del ciclo, es decir cuántas vueltas corren a la vez, tiene su propia fila en esa tabla; el valor por defecto exacto no lo extraje y no lo afirmo. El límite diario de solicitudes de la sección 2.3 es otra razón para no abusar de los ciclos: la página de límites de solicitudes explica qué cuenta como solicitud, y conviene leerla antes de procesar listas largas.

Dos reglas prácticas. Primero, filtra antes de repetir: si solo necesitas las solicitudes pendientes, pídelas ya filtradas en lugar de recorrer todas y descartar. Segundo, evita acciones con efecto afuera, como enviar un correo, dentro de un ciclo sin pensar en cuántas veces se ejecutarán: una lista más larga de lo esperado se traduce en más mensajes. Esa es la misma lógica de duplicados e idempotencia (que repetir una operación no cambie el resultado) que viste en la semana 10.

## 3.4 Scope e historial de ejecuciones

El Scope agrupa acciones en un bloque. [La guía de manejo de errores](https://learn.microsoft.com/en-us/power-automate/guidance/coding-guidelines/error-handling) documenta tanto el Scope como la opción de ejecutar un paso según el resultado del anterior (*run after*), y los dos juntos son la base del capítulo 6. Agrupar también ordena el diseño: un bloque «Registrar», otro «Aprobar» y otro «Avisar» se leen mejor que veinte acciones sueltas.

Cada vez que un flujo corre queda una ejecución en su historial (*run history*), donde ves qué paso hizo qué, con sus entradas y salidas. Aquí aparece una diferencia entre páginas de Microsoft. [La guía para solucionar fallos](https://learn.microsoft.com/en-us/power-automate/fix-flow-failures) habla de un historial de 28 días, y [la tabla de límites](https://learn.microsoft.com/en-us/power-automate/limits-and-config) fija en 30 días la retención de las ejecuciones, contada desde el inicio de la ejecución. No elijo una: tómalo como «unos 28 a 30 días» y guarda como evidencia lo que necesites antes de que se borre. Esa guía también explica el reenvío (*resubmit*): desde el historial puedes reenviar una ejecución fallida tras corregir la causa, y un error 500 o 502 (códigos de estado del protocolo HTTP que indican un fallo transitorio del servidor) suele resolverse con solo reenviar. Además, el servicio envía al dueño correos con consejos de reparación cuando un flujo falla, y esos avisos se pueden desactivar por flujo.

Un detalle más de [la tabla de límites](https://learn.microsoft.com/en-us/power-automate/limits-and-config): una ejecución dura como máximo 30 días. Esto importa en las aprobaciones, como verás en el capítulo 5.

**Pregunta de control.** Tu flujo se disparó desde un mensaje de Teams y llegó cinco minutos tarde, y otro día un correo entrante no lo activó. ¿Qué dos propiedades de los desencadenadores explican cada caso y qué harías para que el proceso no dependa de ellos?

:::pista Los desencadenadores de Teams consultan cada cinco minutos, así que la demora es normal, y el de Outlook puede perder correos cuando llegan muchos a la vez. Para un proceso importante parte desde un formulario o desde una lista y deja que el correo o Teams sean solo el aviso de salida, no la única entrada.

# 4. Conectores de Microsoft 365

## 4.1 Outlook

Un conector es la pieza que conoce cómo hablar con un servicio, con sus desencadenadores, sus acciones y sus límites. [El conector de Office 365 Outlook](https://learn.microsoft.com/en-us/connectors/office365/) es estándar, y es el que envía y recibe correos. Su acción «Send an email (V2)» (enviar un correo) no devuelve el identificador (ID) del mensaje, así que no puedes guardarlo para rastrear ese correo después. La página advierte también que la hora original del mensaje se convierte a UTC (*Coordinated Universal Time*, tiempo universal coordinado), por lo que debes convertirla a tu zona horaria antes de mostrarla. Y, como viste en el capítulo 3, el desencadenador de correo puede perder mensajes si llegan muchos a la vez.

En el caso, Outlook cumple un papel de salida: avisa el resultado de la aprobación a la persona que hizo la solicitud. Redacta ese correo pensando en que quien lo recibe no vio el flujo: dice qué pasó, de qué solicitud se trata, quién decidió y qué viene ahora, sin pegar datos de más. Según [la guía de inicio de aprobaciones](https://learn.microsoft.com/en-us/power-automate/get-started-approvals), además, el aprobador puede responder desde un correo de Outlook, de modo que ese mismo canal sirve para pedir y para informar.

## 4.2 Teams

[El conector de Microsoft Teams](https://learn.microsoft.com/en-us/connectors/teams/) tiene la acción «Post message in a chat or channel», que publica un mensaje como tú o como el Flow bot, con un tope aproximado de 28 KB (kilobytes) por mensaje. [La guía para enviar un mensaje desde Teams](https://learn.microsoft.com/en-us/power-automate/teams/send-a-message-in-teams) explica cómo se configura. Los desencadenadores de Teams consultan cada cinco minutos, como viste. Elige con intención quién firma el mensaje: si lo publica el Flow bot, queda claro que es un aviso automático; si lo publicas como tú, parece que lo escribiste.

Teams también permite tarjetas adaptables (*adaptive cards*). Según [la página de tarjetas adaptables](https://learn.microsoft.com/en-us/power-automate/overview-adaptive-cards), hay acciones para publicar una tarjeta como Flow bot a una persona o a un canal, y variantes que esperan una respuesta. No están disponibles en el entorno del Departamento de Defensa de Estados Unidos (DoD), algo que no te afecta, pero que muestra que la disponibilidad de una función depende del entorno. Las tarjetas que esperan respuesta son una alternativa para pedir una decisión simple, pero para decisiones que deben quedar registradas, el conector de aprobaciones del capítulo 5 es la herramienta pensada para ello.

## 4.3 SharePoint y Excel Online (Business)

[El conector de SharePoint](https://learn.microsoft.com/en-us/connectors/sharepointonline/) maneja archivos de hasta 100 MB. Los flujos y formularios que parten desde una lista funcionan solo en listas y bibliotecas genéricas, y la conexión tiene un límite de ancho de banda de 1.000 MB por cada 60 segundos. Una lista de SharePoint es una buena base para un seguimiento, porque cada solicitud es un elemento con columnas como estado, responsable y comentario, y las personas pueden mirarla sin abrir el flujo. Es la que usarás en el entregable.

[El conector de Excel Online (Business)](https://learn.microsoft.com/en-us/connectors/excelonlinebusiness/) tiene más restricciones, y conviene conocerlas antes de elegirlo. El archivo puede pesar hasta 25 MB y tener hasta 500 columnas; no admite tablas dinámicas; opera sobre tablas con nombre, por lo que los datos deben estar dentro de una tabla de Excel, no sueltos en la hoja; los cambios pueden tardar hasta 30 segundos en reflejarse; y la acción «List rows present in a table» devuelve 256 filas por defecto, por lo que debes activar la paginación si necesitas más. Ese último detalle es una fuente típica de errores silenciosos: el flujo funciona con diez filas y luego «pierde» registros cuando la tabla crece.

Tabla 9. Límites de los conectores de datos, al 07-12-2026

| **Conector** | **Límite o característica** | **Qué hacer** |
| --- | --- | --- |
| **SharePoint** | Archivos de hasta 100 MB; 1.000 MB de ancho de banda por 60 segundos por conexión | Usar una lista para el seguimiento y no mover archivos grandes |
| **Excel Online (Business)** | Archivo de hasta 25 MB; 500 columnas; sin tablas dinámicas | Trabajar con una tabla con nombre y pocas columnas |
| **Excel Online (Business)** | 256 filas por defecto en «List rows present in a table» | Activar la paginación si esperas más filas |
| **Excel Online (Business)** | Cambios que pueden tardar hasta 30 segundos | No leer un dato justo después de escribirlo |
| **Teams** | Unos 28 KB por mensaje | Mensajes cortos y datos mínimos |
| **Outlook** | «Send an email (V2)» no devuelve el ID del mensaje | No planificar rastreo por ID |

## 4.4 Forms

[El conector de Microsoft Forms](https://learn.microsoft.com/en-us/connectors/microsoftforms/) trae el desencadenador «When a new response is submitted» (identificado como CreateFormWebhook) y la acción «Get response details». La página lista, además, una versión antigua marcada como [DEPRECATED] del mismo desencadenador. Si un tutorial te muestra otro desencadenador de Forms, compara con la página antes de usarlo, porque puede ser el antiguo.

Forms es útil porque convierte una solicitud informal en datos ordenados: cada campo del formulario se vuelve un dato que el resto del flujo puede usar. Un buen formulario para un flujo tiene pocos campos, con opciones cerradas donde se pueda (tipo de solicitud, urgencia) y un campo libre solo para el detalle. Cada campo que no necesitas es un dato personal innecesario que viaja por el flujo; en el entregable, cuida que el formulario pida solo datos ficticios y solo lo que el flujo usa.

**Pregunta de control.** Un compañero te propone guardar las solicitudes en una hoja de Excel porque «todos saben usarla». ¿Qué tres límites del conector de Excel Online (Business) le mencionarías y cuándo preferirías una lista de SharePoint?

:::pista Menciona que opera sobre tablas con nombre, que devuelve 256 filas por defecto salvo que actives la paginación, que los cambios pueden tardar hasta 30 segundos y que no admite tablas dinámicas. Prefiere la lista de SharePoint cuando cada solicitud es un registro con estado, responsable y comentario que varias personas consultan.

# 5. Aprobaciones

## 5.1 Tipos de aprobación

Una aprobación es un paso del flujo que se detiene hasta que una persona decide. Según [la guía de inicio de aprobaciones](https://learn.microsoft.com/en-us/power-automate/get-started-approvals), hay cuatro tipos básicos: «Approve/Reject - Everyone must approve» (todos deben aprobar), «Approve/Reject - First to respond» (el primero en responder), «Custom Responses - Wait for all responses» (respuestas personalizadas: esperar todas) y «Custom Responses - Wait for one response» (respuestas personalizadas: esperar una). A ellos se suma la aprobación secuencial, en que una persona decide después de otra. La versión en español de Chile de [esa misma guía](https://learn.microsoft.com/es-cl/power-automate/get-started-approvals) los llama «Aprobar o rechazar: todos deben aprobar», «Aprobar/Rechazar - El primero en responder» y «Respuestas personalizadas: esperar todas las respuestas».

La elección depende de lo que el negocio necesita. Si una decisión exige el visto bueno de varias personas, como un riesgo y un jefe de producto, corresponde «todos deben aprobar». Si basta con que cualquier jefatura de un grupo responda, y cualquier respuesta sirve, corresponde «el primero en responder». Si las opciones no son solo sí o no, por ejemplo «aprobar», «aprobar con condiciones» y «devolver para corrección», corresponden las respuestas personalizadas. Y si una persona debe revisar antes de que otra decida, corresponde la secuencial.

Tabla 10. Tipo de aprobación según el caso

| **Caso** | **Tipo que corresponde** | **Por qué** |
| --- | --- | --- |
| **Dos áreas deben dar su visto bueno** | Aprobar o rechazar: todos deben aprobar | Se necesita el acuerdo de ambas |
| **Cualquiera de tres jefaturas puede resolver** | Aprobar o rechazar: el primero en responder | La primera respuesta cierra el trámite |
| **Hay opciones distintas de sí o no** | Respuestas personalizadas | El aprobador elige entre varias opciones |
| **Una persona revisa y luego otra decide** | Aprobación secuencial | El orden importa |

:::figure file="flujo-aprobacion" alt="Microsoft Forms recibe una respuesta nueva, SharePoint crea un elemento y Aprobaciones pide aprobar o rechazar con una tarjeta de espera marcada. Luego la condición envía el aviso correspondiente por Outlook o Teams." caption="El flujo pausa en la acción de aprobaciones hasta recibir la decisión antes de bifurcar hacia el aviso."

## 5.2 Cómo funciona por dentro

La acción principal se llama «Start and wait for an approval» (iniciar y esperar una aprobación), y la describe [la guía de aprobaciones modernas](https://learn.microsoft.com/en-us/power-automate/modern-approvals). El flujo se detiene allí hasta que alguien responde, y después continúa con los datos de la respuesta, como el nombre de quien decidió y sus comentarios. Esos datos son los que usarás para actualizar la lista y para redactar el aviso.

El conector de aprobaciones es estándar, según [la guía de inicio](https://learn.microsoft.com/en-us/power-automate/get-started-approvals), de modo que basta cualquier licencia con acceso a Power Automate y a los conectores estándar. Pero hay un requisito que sorprende: las aprobaciones se guardan en Dataverse (la base de datos de Power Platform). En el entorno predeterminado la base se crea sola; en un entorno que no es el predeterminado, se aprovisiona automáticamente en el primer uso, y quien ejecuta debe ser administrador del entorno. Los aprobadores externos al entorno reciben de forma automática el rol de seguridad Approvals User, y pueden ser invitados y grupos de Microsoft 365. Como Dataverse for Teams se depreca (capítulo 2), no armes una aprobación nueva sobre ese tipo de entorno.

¿Dónde responde el aprobador? Según [la guía de inicio](https://learn.microsoft.com/en-us/power-automate/get-started-approvals) y [la página de aprobaciones nativas en Teams](https://learn.microsoft.com/en-us/power-automate/teams/native-approvals-in-teams), puede hacerlo desde un correo de Outlook, una tarjeta adaptable en Teams, o el centro de acciones y el portal de Power Automate. La aplicación Approvals de Teams puede estar deshabilitada por el administrador de Teams, así que no des por hecho que todos la verán. Y, como la aplicación móvil de Power Automate está deprecada, los aprobadores en teléfono usan Teams, el portal en el navegador móvil o la aplicación de Power Apps, según [la página de cambios](https://learn.microsoft.com/en-us/power-platform/important-changes-coming).

Falta lo que ocurre si nadie responde. [La tabla de límites](https://learn.microsoft.com/en-us/power-automate/limits-and-config) indica que una ejecución dura como máximo 30 días y que los pasos pendientes, como las aprobaciones, caducan a los 30 días; para esperas más largas, [la guía de aprobaciones modernas](https://learn.microsoft.com/en-us/power-automate/modern-approvals) recomienda dividir el trabajo en dos flujos y guardar las aprobaciones en Dataverse con la acción «Create an approval (V2)». No encontré una función documentada de escalamiento automático, como recordatorios o reasignación a otra persona si el aprobador no responde. Lo que sí puedes diseñar es una rama que corra cuando la acción de aprobación expire, con la opción de run after prevista para ese caso (capítulo 6), y que avise a quien corresponda. Es una decisión de diseño tuya, no una función del conector.

:::video id="uasYE8OrIbQ" title="Cómo crear un flujo de aprobación en Power Automate paso a paso" duration="Español · duración no verificada" description="Video en español según su título, publicado por el canal PowerThings. Se comprobó el 07-12-2026 con oEmbed únicamente el título y el canal; la duración, la fecha de publicación y el contenido no están verificados, y puede mostrar una interfaz anterior a los cambios de 2026. No se escuchó el audio ni se revisó la pantalla. Úsalo como apoyo para ver el recorrido y compara cada nombre con la documentación." inBibliography=true

:::video id="cCz2y-RaD1Q" title="Como crear flujos de aprobación / aprobaciones en Power Automate" duration="Español · duración no verificada" description="Video en español según su título, publicado por el canal DaniCCardenas. Se comprobó el 07-12-2026 con oEmbed únicamente el título y el canal; la duración, la fecha de publicación y el contenido no están verificados. No se escuchó el audio ni se revisó la pantalla. Úsalo como segunda explicación de las aprobaciones y confirma en la documentación todo lo que diga sobre licencias o límites." inBibliography=true

## 5.3 Diseñar una aprobación

Antes de construir, responde por escrito seis preguntas. ¿Quién aprueba, una persona o un grupo, y quién la reemplaza si no está? ¿Qué tipo de aprobación necesitas? ¿Qué ve el aprobador en la solicitud: el título y el detalle le bastan para decidir, sin abrir otro archivo? ¿Qué pasa en cada una de las tres salidas posibles: aprobada, rechazada y sin respuesta? ¿Dónde se guarda el resultado para que alguien lo encuentre después? ¿A quién se avisa y por qué canal?

La salida «sin respuesta» es la que más se olvida. Una aprobación que nadie atiende deja la solicitud en el limbo durante 30 días y luego caduca sin ruido. Define quién se entera, ya sea con un aviso a la persona que solicitó, un registro en la lista con estado «Sin respuesta» o un recordatorio a un reemplazante. En el entregable probarás las tres salidas.

Practica la elección del tipo con el siguiente ejercicio: para cada caso ficticio, elige el tipo de aprobación y ve qué consecuencias tiene la decisión.

:::lab id="aprobacion-tipo" label="Elector de tipo de aprobación"

**Pregunta de control.** Una jefatura se va de vacaciones dos semanas y tu flujo espera su aprobación. ¿Qué pasa si no responde, qué tipo de aprobación evitarías en ese caso y qué cambiarías en el diseño?

:::pista La ejecución esperaría, y los pasos pendientes caducan a los 30 días, de modo que dos semanas de espera caben, pero nadie se enteraría de que la solicitud sigue pendiente. Evita depender de una sola persona: usa un grupo con «el primero en responder» o una secuencia con reemplazante, y agrega una rama de run after que avise cuando la aprobación expire.

# 6. Errores y buenas prácticas

## 6.1 Run after y Try/Catch con Scope

Un flujo falla por razones que no controlas: una conexión caduca, un servicio no responde, alguien borra la lista, una aprobación no se atiende. La diferencia entre un flujo amateur y uno confiable es qué hace en ese momento. Según [la guía de manejo de errores](https://learn.microsoft.com/en-us/power-automate/guidance/coding-guidelines/error-handling), la opción *Configure run after* define qué hacer si la acción anterior falla, expira, se omite o tiene éxito. Es decir, puedes decidir que un paso corra solo cuando el anterior falló, y ese es el principio de todo manejo de errores.

La misma guía describe el patrón Try/Catch con Scope: pones las acciones principales dentro de un Scope llamado «Try» y agregas un segundo Scope, «Catch», configurado para correr solo si el primero falla. Lo que ocurre en Catch lo decides tú: registrar el motivo, avisar a una persona, marcar el elemento en la lista. La ventaja del Scope es que un solo bloque cubre muchas acciones, de modo que no configuras run after paso por paso. Para que el historial no muestre un «éxito» cuando hubo un fallo, cierra el Catch con una acción Terminate en estado Failed, que verás en la sección 6.3.

Aplicado al caso del Banco Andino (ficticio): el Scope Try contiene la lectura del formulario, el registro en la lista, la aprobación y el aviso; el Scope Catch actualiza el elemento con el estado «Error», avisa a quien mantiene el flujo y termina con Failed. Una rama adicional, con run after para el caso «expira», cubre la aprobación sin respuesta del capítulo 5.

:::figure file="errores-power-automate" alt="La acción principal corre dentro de un Scope Try con reintentos arriba. Si falla, Configure run after conecta hacia un Scope Catch que envía un aviso por Teams o correo y cierra con Terminate en estado Failed." caption="Agrupa las acciones en Try y usa Configure run after hacia Catch para avisar y cerrar con Terminate en estado Failed."

## 6.2 Reintentos y tiempos

Algunos fallos se arreglan solos. Según [la guía de manejo de errores](https://learn.microsoft.com/en-us/power-automate/guidance/coding-guidelines/error-handling) y [la tabla de límites](https://learn.microsoft.com/en-us/power-automate/limits-and-config), la política de reintento (*retry policy*) se configura por acción, y la forma recomendable es el reintento exponencial, en que cada intento espera más que el anterior. Por defecto, con el perfil de rendimiento Low se hacen hasta dos reintentos, con el último a unos 10 minutos, y con los perfiles Medium y High hasta 12 reintentos, con el último a cerca de una hora. La página de límites explica a qué perfil corresponde cada flujo.

En una rama de reintentos propia, combina la espera exponencial con *jitter*. Elige una espera aleatoria dentro de un intervalo que crece hasta un máximo. Acota los intentos y respeta `Retry-After` cuando el servicio lo indique. Comprueba la política efectiva de la acción en el historial antes de agregar otra capa de reintentos.

Reintentar tiene un riesgo que ya conoces de la semana 10: repetir una acción con efecto afuera puede duplicarla. Para lograr idempotencia, usa la misma clave de solicitud en cada intento de escritura. Haz que el destino impida duplicar la clave y verifica el estado antes de reenviar. Si se agotan los intentos o el resultado sigue incierto, deriva el identificador y el estado a la persona responsable para que confirme si corresponde reanudar o cerrar el caso. Conserva el patrón de escalamiento por vencimiento de la aprobación de la sección 5.2.

Hay tres tiempos que recordar. Una ejecución dura como máximo 30 días, y ese plazo es configurable. Las peticiones salientes tienen sus propios topes, que aparecen en la tabla de límites. Y, según la misma página, si una prueba en el diseñador pasa de 10 minutos, este puede mostrar un tiempo agotado aunque el flujo siga corriendo; mira el historial antes de concluir que falló.

Tabla 11. Reintentos por defecto según el perfil de rendimiento, al 07-12-2026

| **Perfil** | **Reintentos por defecto** | **Último reintento** |
| --- | --- | --- |
| **Low** | Hasta 2 | A unos 10 minutos |
| **Medium y High** | Hasta 12 | A cerca de 1 hora |

## 6.3 Terminate, alertas y el simulador de errores

La acción Terminate detiene el flujo con un estado y un mensaje, por ejemplo Failed, según [la guía de manejo de errores](https://learn.microsoft.com/en-us/power-automate/guidance/coding-guidelines/error-handling). Úsala al final del Catch para dejar el fallo a la vista en el historial, y también para detener un flujo cuando un dato obligatorio falta, con un mensaje claro: «Falta el monto de la solicitud».

Sobre las alertas, el servicio ya envía al dueño un correo con consejos de reparación cuando un flujo falla, y se puede desactivar por flujo, según [la guía para solucionar fallos](https://learn.microsoft.com/en-us/power-automate/fix-flow-failures). No te quedes solo con eso: esa guía y la de manejo de errores mencionan que también puedes registrar el fallo en una lista de SharePoint o enviarlo a Application Insights, un servicio de monitoreo de Azure. Para este curso, una lista de errores en SharePoint es suficiente, porque queda a la vista del equipo y sirve como evidencia.

Una regla final de buenas prácticas: nombra las acciones con lo que hacen («Registrar solicitud en la lista», no «Create item 2»), agrupa en Scope, deja un comentario en lo que no sea evidente y revisa el historial después de cada cambio. El siguiente simulador te presenta fallas y te pide el mecanismo que corresponde para cada una.

:::lab id="errores-pa" label="Simulador de errores en un flujo"

**Pregunta de control.** Una noche la lista de SharePoint no estaba disponible durante unos minutos y tu flujo falló a medias: el formulario llegó, pero la solicitud no se registró y nadie lo supo. ¿Qué mecanismos habrían reducido el daño y qué evidencia guardarías?

:::pista Una política de reintento en la acción de SharePoint habría cubierto la caída corta. El Scope Catch habría avisado y marcado el error, y Terminate con Failed lo habría dejado visible en el historial. Guarda la ejecución fallida, el aviso recibido y la fila del registro de errores.

# 7. Seguridad y gobierno

## 7.1 Conexiones y políticas de datos

Cada conector actúa a través de una conexión, que guarda con qué cuenta ejecuta el flujo sus acciones. Una conexión hecha con tu cuenta actúa con tus permisos: lo que tu cuenta puede ver o enviar, el flujo también. Por eso importa quién crea la conexión y para qué. La página que explica en detalle las conexiones y los usuarios que solo ejecutan un flujo (*run-only users*) no la pude localizar el 07-12-2026, pues las direcciones que probé devolvieron el error 404; no afirmo detalles sobre ese mecanismo y te recomiendo leerlo en el portal antes de compartir un flujo.

Quien administra la plataforma controla qué conectores pueden convivir mediante políticas de datos o DLP (*data loss prevention*, prevención de pérdida de datos). Según [la página de clasificación de conectores](https://learn.microsoft.com/en-us/power-platform/admin/dlp-connector-classification), los conectores se reparten en tres grupos: Business (negocio), Non-Business (no negocio) y Blocked (bloqueados). Al crear una política, todos los conectores quedan inicialmente en Non-Business, y no se pueden mezclar conectores de grupos distintos en un mismo flujo o aplicación. [La guía de prevención de pérdida de datos](https://learn.microsoft.com/en-us/power-platform/admin/wp-data-loss-prevention) añade que un conector bloqueado impide guardar el flujo en el diseño y hace fallar en ejecución los recursos que ya lo usaban. Un flujo que funcionaba puede dejar de hacerlo el día que un administrador cambia una política, y no es un error tuyo.

La clasificación tiene una excepción relevante para esta semana: [la misma página](https://learn.microsoft.com/en-us/power-platform/admin/dlp-connector-classification) señala que Excel Online y OneDrive for Business no se pueden bloquear con políticas de datos, solo clasificar como Business o Non-Business. La página nombra explícitamente a esos dos; SharePoint no lo leí en la lista, así que no afirmo lo mismo para él. En el banco, esas políticas las define el área que administra la plataforma. Tu parte es saberlo: antes de diseñar, pregunta qué conectores están habilitados y en qué grupo.

## 7.2 Entornos, soluciones y el propietario que se va

Un entorno (*environment*) es un espacio donde viven flujos y datos. [La página de entornos](https://learn.microsoft.com/en-us/power-platform/admin/environments-overview) distingue cinco tipos: Production (producción), Sandbox (pruebas), Trial (prueba de 30 días), Default (predeterminado, sin garantía de respaldo y pensado para experimentar) y Developer (hoy solo administrado). Un flujo importante no debería vivir en el entorno predeterminado, porque ahí no hay garantía de respaldo.

Las soluciones son el contenedor para empaquetar flujos y moverlos entre entornos. Según [la guía para cambiar el dueño de un flujo](https://learn.microsoft.com/en-us/power-automate/change-cloud-flow-owner), un flujo que forma parte de una solución (*solution-aware*) es requisito para la licencia Process y para cambiar el dueño de forma directa. Esa es la razón por la que, en una organización, los flujos de producción se arman dentro de soluciones.

Tabla 12. Entornos de Power Platform y para qué sirven

| **Entorno** | **Para qué sirve** | **Ojo con** |
| --- | --- | --- |
| **Production** | Flujos que la organización usa de verdad | Es el único con auditoría de actividad en Microsoft Purview |
| **Sandbox** | Probar antes de pasar a producción | Los datos de prueba no deben ser reales |
| **Trial** | Una prueba que expira a los 30 días | Uno por usuario; respalda lo que construyas |
| **Default** | Experimentar | No tiene garantía de respaldo |
| **Developer** | Desarrollo individual | Hoy solo administrado; ver los cambios de 2026 |

¿Qué pasa cuando el dueño de un flujo deja la empresa? [La guía de solución de problemas](https://learn.microsoft.com/en-us/troubleshoot/power-platform/power-automate/flow-management/manage-orphan-flow-when-owner-leaves-org) describe el flujo huérfano: puede fallar si usa conexiones del usuario que se fue. El dueño anterior puede transferirlo; si no, la persona administradora asigna un copropietario con el comando Set-AdminFlowOwnerRole o desde el centro de administración, como indican esa guía y [la de cambio de dueño](https://learn.microsoft.com/en-us/power-automate/change-cloud-flow-owner). La lección de gobierno es sencilla: todo flujo debe tener un dueño y un reemplazo anotados, y las conexiones críticas no deberían depender de una sola persona. Es la misma ficha de automatización de las semanas 11 y 12, que en el entregable llenarás de nuevo.

## 7.3 Auditoría y avisos de seguridad de 2026

Para saber quién hizo qué, existe la auditoría. Según [la página de auditoría de actividad de usuarios](https://learn.microsoft.com/en-us/power-platform/admin/audit-data-user-activity), los registros de actividad de usuario van a Microsoft Purview (el servicio de Microsoft para auditoría y cumplimiento) solo para los entornos de producción, y su retención es configurable, incluida la opción «Forever» (para siempre). Si tu flujo vive en un entorno que no es de producción, no cuentes con ese registro.

También hay que leer los avisos de seguridad. Esta semana revisé los de 2026 que aparecieron en el MSRC (*Microsoft Security Response Center*, Centro de Respuesta de Seguridad de Microsoft), con su CVE (*Common Vulnerabilities and Exposures*, el identificador público de una vulnerabilidad) y su puntaje CVSS (*Common Vulnerability Scoring System*, sistema que califica la gravedad de 0 a 10). La lista no es exhaustiva: se revisaron solo los avisos que surgieron en la búsqueda.

Tabla 13. Avisos de seguridad de 2026 sobre Power Automate, al 07-12-2026

| **CVE** | **Producto y tipo** | **CVSS 3.1** | **Publicado** | **Qué dice y qué hacer** |
| --- | --- | --- | --- | --- |
| **CVE-2026-65818** | Power Automate; elevación de privilegios | 8,5 | 08-09-2026 | Microsoft ya lo mitigó y los usuarios no deben hacer nada; no se divulgó públicamente ni se explotó |
| **CVE-2026-77897** | Power Automate for desktop; elevación de privilegios | 7,0 | 08-09-2026 | Ataque local, complejidad alta, condición de carrera; podría dar privilegios de la cuenta de sistema (SYSTEM); se corrige en la versión 2.71.115.26224: actualiza Power Automate for desktop |
| **CVE-2026-40374** | Power Automate for desktop; divulgación de información | 6,5 | 12-05-2026 | Valores de variables «Sensitive» podían quedar en registros por un fallo; se corrige en la 2.67 |

Los avisos, en su formato original, son [CVE-2026-65818](https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-65818.json), [CVE-2026-77897](https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-77897.json) y [CVE-2026-40374](https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-40374.json). Tres notas para leerlos bien. Microsoft clasifica el primero como elevación de privilegios; fuentes de terceros lo describen como SSRF (*server-side request forgery*, falsificación de solicitudes del lado del servidor), pero no lo verifiqué en la fuente de Microsoft. El segundo indica, además, que si usas el componente (en inglés, *agent*) para escritorios virtuales en Citrix debes actualizarlo también, y que no se ha explotado y figura con «Exploitation Less Likely» (explotación menos probable). Y [CVE-2026-59118](https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-59118.json) no es de Power Automate, sino de «Copilot Cowork», con una elevación de privilegios de 9,3 ya mitigada por Microsoft: una búsqueda web lo había rotulado «Power Apps», lo que era incorrecto. Revisar la fuente primaria evita ese tipo de errores.

La lección práctica es leer cada aviso con cuatro preguntas: qué producto afecta, qué tan grave es, si lo corrige Microsoft solo o debes actuar tú, y qué versión te protege. Esta semana usas flujos de nube, así que ninguno exige una acción tuya; si instalas Power Automate for desktop, mantenlo actualizado.

:::figure file="gobierno-power-automate" alt="Dentro de un entorno conviven el flujo, las conexiones del propietario y un copropietario que lo respalda. Abajo, la política DLP divide los conectores en tres grupos: negocio, no negocio y bloqueado." caption="La política DLP regula qué conectores puedes mezclar en un entorno y compartir como copropietario evita que el flujo dependa de una sola persona."

## 7.4 Datos personales y la Ley 21.719

Resumen general, sin interpretación jurídica; ante dudas, consulta a cumplimiento. La [Ley 21.719](https://www.bcn.cl/leychile/navegar?idNorma=1209272) regula la protección y el tratamiento de los datos personales y crea la Agencia de Protección de Datos Personales. Se publicó el 13-12-2024, y la [Ley 21.855](https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf) (Diario Oficial, 23-11-2026) fijó el 15 de octubre de 2027 como fecha de vigencia de la Ley 21.719. Hasta esa fecha, trata la ley como una norma futura y no como una obligación vigente.

Tabla 14. Ideas generales de la Ley 21.719 y tu flujo de Power Automate

| **Idea** | **En términos generales** | **Relación con tu flujo** |
| --- | --- | --- |
| **Encargado (art. 15 bis)** | Trata datos por cuenta del responsable, según contrato | Microsoft, como proveedor de la plataforma, podría ser encargado; hay que revisar el contrato |
| **Seguridad y reporte (arts. 14 quinquies y 14 sexies)** | Medidas de seguridad y reporte de vulneraciones a la Agencia | Aplicar las actualizaciones, limitar los permisos de las conexiones y definir qué queda registrado |
| **Transferencia internacional (art. 27)** | Lícita, entre otros casos, con nivel adecuado o cláusulas contractuales | Preguntar dónde procesa los datos la plataforma |

Tus flujos manejan datos personales de manera natural: el formulario recibe nombres, el correo los reenvía, la lista los guarda y el historial de ejecuciones los conserva por unos 28 a 30 días. Por eso, cuando un flujo toque datos reales, cada columna de la lista y cada campo del formulario deben justificarse. Este apunte no verificó nada específico entre Microsoft y la normativa chilena, ni lo que la ley dice sobre decisiones automatizadas: no afirmo que alguna herramienta la cumpla. Son preguntas para el proveedor y para cumplimiento.

El siguiente ejercicio te muestra un flujo con varias decisiones de diseño y te pide identificar el riesgo de cada una y el control que lo reduce.

:::lab id="riesgos-pa" label="Mapa de riesgos de un flujo"

**Pregunta de control.** Un colega te pide pasar tu flujo de reclamos a producción con solicitudes reales, usando su conexión personal de correo. ¿Qué riesgos de gobierno ves, qué le preguntarías y quién debe aprobarlo?

:::pista Veo riesgos de conexión personal (si él se va, el flujo queda huérfano), de datos personales reales en una herramienta sin evaluar, de entorno (no debería vivir en el predeterminado) y de auditoría. Pregunta qué datos viajan, dónde se procesan, quién es dueño y reemplazo, y qué política de datos aplica. La aprobación es de quienes gobiernan tecnología, seguridad y cumplimiento.

# 8. El entregable: un flujo de aprobación con seguimiento y su revisión de riesgos

## 8.1 El caso ficticio

El entregable es un flujo de Power Automate, construido en tu entorno corporativo de Microsoft 365, solo si TI (tecnologías de la información) lo autoriza, y con datos inventados. Recibe una solicitud ficticia desde un formulario, la registra en una lista de SharePoint, pide una aprobación, actualiza la lista según el resultado y avisa por Outlook o Teams. Si algo falla, lo registra y lo dice. Es la misma estructura que tendría un flujo de seguimiento útil en el trabajo, pero con datos ficticios. No lo conectes a correos, listas, canales ni cuentas reales del banco, y este apunte no da pasos para hacerlo. Si TI no autoriza crear flujos en tu entorno, haz el equivalente en n8n en tu computador personal.

El caso: el equipo de reclamos del Banco Andino (ficticio) recibe solicitudes de revisión de cobros. La solicitud ficticia de partida, que puedes copiar al formulario, es esta:

:::nota
Solicitud ficticia. Banco Andino (ficticio), 02-12-2026. Caso: cobro duplicado en una tarjeta. Clienta: Camila Rojas (ficticia). Monto: 12.500 pesos (ficticio). Detalle: la clienta ficticia informa dos cobros iguales el mismo día. Responsable de revisar: Diego Soto (ficticio). Aprobadora: Marta Pérez (ficticia).
:::

Antes de empezar, comprueba tres cosas. Primero, que tu cuenta abre el portal de Power Automate y te deja crear un flujo de nube; si no, lee la sección 2.3 y recuerda que el programa prevé, en ese caso, estudiar la parte de Microsoft en Microsoft Learn y hacer el entregable con un equivalente en n8n. Segundo, que tienes acceso a Forms, SharePoint y Outlook con esa cuenta. Tercero, que anotaste la fecha de hoy, porque las pantallas cambian y la evidencia debe decir cuándo la tomaste. Para la aprobación necesitas un aprobador: puedes ser tú mismo o una segunda cuenta tuya de prueba. No verifiqué si el servicio impide que quien solicita sea también quien aprueba; si el diseñador no te lo permite, usa la segunda cuenta.

## 8.2 Diseño y paso a paso

Tabla 15. Diseño del flujo del entregable

| **Paso** | **Pieza** | **Qué hace en el caso** |
| --- | --- | --- |
| **1** | Forms: «When a new response is submitted» | Se dispara cuando llega una solicitud |
| **2** | Forms: «Get response details» | Lee los datos de la respuesta |
| **3** | Condición con `empty` | Si falta el monto, deja constancia y termina con Failed |
| **4** | SharePoint: «Create item» | Registra la solicitud con estado «Recibida» |
| **5** | Approvals: «Start and wait for an approval» | Pide la decisión a la aprobadora |
| **6** | Condición sobre el resultado | Separa aprobada de rechazada |
| **7** | SharePoint: «Update item» | Guarda el estado, quién decidió y su comentario |
| **8** | Outlook: «Send an email (V2)» o Teams: «Post message in a chat or channel» | Avisa el resultado a tu cuenta de prueba |
| **9** | Scope Try, Scope Catch y Terminate | Si algo falla, marca «Error», avisa y termina con Failed |
| **10** | Rama de run after para «expira» | Marca «Sin respuesta» y avisa |

Sigue estos pasos en orden y anota qué ves en cada uno:

1. Crea en tu sitio de SharePoint una lista llamada «Reclamos ficticios», con las columnas título, clienta (ficticia), monto, estado (con las opciones Recibida, Aprobada, Rechazada, Sin respuesta y Error), responsable y comentario de la aprobadora.
2. Crea en Forms el formulario «Solicitud de revisión (ficticia)», con pocos campos: caso, clienta, monto, detalle y responsable. Cada campo debe ser un dato que el flujo usa.
3. En el portal, elige Crear y un flujo automatizado en la nube. Agrega el desencadenador de Forms «When a new response is submitted» y, a continuación, «Get response details». Revisa que no uses el desencadenador antiguo marcado como [DEPRECATED], según [la página del conector](https://learn.microsoft.com/en-us/connectors/microsoftforms/).
4. Pon todas las acciones siguientes dentro de un Scope llamado «Try» y agrega después un Scope «Catch» configurado con run after para correr si Try falla (sección 6.1).
5. Agrega la condición con `empty` sobre el monto. Si viene vacío, cierra con Terminate en estado Failed y un mensaje claro, como «Falta el monto de la solicitud»; ese mensaje queda en el historial como constancia.
6. Agrega «Create item» de SharePoint y llena las columnas con contenido dinámico del formulario, con el estado «Recibida».
7. Agrega «Start and wait for an approval» con el tipo «Approve/Reject - First to respond» y como aprobadora tu segunda cuenta (o tú). Escribe un título y un detalle que le basten para decidir, según [la guía de aprobaciones](https://learn.microsoft.com/en-us/power-automate/get-started-approvals).
8. Agrega una condición sobre el resultado de la aprobación. En la lista de contenido dinámico, el resultado suele llamarse Outcome; confirma el nombre en tu diseñador.
9. En la rama positiva, actualiza el elemento (estado «Aprobada», la persona que decidió y sus comentarios) y envía el correo de aviso a tu propia cuenta de prueba; en la negativa, haz lo mismo con «Rechazada». Si tu cuenta tiene Teams, puedes agregar «Post message in a chat or channel» publicando como Flow bot hacia tu propia cuenta.
10. En el Catch, actualiza el elemento con el estado «Error», envía un aviso a tu cuenta de prueba y cierra con Terminate en estado Failed.
11. Agrega la rama de run after para el caso de que la aprobación expire (*has timed out*), que marque «Sin respuesta» y avise. El plazo se fija en la configuración (*Settings*) de la acción de aprobación, en el campo Timeout, con una duración en el formato de la norma ISO (*International Organization for Standardization*, Organización Internacional de Normalización) 8601, por ejemplo PT5M para cinco minutos, según [la referencia de errores de flujos de nube](https://learn.microsoft.com/en-us/power-automate/error-reference).
12. Corre las seis pruebas de la tabla siguiente y guarda la evidencia.
13. Completa la revisión de riesgos de la sección 8.3 y guarda todo en portafolio/semana-13/.

Tabla 16. Pruebas del entregable

| **Prueba** | **Qué debe pasar** | **Evidencia** |
| --- | --- | --- |
| **1. Solicitud aprobada** | La lista pasa a «Aprobada» con la persona y el comentario; llega el aviso | Ejecución en el historial, fila de la lista y aviso recibido |
| **2. Solicitud rechazada** | La lista pasa a «Rechazada» y el aviso lo dice | Ejecución, fila y aviso |
| **3. Solicitud sin monto** | La condición detecta el dato faltante; el flujo termina con Failed y un mensaje claro | Ejecución y mensaje de Terminate |
| **4. Aprobación sin respuesta** | La rama de expiración marca «Sin respuesta» y avisa | Ejecución, o la explicación de por qué no se pudo probar |
| **5. Falla deliberada** | Un cambio provocado, como renombrar la columna de estado, activa el Catch: queda «Error» o un aviso, y el historial muestra Failed | Ejecución fallida y aviso recibido |
| **6. Dos solicitudes seguidas** | Cada solicitud tiene su propia ejecución y su propia fila; no se mezclan | Dos ejecuciones y dos filas |

La prueba 4 merece una advertencia. Una aprobación caduca a los 30 días, y no vas a esperar tanto. Para la prueba, fija en Timeout un plazo corto, como PT5M (paso 11), y no respondas; si tu diseñador no muestra ese campo, declara la prueba como no ejecutada y explica en una frase cómo funcionaría la rama. Declarar lo que no probaste vale más que simular un resultado. Si algo no resulta, revisa primero la cuenta de la aprobadora, los nombres de las columnas, la conexión de cada acción y el orden de las ramas.

## 8.3 Revisión de riesgos y evidencia

Antes de entregar, revisa esta lista. Cada punto viene de los capítulos anteriores:

- El computador es el personal, los datos son ficticios y la cuenta no es la del banco.
- Elegí el tipo de flujo y el tipo de aprobación con un criterio que puedo explicar.
- Cada acción hace una sola cosa, tiene un nombre claro y está dentro de un Scope.
- Las tres salidas de la aprobación (aprobada, rechazada y sin respuesta) terminan en un registro y un aviso.
- Hay Try y Catch, un Terminate con estado y mensaje, y probé una falla deliberada.
- Los reintentos están pensados: no repetí a ciegas una acción que escribe o avisa.
- El formulario y la lista piden solo datos ficticios y solo los que el flujo usa.
- Las conexiones son mías y las anoté; sé quién sería el reemplazo si dejara de poder mantener el flujo.
- Conozco el límite de ejecuciones por día de mi licencia, la fecha de los precios y si algún conector pudiera estar bloqueado por una política de datos en una organización.
- Revisé los avisos de seguridad vigentes que afectan lo que uso, con su versión corregida.
- Guardé la evidencia con la fecha y sin datos personales reales.

Guarda en portafolio/semana-13/ la siguiente evidencia: una captura del flujo completo, con sus Scope; las ejecuciones de las seis pruebas en el historial (o la explicación de la que no pudiste correr); las capturas de la aprobación y del aviso, y la lista con sus filas; la lista de revisión completa, con la fecha; y la ficha de la automatización de la tabla siguiente. Recuerda que el historial se conserva unos 28 a 30 días, así que toma las capturas el mismo día de las pruebas.

Tabla 17. Ficha de una automatización con Power Automate

| **Campo** | **Qué anotar** |
| --- | --- |
| **Dueño o dueña y reemplazo** | Persona responsable y quién la reemplaza |
| **Propósito y límite** | Qué automatiza y qué decisión no toma |
| **Disparador y datos** | Qué lo activa, qué datos entran y qué columnas se guardan |
| **Conexiones** | Qué cuentas usa cada conector y quién puede revocarlas |
| **Entorno y licencia** | Dónde vive, con qué licencia y qué límites diarios tiene |
| **Aprobación** | Quién aprueba, de qué tipo y qué pasa si nadie responde |
| **Errores y avisos** | Qué ocurre si falla y a quién se avisa |
| **Revisión y apagado** | Fecha de revisión, versión de los avisos de seguridad y plan de apagado |

Tabla 18. Rúbrica del entregable de la semana 13

| **Criterio** | **Peso** | **Qué se espera** |
| --- | --- | --- |
| **Dominio conceptual** | 30 % | Justifica el tipo de flujo, el de aprobación, los límites y los conectores |
| **Ejecución práctica** | 30 % | Corre de punta a punta con datos ficticios y trae sus pruebas |
| **Riesgo y gobierno** | 20 % | Controles aplicados y verificados: conexiones, errores, datos y ficha |
| **Aplicabilidad al banco** | 20 % | Dolor real, beneficiario claro y métrica o camino de implementación |

La escala es de 1 a 7, y según el programa, sin evidencia de funcionamiento la nota de ejecución no pasa de 4,0. Entregas el flujo, la evidencia de las pruebas y la revisión de riesgos.

**Pregunta de control.** En la prueba 5, tu flujo falla pero el historial muestra un éxito y nadie recibe un aviso. ¿Qué dos cosas faltan en el diseño, qué evidencia guardarías y qué cambiarías?

:::pista Falta un Terminate con estado Failed al final del Catch, para que el historial muestre el fallo, y falta el aviso dentro del Catch. Guarda la ejecución con los pasos, el aviso recibido y la fila marcada «Error». Cambia el Catch para que actualice la lista, avise y termine con Failed.

# 9. Cierre del bloque de Automatización

## 9.1 Qué repasar de las semanas 10 a 13

Con esta semana termina el bloque 3. Las cuatro semanas trataron un solo problema desde herramientas distintas: cómo hacer que un sistema trabaje por ti sin perder control. Pasaste por las APIs (*application programming interface*, interfaz de programación de aplicaciones), el protocolo HTTP (*HyperText Transfer Protocol*), los webhooks y el formato JSON (*JavaScript Object Notation*), y por Make, n8n sin y con inteligencia artificial (IA), y Power Automate. Para repasar, no memorices pantallas: pregúntate qué concepto estaba detrás de cada una.

Tabla 19. Qué repasar de cada semana del bloque

| **Semana** | **Tema** | **Qué debes poder explicar en voz alta** |
| --- | --- | --- |
| **10** | APIs, webhooks, JSON y Make | Petición y respuesta; métodos y códigos de estado; autenticación; webhook frente a consulta periódica; objetos y listas de JSON; escenario, módulos y operaciones; errores, límites y duplicados |
| **11** | n8n sin IA | Nodos e ítems; expresiones; la dirección URL (*Uniform Resource Locator*, localizador uniforme de recursos) de prueba y la de producción del Webhook; credenciales; reintentos y flujo de errores; seguridad de una instalación propia |
| **12** | n8n con IA | Cadena y agente; memoria y sesiones; herramientas y aprobación humana; consulta a documentos; inyección de instrucciones; Botpress |
| **13** | Power Automate | Tipos de flujo, licencias y límites; piezas; conectores de Microsoft 365; aprobaciones; run after y Try/Catch; entornos, políticas de datos y avisos de seguridad |

Lo más útil del repaso es ver que los conceptos se repiten con otros nombres. Un disparador aparece como la programación de un escenario en Make, como un nodo Trigger en n8n y como un desencadenador en Power Automate. El dato que viaja entre pasos se llama bundle en Make, ítem en n8n y contenido dinámico en Power Automate. La conexión con una cuenta ajena se llama conexión en Make y en Power Automate, y credencial en n8n. Para los errores, Make usa manejadores de error (*error handlers*) con directivas como Skip, Retry, Resume, Commit y Rollback, n8n usa un flujo de errores, y Power Automate usa run after con Try y Catch. Y para el historial, Make tiene el historial del escenario, n8n sus ejecuciones y Power Automate el historial de ejecuciones, de unos 28 a 30 días.

Tabla 20. El mismo concepto en cuatro semanas

| **Concepto** | **Make (semana 10)** | **n8n (semanas 11 y 12)** | **Power Automate (semana 13)** |
| --- | --- | --- | --- |
| **Lo que inicia el flujo** | Programación o webhook | Nodo Trigger (Manual, Schedule, Form, Webhook) | Desencadenador |
| **El dato que viaja** | Bundle y mapeo | Ítem y expresión | Contenido dinámico y expresión |
| **La cuenta ajena** | Conexión | Credencial | Conexión |
| **Errores** | Manejadores de error | Flujo de errores y Stop and Error | Run after, Scope y Terminate |
| **Historial** | Historial del escenario | Executions | Historial de ejecuciones |
| **Límite o costo** | Operaciones y créditos | Ejecuciones y tokens | Solicitudes por 24 horas |
| **Aprobación humana** | No vista en el curso | Human review de herramientas | Aprobaciones |

Los datos de esa tabla provienen de las fuentes de las semanas anteriores: en Make, [los manejadores de error](https://help.make.com/error-handlers), [el historial del escenario](https://help.make.com/scenario-history), [las conexiones](https://help.make.com/connections) y [las operaciones](https://help.make.com/operations); en n8n, [el manejo de errores](https://docs.n8n.io/build/flow-logic/handle-errors-gracefully), [las ejecuciones](https://docs.n8n.io/build/understand-workflows/understand-executions) y [el nodo Webhook](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook); y para el protocolo y el formato de datos, [los métodos de HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods) y [el trabajo con JSON](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON) de MDN (*Mozilla Developer Network*). Si algo de esas semanas no lo recuerdas, vuelve a ese apunte, no a este.

## 9.2 El examen de bloque 3

Según el programa de este curso (la malla de 20 semanas, no el plan del máster que le sirve de referencia), hay exámenes de bloque en las semanas 4, 9, 13 y 16, con una parte oral a libro cerrado, por voz. La aprobación exige nota 5,0 en cada bloque, puesta por el evaluador externo, en la escala de 1 a 7, y bajo esa nota el tutor arma un repaso de una hora antes de avanzar. El programa no detalla el número de preguntas, la duración ni cómo se divide la parte escrita de la oral: pregúntaselo al tutor antes del examen y anota la respuesta. Lo que sí sabes es el tipo de dominio que se busca: explicar por qué algo funciona y cuáles son sus límites, no repetir definiciones.

Tabla 21. Ejemplos de preguntas del tipo que puedes esperar (no son las del examen)

| **Tipo** | **Ejemplo ficticio** | **Qué se espera de tu respuesta** |
| --- | --- | --- |
| **Concepto** | ¿Qué diferencia hay entre una consulta periódica y un webhook, y cuál elegirías para recibir una solicitud? | Definir ambos, nombrar la demora o el costo y decidir con una razón |
| **Comparación** | ¿Cómo se maneja un error en Make, en n8n y en Power Automate? | Nombrar el mecanismo de cada uno y el principio común |
| **Caso** | Un flujo aprobó una solicitud que nadie vio. ¿Qué revisarías? | Ir al historial, la conexión y el tipo de aprobación |
| **Riesgo** | Tu flujo usa la conexión de una persona que se fue. ¿Qué pasa? | Describir el flujo huérfano y la transferencia |
| **Aplicación** | Diseña, sin herramienta, un flujo de seguimiento para solicitudes del Banco Andino (ficticio) | Disparador, datos, aprobación, errores y responsable |

Para prepararte, alterna cuatro actividades. Responde en voz alta las autoevaluaciones de las semanas 10 a 13, sin mirar. Arma de memoria la tabla 20 y compárala con la de este apunte. Resuelve tres casos nuevos por tu cuenta, diciendo cómo los armarías en cada herramienta. Y revisa la bitácora de errores de tu tutor, para saber en qué temas conviene contrastar sus respuestas. Durante la sesión de preguntas, pide al tutor que insista en tus brechas y no en lo que ya dominas.

## 9.3 Cómo elegir el tema del proyecto final

Esta semana también eliges el tema de tu proyecto final, que mostrarás con avance en la semana 16 y construirás en las semanas 19 y 20. El programa lo define como una solución de IA (inteligencia artificial) para un dolor real de la Gerencia, implementable dentro del ecosistema corporativo y presentada como ficha pre-FUID (Ficha Única de Ingreso de Demanda). Los entregables son un prototipo funcionando con datos ficticios, la ficha pre-FUID, un análisis de riesgos y de datos personales, un conjunto de 10 casos de prueba y una presentación de cinco láminas, que se defiende ante una persona del banco. La nota la pone el evaluador externo. Nunca se usan datos reales de clientes en herramientas personales, y lo que toque datos del banco se prueba solo en el entorno corporativo y con autorización.

El programa propone tres opciones. La primera es un asistente de preguntas en Copilot Studio sobre el proceso de fichas y visto bueno, con documentos internos aprobados; el programa lo llama «agente de demanda», pero en este apunte solo sería un agente si ejecutara acciones con herramientas. La segunda es un flujo de minutas automatizado, que transcribe, resume y registra los acuerdos de mesas de demanda con Power Automate. La tercera es un asistente de propuesta de valor, con RAG (*retrieval-augmented generation*, generación aumentada por recuperación, en que el modelo responde con trozos recuperados de documentos) sobre normativa pública de la CMF (Comisión para el Mercado Financiero) y un estudio de mercado para un segmento, como los pensionados.

Para decidir, usa seis criterios. ¿El dolor es real y alguien concreto se beneficia? ¿Qué datos toca, y puedes probarlo con datos ficticios? ¿Tienes acceso a la herramienta? Según el programa, Copilot Studio exige licencia corporativa y no admite cuentas personales, mientras que Power Automate se estudió esta semana con la licencia corporativa y datos ficticios. ¿El riesgo es gobernable con los controles que aprendiste (aprobación humana, mínimo privilegio, datos ficticios)? ¿Cabe en dos semanas de construcción? ¿Puedes medirlo con diez casos de prueba?

Tabla 22. Las tres opciones del programa y un ejemplo ficticio del Banco Andino

| **Opción** | **Herramienta y acceso** | **Riesgo principal** | **Ejemplo ficticio del Banco Andino** |
| --- | --- | --- | --- |
| **Asistente de preguntas sobre fichas y visto bueno** | Copilot Studio, con licencia corporativa | Respuestas incorrectas o documentos no autorizados | Responde dudas de una jefatura ficticia sobre cómo presentar una ficha |
| **Flujo de minutas automatizado** | Power Automate, con la licencia corporativa para el prototipo | Datos personales en minutas; resúmenes erróneos | Una minuta ficticia del comité de reclamos se resume y sus acuerdos se registran |
| **Asistente de propuesta de valor** | Un asistente con RAG sobre documentos públicos | Fuentes desactualizadas; afirmaciones sin respaldo | Compara ofertas públicas para un segmento ficticio de clientes pensionados |

Una regla útil para elegir: parte por el dolor, no por la herramienta. Escribe en una frase quién sufre qué hoy, y recién después pregunta con qué herramienta lo resolverías. Si el dolor solo se entiende con datos reales, ese proyecto aún no está listo para un prototipo ficticio: recórtalo hasta que lo esté. Y si dudas entre dos opciones, elige la que puedas medir mejor con diez casos de prueba.

Tabla 23. Ficha de elección del tema del proyecto final

| **Campo** | **Qué escribir** |
| --- | --- |
| **Tema elegido** | Una de las tres opciones del programa, con tu variante |
| **Dolor y beneficiario** | Quién sufre qué hoy y quién se beneficia |
| **Datos** | Qué datos usa el prototipo (ficticios) y qué datos personales tocaría una versión real |
| **Herramienta y acceso** | Con qué herramienta, con qué licencia y quién la habilita |
| **Riesgo y control** | El riesgo principal y el control que lo reduce |
| **Métrica** | Cómo sabrás que funciona, con los 10 casos de prueba |
| **Avance de la semana 16** | Qué mostrarás de aquí a esa fecha |

Guarda la ficha en portafolio/semana-13/ junto con el entregable. Con ella y con el examen de bloque 3 cierras el bloque de Automatización; el programa indica que la semana 14 cambia de tema y trabaja con la API de Claude.

**Pregunta de control.** Elegiste el flujo de minutas con Power Automate, pero la persona que lo pidió quiere probarlo con las minutas reales del comité y con su cuenta del banco desde tu computador personal. ¿Qué respondes, qué le propones y quién debe autorizar cualquier uso con datos del banco?

:::pista Responde que no: el programa prohíbe datos reales de clientes en herramientas personales y la regla de la malla exige datos ficticios aunque uses la cuenta corporativa. Propón construir el prototipo con minutas ficticias y documentar los riesgos; cualquier prueba con datos del banco solo se hace en el entorno corporativo y con autorización de quienes gobiernan tecnología, seguridad y cumplimiento.

# 10. Glosario

| Término | Definición |
| --- | --- |
| flujo (flow) | Secuencia automática de pasos en Power Automate, que parte con un desencadenador y sigue con acciones |
| flujo de nube | Flujo que corre en la nube de Microsoft; puede ser automatizado, instantáneo o programado |
| desencadenador (trigger) | Evento que inicia un flujo, como una respuesta nueva en Forms |
| acción (action) | Tarea que un flujo ejecuta, como crear un elemento en una lista de SharePoint |
| contenido dinámico | Dato que sale de un paso anterior y que el diseñador ofrece para usar en los siguientes |
| expresión | Fórmula en el lenguaje de definición de flujos de trabajo (*Workflow Definition Language*) que calcula o comprueba un valor |
| Condition (condición) | Control que evalúa una regla y manda la ejecución por una de dos ramas |
| Apply to each | Control que repite sus acciones por cada elemento de una lista, con límites de elementos según el perfil |
| Scope | Contenedor que agrupa acciones; es la base del patrón Try y Catch |
| run after | Opción que define si un paso corre cuando el anterior falla, expira, se omite o tiene éxito |
| Try y Catch | Patrón con dos Scope: el primero contiene el trabajo y el segundo corre solo si el primero falla |
| política de reintento (retry policy) | Configuración por acción que decide cuántas veces y con qué espera se repite un paso fallido |
| Terminate | Acción que detiene el flujo con un estado, como Failed, y un mensaje |
| aprobación | Paso que detiene el flujo hasta que una persona decide; el conector es Approvals |
| «Start and wait for an approval» | Acción que crea la aprobación y espera su respuesta, con un máximo de 30 días |
| Dataverse | Base de datos de Power Platform donde se guardan las aprobaciones |
| conector estándar y premium | Clasificación de los conectores según la licencia que exigen; Free y Microsoft 365 solo acceden a los estándar |
| conexión | Credencial con la que un flujo actúa en un servicio; actúa con los permisos de quien la crea |
| política de datos (DLP, prevención de pérdida de datos) | Regla del administrador que agrupa los conectores en Business, Non-Business y Blocked |
| entorno (environment) | Espacio donde viven flujos y datos: Production, Sandbox, Trial, Default o Developer |
| solución | Contenedor que empaqueta flujos para moverlos entre entornos y cambiar su dueño |
| flujo huérfano | Flujo cuyo dueño dejó la organización y que puede fallar si usa sus conexiones |
| historial de ejecuciones (run history) | Registro de cada ejecución de un flujo, que se conserva unos 28 a 30 días |
| Microsoft Purview | Servicio de Microsoft al que van los registros de auditoría de actividad de los entornos de producción |
| CVE y CVSS | Identificador público de una vulnerabilidad y puntaje de 0 a 10 que califica su gravedad |
| flujo de agente (agent flow) | Flujo determinista que forma parte de Copilot Studio |
| RPA (automatización robótica de procesos) | Automatización de tareas en un computador; en Power Automate, los flujos de escritorio |

# 11. Autoevaluación

Responde sin mirar el apunte (idealmente en voz alta) y marca cada pregunta que domines. Las que no puedas explicar en dos o tres frases son las que llevas a la sesión con el tutor.

1. ¿Qué tipos de flujo existen en Power Automate y cuál elegirías para un seguimiento que parte cuando llega una solicitud y cuál para una tarea que se repite cada semana?
:::guia anchor="capitulo-2-1" label="§2.1 Qué es y qué tipos de flujo existen" | Nombra los tres flujos de nube (automatizado, instantáneo y programado) y distingue los de escritorio, los de proceso de negocio y los de agente de Copilot Studio, sin afirmar lo que no se verificó. | Elige el automatizado para la solicitud y el programado para lo periódico, y explica por qué cada uno parte distinto.
2. ¿Qué conectores puedes esperar con la licencia corporativa de Microsoft 365, qué límite diario de solicitudes tienes y qué cifras debes declarar con su fecha?
:::guia anchor="capitulo-2-3" label="§2.3 Licencias, precios y límites" | Explica que Free y Microsoft 365 acceden a conectores estándar, que Outlook y Approvals son estándar y que no se verificó la clasificación de los demás, y da el límite de 6.000 solicitudes por 24 horas (Premium, 40.000). | Declara con fecha el precio de lista de Premium (US$15,00 por usuario al mes, pago anual, sin precio en pesos verificado) y la discrepancia de la prueba gratuita (30 frente a 90 días) sin elegir una.
3. ¿Qué cambió en 2026 en Power Automate y cómo te afecta cuando sigues un tutorial antiguo?
:::guia anchor="capitulo-2-4" label="§2.4 Los cambios de 2026" | Nombra la app móvil deprecada desde el 31-08-2026, el retiro de Copilot en el diseñador y de «Describe it to design it» el 30-11-2026, y los cambios del Developer Plan (sin entorno desde el 15-11-2026). | Explica el efecto práctico: no esperar notificaciones push, aprobar desde Teams o el navegador, diseñar a mano y desconfiar de pantallas anteriores a esos cambios.
4. ¿Cuándo usas una condición, un Switch y un Apply to each, y qué límites debes recordar?
:::guia anchor="capitulo-3-3" label="§3.3 Variables, condiciones y ciclos" | Distingue la condición (dos ramas según una regla), el Switch (varios caminos según un valor) y el Apply to each (repetir por cada elemento), y declara que las páginas de variables y de Switch no se pudieron verificar. | Recuerda el límite de 5.000 elementos con el perfil Low y 100.000 en los demás, que filtrar antes de repetir ahorra solicitudes y que una acción con efecto afuera dentro de un ciclo se repite por cada elemento.
5. ¿Qué límites tiene el conector de Excel Online (Business) y cuándo prefieres una lista de SharePoint?
:::guia anchor="capitulo-4-3" label="§4.3 SharePoint y Excel Online (Business)" | Enumera que opera sobre tablas con nombre, que devuelve 256 filas por defecto salvo paginación, que el archivo llega a 25 MB y 500 columnas, que no admite tablas dinámicas y que los cambios pueden tardar hasta 30 segundos. | Elige la lista de SharePoint cuando cada solicitud es un registro con estado y responsable que varias personas consultan, y menciona el límite de 100 MB por archivo de SharePoint.
6. ¿Cómo eliges el tipo de aprobación, dónde responde el aprobador y qué pasa si nadie responde?
:::guia anchor="capitulo-5-2" label="§5.2 Cómo funciona por dentro" | Relaciona los tipos (todos deben aprobar, el primero en responder, respuestas personalizadas, secuencial) con el caso, y explica que las aprobaciones se guardan en Dataverse y que el aprobador responde desde Outlook, Teams o el portal. | Indica que los pasos pendientes caducan a los 30 días, que no hay un escalamiento automático documentado y que se diseña una rama de run after para el caso «expira».
7. ¿Cómo maneja un flujo los errores con run after, Try y Catch, reintentos y Terminate?
:::guia anchor="capitulo-6-1" label="§6.1 Run after y Try/Catch con Scope" | Describe el patrón: acciones dentro de un Scope Try, un Scope Catch que corre si Try falla, y run after con los casos falla, expira, se omite o tiene éxito. | Agrega el reintento por acción (cuidando la idempotencia), Terminate con estado Failed para que el historial muestre el fallo y el aviso o el registro del error.
8. ¿Qué hace una política de datos, qué ocurre si bloquean un conector y por qué importa quién crea la conexión?
:::guia anchor="capitulo-7-1" label="§7.1 Conexiones y políticas de datos" | Explica los grupos Business, Non-Business y Blocked, que no se mezclan grupos distintos en un flujo y que un conector bloqueado impide guardar el flujo y hace fallar los que ya lo usaban. | Explica que la conexión actúa con los permisos de quien la crea y que, si esa persona se va, el flujo queda huérfano y debe transferirse o asignarse a un copropietario.
9. ¿Cómo lees un aviso de seguridad de Power Automate, con su CVE (el identificador público de la vulnerabilidad) y su puntaje CVSS (que califica su gravedad), y cómo describes la Ley 21.719 y su fecha de vigencia?
:::guia anchor="capitulo-7-3" label="§7.3 Auditoría y avisos de seguridad de 2026" | Lee un aviso con producto, tipo, puntaje CVSS, si lo corrige Microsoft o debes actuar y la versión que corrige (CVE-2026-77897 se corrige en la 2.71.115.26224; CVE-2026-65818 ya fue mitigado), y recuerda que CVE-2026-59118 es de Copilot Cowork. | Relaciona la Ley 21.719, vigente desde el 15-10-2027 según la Ley 21.855 (Diario Oficial, 23-11-2026), con el encargado (art. 15 bis), la seguridad y el reporte (arts. 14 quinquies y 14 sexies) y la transferencia internacional (art. 27), sin afirmar que una herramienta la cumpla.
10. Antes de entregar tu flujo de aprobación, ¿qué verificaciones de seguridad, de diseño y de evidencia comprobarías?
:::guia anchor="capitulo-8-3" label="§8.3 Revisión de riesgos y evidencia" | Comprueba la higiene: datos ficticios, entorno corporativo solo con aval de TI, sin cuentas ni datos reales del banco, acciones dentro de Scope, tres salidas de la aprobación con registro y aviso, Try y Catch y reintentos pensados. | Verifica las pruebas y la evidencia: las seis pruebas (incluida la falla deliberada y, si no se pudo, la declaración de la prueba de expiración), la ficha de la automatización y todo guardado en portafolio/semana-13/ con la fecha.

# 12. Cómo usar este apunte con el tutor

Después de leer el apunte y completar la autoevaluación, usa el siguiente prompt (la instrucción que le das al modelo) en el chat de la semana 13 con el tutor. El prompt pide 5 preguntas de comprobación, retroalimentación sin dar la respuesta, insistencia en dos brechas, cierre con 3 brechas detectadas y, al terminar la semana, un quiz de 6 preguntas (3 de la semana, 2 de semanas anteriores y 1 de aplicación a un caso nuevo). Recuerda la regla de la malla: estas herramientas se usan solo con datos ficticios y, en el entorno corporativo, únicamente con aval de TI. El entregable de la semana es un flujo de aprobación o seguimiento con datos ficticios y su revisión de riesgos, evaluado con la rúbrica del capítulo 8; además, esta semana eliges el tema del proyecto final y te preparas para el examen de bloque 3.

:::aviso PROMPT PARA LA SESIÓN
Eres mi tutor de la semana 13 (Automatización IV: Power Automate I con Microsoft 365, con flujos de Outlook, Teams, SharePoint, Excel y Forms, aprobaciones, errores, seguridad y gobierno). Ya leí el apunte e hice la autoevaluación. Antes de empezar, reverifica las fuentes del apunte (verificadas el 07-12-2026) y dime qué cambió: el precio de Power Automate Premium y las condiciones de la prueba gratuita, los límites de solicitudes, la app móvil, el retiro de Copilot en el diseñador, el Developer Plan, los avisos de seguridad de Microsoft sobre Power Automate y la vigencia de la Ley 21.719. Hazme 5 preguntas de comprobación, una a la vez, sin pistas. Si mi respuesta queda incompleta, profundiza solo en ese punto sin darme la respuesta. Insiste en dos brechas de mi diagnóstico: cómo manejar errores y reintentos sin duplicar acciones, y los riesgos de gobierno de un flujo (conexiones, políticas de datos y dueño que se va). Termina señalando 3 brechas detectadas y cómo cerrarlas antes del entregable. Después ayúdame a preparar el examen de bloque 3 repasando las semanas 10 a 13 y a elegir el tema de mi proyecto final con los seis criterios del capítulo 9.

Recuerda la regla de la malla: uso solo datos ficticios, en mi entorno corporativo de Microsoft 365 únicamente si TI lo autoriza (si no, el equivalente en n8n en mi computador personal). El entregable es un flujo que recibe una solicitud ficticia desde Forms, la registra en SharePoint, pide una aprobación y avisa por Outlook o Teams, con Try y Catch, más su revisión de riesgos, guardado en portafolio/semana-13/ y evaluado con la rúbrica del capítulo 8.

Cuando yo diga que cerramos la semana, hazme el quiz de cierre de 6 preguntas, una a la vez y sin pistas: 3 sobre la semana 13 (una sobre tipos de flujo, licencias o límites, una sobre aprobaciones o conectores y una sobre errores, seguridad o gobierno), 2 de semanas anteriores (una de la semana 12, por ejemplo cuándo corresponde una cadena y cuándo un agente o para qué sirve la aprobación humana, y otra de la semana 10 u 11, por ejemplo idempotencia o la diferencia entre la dirección (URL, *Uniform Resource Locator*) de prueba y la de producción de un webhook) y 1 de aplicación a un caso nuevo que no esté en el apunte. Después entrégame el bloque de bitácora con lo logrado y las brechas que sigan abiertas.
:::

# 13. Bibliografía y recursos para profundizar

Todos los recursos están disponibles en internet y se verificaron el 07-12-2026. La documentación de Microsoft está en inglés, con traducción automática al español en parte de las páginas; se indica el idioma de cada recurso. La ruta mínima basta para la semana; el resto sirve para profundizar o consultar más adelante.

:::ruta-minima RUTA MÍNIMA DE LA SEMANA (UNAS 2 HORAS)
- Microsoft. Introducción a Power Automate y flujos de nube. Documentación de Microsoft Learn. Inglés (con traducción al español). Qué es Power Automate y los tres tipos de flujo de nube. Base del capítulo 2. | https://learn.microsoft.com/en-us/power-automate/getting-started Introducción | https://learn.microsoft.com/en-us/power-automate/overview-cloud Flujos de nube
- Microsoft. Licencias de Power Automate: tipos y preguntas frecuentes, y precios. Inglés. Planes, conectores estándar y premium, y precio de lista. Base del capítulo 2. | https://learn.microsoft.com/en-us/power-platform/admin/power-automate-licensing/types Tipos de licencia | https://learn.microsoft.com/en-us/power-platform/admin/power-automate-licensing/faqs Preguntas frecuentes | https://www.microsoft.com/en-us/power-platform/products/power-automate/pricing Precios
- Microsoft. Aprobaciones: inicio y aprobaciones modernas. Inglés. Tipos de aprobación, Dataverse y dónde responde el aprobador. Base del capítulo 5. | https://learn.microsoft.com/en-us/power-automate/get-started-approvals Inicio de aprobaciones | https://learn.microsoft.com/en-us/power-automate/modern-approvals Aprobaciones modernas
- Microsoft. Manejo de errores y solución de fallos de un flujo. Inglés. Run after, Try y Catch, reintentos, Terminate e historial. Base del capítulo 6. | https://learn.microsoft.com/en-us/power-automate/guidance/coding-guidelines/error-handling Manejo de errores | https://learn.microsoft.com/en-us/power-automate/fix-flow-failures Solución de fallos
- Microsoft. Políticas de datos y cambios importantes de Power Platform. Inglés. Grupos de conectores y retiros de 2026. Base de los capítulos 2 y 7. | https://learn.microsoft.com/en-us/power-platform/admin/dlp-connector-classification Clasificación de conectores | https://learn.microsoft.com/en-us/power-platform/important-changes-coming Cambios importantes
- Microsoft Learn. Automate an approval process in Power Automate. Módulo de 28 minutos. Inglés. Práctica guiada de una aprobación. Capítulo 5. | https://learn.microsoft.com/en-us/training/modules/approvals-power-automate/ Módulo de aprobaciones
:::

:::fuentes POWER AUTOMATE: LICENCIAS, LÍMITES Y CAMBIOS
- Microsoft. Introducción a Power Automate y flujos de nube, en inglés y en español de Chile. Documentación de Microsoft Learn. | Tipos de flujo, nombres del menú y de los tipos. Capítulo 2. Verificado el 07-12-2026. La versión en español es traducción automática en parte. | https://learn.microsoft.com/en-us/power-automate/getting-started | https://learn.microsoft.com/en-us/power-automate/overview-cloud | https://learn.microsoft.com/es-cl/power-automate/getting-started | https://learn.microsoft.com/es-cl/power-automate/overview-cloud
- Microsoft. Flujos de proceso de negocio y flujos de agente de Copilot Studio. Inglés. | Existencia de los flujos de proceso de negocio (solo se confirmó que la página carga) y definición de los flujos de agente. Capítulo 2. Verificado el 07-12-2026. | https://learn.microsoft.com/en-us/power-automate/business-process-flows-overview | https://learn.microsoft.com/en-us/microsoft-copilot-studio/flows-overview
- Microsoft. Licencias de Power Automate: tipos y preguntas frecuentes. Inglés. | Free, Premium, Process, conectores estándar y premium, y derechos de las licencias de Microsoft 365. Capítulo 2. Verificado el 07-12-2026. | https://learn.microsoft.com/en-us/power-platform/admin/power-automate-licensing/types | https://learn.microsoft.com/en-us/power-platform/admin/power-automate-licensing/faqs
- Microsoft. Precios de Power Automate. Inglés. | Precios de lista en dólares; precio en Chile no verificado; prueba de 30 días frente a los 90 días de la documentación de licencias. Capítulo 2. Verificado el 07-12-2026. | https://www.microsoft.com/en-us/power-platform/products/power-automate/pricing
- Microsoft. Límites de solicitudes de Power Platform y límites y configuración de Power Automate. Inglés. | Solicitudes por 24 horas, tope por 5 minutos, recurrencia mínima, apagado a los 90 días, retención de ejecuciones y límites del Apply to each. Capítulos 2, 3 y 6. Verificado el 07-12-2026. | https://learn.microsoft.com/en-us/power-platform/admin/api-request-limits-allocations | https://learn.microsoft.com/en-us/power-automate/limits-and-config
- Microsoft. Programa de Desarrolladores de Microsoft 365, Developer Plan y entornos. Inglés. | Quién puede acceder, cambios del Developer Plan desde el 15-11-2026 y tipos de entorno. Capítulos 2 y 7. Verificado el 07-12-2026. | https://developer.microsoft.com/en-us/microsoft-365/dev-program | https://learn.microsoft.com/en-us/power-apps/maker/developer-plan | https://learn.microsoft.com/en-us/power-platform/admin/environments-overview
- Microsoft. Cambios importantes de Power Platform, créditos de AI Builder, plan de lanzamientos 2026 ola 1 y novedades. Inglés. | App móvil deprecada, retiro de Copilot en el diseñador, Dataverse for Teams y estado de los planes de lanzamiento. Capítulo 2. Verificado el 07-12-2026; la segunda ola no se encontró. | https://learn.microsoft.com/en-us/power-platform/important-changes-coming | https://learn.microsoft.com/en-us/ai-builder/credit-management | https://learn.microsoft.com/en-us/power-platform/release-plan/2026wave1/power-automate/planned-features | https://learn.microsoft.com/en-us/power-automate/whats-new
:::

:::fuentes PIEZAS DE UN FLUJO Y CONECTORES DE MICROSOFT 365
- Microsoft. Expresiones: referencia de funciones del lenguaje de definición de flujos de trabajo y expresiones en condiciones. Inglés. | Nombre oficial del lenguaje, funciones y combinación de comprobaciones. Capítulo 3. Verificado el 07-12-2026; no se halló una página que declare aplicable Power Fx a los flujos de nube. | https://learn.microsoft.com/en-us/azure/logic-apps/workflow-definition-language-functions-reference | https://learn.microsoft.com/en-us/power-automate/use-expressions-in-conditions
- Microsoft. Conectores de Office 365 Outlook, Microsoft Teams y Microsoft Forms. Inglés. | Acciones, desencadenadores y limitaciones de cada conector. Capítulos 3 y 4. Verificado el 07-12-2026; las páginas de conectores muestran una fecha de metadatos de 2024. | https://learn.microsoft.com/en-us/connectors/office365/ | https://learn.microsoft.com/en-us/connectors/teams/ | https://learn.microsoft.com/en-us/connectors/microsoftforms/
- Microsoft. Conectores de SharePoint y Excel Online (Business). Inglés. | Tamaños de archivo, límites de filas y columnas y requisito de tabla con nombre. Capítulo 4. Verificado el 07-12-2026. | https://learn.microsoft.com/en-us/connectors/sharepointonline/ | https://learn.microsoft.com/en-us/connectors/excelonlinebusiness/
- Microsoft. Enviar un mensaje en Teams y tarjetas adaptables. Inglés. | Publicación como Flow bot, tarjetas que esperan respuesta y disponibilidad por entorno. Capítulo 4. Verificado el 07-12-2026. | https://learn.microsoft.com/en-us/power-automate/teams/send-a-message-in-teams | https://learn.microsoft.com/en-us/power-automate/overview-adaptive-cards
:::

:::fuentes APROBACIONES
- Microsoft. Aprobaciones: inicio de aprobaciones, aprobaciones modernas y aprobaciones nativas en Teams, en inglés y en español de Chile. Documentación de Microsoft Learn. | Tipos de aprobación, Dataverse, aprobadores externos, dónde responde el aprobador y caducidad a los 30 días. Capítulo 5. Verificado el 07-12-2026. | https://learn.microsoft.com/en-us/power-automate/get-started-approvals | https://learn.microsoft.com/es-cl/power-automate/get-started-approvals | https://learn.microsoft.com/en-us/power-automate/modern-approvals | https://learn.microsoft.com/en-us/power-automate/teams/native-approvals-in-teams
:::

:::fuentes ERRORES, SEGURIDAD Y GOBIERNO
- Microsoft. Manejo de errores (guía de codificación) y solución de fallos de un flujo. Inglés. | Run after, Try y Catch, reintentos, Terminate, alertas y reenvío. Capítulos 3 y 6. Verificado el 07-12-2026; la retención del historial figura como 28 días en una página y 30 en otra; la referencia de errores documenta el campo Timeout de una acción (duración ISO 8601). | https://learn.microsoft.com/en-us/power-automate/guidance/coding-guidelines/error-handling | https://learn.microsoft.com/en-us/power-automate/fix-flow-failures | https://learn.microsoft.com/en-us/power-automate/error-reference
- Microsoft. Clasificación de conectores en políticas de datos y prevención de pérdida de datos. Inglés. | Grupos Business, Non-Business y Blocked, y efecto de un conector bloqueado. Capítulo 7. Verificado el 07-12-2026; SharePoint no se leyó en la lista de conectores que no se pueden bloquear. | https://learn.microsoft.com/en-us/power-platform/admin/dlp-connector-classification | https://learn.microsoft.com/en-us/power-platform/admin/wp-data-loss-prevention
- Microsoft. Cambiar el dueño de un flujo de nube y flujos huérfanos cuando el dueño deja la organización. Inglés. | Soluciones, transferencia de propiedad y copropietario. Capítulo 7. Verificado el 07-12-2026. | https://learn.microsoft.com/en-us/power-automate/change-cloud-flow-owner | https://learn.microsoft.com/en-us/troubleshoot/power-platform/power-automate/flow-management/manage-orphan-flow-when-owner-leaves-org
- Microsoft. Auditoría de la actividad de usuarios en Power Platform. Inglés. | Registros en Microsoft Purview solo para entornos de producción y retención configurable. Capítulo 7. Verificado el 07-12-2026. | https://learn.microsoft.com/en-us/power-platform/admin/audit-data-user-activity
- Microsoft Security Response Center. Avisos CVE-2026-65818, CVE-2026-77897, CVE-2026-40374 y CVE-2026-59118. Inglés. | Productos, puntajes, fechas y versiones corregidas; CVE-2026-59118 es de Copilot Cowork y no de Power Automate. Capítulo 7. Verificado el 07-12-2026; la lista no es exhaustiva. | https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-65818.json | https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-77897.json | https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-40374.json | https://msrc.microsoft.com/csaf/advisories/2026/msrc_cve-2026-59118.json
:::

:::fuentes CURSOS, CERTIFICACIÓN Y NORMATIVA CHILENA
- Microsoft Learn. Ruta «Automate a business process using Power Automate» y módulos «Get started with Power Automate» y «Build approval flows with Power Automate». Inglés. | Ruta de 7 módulos y 277 minutos, nivel principiante; los dos módulos duran 62 y 44 minutos; prepara el examen PL-100. Complementa los capítulos 2 y 5. Verificado el 07-12-2026. | https://learn.microsoft.com/en-us/training/paths/automate-process-power-automate/ | https://learn.microsoft.com/en-us/training/modules/get-started-flows/ | https://learn.microsoft.com/en-us/training/modules/build-approval-flows/
- Microsoft Learn. Módulo «Automate an approval process in Power Automate» y ruta PL-900 «Explore the fundamentals of Microsoft Power Platform». Inglés. | Módulo de 28 minutos y ruta de 6 módulos y 344 minutos. Capítulos 2 y 5. Verificado el 07-12-2026. | https://learn.microsoft.com/en-us/training/modules/approvals-power-automate/ | https://learn.microsoft.com/en-us/training/paths/pl-900-power-platform-fundamentals/
- Microsoft Learn. Rutas «Integrate SharePoint and Power Automate» y «Build and optimize cloud flows in Power Automate». Inglés. | Rutas de 138 y 159 minutos para profundizar. Verificado el 07-12-2026. | https://learn.microsoft.com/en-us/training/paths/integrate-power-automate/ | https://learn.microsoft.com/en-us/training/paths/build-optimize-cloud-flows-power-automate/
- Microsoft Learn. Certificación Power Platform Fundamentals (examen PL-900). Inglés. | Nivel principiante, 45 minutos, disponible en español entre 12 idiomas; precio por país no verificado para Chile. Verificado el 07-12-2026. | https://learn.microsoft.com/en-us/credentials/certifications/power-platform-fundamentals/
- Biblioteca del Congreso Nacional. Ley 21.719 (publicada el 13-12-2024; vigencia 15-10-2027). Español. | Regula la protección y el tratamiento de datos personales, encargado de tratamiento (art. 15 bis), seguridad y reporte de vulneraciones (art. 14 quinquies y 14 sexies) y transferencia internacional (art. 27). Capítulo 7. Verificado el 07-12-2026. | https://www.bcn.cl/leychile/navegar?idNorma=1209272
- Diario Oficial de la República de Chile. Ley 21.855 (23-11-2026). Español. | Fija el 15 de octubre de 2027 como fecha de entrada en vigencia de la Ley 21.719. Capítulo 7. Verificado el 07-12-2026. | https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf
:::

:::fuentes VIDEOS DE LA SEMANA
- Founderz AI Business School. Power Automate desde CERO: Automatiza tu Trabajo SIN Código. Video. Español. | Introducción a Power Automate; duración y fecha no verificadas. Capítulo 2. Verificado el 07-12-2026 con oEmbed (solo título y canal); audio no escuchado. | https://www.youtube.com/watch?v=yTrKVpcYHuk
- Powercademy. Microsoft Power Automate | FULL COURSE for Beginners [2026]. Video. Inglés. | Curso para principiantes; duración y fecha no verificadas, y la etiqueta [2026] es del título. Capítulo 3. Verificado el 07-12-2026 con oEmbed (solo título y canal); audio no escuchado. | https://www.youtube.com/watch?v=TEYTbsZCrzE
- PowerThings. Cómo crear un flujo de aprobación en Power Automate paso a paso. Video. Español. | Flujo de aprobación; duración y fecha no verificadas, y puede mostrar una interfaz anterior. Capítulo 5. Verificado el 07-12-2026 con oEmbed (solo título y canal); audio no escuchado. | https://www.youtube.com/watch?v=uasYE8OrIbQ
- DaniCCardenas. Como crear flujos de aprobación / aprobaciones en Power Automate. Video. Español. | Aprobaciones; duración y fecha no verificadas. Capítulo 5. Verificado el 07-12-2026 con oEmbed (solo título y canal); audio no escuchado. | https://www.youtube.com/watch?v=cCz2y-RaD1Q
:::

:::fuentes REPASO DE LAS SEMANAS 10 A 12 Y PROGRAMA DEL CURSO
- Make. Manejadores de error, historial del escenario, conexiones y operaciones. Ayuda oficial de Make. Inglés. | Conceptos de la semana 10 que se comparan con Power Automate. Capítulo 9. Verificado el 07-12-2026. | https://help.make.com/error-handlers | https://help.make.com/scenario-history | https://help.make.com/connections | https://help.make.com/operations
- n8n. Manejo de errores, Error Trigger, ejecuciones y nodos Webhook, Manual Trigger, Schedule Trigger y Form Trigger. Documentación de n8n. Inglés. | Conceptos de las semanas 11 y 12 que se comparan con Power Automate. Capítulo 9. Verificado el 07-12-2026. | https://docs.n8n.io/build/flow-logic/handle-errors-gracefully | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.errortrigger | https://docs.n8n.io/build/understand-workflows/understand-executions | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.manualworkflowtrigger | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.scheduletrigger | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.formtrigger
- MDN Web Docs. Métodos HTTP y trabajo con JSON. Documentación de MDN (*Mozilla Developer Network*). Inglés. | Protocolo y formato de datos de la semana 10. Capítulo 9. Verificado el 07-12-2026. | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods | https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON
- n8n. Human in the loop para herramientas. Documentación de n8n. Inglés. | Aprobación humana de la semana 12, que se compara con las aprobaciones de Power Automate. Capítulo 9. Verificado el 07-12-2026. | https://docs.n8n.io/build/integrate-ai/ai-examples/human-in-the-loop-for-tools
- BIG school. Plan de estudios Máster IA. Español. | Plan del máster que sirve de referencia a este programa; los exámenes de bloque, la aprobación con nota 5,0 y el proyecto final con sus tres opciones vienen del programa propio del curso, no de este documento. Capítulo 9. Revisado por el programa el 12-11-2026; verificado el 07-12-2026. | https://thebigschool.com/wp-content/uploads/2025/08/Plan_Estudios_Master_IA_BIG_school.pdf
:::

:::caso id="mision-banco-austral" title="Misión Banco Austral · Desafío 3: Flujo resiliente" download="assets/banco-austral/ficha-3-flujo-resiliente.md"
En Banco Austral, un banco comercial chileno ficticio, las solicitudes de revisión de reclamos pasan por correo y algunas quedan sin respuesta visible para el equipo. Todo el material del ejercicio usa datos sintéticos.

Construye en Power Automate un flujo que reciba el formulario, cree el registro en SharePoint, solicite aprobación, actualice el estado y avise el resultado. Si TI no autoriza el entorno, usa el equivalente en n8n y decláralo. Distingue un rechazo de una falla técnica. Acota los reintentos a fallas transitorias, evita escrituras duplicadas y define quién toma el caso cuando vence el plazo o se agotan los intentos. Registra cada excepción con su identificador y estado.

Para el examen del bloque, muestra una ejecución y evidencia del manejo de errores. Explica cómo seguirías una aprobación que supere 30 días y entrega tu elección de proyecto final con una tabla de valor, factibilidad y riesgo.
:::
