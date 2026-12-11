---
title: "n8n I · Flujos y manejo de errores"
subtitle: "n8n desde cero: nodos, ítems, credenciales, disparadores, webhooks, manejo de errores y seguridad de una instalación propia"
wordTitle: "Apunte de estudio: Automatización II"
date: "07-12-2026"
verifiedDate: "07-12-2026"
info:
  FECHA: "07-12-2026"
  BLOQUE: "Automatización (semanas 10 a 13)"
  LECTURA: "Unos 60 minutos"
  USO: "Estudio previo a la sesión con el tutor"
heroArt:
  file: "hero-n8n.svg"
  width: 920
  height: 512
  alt: "Un disparador conecta con dos nodos de acción. Del primer nodo sale una rama de error, con un reloj y un candado a los lados."
labScripts:
  - labs/s11-items.js
  - labs/s11-webhook.js
  - labs/s11-errores.js
bibliography:
  source: "Fuente: Apunte_Semana11_AutomatizacionII_20261207.docx · Enlaces verificados el 07-12-2026"
  routeTitle: "Ruta mínima de la semana (unas 2 horas)"
  intro: "Recursos verificados en internet el 07-12-2026: documentación oficial de n8n, avisos de seguridad, cursos de la n8n Academy, videos y normas chilenas. La mayoría está en inglés; se indica el idioma de cada uno. La ruta mínima basta para la semana; el resto queda para profundizar."
  sourceSuffix: "Documentación oficial, avisos de seguridad y normativa verificados el 07-12-2026"
---

:::esquema Cómo se conecta
- Disparador autenticado
- Ítems y validación
- Acción con credencial
- Salida de error y aviso
:::

:::caso Banca y gestión de iniciativas
Una solicitud ficticia de Camila Rojas llega al webhook de producción del Banco Andino (ficticio). La planilla de prueba responde con un error pasajero, el flujo reintenta y, si persiste, el ítem sale por la salida de error. El flujo de errores avisa a la analista con el enlace a la ejecución.
:::

:::recordar Para recordar
Un flujo que falla en silencio es peor que no tener flujo. En n8n, la URL de prueba sirve para construir y la de producción para operar; las credenciales y los datos de las ejecuciones son responsabilidad de quien instala.
:::

:::actualizacion id="actualizacion-w11" title="Verificación de fuentes de n8n: versión, instalación, precios y seguridad" dateLabel="Verificación del 07-12-2026"
- Al 07-12-2026 la versión marcada como la última (Latest) es la n8n@3.4.5, con la 3.5.4 como versión previa; también hay versiones 2.50.8 y 1.123.104. Las versiones 3.0 y posteriores no se publican en npm: para la 3.x se usa Docker o la instalación de una línea. | Lanzamientos de n8n en GitHub | https://github.com/n8n-io/n8n/releases
- La documentación de n8n se reorganizó y ahora dice "publicar" donde antes decía "activar"; las rutas antiguas (/hosting/..., /integrations/...) ya no coinciden con las nuevas (/build/..., /deploy/...). | Guardar y publicar flujos, documentación de n8n | https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows
- Los precios cambian: al 07-12-2026 la página muestra Starter a 20 EUR al mes, Pro a 50 EUR y Business a 667 EUR (solo instalación propia), con facturación anual. Revísalos el día que los uses. | Planes y precios de n8n | https://n8n.io/pricing/
- En 2026 se publicaron varios avisos críticos de seguridad; los más recientes de la primera página del listado (octubre y noviembre) eran de gravedad alta o moderada, no críticos. Revisa el listado antes de instalar una versión. | Avisos de seguridad de n8n en GitHub | https://github.com/n8n-io/n8n/security/advisories
:::

:::salto anchor="sim-items-title" label="Lector de ítems y expresiones"
:::salto anchor="sim-webhook-title" label="Configurador de webhook"
:::salto anchor="sim-errores-title" label="Diseñador de manejo de errores"

# 1. Cómo usar este apunte

Esta semana empieza n8n, la segunda herramienta del bloque de Automatización. En la semana 10 armaste un flujo en Make, con APIs (interfaces de programación de aplicaciones), webhooks (avisos automáticos entre sistemas) y JSON (JavaScript Object Notation, un formato de texto para datos); ahora haces el mismo trabajo en n8n, una plataforma que puedes probar en la nube o instalar en tu propio computador. n8n pesa más en la malla porque ocupa dos semanas: esta es la base técnica (nodos, datos, disparadores, credenciales, errores y seguridad) y la semana 12 le suma nodos de inteligencia artificial (IA) y agentes, es decir, modelos que usan herramientas para ejecutar acciones. La lectura toma unos 60 minutos, más tres ejercicios interactivos.

:::aviso VERSIÓN PRELIMINAR
Este apunte se verificó el 07-12-2026 contra páginas vivas. n8n cambia versiones, precios y documentación con frecuencia: antes de citar una cifra, abre la fuente del día.
:::

:::aviso AL TERMINAR LA SEMANA DEBERÍAS PODER
- Explicar de qué piezas se compone un flujo en n8n (nodos, ítems y expresiones) y leer lo que entra y sale de cada nodo.
- Configurar un webhook distinguiendo la URL (dirección web) de prueba de la de producción, con autenticación y el modo de respuesta adecuado.
- Diseñar el manejo de errores de un flujo: reintento, salida de error, flujo de errores y detención deliberada.
- Decidir entre la nube y una instalación propia, y qué obligaciones de seguridad trae la segunda.
- Revisar los riesgos de un flujo y saber qué decidir antes de pasarlo a producción.
:::

:::aviso ANTES DE EMPEZAR
- Instala y automatiza solo en tu computador personal, con datos ficticios y cuentas de prueba. Nunca en el equipo del banco ni con cuentas reales.
- Los casos son ficticios (Banco Andino y la clienta ficticia Camila Rojas). El apunte no enseña a conectar cuentas del banco.
- Las versiones, los precios y las normas citadas son del 07-12-2026 y cambian: abre la fuente del día antes de repetir una cifra.
:::

Esta semana cubre la brecha "n8n desde cero" de tu diagnóstico y aplica lo que viste en la semana 10 sobre APIs, webhooks, HTTP (el protocolo de la web) y JSON. Los ejercicios interactivos son tres: el Lector de ítems y expresiones (sección 3.3), el Configurador de webhook (sección 4.3) y el Diseñador de manejo de errores (sección 6.3).

Tabla 1. Resultado de la semana y cómo comprobarlo

| **Resultado** | **Cómo lo compruebas** |
| --- | --- |
| **Explicar las piezas de un flujo y leer un ítem** | Lector de ítems y expresiones: respuestas correctas, con la explicación a la vista |
| **Configurar un webhook con la URL y la autenticación correctas** | Configurador de webhook: configuración sin hallazgos graves |
| **Diseñar el manejo de errores de un flujo** | Diseñador de manejo de errores: cada falla con el mecanismo que le corresponde |
| **Construir un flujo en n8n con datos ficticios** | Entregable: el flujo recibe un aviso autenticado, valida, escribe o avisa y falla de forma controlada |
| **Revisar los riesgos de una instalación y de un flujo** | Lista de revisión del capítulo 8 completa, con la evidencia guardada en portafolio/semana-11/ |

# 2. Qué es n8n y cómo usarlo

## 2.1 Qué es n8n y qué licencia tiene

n8n es una herramienta de automatización: conecta aplicaciones, mueve y transforma datos y puede sumar funciones de IA. Un flujo (workflow en inglés) es un conjunto de nodos, los pasos individuales, que automatizan un proceso, y empieza cuando ocurre una condición de disparo, según [la documentación de nodos de n8n](https://docs.n8n.io/build/understand-workflows/workflow-components/work-with-nodes). Hasta aquí se parece a un escenario de Make.

La diferencia más visible está en la licencia. n8n se publica con dos licencias, la Sustainable Use License (licencia de uso sostenible, que n8n creó en 2022) y la n8n Enterprise License. Según [la documentación de la licencia](https://docs.n8n.io/n8n-community-license/community-license), ambas siguen el modelo fair-code: el código es visible, pero con límites de uso. La licencia de uso sostenible permite usar, modificar, crear obras derivadas y redistribuir con tres límites: usar o modificar solo para fines internos del negocio o para uso personal no comercial; entregar o distribuir a terceros solo de forma gratuita y sin fines comerciales; y no quitar ni ocultar los avisos de licencia. Para otros usos se firma un acuerdo comercial aparte.

Según [el archivo de licencia del repositorio](https://github.com/n8n-io/n8n/blob/master/LICENSE.md), la licencia de uso sostenible cubre el código del repositorio principal, salvo las ramas distintas de master y los archivos con ".ee." en el nombre, que quedan bajo la Enterprise License. La licencia se pierde si se incumple y no se corrige dentro de los 30 días siguientes al aviso. En lo que revisamos no aparece una regla explícita sobre ofrecer n8n como servicio, pero esta semana no leímos el texto jurídico completo, así que no afirmamos nada al respecto: para un uso comercial, la lectura de la licencia es una consulta a cumplimiento y a asesoría legal, no una decisión tuya.

Hay cinco formas de usar n8n, según [la guía para elegir cómo usarlo](https://docs.n8n.io/choose-how-to-use-n8n):

Tabla 2. Formas de usar n8n (al 07-12-2026)

| **Opción** | **Qué es** | **Para el programa** |
| --- | --- | --- |
| **n8n Cloud** | Servicio administrado por n8n, en los planes Starter, Pro y Enterprise | La forma más simple de partir, con prueba gratuita; tus datos pasan por un tercero |
| **Community (instalación propia)** | Gratis y con casi todas las funciones; la instalas tú | Útil para aprender en tu computador personal; la seguridad y las actualizaciones quedan de tu cargo |
| **Community registrada** | Gratis; al registrar tu correo en Settings > Plan & usage > Unlock se habilitan carpetas, depuración en el editor y datos de ejecución personalizados | Opcional; no cambia la regla de usar solo datos ficticios |
| **Business (instalación propia)** | De pago, con clave de licencia: inicio de sesión único, entornos y proyectos | Es lo que una empresa necesitaría para gobernar el uso (capítulo 9) |
| **Enterprise (instalación propia)** | De pago, con seguridad, escalamiento y gobernanza avanzados | Fuera del alcance de la semana |

No todo está en la edición gratuita. Según [la comparación de ediciones](https://docs.n8n.io/deploy/host-n8n/community-edition-features), son solo de pago las variables personalizadas, los entornos, los secretos externos, el almacenamiento externo de archivos binarios, el envío continuo de registros a otro sistema (streaming de logs), el modo multi-main (varias instancias principales a la vez), los proyectos de equipo, el inicio de sesión único (SSO, por SAML, la norma Security Assertion Markup Language; OIDC, OpenID Connect; o LDAP, un protocolo de directorios corporativos), el compartir flujos y credenciales, y el control de versiones con Git. La Community sí incluye los registros (logging). Guarda esta lista: en el capítulo 9 verás que varias de esas funciones son justo las que un banco pediría para gobernar una herramienta de automatización.

## 2.2 Planes, precios y prueba (al 07-12-2026)

Los precios de n8n cambian, así que lo que sigue es una foto del 07-12-2026 tomada de [la página de precios](https://n8n.io/pricing/); confirma las cifras el día que las uses. La página muestra los valores con facturación anual, en euros (EUR), y ofrece también facturación mensual; el pago anual ahorra un 17 %.

Tabla 3. Planes de n8n según su página de precios (al 07-12-2026)

| **Plan** | **Precio mostrado** | **Dónde corre** | **Ejecuciones al mes** |
| --- | --- | --- | --- |
| **Starter** | 20 EUR al mes | Cloud | 2.500 |
| **Pro** | 50 EUR al mes | Cloud | 10.000 |
| **Business** | 667 EUR al mes | Solo instalación propia (la versión Cloud figura en lista de espera) | 40.000 |
| **Enterprise** | Contactar a ventas | Cloud o instalación propia | Sin dato verificado |
| **Community** | Gratis | Instalación propia, desde GitHub | Sin dato verificado |

El número que más importa en tu cuenta es la ejecución, una corrida completa del flujo. Según [la documentación de ejecuciones](https://docs.n8n.io/build/understand-workflows/understand-executions), solo las ejecuciones de producción cuentan para la cuota del plan; las pruebas manuales que haces en el editor no cuentan. Además, en Starter y Pro los pasos por flujo son ilimitados, de modo que un flujo de 12 pasos que corre 100 veces consume 100 ejecuciones. En Make, en cambio, cada módulo que se ejecuta suma créditos (semana 10), así que el mismo flujo gastaría del orden de 1.200 créditos, menos los pasos que Make no cobra. La comparación sirve para cotizar, no para elegir: esa decisión es más amplia que el precio.

La página de precios agrega que la clave de licencia de los planes Business y Enterprise consulta cada día el servidor de licencias de n8n, y que existe un plan para startups con un 50 % de descuento en Business para empresas de menos de 20 empleados. Ninguno aplica al curso; el primero se anota porque en el capítulo 9 será una pregunta para el área de tecnología.

La prueba gratuita de n8n Cloud dura 14 días, incluye las funciones del plan Pro con un límite de 1.000 ejecuciones y una potencia equivalente a Starter, según [la documentación de la prueba](https://docs.n8n.io/deploy/use-n8n-cloud/start-your-free-trial). También incluye las variables globales, la búsqueda de ejecuciones y 5 días de historial de versiones. Si no pagas, la instancia se elimina; puedes descargar tus flujos hasta 90 días después, y no te cobran ni necesitas cancelar. La página de precios añade que esta prueba permite 5 ejecuciones concurrentes, un tiempo máximo de 180 segundos por ejecución y un proyecto de equipo, y no pide tarjeta. La prueba de Business, en cambio, dura 14 días y sí pide tarjeta, y la de Enterprise no es de autoservicio.

:::nota
Caso ficticio: en el Banco Andino (ficticio), una analista abre la prueba de n8n Cloud con su correo personal para practicar con la clienta ficticia Camila Rojas. Todo lo que envíe quedará en una instancia de un tercero, así que solo usa datos inventados.
:::

## 2.3 Instalación local y versión actual

La alternativa a la nube es instalar n8n en tu computador. Antes, mira qué versión existe. En [la página de lanzamientos](https://github.com/n8n-io/n8n/releases), al 07-12-2026, la versión marcada como la última (Latest) es la n8n@3.4.5, publicada ese mismo día; la 3.5.4 figura como versión previa (pre-release), y también aparecen la 2.50.8, de la rama 2.x, y la 1.123.104, de la rama 1.x. Las etiquetas stable, beta y v2 apuntan a 3.4.5, 3.5.4 y 2.50.8. n8n usa [versionado semántico](https://docs.n8n.io/changelog/release-notes), MAJOR.MINOR.PATCH, donde un cambio de MAJOR (el primer número) puede traer cambios incompatibles que exigen acción tuya. Cuánto tiempo mantiene n8n los parches de cada rama antigua no se verificó: confírmalo antes de quedarte en una versión vieja.

Con npm (el gestor de paquetes de Node.js, un entorno que ejecuta JavaScript fuera del navegador) necesitas una versión de Node.js entre la 20.19 y la 24.x. Según [la guía de instalación con npm](https://docs.n8n.io/hosting/installation/npm/), el comando npx n8n descarga y arranca n8n, que se abre en el puerto 5678 de tu propio equipo (localhost:5678). También puedes instalarlo de forma global con npm install n8n -g, arrancarlo con n8n o n8n start y actualizarlo con npm update -g n8n. Ojo con un cambio importante: las versiones 3.0 y posteriores no se publican en npm, así que esos comandos instalan la última 2.x. Para la 3.x la documentación indica usar su instalación de una línea o Docker.

Con Docker (un programa que ejecuta aplicaciones en contenedores aislados), [la guía de Docker](https://docs.n8n.io/hosting/installation/docker/) usa la imagen n8nio/n8n, publica el puerto con -p 5678:5678 y monta un volumen llamado n8n_data en /home/node/.n8n. La variable GENERIC_TIMEZONE fija la zona horaria de los nodos programados y TZ la del contenedor. Por defecto n8n guarda sus datos en SQLite (una base de datos contenida en un archivo), y esa misma carpeta guarda las claves de cifrado y los registros. La propia página se declara desactualizada y recomienda Docker Compose, un archivo que describe varios contenedores juntos. El puerto lo controla N8N_PORT (5678 por defecto) y N8N_PROTOCOL vale http por defecto, según [las variables de despliegue](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment).

:::aviso REGLA DE LA MALLA
Instala y automatiza solo en tu computador personal, con datos ficticios y cuentas de prueba. Nunca instales n8n en el computador del banco ni lo conectes a cuentas reales o a datos de clientes. Si no quieres cargar con las actualizaciones y la seguridad de una instalación propia (capítulo 7), usa la prueba de n8n Cloud.
:::

**Pregunta de control.** Un flujo de 12 pasos corre 100 veces al mes en producción y lo probaste 30 veces a mano en el editor. ¿Cuántas ejecuciones cuentan para la cuota de un plan de n8n Cloud y cómo se compara eso con Make?

:::pista Solo las ejecuciones de producción cuentan para la cuota del plan, así que las 30 pruebas manuales no se suman: son 100 ejecuciones. En Make, en cambio, cada módulo que se ejecuta suma créditos, de modo que el mismo flujo gastaría del orden de 1.200 créditos. Confirma las cifras de ambos planes en sus páginas oficiales el día que las uses.

# 3. Las piezas de un flujo: nodos, ítems y expresiones

## 3.1 Nodos, disparadores y ejecuciones

Un flujo se arma con nodos. Según [la documentación](https://docs.n8n.io/build/understand-workflows/workflow-components/work-with-nodes), un nodo es el componente individual que dispara el flujo, obtiene, envía o procesa datos, controla el camino o conecta un servicio. Todo flujo de producción necesita al menos un disparador (trigger en inglés), un nodo especial que inicia la ejecución.

Tabla 4. Las piezas de un flujo en n8n

| **Pieza** | **Qué es** | **Ejemplo ficticio** |
| --- | --- | --- |
| **Flujo (workflow)** | Conjunto de nodos conectados que automatizan un proceso | "Solicitudes de línea (ficticio)" |
| **Disparador (trigger)** | Nodo que inicia el flujo ante un evento o una hora | Webhook, Schedule Trigger, Form Trigger, Manual Trigger |
| **Nodo de acción** | Obtiene, envía o transforma datos | Edit Fields, HTTP Request, Code |
| **Nodo de lógica** | Decide el camino que siguen los datos | If, Switch, Merge |
| **Credencial** | Autorización guardada para conectarse a un servicio | Una cuenta personal de prueba |
| **Ejecución** | Una corrida del flujo, con los datos que pasaron por cada nodo | Se revisa en la pestaña Executions |

Cuatro disparadores te bastan esta semana. El [Manual Trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.manualworkflowtrigger) inicia el flujo cuando pulsas Execute Workflow y no se ejecuta solo. El [Schedule Trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.scheduletrigger) corre a intervalos y a horas fijas, como un reloj programable, y exige guardar y publicar el flujo. El [Form Trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.formtrigger) genera una página con un formulario y tiene su URL de prueba y su URL de producción. Y el Webhook ocupa el capítulo 4.

Hay dos maneras de correr un flujo. La ejecución manual la inicias tú con Execute Workflow y no exige publicar. La ejecución de producción la disparan los disparadores, los horarios o la consulta periódica a una aplicación (polling, o sondeo, como en la semana 10) una vez publicado el flujo. [La documentación de ejecuciones](https://docs.n8n.io/build/understand-workflows/understand-executions) explica que cada ejecución guarda la entrada y la salida de cada nodo y que la pestaña Executions existe dentro de cada flujo y también como lista global con filtros. Eso es lo que usarás para depurar.

n8n guarda los cambios solo, entre 1 y 5 segundos después de editar, como borrador. Publicar fija una versión para producción: los webhooks y los formularios pasan a usar sus URL de producción, los horarios empiezan a correr y los eventos de las aplicaciones disparan el flujo, según [la documentación de guardar y publicar](https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows). Esa documentación dice "publicar" donde la interfaz y muchos tutoriales antiguos decían "activar"; si ves un video viejo que habla de activar, corresponde a publicar.

:::figure file="flujo-n8n" alt="Las flechas conectan un disparador con Edit Fields, IF, HTTP Request y la salida. Una lista de ítems con la clave json acompaña el recorrido y una credencial se conecta a HTTP Request." caption="En n8n, los nodos se pasan listas de ítems y puedes enlazar una credencial al nodo que consulta la API."
:::video id="0BzaIm7Fwyo" title="Build your first workflow" duration="Inglés · 15:30" description="audio en inglés según su título y su canal; es un tutorial para armar un primer flujo en n8n. Verificado el 07-12-2026 con oEmbed: título, canal (n8n, el canal oficial) y duración. El audio no se pudo escuchar y no se comprobó qué muestra la pantalla ni si tiene subtítulos en español; no encontré un video en español del canal oficial. Ojo: se publicó el 30-10-2026, pero la interfaz de n8n cambia seguido." inBibliography=true

## 3.2 Ítems: los datos que viajan entre nodos

Entre un nodo y otro viaja un arreglo de ítems (items). Según [la documentación de la estructura de datos](https://docs.n8n.io/build/work-with-data/understand-n8ns-data-structure), cada ítem es un objeto con un campo json, que guarda los datos y al que accedes con $json.campo, y un campo binary opcional para archivos, con los datos en base64 (una forma de escribir bytes como texto) y los atributos mimeType, fileExtension y fileName. Si en la semana 10 aprendiste a leer un [JSON](https://www.rfc-editor.org/rfc/rfc8259.html), esto es lo mismo: el json de un ítem es un objeto, y el conjunto de ítems es una lista de esos objetos.

La regla que evita la mayoría de las confusiones es que un nodo ejecuta su operación una vez por ítem. Si un nodo que escribe en una planilla recibe tres ítems, escribe tres veces; si recibe 50, escribe 50. Por eso una carga masiva puede llenar una planilla, o gastar el límite de una API, sin que el flujo tenga un solo nodo más.

Caso ficticio: el Banco Andino (ficticio) recibe el aviso {"cliente":"Camila Rojas","monto":1500000,"estado":"pendiente"}. Cuando un aviso llega por un Webhook, el ítem que entrega el nodo trae el cuerpo de la petición bajo body y los encabezados bajo headers: la propia documentación lo ejemplifica con $json.body.city y con $('Webhook').item.json.headers.authorization, según [la guía de expresiones](https://docs.n8n.io/build/work-with-data/transform-data/expressions-for-data-transformation). Por eso, para leer el monto, la ruta es $json.body.monto y no $json.monto.

Tabla 5. Cómo leer el aviso ficticio en el ítem del Webhook

| **Expresión** | **Qué entrega** | **Con el aviso ficticio** |
| --- | --- | --- |
| **{{ $json.body.cliente }}** | Un campo del cuerpo de la petición | Camila Rojas |
| **{{ $json.body.monto }}** | Un número del cuerpo de la petición | 1500000 |
| **{{ $json.body.estado }}** | Un texto del cuerpo de la petición | pendiente |
| **{{ $('Webhook').item.json.headers.authorization }}** | Un encabezado leído desde otro nodo | Un secreto: no lo muestres ni lo copies a otro nodo |

Mientras construyes, puedes fijar (pin) la salida de un nodo para reutilizarla en las pruebas manuales sin volver a llamar a la fuente. Según [la documentación de datos fijados](https://docs.n8n.io/build/work-with-data/pin-and-mock-data), solo se pueden fijar nodos con una salida main, no nodos con datos binarios, y sirven solo para desarrollo: no se usan en las ejecuciones de producción. Un dato fijado se queda ahí aunque la fuente cambie, así que desfíjalo antes de dar por bueno el flujo.

## 3.3 Expresiones y nodos de uso diario

Una expresión es un trozo de código entre llaves dobles que n8n evalúa para sacar un valor de los datos, como {{ $json.body.cliente }}. Se usan en los campos de los nodos y también en los campos de las credenciales, según [la guía de expresiones](https://docs.n8n.io/build/work-with-data/transform-data/expressions-for-data-transformation). Según [la referencia de expresiones](https://docs.n8n.io/build/work-with-data/transform-data/expression-reference), las variables que más usarás son $json, atajo de $input.item.json; $("Nodo").first(), .last() y .all(), para leer la salida de otro nodo; $input.all(), .first() y .item, para la entrada; $now, la fecha y la hora en la zona horaria del flujo; $workflow.name, .id y .active; y $execution.id y $execution.mode, que vale test o production y permite saber si disparaste tú el flujo o lo disparó un evento real.

Tabla 6. Nodos de uso diario

| **Nodo** | **Qué hace** | **Uso en el caso ficticio** |
| --- | --- | --- |
| **Edit Fields (Set)** | Fija datos nuevos o sobrescribe los existentes | Quedarse con cliente, monto y estado |
| **If** | Divide el flujo según condiciones | Dejar pasar solo las solicitudes pendientes sobre el umbral |
| **Switch** | Como If, pero con varias salidas (modos Rules y Expression) | Separar las solicitudes por tipo |
| **Merge** | Combina datos de varias ramas cuando todas están disponibles | Unir el resultado de dos consultas |
| **Loop Over Items** | Entrega un lote por vuelta por la salida loop y, al terminar, junta todo por la salida done | Procesar de a poco una lista larga; muchas veces no hace falta, porque los nodos ya procesan listas |
| **HTTP Request** | Llama a cualquier API que siga el estilo REST, sobre HTTP; puedes configurarlo o importar un comando cURL (una herramienta que envía peticiones desde la línea de comandos) | Consultar una API de pruebas |
| **Code** | Ejecuta JavaScript o Python | Un cálculo que los otros nodos no hacen |
| **Wait** | Pausa el flujo, guarda los datos en la base y reanuda por intervalo, hora fija o llamada a un webhook | Esperar una aprobación ficticia |

Cada nodo tiene su página en la documentación: [Edit Fields](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.set), [If](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.if), [Switch](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.switch), [Merge](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.merge), [Loop Over Items](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.splitinbatches), [HTTP Request](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest), [Code](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.code) y [Wait](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.wait). Del nodo Code conviene saber que tiene dos modos, Run Once for All Items (el predeterminado) y Run Once for Each Item. En Python hay dos variantes: Pyodide, la heredada, y el Python nativo con task runners (procesos aparte que ejecutan el código), disponible desde la 1.111.0 y estable en la 2.x, que solo admite _items y _item. En una instalación propia se pueden habilitar módulos externos de npm; en Cloud no. Por su poder, este nodo aparece en varios de los avisos de seguridad del capítulo 7.

Cada nodo tiene además una pestaña Settings con ajustes que cambian su comportamiento. Always Output Data devuelve un ítem vacío si no hay datos (cuidado en un nodo If, donde puede provocar un bucle infinito); Execute Once usa solo el primer ítem; y Retry On Fail y On Error los verás en el capítulo 6. A nivel del flujo, [la configuración del flujo](https://docs.n8n.io/build/manage-workflows/configure-workflow-settings) incluye el orden de ejecución (se recomienda la v1, que termina una rama antes de seguir con la siguiente), el flujo de errores, quién puede llamarlo, la zona horaria, qué ejecuciones se guardan, el tiempo máximo y la redacción de datos. Define la zona horaria: si no hay ninguna, n8n usa la de Nueva York, y un horario pensado para las 8:00 de Chile saldría desfasado.

**Pregunta de control.** Un nodo que escribe en una planilla de prueba recibe, en un solo envío, 50 solicitudes ficticias del Banco Andino que llegaron por un Webhook. ¿Cuántas veces ejecuta su operación y qué expresión leería el monto de cada una?

:::lab id="items" label="Lector de ítems y expresiones"

:::pista Un nodo ejecuta su operación una vez por ítem, así que 50 solicitudes significan 50 ejecuciones de esa operación. Como los datos llegaron por un Webhook, el cuerpo cuelga de body: prueba $json.body.monto y confirma la ruta mirando el ítem de entrada en el editor, o con el Lector del capítulo 3.

# 4. Disparadores y webhooks

## 4.1 El nodo Webhook y sus dos direcciones

En la semana 10 viste que un webhook es una dirección tuya que otro sistema llama cuando tiene un dato nuevo, y que en Make esa dirección era la única barrera. En n8n el disparador es el nodo Webhook. Según [su documentación](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook), acepta los métodos DELETE, GET, HEAD, PATCH, POST y PUT, y su ruta por defecto se genera al azar para evitar choques; puedes cambiarla por una propia, incluso con parámetros del tipo /:variable.

Lo que más confunde al empezar es que el nodo tiene dos direcciones. La URL de prueba se registra cuando pulsas Listen for Test Event (o Execute workflow, si el flujo no está activo) y muestra los datos en el editor. La URL de producción se registra al publicar el flujo y no muestra datos en el editor: las ejecuciones se ven en la pestaña Executions.

Tabla 7. URL de prueba y URL de producción del nodo Webhook

| **Aspecto** | **URL de prueba** | **URL de producción** |
| --- | --- | --- |
| **Cuándo funciona** | Mientras el editor escucha un evento de prueba | Cuando el flujo está publicado |
| **Dónde ves los datos** | En el editor, en vivo | En la pestaña Executions |
| **Para qué sirve** | Construir y depurar | Uso real |
| **Quién debería llamarla** | Tú, desde tu equipo | El sistema emisor |

El error clásico es probar con la URL de prueba, ver que todo funciona y dejar al emisor apuntando a esa misma dirección. Al día siguiente no llega nada, porque esa URL solo escuchaba mientras el editor esperaba un evento. El Form Trigger funciona igual: su URL de producción exige que el flujo esté guardado y publicado, no muestra datos en el editor y los parámetros de consulta solo funcionan en producción, según [su documentación](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.formtrigger).

:::figure file="webhook-prueba-produccion" alt="Una llave acompaña al nodo Webhook, conectado a dos tarjetas. La URL de prueba muestra datos en el editor al pulsar Listen for test event, y la de producción lleva a Executions con el flujo activo." caption="Pulsa Listen for test event para revisar los datos en el editor y consulta Executions cuando uses la URL de producción con el flujo activo."
:::video id="tb9kUgOfHCw" title="Super powers of the Webhook node - Ben Hesseldieck" duration="Inglés · 11:15" description="audio en inglés según su título y su canal; trata del nodo Webhook y, según su título, de sus rutas dinámicas. Verificado el 07-12-2026 con oEmbed: título, canal (n8n, el canal oficial) y duración. El audio no se pudo escuchar y no se comprobó qué muestra la pantalla ni si tiene subtítulos en español; no encontré un video en español del canal oficial. Ojo: es de 2021 y la interfaz pudo haber cambiado; hoy la documentación habla de publicar donde antes decía activar." inBibliography=true

## 4.2 Autenticación y exposición

Un webhook sin protección es una puerta abierta: cualquiera que conozca la dirección puede disparar el flujo. n8n ofrece autenticación Basic, Header, JWT (JSON Web Token, un token firmado), n8n User Auth (OAuth2) o ninguna, según [la documentación del nodo](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook). Recuerda de la semana 10 que Basic solo codifica en Base64 y que sin HTTPS (HTTP con la conexión cifrada) no protege nada; Header exige que el emisor mande un encabezado con un valor secreto. La [lista de verificación de seguridad](https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/security-checklist) de n8n es explícita: exige autenticación en todo webhook que reciba entrada externa.

Además de la autenticación, el nodo trae opciones. IP(s) Allowlist es una lista de direcciones IP (el número que identifica a cada equipo en una red) permitidas: las demás reciben un [403](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403), el código que ya conoces, y vacía deja pasar a todas. Binary Property sirve para recibir archivos, Raw Body entrega el cuerpo sin interpretar, Ignore Bots descarta a los robots y Allowed Origins vale por defecto "\*"; es la opción CORS (intercambio de recursos entre orígenes), la regla del navegador que decide qué sitios web pueden llamar a una dirección. El tamaño máximo del cuerpo es de 16 MB (megabytes); en una instalación propia se cambia con N8N_PAYLOAD_SIZE_MAX.

Algunos emisores, como [GitHub](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries), [Stripe](https://docs.stripe.com/webhooks) y [Slack](https://docs.slack.dev/authentication/verifying-requests-from-slack), firman sus avisos con HMAC (código de autenticación de mensajes con clave; semana 10) para que el receptor compruebe quién llama. Al 07-12-2026, la página del nodo Webhook de n8n no menciona firmas ni HMAC, así que este apunte no enseña cómo validar una firma en n8n: es un tema no verificado. Si algún día tu emisor firma, pregunta al tutor cómo hacerlo con la documentación vigente, antes de inventar una solución con un nodo Code.

Recibir un webhook real desde internet en tu computador exige exponerlo. El túnel que trae n8n (basado en cloudflared, un programa que abre un túnel hacia internet, y que requiere Docker) es solo para desarrollo local, y [la guía de instalación con npm](https://docs.n8n.io/deploy/host-n8n/install-options/install-with-npm) advierte que no es seguro usarlo en producción. La recomendación general es no exponer n8n directamente a Internet. Para este curso no lo expongas: envía tus avisos de prueba desde el mismo computador hacia localhost, con datos ficticios. Recuerda además el vínculo con el capítulo 7: la vulnerabilidad Ni8mare se explotaba por flujos con formularios, y la mitigación temporal fue restringir o desactivar los endpoints públicos (las direcciones donde se reciben peticiones) de webhooks y formularios.

## 4.3 Cómo responde el webhook

El nodo también decide qué contesta al emisor y cuándo, y eso importa porque, como viste en la semana 10, el emisor espera un 2xx rápido ([GitHub](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks) en 10 segundos, [Slack](https://docs.slack.dev/apis/events-api/) en 3) y algunos reintentan si no lo reciben. Según [la documentación del nodo](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook), hay cuatro modos de respuesta, y el código de respuesta se puede configurar.

Tabla 8. Modos de respuesta del nodo Webhook

| **Modo** | **Qué responde** | **Cuándo usarlo** |
| --- | --- | --- |
| **Immediately** | Responde de inmediato con el texto "Workflow got started." | El emisor solo necesita la confirmación y el flujo es largo |
| **When Last Node Finishes** | Responde al terminar el último nodo: todas las entradas, la primera como JSON, la primera como binario o sin cuerpo | El emisor espera el resultado y el flujo es corto |
| **Using 'Respond to Webhook' Node** | Responde desde un nodo específico, en el punto del flujo que elijas | Responder según una decisión del flujo, por ejemplo con otro código si falta un dato |
| **Streaming** | Envía la respuesta por partes; requiere nodos con soporte de streaming, como el nodo de agente de IA | Solo en la semana 12 |

Si respondes al final y el flujo tarda, algunos emisores agotan su espera y reenvían el aviso, y entonces tu flujo procesa dos veces lo mismo. Por eso, en el entregable, responde de inmediato o con Respond to Webhook y registra el identificador del evento ya procesado, como en la semana 10 (idempotencia, definida en el [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods) (Request for Comments, "solicitud de comentarios"), un documento técnico de la IETF, el organismo que estandariza internet: repetir la petición deja el mismo efecto que hacerla una vez).

:::nota
Caso ficticio: el sistema de solicitudes del Banco Andino (ficticio) envía el aviso de Camila Rojas y espera un 200 en pocos segundos. Si tu flujo escribe en una planilla lenta y respondes al final, el emisor puede reintentar y duplicar la fila. Con respuesta inmediata y un identificador de evento registrado, el duplicado se detecta y se omite.
:::

**Pregunta de control.** Probaste tu flujo con la URL de prueba y funcionó. Lo publicas, pero el sistema emisor sigue enviando a esa misma URL y al día siguiente no llega nada. ¿Qué pasó y qué más configurarías para que la URL de producción no quede abierta a cualquiera?

:::lab id="webhook" label="Configurador de webhook"

:::pista La URL de prueba solo escucha mientras el editor espera un evento de prueba; el emisor debe apuntar a la URL de producción, que se registra al publicar el flujo. Para que no quede abierta, agrega autenticación (por ejemplo, por encabezado) y revisa en la pestaña Executions, no en el editor, que la ejecución llegó.

# 5. Credenciales

## 5.1 Qué es una credencial y cómo se crea

Una credencial es la autorización guardada que permite que un flujo actúe en tu nombre en otro servicio. Importa tanto como el flujo mismo: quien use una credencial actúa con los permisos de esa cuenta, igual que con una conexión de Make (semana 10), y los riesgos de autenticación rota y de consumo sin límites del [listado de OWASP (Open Worldwide Application Security Project, una organización de seguridad web) para APIs](https://api-security.owasp.org/editions/2023/en/0x11-t10) valen igual aquí. Según [la documentación de credenciales](https://docs.n8n.io/build/understand-workflows/create-and-edit-credentials), se crean desde el botón Create, desde la página Overview o la de un proyecto, o desde el desplegable de credenciales dentro de un nodo, y al guardarlas n8n las prueba. La documentación recomienda un nombre que diga el servicio, el tipo y el propósito, por ejemplo "Planilla de prueba, cuenta personal, solo escribir".

El nodo HTTP Request tiene un resguardo útil: Allowed HTTP Request Domains limita a qué dominios se puede enviar una credencial (a todos, a una lista o a ninguno), de modo que no viaje a una dirección que no corresponde. En OAuth, en Cloud Enterprise y en Enterprise de instalación propia, puedes elegir entre una credencial fija (Fixed, igual para todos) o por usuario final (End-user). Cómo funciona paso a paso una conexión OAuth2 en n8n (la dirección de retorno y el refresco del token) no se verificó esta semana; de OAuth 2.0 en general, repasa la semana 10.

Tabla 9. Los mecanismos de autenticación de la semana 10, en n8n

| **Mecanismo** | **Cómo viaja** | **Cuidado** |
| --- | --- | --- |
| **Clave de API** | En un encabezado; identifica a la aplicación, no a los usuarios | Nunca en la URL; no basta para recursos críticos |
| **Token Bearer** | En Authorization: Bearer, sobre TLS (Transport Layer Security, el cifrado de la conexión) | Quien lo posee lo usa; debe durar poco |
| **Basic** | Usuario y contraseña codificados en Base64 | Es reversible: solo con HTTPS |
| **OAuth 2.0** | Un token de acceso limitado, sin entregar tu contraseña | En n8n se elige credencial Fixed o End-user en los planes que lo ofrecen |
| **JWT** | Un token firmado que el nodo Webhook admite como autenticación | No se profundiza esta semana |

## 5.2 Cifrado y respaldo de la clave

n8n no guarda las credenciales en texto plano. Según [la documentación de la clave de cifrado](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/set-a-custom-encryption-key), en el primer arranque genera una clave aleatoria, la guarda en la carpeta ~/.n8n y cifra con ella las credenciales antes de grabarlas en la base de datos. Puedes fijar tu propia clave con la variable N8N_ENCRYPTION_KEY. La documentación sugiere una clave fuerte (por ejemplo, la que produce openssl rand -hex 32), la misma en todos los procesos de una instalación, una distinta por entorno y un respaldo guardado en otro lugar, porque si la pierdes no podrás descifrar las credenciales. Tampoco conviene cambiarla en una base existente: n8n no arranca. Para cambiarla hay un procedimiento de rotación de claves.

En tu computador personal esto se traduce en dos hábitos. Primero, la carpeta .n8n (o el volumen n8n_data, si usas Docker) contiene la base de datos y las claves: trátala como un secreto y no la subas a una nube compartida. Segundo, si quieres respaldarla para no reconstruir tus credenciales, guarda ese respaldo en un lugar privado. Si algún día pierdes la clave, tendrás que volver a crear las credenciales.

## 5.3 Qué se exporta y qué no

Para mostrar un flujo al tutor o guardarlo en tu portafolio lo exportarás como JSON. Según [la documentación de exportación e importación](https://docs.n8n.io/build/manage-workflows/export-and-import), el JSON incluye los nombres y los identificadores (ID) de las credenciales, pero no los secretos. La trampa está en otro lado: un nodo HTTP Request que importaste desde un comando cURL puede traer cabeceras de autenticación escritas dentro del nodo, y esas sí viajan en el archivo. Límpialas antes de compartir.

Por línea de comandos, n8n export:credentials exporta las credenciales cifradas por defecto; la opción --decrypted las entrega en texto plano, según [la guía de la interfaz de línea de comandos](https://docs.n8n.io/deploy/host-n8n/configure-n8n/use-the-command-line). Nunca la uses con credenciales reales ni guardes ese archivo. Compartir flujos y credenciales entre usuarios es una función de pago, según la comparación de ediciones del capítulo 2.

El principio que ordena todo esto es el mínimo privilegio (semana 10, definido por el [NIST](https://csrc.nist.gov/glossary/term/least_privilege), el Instituto Nacional de Estándares y Tecnología de Estados Unidos): cada usuario o proceso recibe solo el acceso que su tarea necesita. En la práctica: una credencial por servicio y propósito, con los permisos justos, que revocas cuando termina el ejercicio. La [guía de OWASP sobre secretos](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) agrega que los secretos se centralizan, se rotan y no se escriben en el código ni en los registros.

:::nota
Caso ficticio: en el Banco Andino (ficticio), una analista exporta su flujo de prueba y lo manda por correo para que lo revisen. El archivo no lleva el secreto de la planilla, pero sí un encabezado Authorization: Bearer que quedó pegado cuando importó un comando cURL. Corresponde reemplazar ese token, revocarlo y exportar de nuevo el flujo limpio.
:::

**Pregunta de control.** Exportas tu flujo para mostrarlo al tutor. ¿Qué viaja dentro del JSON y qué debes revisar antes de compartirlo, sobre todo si construiste un nodo HTTP Request pegando un comando cURL?

:::pista El JSON exportado incluye los nombres y los ID de las credenciales, pero no los secretos. Un nodo HTTP Request importado desde cURL, en cambio, puede traer cabeceras de autenticación escritas en el propio nodo: revísalos, reemplaza o revoca esos valores y exporta de nuevo antes de compartir.

# 6. Manejo de errores

## 6.1 Reintentos y qué hacer cuando un nodo falla

Un flujo en producción va a fallar: una API caída, un dato con formato inesperado, una credencial vencida. La pregunta no es si falla, sino qué pasa cuando falla y quién se entera. n8n ofrece seis herramientas, de lo más local a lo más global, que resume la tabla siguiente según [la documentación de manejo de errores](https://docs.n8n.io/build/flow-logic/handle-errors-gracefully) y [la de nodos](https://docs.n8n.io/build/understand-workflows/workflow-components/work-with-nodes).

Tabla 10. Herramientas de n8n para manejar errores

| **Herramienta** | **Qué hace** | **Cuándo usarla** |
| --- | --- | --- |
| **Retry On Fail (en el nodo)** | Reintenta el nodo; se configuran Max Tries y Wait Between Tries, en milisegundos | Fallas pasajeras, como una API saturada (códigos 429 o 503) |
| **On Error: Stop Workflow** | Detiene todo el flujo | Cuando seguir con datos malos es peor que parar |
| **On Error: Continue** | Sigue con los últimos datos válidos | Pasos opcionales |
| **On Error: Continue (using error output)** | Envía la información del error por una salida aparte, hacia el nodo siguiente | Registrar el ítem fallido y seguir con los demás |
| **Error workflow + Error Trigger** | Un flujo aparte que se ejecuta cuando otro falla | Avisarte por correo o mensaje |
| **Stop and Error** | Provoca un fallo deliberado donde tú decidas | Detener si un dato obligatorio viene vacío |

Reintentar tiene límites. Según [la guía sobre límites de tasa](https://docs.n8n.io/integrations/builtin/handle-rate-limits), Retry On Fail admite como máximo cinco intentos y hasta 5.000 milisegundos entre ellos, y el nodo HTTP Request no respeta de forma automática el encabezado [Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After) que viste en la semana 10. Para esperas más largas, la documentación propone combinar Loop Over Items con Wait. Una propuesta de cambio (pull request) para subir esos límites a 1.000 intentos y 10 horas, la [número 39667](https://github.com/n8n-io/n8n/pull/39667), aparece cerrada sin fusionar al 07-12-2026, así que no cuentes con ella.

Para fallas transitorias repetidas, usa espera exponencial con variación aleatoria (*backoff* con *jitter*). Aumenta el intervalo con cada intento hasta un tope y elige una espera aleatoria dentro de ese rango para que las ejecuciones no reintenten al mismo tiempo. Si el servidor indica `Retry-After`, respeta ese mínimo. En n8n puedes calcular la espera y aplicarla con Wait en una rama de reintentos acotada.

Reintentar solo sirve si el error es pasajero. Si falta un campo en el aviso de Camila Rojas, reintentar con los mismos datos fallará igual. Y si lo que reintentas es un POST, recuerda la idempotencia de la semana 10 ([RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods)): reutiliza el identificador del evento como clave y comprueba si el primer intento alcanzó a guardar el registro. Usa un destino que impida crear dos registros con la misma clave.

:::figure file="errores-n8n" alt="El nodo puede reintentar y tiene una salida normal y otra de error. La rama de error pasa por Stop and Error, y un flujo separado empieza con Error Trigger y envía un aviso." caption="Puedes reintentar el nodo y, si la ejecución termina en fallo, hacer que un flujo de errores configurado envíe un aviso."

## 6.2 Flujo de errores y Stop and Error

Un flujo de errores (error workflow) es un flujo aparte que n8n ejecuta cuando falla otro. Según [la documentación](https://docs.n8n.io/build/flow-logic/handle-errors-gracefully), lo eliges en Options > Settings > Error workflow del flujo que quieres vigilar. Debe empezar con un nodo Error Trigger, y un mismo flujo de errores puede servir a varios flujos.

El [Error Trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.errortrigger) tiene tres reglas que se olvidan. Solo se activa con fallos de ejecuciones automáticas de producción: las pruebas manuales no lo disparan. El flujo que lo contiene debe estar publicado. Y si un flujo contiene un Error Trigger, se usa a sí mismo como flujo de errores por defecto. Los datos que recibe son execution (el ID, la URL, el mensaje, el stack trace, que es la traza de llamadas hasta el fallo, el último nodo y el modo; retryOf aparece solo si fue un reintento), workflow (ID y nombre) y trigger, en lugar de execution, si falla el disparador principal.

Stop and Error es el complemento: provoca un fallo a propósito en el punto que elijas, dispara el flujo de errores y permite un mensaje propio hacia el Error Trigger. Úsalo cuando los datos llegan, pero no sirven: un monto vacío, un estado desconocido. Es mejor un fallo claro y avisado que una fila a medias en una planilla.

Qué queda guardado también se decide. Según [las variables de ejecuciones](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/executions), las ejecuciones fallidas se guardan según EXECUTIONS_DATA_SAVE_ON_ERROR (por defecto all) y el ajuste Save failed production executions, y las revisas en Executions. Para las ejecuciones que se cuelgan, el flujo tiene el ajuste Timeout Workflow (en Cloud hay un máximo). En una instalación propia, EXECUTIONS_TIMEOUT vale -1 por defecto, es decir, sin límite, y EXECUTIONS_TIMEOUT_MAX, el máximo que se puede fijar, vale 3.600 segundos.

:::video id="c1sIl4_wCVQ" title="How to set up an error workflow in n8n" duration="Inglés · 3:59" description="audio en inglés según su título y su canal; muestra cómo configurar un flujo de errores. Verificado el 07-12-2026 con oEmbed: título, canal (n8n, el canal oficial) y duración. El audio no se pudo escuchar y no se comprobó qué muestra la pantalla ni si tiene subtítulos en español; no encontré un video en español del canal oficial. Ojo: es de 2022 y la interfaz pudo haber cambiado." inBibliography=true

## 6.3 Cómo combinar las herramientas en un diseño

:::aviso REGLA DE DISEÑO
Todo flujo del programa tiene al menos: reintento en los nodos que llaman a APIs, una salida de error para los ítems que fallan y un flujo de errores que te avise. Un flujo que falla en silencio es peor que no tener flujo.
:::

El orden importa. Primero valida lo que llega: un If, o un Stop and Error si falta un dato obligatorio. Después protege las llamadas externas con Retry On Fail. Los ítems que aun así fallan salen por Continue (using error output), para registrarlos sin frenar a los demás. Y por encima de todo, un flujo de errores que te avise, recordando que solo corre en producción.

Si se agotan los intentos o queda incierto si se guardó el registro, deja el caso pendiente de revisión humana (*human-in-the-loop*). Entrega el identificador del evento, el último error y el resultado de la verificación en destino. La persona responsable decide si corrige, reanuda con el mismo identificador o cierra el caso.

:::nota
Caso ficticio: en el Banco Andino (ficticio) llega una carga de 40 solicitudes. Dos vienen sin monto: reintentar no las arregla, así que el If las desvía a una rama que las registra aparte. En tres, la planilla de prueba responde 503: son fallas pasajeras, y el nodo reintenta hasta tres veces con 2.000 milisegundos entre intentos. Si persisten, salen por la salida de error y el flujo de errores avisa a la analista.
:::

El Diseñador de manejo de errores, que sigue a continuación, te pide justo esto: para cada falla de un flujo ficticio, elegir la herramienta que corresponde y ver el resultado.

**Pregunta de control.** En el flujo de solicitudes del Banco Andino (ficticio), llega una solicitud de Camila Rojas sin monto y, otro día, la planilla de destino no responde. ¿Qué mecanismo usarías en cada situación y cómo te enteras de que ocurrieron?

:::lab id="errores" label="Diseñador de manejo de errores"

:::pista Un monto vacío es un error de contenido: reintentar no lo arregla, conviene validarlo y desviarlo o provocar un fallo con Stop and Error. Una planilla que no responde es una falla pasajera: Retry On Fail (hasta cinco intentos) y, si persiste, un flujo de errores con Error Trigger que te avise; recuerda que solo corre con ejecuciones de producción.

# 7. Seguridad de una instalación propia

## 7.1 Vulnerabilidades críticas de 2026

Instalar n8n en tu computador te da control, pero también te hace responsable de mantenerlo seguro. En 2026 se publicaron varias vulnerabilidades críticas. Cada una tiene un CVE (Common Vulnerabilities and Exposures), un identificador público del tipo CVE-2026-21858, y un puntaje CVSS (Common Vulnerability Scoring System), de 0 a 10. n8n adoptó CVSS 4.0 como puntaje principal; sus avisos traen además un vector de la versión 3.1 por compatibilidad, según [el aviso de CVE-2026-25049](https://github.com/advisories/GHSA-6cqr-8cfr-67f8). La tabla resume seis casos, consultados en la base de avisos de GitHub el 07-12-2026. RCE significa ejecución remota de código: que alguien logre correr comandos en la máquina afectada.

Tabla 11. Vulnerabilidades críticas de n8n (consulta del 07-12-2026)

| **Vulnerabilidad y puntaje** | **Qué permitía** | **Versiones afectadas** | **Corregido en** |
| --- | --- | --- | --- |
| **Ni8mare, CVE-2026-21858 (10,0)** | Acceso a archivos del servidor mediante flujos con formularios; un flujo vulnerable podía dar acceso a un atacante remoto sin autenticar | Desde 1.65.0 y antes de 1.121.0 | 1.121.0 |
| **N8scape, CVE-2025-68668 (9,9)** | Escape del aislamiento del nodo Code en Python (Pyodide): quien crea o modifica flujos ejecuta comandos en el servidor con los privilegios de n8n | Desde 1.0.0 y antes de 2.0.0 | 2.0.0 |
| **CVE-2026-25049 (9,4)** | Escape de expresiones: un usuario autenticado que crea o modifica flujos puede ejecutar comandos del sistema; sigue a CVE-2025-68613 | Antes de 1.123.17, y desde 2.0.0 hasta antes de 2.5.2 | 1.123.17 y 2.5.2 |
| **CVE-2025-68613 (9,9)** | RCE por inyección de expresiones | Desde 0.211.0 y antes de 1.120.4 | 1.120.4 |
| **CVE-2026-21877 (9,9)** | RCE por escritura arbitraria de archivos | Desde 0.123.0 y antes de 1.121.3 | 1.121.3 |
| **CVE-2026-42231 (10,0)** | Contaminación de prototipo en el procesador de XML (un formato de texto con etiquetas) del webhook, que encadenada con el nodo Git permite RCE | Antes de 1.123.32; desde 2.17.0 hasta antes de 2.17.4; desde 2.18.0 hasta antes de 2.18.1 | 1.123.32, 2.17.4 y 2.18.1 |

Los detalles salen de los avisos de GitHub: [Ni8mare](https://github.com/advisories/GHSA-v4pr-fm98-w9pg), [N8scape](https://github.com/advisories/GHSA-62r4-hw23-cc8v), [CVE-2026-25049](https://github.com/advisories/GHSA-6cqr-8cfr-67f8) y [CVE-2026-42231](https://github.com/advisories/GHSA-q5f4-99jv-pgg5). Sobre Ni8mare, el aviso recomienda actualizar a la 1.121.0 o posterior y dice que no hay soluciones alternativas oficiales; como mitigación temporal sugiere restringir o desactivar los endpoints públicos de webhooks y formularios. Para N8scape propone actualizar a la 2.0.0, excluir el nodo Code con NODES_EXCLUDE, desactivar Python con N8N_PYTHON_ENABLED=false o usar el Python nativo con task runners, que es el modo por defecto desde la 2.0.0. En CVE-2026-25049 y CVE-2026-42231, además de actualizar, pide limitar la edición de flujos a usuarios de confianza.

[Rapid7](https://www.rapid7.com/blog/post/etr-ni8mare-n8scape-flaws-multiple-critical-vulnerabilities-affecting-n8n/), en un informe de enero de 2026, bautizó Ni8mare a CVE-2026-21858 (publicada el 7-01-2026) y N8scape a CVE-2025-68668 (publicada el 26-12-2025), y resumió también CVE-2026-21877, CVE-2025-68613 y CVE-2025-68697 (5,4; lectura y escritura de archivos del servidor en el modo antiguo de JavaScript, sin task runner). Informa que existen pruebas de concepto públicas para Ni8mare y para CVE-2025-68613, y recomienda actualizar de inmediato a la 1.121.0 o posterior.

Hay más avisos críticos en 2026: por ejemplo CVE-2026-1470 (9,9; antes de 1.123.17), CVE-2026-25115 (9,9; escape del aislamiento de Python; antes de 2.4.8), CVE-2026-33660 y CVE-2026-33696 (9,9; solo la 2.14.0, corregidos en la 2.14.1), CVE-2026-42232 (9,9; la 2.18.0, corregido en la 2.18.1) y CVE-2026-44789 y CVE-2026-44791 (9,9; antes de 1.123.43, de mayo de 2026). La lista completa está en [el listado de avisos de n8n](https://github.com/n8n-io/n8n/security/advisories); en su primera página, que muestra los más recientes (octubre y noviembre de 2026), no había críticos, solo de gravedad alta y moderada. Antes de instalar una versión, busca ahí si tiene avisos pendientes. Dos límites de esta consulta: no se pudo leer el detalle en la National Vulnerability Database (NVD), la base de vulnerabilidades del gobierno de Estados Unidos, y la alerta de la agencia de ciberseguridad de Singapur respondió 403, por lo que este apunte no la usa; el puntaje de Ni8mare se confirma en GitHub y en Rapid7. Tampoco se verificó cuánto tiempo mantiene n8n los parches de cada rama, aunque en los avisos se ven correcciones simultáneas en varias.

## 7.2 Endurecimiento: lo que pide la documentación

La sección [Securing n8n](https://docs.n8n.io/deploy/host-n8n/configure-n8n/security) reúne el endurecimiento: preparar la instalación para producción, SSL (el cifrado de la conexión), inicio de sesión único y doble factor, rotación de las claves de cifrado, bloqueo de nodos, desactivar la API pública, protección contra SSRF (Server-Side Request Forgery, que engaña al servidor para que haga peticiones a destinos internos), aislamiento del nodo Code, ocultar datos de ejecución y desactivar la telemetría. Su [lista de verificación para producción](https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/security-checklist) pide, entre otras cosas, una N8N_ENCRYPTION_KEY fuerte; SSO y doble factor (2FA); una duración de sesión acotada con N8N_USER_MANAGEMENT_JWT_DURATION_HOURS; TLS (Transport Layer Security) 1.2 o superior en un proxy inverso (un servidor intermedio que recibe las conexiones en lugar de n8n), con N8N_PROXY_HOPS y N8N_EDITOR_BASE_URL; no exponer n8n directamente a Internet; limitar los puertos y la salida con protección SSRF; bloquear con NODES_EXCLUDE los nodos con acceso al servidor; exigir autenticación en los webhooks; desactivar la telemetría y las plantillas si la política lo pide; ajustar la retención de datos de ejecución; separar los entornos de desarrollo y producción; hacer auditorías de seguridad y respaldos probados.

Tabla 12. Variables de seguridad y su valor por defecto

| **Variable** | **Por defecto** | **Qué controla** |
| --- | --- | --- |
| **N8N_BLOCK_ENV_ACCESS_IN_NODE** | true | Bloquea el acceso a las variables de entorno desde expresiones y el nodo Code; solo se permite si vale exactamente false |
| **N8N_BLOCK_FILE_ACCESS_TO_N8N_FILES** | true | Impide que los nodos lean los archivos internos de n8n |
| **N8N_RESTRICT_FILE_ACCESS_TO** | Vacío | Limita el acceso a archivos a los directorios que listes, separados por punto y coma |
| **N8N_SECURE_COOKIE** | true | Marca segura de la cookie de sesión |
| **N8N_SAMESITE_COOKIE** | lax | Regla SameSite de la cookie de sesión |
| **NODES_EXCLUDE** | Execute Command y Local File Trigger | Nodos bloqueados; si lo fijas, reemplaza la lista por defecto |

Los valores salen de [las variables de seguridad](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security) y [las variables de nodos](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes). Hay una discrepancia: la lista de verificación habla además de SSH (Secure Shell, acceso remoto a un equipo) y de los nodos que leen y escriben archivos del disco como candidatos a bloquear, sin dar una lista por defecto. Para este apunte, solo Execute Command y Local File Trigger figuran como bloqueados por defecto; revisa qué pasa en la versión que instales.

Los task runners ejecutan el JavaScript y el Python del nodo Code. Según [la documentación](https://docs.n8n.io/deploy/host-n8n/configure-n8n/set-up-task-runners), son la única capa de aislamiento entre el código de un usuario y n8n: sin ellos, o en modo interno, quien pueda editar flujos podría leer la base de datos, la clave de cifrado, las credenciales y las variables de entorno. El modo interno está deprecado (en retirada) desde n8n 3.0; la tabla de [variables de task runners](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/task-runners) todavía muestra internal como valor por defecto de N8N_RUNNERS_MODE, algo que podría haber cambiado en la 3.x y no se verificó. En producción, [la guía de endurecimiento](https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/harden-task-runners) recomienda el modo externo (un proceso aparte, o sidecar) con una imagen -distroless (mínima, sin herramientas de más), un usuario sin privilegios (nobody, con los identificadores de usuario y de grupo, UID y GID, 65532), el sistema de archivos raíz de solo lectura y un perfil de AppArmor (un módulo de seguridad de Linux).

Dos funciones más. La telemetría anónima viene activa por defecto en las instalaciones propias: se envían eventos al ocurrir y, cada seis horas, un conteo de ejecuciones. Para apagarla, [la guía de telemetría](https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/control-telemetry) indica N8N_DIAGNOSTICS_ENABLED=false (que además desactiva Ask AI en el nodo Code) y N8N_VERSION_NOTIFICATIONS_ENABLED=false; para aislar del todo, [la guía para aislar n8n](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/isolate-n8n) suma N8N_TEMPLATES_ENABLED=false. Y para revisar una instalación existe la auditoría de seguridad: el comando n8n audit, la ruta POST /audit de la API (como propietario) o el nodo n8n, con Audit > Generate, según [la documentación de auditorías](https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/run-security-audits).

:::nota
En tu computador personal esto se resume en cuatro reglas: mantén n8n actualizado, déjalo accesible solo desde tu propio equipo, no uses el túnel ni abras el puerto a internet, y apágalo cuando no lo uses.
:::

## 7.3 Datos que quedan en las ejecuciones

Cada ejecución guarda la entrada y la salida de los nodos. En n8n con instalación propia, eso significa que los datos de Camila Rojas (si fueran reales) quedarían en tu base de datos, no en la de un tercero. En Make (semana 10) el dato quedaba en la cola y el historial durante un tiempo que dependía del plan; aquí lo defines tú, y por eso también eres tú quien responde. Según [las variables de ejecuciones](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/executions), esto es lo que ocurre por defecto:

Tabla 13. Retención de datos de ejecución, valores por defecto

| **Variable** | **Por defecto** | **Qué hace** |
| --- | --- | --- |
| **EXECUTIONS_DATA_PRUNE** | true | Borra los datos antiguos de ejecuciones |
| **EXECUTIONS_DATA_MAX_AGE** | 336 horas (14 días) | Antigüedad máxima de los datos guardados |
| **EXECUTIONS_DATA_PRUNE_MAX_COUNT** | 10.000 (0 significa sin tope) | Cantidad máxima de ejecuciones guardadas |
| **EXECUTIONS_DATA_SAVE_ON_ERROR y EXECUTIONS_DATA_SAVE_ON_SUCCESS** | all | Qué ejecuciones se guardan; none para no guardar |
| **EXECUTIONS_DATA_SAVE_MANUAL_EXECUTIONS** | true | Guarda también las ejecuciones manuales |

Existe además la redacción de datos de ejecución, que oculta la entrada y la salida de los nodos conservando los metadatos. Según [su documentación](https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/redact-execution-data), está disponible en Enterprise (Cloud y de instalación propia), se configura por flujo desde la versión 2.16.0 y es obligatoria a nivel de instancia desde la 2.26.0. La propia documentación la plantea para datos personales y cumplimiento (menciona el GDPR, el reglamento europeo de protección de datos, y SOC 2, un informe de controles de seguridad). Como el curso usa solo datos ficticios, aquí basta con saber que existe y que es de pago.

**Pregunta de control.** Tu instalación de n8n corre una versión anterior a la 1.121.0 y tiene un formulario o un webhook alcanzable desde internet. ¿Qué vulnerabilidad te afectaría, qué harías primero y qué mitigación temporal indica el aviso?

:::pista Ni8mare (CVE-2026-21858, CVSS 10,0) afecta desde la 1.65.0 hasta antes de la 1.121.0 y se corrige actualizando. El aviso no ofrece soluciones alternativas oficiales; como mitigación temporal, restringe o desactiva los endpoints públicos de webhooks y formularios. Además, no expongas n8n directamente a Internet.

# 8. El entregable: un flujo en n8n con datos ficticios y su revisión de riesgos

## 8.1 El caso ficticio

El entregable es un flujo en n8n, construido en tu computador personal con datos inventados, que recibe un aviso por un webhook autenticado, valida y transforma los datos, escribe en una planilla de prueba o avisa a tu propia cuenta, y maneja los errores por completo: reintento, salida de error y un flujo de errores que te avise. Nunca lo construyas en el equipo del banco ni con cuentas reales. Este apunte no da pasos para conectar cuentas reales.

El caso es el de la semana 10 con otra herramienta: el Banco Andino (ficticio) recibe avisos de solicitudes de aumento de línea. Cada aviso llega a un webhook con el nombre de la clienta (la ficticia Camila Rojas), el monto pedido y el estado. Tu flujo deja pasar solo las solicitudes pendientes sobre un umbral que defines y escribe una fila de prueba o avisa a tu cuenta personal. Un aviso de ejemplo: {"cliente": "Camila Rojas", "monto": 1500000, "estado": "pendiente"}.

## 8.2 Diseño y paso a paso

Tabla 14. Diseño del flujo del entregable

| **Paso** | **Nodo** | **Qué hace en el caso** |
| --- | --- | --- |
| **1** | Webhook (POST, ruta propia, autenticación Header, respuesta inmediata) | Recibe el aviso |
| **2** | Edit Fields | Toma cliente, monto y estado con expresiones del ítem |
| **3** | If | Deja pasar las pendientes sobre el umbral; la otra rama registra el motivo |
| **4** | Destino: planilla personal de prueba, o un servicio de pruebas con HTTP Request | Escribe la fila de prueba, con Retry On Fail |
| **5** | Salida de error | Registra el ítem que falla y deja seguir a los demás |
| **6** | Flujo de errores con Error Trigger | Te avisa en tu cuenta de prueba cuando falla una ejecución de producción |

Sigue estos pasos en orden y anota qué ves en cada uno:

1. Prepara el entorno: elige la prueba de n8n Cloud o una instalación local (capítulo 2) y anota la versión que tienes.
2. Crea el flujo con un nombre que diga su propósito, por ejemplo "Solicitudes de línea (ficticio)".
3. Agrega el nodo Webhook: método POST, una ruta propia, autenticación por encabezado con una credencial que creas tú y respuesta inmediata.
4. Pulsa Listen for Test Event y envía el aviso de ejemplo desde tu propio equipo a la URL de prueba, con el encabezado de autenticación. Confirma que el ítem trae body y headers.
5. Fija (pin) esa salida para seguir construyendo sin reenviar, y recuerda desfijarla al terminar.
6. Agrega Edit Fields con tres expresiones, por ejemplo {{ $json.body.cliente }}, {{ $json.body.monto }} y {{ $json.body.estado }}.
7. Agrega un If con dos condiciones: estado igual a pendiente y monto mayor o igual que tu umbral. La rama falsa registra el motivo.
8. Agrega el destino. Si usas una planilla, crea una credencial solo para esa planilla de prueba, en tu cuenta personal y con el permiso mínimo. Si prefieres no conectar nada, deja el resultado visible en la ejecución.
9. Activa Retry On Fail en el destino (por ejemplo, tres intentos con 2.000 milisegundos, dentro de los límites del capítulo 6) y On Error con Continue (using error output) hacia una rama que registre el ítem fallido.
10. Crea el flujo de errores con un Error Trigger que te avise, publícalo y elígelo en Settings > Error workflow del flujo principal.
11. Publica el flujo principal y repite las pruebas, esta vez con la URL de producción y mirando Executions.
12. Completa la revisión de riesgos de la sección 8.3 y guarda la evidencia en portafolio/semana-11/.

Para las pruebas, usa tres avisos inventados: uno que cumple el filtro, uno con estado distinto y uno bajo el umbral. Agrega una cuarta prueba que falle a propósito (por ejemplo, un aviso sin monto o un destino sin permiso) para comprobar la salida de error y el flujo de errores. Si algo no llega, revisa primero qué dirección usaste, de prueba o de producción, y luego la ruta de cada expresión.

## 8.3 Revisión de riesgos y evidencia

Antes de entregar, revisa esta lista. Cada punto viene de los capítulos anteriores:

- El webhook tiene autenticación y su URL de producción no está compartida en ningún chat ni archivo.
- Los datos son ficticios y el computador es el personal. No hay cuentas ni datos del banco.
- Cada credencial es de un solo servicio y propósito, con permisos mínimos, y tiene un nombre claro.
- Ningún nodo contiene secretos escritos a mano, y el JSON exportado no trae cabeceras de autenticación.
- Si instalaste n8n, está actualizado, accesible solo desde tu equipo, sin túnel y apagado cuando no lo usas.
- La zona horaria del flujo está definida y la retención de las ejecuciones es la que quieres.
- El flujo tolera un aviso repetido: guarda el identificador del evento procesado.
- Hay reintento en el nodo que llama al destino, salida de error y un flujo de errores publicado que te avisa.

Guarda en portafolio/semana-11/ la siguiente evidencia: una captura del flujo completo; el JSON exportado y ya limpio de secretos; una ejecución exitosa y una fallida vistas en Executions; una captura del flujo de errores y del aviso que recibiste; y la lista de revisión completa, con la fecha y la versión de n8n. No guardes la URL de producción ni ninguna credencial.

Tabla 15. Rúbrica del entregable de la semana 11

| **Criterio** | **Peso** | **Qué se espera** |
| --- | --- | --- |
| **Comprensión técnica** | 30 % | Explica ítem, expresión, URL de prueba y de producción, y flujo de errores |
| **Funcionamiento** | 30 % | Corre de punta a punta con datos ficticios, con evidencia |
| **Pruebas y errores** | 20 % | Cuatro pruebas, una de ellas fallida, y un diseño de errores completo |
| **Seguridad y datos** | 20 % | Webhook autenticado, credenciales mínimas, sin datos ni secretos reales |

Entregas el flujo, la evidencia de las pruebas y la revisión de riesgos, evaluados en escala de 1 a 7.

**Pregunta de control.** Tu flujo funciona con la URL de prueba, pero al publicarlo la ejecución falla y no recibes ningún aviso. ¿Qué tres cosas revisarías sobre el flujo de errores y la dirección usada, y qué evidencia guardarías?

:::pista Tres cosas sobre el flujo de errores: que esté publicado, que esté elegido en Settings > Error workflow del flujo vigilado y que el fallo ocurra en una ejecución de producción, porque las pruebas manuales no lo disparan. Revisa también que el emisor llamó a la URL de producción, y guarda en portafolio/semana-11/ las capturas de la ejecución fallida y del aviso.

# 9. Gobierno para un gestor

## 9.1 Dónde viven los datos y quién mantiene la herramienta

Cuando propongas automatizar algo con n8n, el comité preguntará primero dónde viven los datos, como en la semana 10: qué datos entran, dónde se guardan y por cuánto tiempo. La respuesta depende de cómo uses n8n, y cambia también quién responde por la seguridad.

Tabla 16. Dónde viven los datos según cómo se use n8n

| **Opción** | **Dónde quedan los datos** | **Quién mantiene la seguridad** | **Qué decidir** |
| --- | --- | --- | --- |
| **n8n Cloud** | En una instancia que administra n8n, un tercero | Compartida con n8n, según el contrato | Contrato, país de procesamiento y retención (no se verificaron en este apunte) |
| **Instalación propia en tu computador** | En tu base de datos local, 14 días por defecto | Tú: actualizar, aislar y apagar | Solo para práctica con datos ficticios |
| **Instalación propia en el banco** | En la infraestructura del banco | El área de tecnología y seguridad | Quién actualiza, qué plan se necesita y qué se registra (fuera del alcance del curso) |

La licencia importa para esa decisión. La licencia de uso sostenible (capítulo 2) permite el uso interno del negocio, pero lo que calza o no con un banco lo resuelve cumplimiento con asesoría legal, no un gestor. Además, varias funciones de gobierno solo están en los planes de pago: inicio de sesión único, entornos separados, secretos externos, compartir credenciales, control de versiones con Git y la redacción de datos de ejecución. Y la clave de licencia de Business y Enterprise consulta cada día un servidor de n8n: pregunta a tecnología qué implica eso en una red del banco.

## 9.2 Marco normativo chileno en términos generales

Resumen general, sin interpretación jurídica; ante dudas, consulta a cumplimiento. La [Ley 21.719](https://www.bcn.cl/leychile/navegar?idNorma=1209272) regula la protección y el tratamiento de los datos personales y crea la Agencia de Protección de Datos Personales. Se publicó el 13-12-2024, y la [Ley 21.855](https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf) (Diario Oficial, 23-11-2026) fijó el 15 de octubre de 2027 como fecha de vigencia de la Ley 21.719.

Tabla 17. Ideas generales de la Ley 21.719 y tu flujo en n8n

| **Idea** | **En términos generales** | **Relación con tu flujo** |
| --- | --- | --- |
| **Encargado (art. 15 bis)** | Trata datos por cuenta del responsable, según contrato | Con Cloud, n8n podría ser encargado; en una instalación propia, tú o tu banco son el responsable |
| **Seguridad y reporte (arts. 14 quinquies y 14 sexies)** | Medidas de seguridad y reporte de vulneraciones a la Agencia | Actualizar a tiempo y definir qué datos guardan las ejecuciones |
| **Transferencia internacional (art. 27)** | Lícita, entre otros casos, con nivel adecuado o cláusulas contractuales | Pregunta dónde procesa n8n Cloud los datos (no verificado) |

Distingue el encargo, en que el proveedor trata datos por cuenta del banco, de la cesión, que es la transferencia de un responsable a otro. Si el encargado usa los datos para otro fin o los cede sin autorización expresa, responde como responsable. Este apunte no verificó nada específico entre n8n y la normativa chilena: la documentación de n8n que revisamos menciona el GDPR y SOC 2, no la ley chilena, así que no afirmamos que n8n la cumpla ni que ofrezca un contrato de encargado. Son preguntas para el proveedor.

Para bancos, la externalización se regula en el Capítulo 20-7 de la Recopilación Actualizada de Normas (RAN) de la CMF (Comisión para el Mercado Financiero). El 07-04-2026 la CMF puso en consulta [una modificación](https://www.cmfchile.cl/portal/prensa/625/w4-article-109289.html); es una propuesta, revisa si fue aprobada. Su [Informe Normativo](https://www.cmfchile.cl/institucional/legislacion_normativa/normativa_tramite_ver_archivo.php?id=2026040763&seq=1) plantea que al externalizar se cede cierto control, pero no la responsabilidad.

## 9.3 Inventario, aprobaciones y qué decidir antes de producción

Una automatización que nadie recuerda es un riesgo: sigue corriendo con sus credenciales y sus datos. La auditoría de n8n incluso tiene un criterio de flujo abandonado, con 90 días por defecto (N8N_SECURITY_AUDIT_DAYS_ABANDONED_WORKFLOW), según [la documentación de variables de seguridad](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security). Por eso, antes de pasar un flujo a producción conviene tener una ficha por automatización.

Tabla 18. Ficha mínima de cada automatización

| **Campo** | **Qué anotar** |
| --- | --- |
| **Dueño o dueña** | Persona responsable, y quién la reemplaza |
| **Propósito** | Qué proceso automatiza y qué decisión no toma |
| **Datos** | Qué datos entran, su clasificación y por cuánto tiempo se guardan |
| **Disparador** | Tipo y cómo se autentica; la URL no va en la ficha, va en un lugar de secretos |
| **Credenciales** | Cuáles usa, con qué permisos y quién las revoca |
| **Errores** | Qué pasa si falla y a quién avisa |
| **Instalación** | Dónde corre, qué versión y quién la actualiza |
| **Revisión** | Fecha de la última revisión y plan de apagado |

Las aprobaciones no las pones tú. Presenta el diseño, las pruebas y las respuestas a las preguntas anteriores a quienes gobiernan tecnología, seguridad y cumplimiento: ellos deciden. Lo que sí puedes llevar es una lista de decisiones previas a producción:

- Datos: qué entra, dónde se guarda, por cuánto tiempo, y si hay datos personales.
- Dónde corre: nube o servidor propio, quién actualiza y quién responde ante un aviso de seguridad (capítulo 7).
- Licencia y plan: qué funciones de gobierno se necesitan (SSO, entornos, credenciales compartidas) y qué cuestan.
- Autenticación del disparador y credenciales con permisos mínimos.
- Manejo de errores: quién recibe el aviso y quién lo atiende.
- Contrato y normativa: encargado de tratamiento, transferencia internacional y externalización bancaria.
- Plan de apagado y revisión periódica de la ficha.

La regla de la malla sigue vigente desde esta semana: practicas solo en tu computador personal, con datos ficticios y cuentas de prueba. Cuatro hábitos la resumen: webhook con autenticación, ningún dato real, mínimo privilegio en cada credencial y n8n actualizado y accesible solo desde tu equipo. La semana 12 le suma nodos de IA y agentes a lo que construiste aquí; si quieres un adelanto opcional, mira el primer video del curso de agentes de n8n.

**Pregunta de control.** Un colega propone mover tu flujo de n8n a un servidor del banco para procesar solicitudes reales de clientes. ¿Qué preguntas le harías antes de aceptar y quién debe aprobarlo?

:::video id="O1ZOvWV7spk" title="Let's Build an AI Agent (n8n Agents Course 1/7)" duration="Inglés · 2:16" description="adelanto opcional de la semana 12: primer video de un curso de siete del canal oficial, publicado en noviembre de 2026. Verificado el 07-12-2026 con oEmbed: título, canal (n8n, el canal oficial) y duración. El audio no se pudo escuchar y no se comprobó qué muestra la pantalla ni si tiene subtítulos en español; no encontré un video en español del canal oficial. No lo necesitas para el entregable de esta semana." inBibliography=true

:::pista Parte por los datos (qué entra, dónde se guarda y por cuánto tiempo; las ejecuciones se guardan 14 días por defecto), sigue con quién actualiza y asegura la instalación (capítulo 7) y con qué plan se necesita para gobernarla (SSO, entornos y compartir credenciales son de pago), y cierra con el encargado de tratamiento (art. 15 bis de la Ley 21.719, vigente desde el 15-10-2027). La decisión es de quienes gobiernan tecnología, seguridad y cumplimiento.

# 10. Glosario

| Término | Definición |
| --- | --- |
| n8n | Plataforma de automatización de flujos de trabajo que conecta aplicaciones y puede sumar funciones de IA; se usa en la nube de n8n o instalada por ti |
| fair-code | Modelo de licencia en que el código es visible, con límites de uso, como los de la Sustainable Use License de n8n |
| flujo (workflow) | Conjunto de nodos conectados que automatizan un proceso; empieza cuando ocurre una condición de disparo |
| nodo | Componente individual de un flujo: dispara, obtiene, envía o procesa datos, controla el camino o conecta un servicio |
| disparador (trigger) | Nodo especial que inicia el flujo; todo flujo de producción necesita al menos uno |
| ítem | Unidad de datos que viaja entre nodos: un objeto con un campo json y, opcionalmente, binary; cada nodo ejecuta su operación una vez por ítem |
| expresión | Código entre llaves dobles, como {{ $json.body.cliente }}, que n8n evalúa para leer o calcular un dato |
| ejecución | Una corrida del flujo, con la entrada y la salida de cada nodo; solo las de producción cuentan para la cuota de un plan de Cloud |
| publicar | Fijar una versión del flujo para producción: se registran las URL de producción y corren los horarios y los eventos (antes se decía activar) |
| datos fijados (pinned data) | Salida de un nodo que se reutiliza en las pruebas manuales sin llamar a la fuente; sirve solo para desarrollo |
| URL de prueba y de producción | Las dos direcciones del nodo Webhook: la de prueba escucha mientras el editor espera un evento y la de producción se registra al publicar |
| credencial | Autorización guardada para que un flujo se conecte a un servicio; n8n la cifra con una clave antes de guardarla |
| N8N_ENCRYPTION_KEY | Variable que fija la clave con que n8n cifra las credenciales; si se pierde, no se pueden descifrar |
| Retry On Fail | Ajuste de un nodo que reintenta si falla, con Max Tries y Wait Between Tries; la documentación fija un máximo de cinco intentos y 5.000 milisegundos entre ellos |
| flujo de errores (error workflow) | Flujo aparte que se ejecuta cuando otro falla y que empieza con un Error Trigger; solo se dispara con fallos de producción |
| Stop and Error | Nodo que provoca un fallo deliberado y dispara el flujo de errores, con un mensaje propio |
| task runner | Proceso aparte que ejecuta el JavaScript y el Python del nodo Code; es la capa de aislamiento entre ese código y n8n |
| CVE y CVSS | Identificador público de una vulnerabilidad y su puntaje de gravedad, de 0 a 10 |
| mínimo privilegio | Principio por el cual cada usuario o proceso recibe solo el acceso que su tarea necesita |
| redacción de datos de ejecución | Función de Enterprise que oculta la entrada y la salida de los nodos en las ejecuciones, conservando los metadatos |

# 11. Autoevaluación

Responde sin mirar el apunte (idealmente en voz alta) y marca cada pregunta que domines. Las que no puedas explicar en dos o tres frases son las que llevas a la sesión con el tutor.

1. ¿Qué diferencia hay entre n8n Cloud, la Community Edition de instalación propia y las ediciones de pago de instalación propia, y qué ejecuciones cuentan para la cuota de un plan de Cloud?
:::guia anchor="capitulo-2-2" label="§2.2 Planes, precios y prueba" | Distingue n8n Cloud (administrado por n8n), la Community de instalación propia (gratis, con la seguridad y las actualizaciones a tu cargo) y Business o Enterprise de instalación propia (de pago, con SSO, entornos y proyectos). | Explica que solo las ejecuciones de producción cuentan para la cuota del plan, no las pruebas manuales, y que en Starter y Pro los pasos por flujo son ilimitados.
2. ¿Qué permite y qué limita la licencia de uso sostenible (fair-code) de n8n, y qué debes tener presente para instalar con npm o con Docker, incluida la versión 3.x?
:::guia anchor="capitulo-2-3" label="§2.3 Instalación local y versión actual" | Resume los límites de la licencia de uso sostenible (fair-code): uso interno del negocio o personal no comercial, distribución a terceros solo gratis y sin fines comerciales, y avisos de licencia intactos. | Indica que npm exige Node.js entre 20.19 y 24.x, que las versiones 3.0 y posteriores no se publican en npm (se usa Docker o la instalación de una línea), y que Docker monta el volumen n8n_data y publica el puerto 5678.
3. Si un nodo recibe tres ítems desde un Webhook, ¿cuántas veces ejecuta su operación, cómo lees el campo monto y para qué sirven y qué límites tienen los datos fijados?
:::guia anchor="capitulo-3-2" label="§3.2 Ítems: los datos que viajan entre nodos" | Responde que el nodo ejecuta su operación una vez por ítem (tres veces) y que cada ítem es un objeto con json y, opcionalmente, binary. | Lee el monto con $json.body.monto cuando el dato llega por un Webhook, y recuerda que los datos fijados sirven solo para desarrollo, no para producción.
4. ¿Cuál es la diferencia entre la URL de prueba y la URL de producción del nodo Webhook, y qué pasa si el emisor queda apuntando a la de prueba?
:::guia anchor="capitulo-4-1" label="§4.1 El nodo Webhook y sus dos direcciones" | Explica que la URL de prueba se registra al escuchar un evento de prueba y muestra los datos en el editor, mientras la de producción se registra al publicar y sus ejecuciones se ven en Executions. | Concluye que, si el emisor sigue apuntando a la URL de prueba, no llega nada cuando el editor no está escuchando; el Form Trigger sigue la misma lógica.
5. ¿Qué opciones de autenticación y de exposición tiene el nodo Webhook, y qué se sabe (y qué no) sobre validar una firma HMAC en n8n?
:::guia anchor="capitulo-4-2" label="§4.2 Autenticación y exposición" | Nombra las opciones de autenticación (Basic, Header, JWT, n8n User Auth o ninguna) y la lista de IP permitidas, cuyas demás direcciones reciben un 403, y recuerda que la checklist exige autenticación en todo webhook con entrada externa. | Declara que la página del nodo no menciona firmas HMAC, así que no se afirma cómo validarlas, y que el túnel de n8n es solo para desarrollo local: no se expone n8n directamente a Internet.
6. ¿Cómo protege n8n las credenciales, qué papel cumple N8N_ENCRYPTION_KEY y qué debes revisar antes de compartir un flujo exportado?
:::guia anchor="capitulo-5-2" label="§5.2 Cifrado y respaldo de la clave" | Explica que n8n genera una clave aleatoria en el primer arranque, la guarda en ~/.n8n y cifra con ella las credenciales; que N8N_ENCRYPTION_KEY la fija; que si se pierde no se descifran y que no se cambia en una base existente. | Señala que el JSON exportado incluye nombres e ID de credenciales, no secretos, pero que un HTTP Request importado desde cURL puede traer cabeceras de autenticación, y que --decrypted entrega las credenciales en texto plano.
7. Describe las formas de manejar errores en n8n (reintento, On Error, flujo de errores y Stop and Error), cuándo usar cada una y cuándo se dispara el Error Trigger.
:::guia anchor="capitulo-6-2" label="§6.2 Flujo de errores y Stop and Error" | Describe Retry On Fail (máximo cinco intentos y 5.000 milisegundos entre ellos), las tres opciones de On Error y Stop and Error, con un uso para cada una. | Explica que el Error Trigger solo se dispara con fallos de ejecuciones automáticas de producción, que su flujo debe estar publicado y que recibe datos de execution, workflow o trigger.
8. ¿Qué fue Ni8mare (CVE-2026-21858), qué versiones afectó y qué recomienda el aviso, y qué medidas de endurecimiento pide la documentación para una instalación propia?
:::guia anchor="capitulo-7-1" label="§7.1 Vulnerabilidades críticas de 2026" | Identifica Ni8mare (CVE-2026-21858, CVSS 10,0) como acceso a archivos mediante flujos con formularios, que afecta desde la 1.65.0 hasta antes de la 1.121.0, y que la mitigación temporal es restringir los endpoints públicos de webhooks y formularios. | Enumera medidas de endurecimiento de la documentación: clave de cifrado fuerte, SSO y 2FA, TLS en proxy inverso, no exponer n8n a Internet, NODES_EXCLUDE, autenticación en webhooks, task runners endurecidos y retención de ejecuciones.
9. Antes de entregar tu flujo en n8n con datos ficticios, ¿qué verificaciones de seguridad, de diseño de errores y de evidencia debes comprobar?
:::guia anchor="capitulo-8-3" label="§8.3 Revisión de riesgos y evidencia" | Comprueba la higiene: computador personal, datos ficticios, webhook autenticado, URL de producción no compartida, credenciales con permisos mínimos y ningún secreto en los nodos ni en el JSON exportado. | Verifica la resiliencia y la evidencia: cuatro pruebas (una fallida), reintento, salida de error y flujo de errores publicado, con capturas y la lista de revisión guardadas en portafolio/semana-11/.
10. Si alguien propone pasar un flujo de n8n a producción con datos de clientes, ¿qué preguntas de gobierno harías y qué dice, en términos generales, la Ley 21.719?
:::guia anchor="capitulo-9-3" label="§9.3 Inventario, aprobaciones y producción" | Plantea las preguntas de datos (qué entra, dónde se guarda y por cuánto tiempo), de mantención (quién actualiza y asegura) y de licencia (qué funciones de gobierno son de pago), y deja la decisión a tecnología, seguridad y cumplimiento. | Relaciona la Ley 21.719, vigente desde el 15-10-2027 según la Ley 21.855, con el encargado de tratamiento (art. 15 bis), la seguridad y el reporte, y la transferencia internacional (art. 27), sin afirmar que n8n la cumpla.

# 12. Cómo usar este apunte con el tutor

Después de leer el apunte y completar la autoevaluación, usa el siguiente prompt (la instrucción que le das al modelo) en el chat de la semana 11 con el tutor. El prompt pide 5 preguntas de comprobación, retroalimentación sin dar la respuesta, insistencia en dos brechas, cierre con 3 brechas detectadas y, al terminar la semana, un quiz de 6 preguntas (3 de la semana, 2 de semanas anteriores y 1 de aplicación a un caso nuevo). Recuerda la regla de la malla: estas herramientas se usan solo en tu computador personal, con datos ficticios y cuentas de prueba, nunca en el equipo del banco ni con cuentas reales. El entregable de la semana es un flujo en n8n con datos ficticios y su revisión de riesgos, evaluado con la rúbrica del capítulo 8.

:::aviso PROMPT PARA LA SESIÓN
Eres mi tutor de la semana 11 (Automatización II: n8n I, con nodos, ítems, credenciales, disparadores, webhooks y manejo de errores). Ya leí el apunte e hice la autoevaluación. Antes de empezar, reverifica las fuentes y herramientas del apunte (versión verificada el 07-12-2026) y dime qué cambió en n8n: versión vigente, planes y precios, instalación con npm o Docker y avisos de seguridad nuevos. Hazme 5 preguntas de comprobación, una a la vez, sin pistas. Si mi respuesta queda incompleta, profundiza solo en ese punto sin darme la respuesta. Insiste en dos brechas de mi diagnóstico: n8n desde cero (ítems, y la URL de prueba frente a la de producción) y API frente a webhook y JSON. Termina señalando 3 brechas detectadas y cómo cerrarlas antes del entregable.

Recuerda la regla de la malla: uso solo en mi computador personal, con datos ficticios y cuentas de prueba, nunca con cuentas reales ni en el equipo del banco. El entregable es un flujo en n8n con datos ficticios (recibe un aviso por un webhook autenticado, lo valida, lo transforma y escribe en una planilla de prueba o avisa), con reintento, salida de error y flujo de errores, más su revisión de riesgos, guardado en portafolio/semana-11/ y evaluado con la rúbrica del capítulo 8.

Cuando yo diga que cerramos la semana, hazme el quiz de cierre de 6 preguntas, una a la vez y sin pistas: 3 sobre la semana 11 (una de webhooks, una de manejo de errores y una de credenciales o seguridad), 2 de semanas anteriores (una de la semana 10, por ejemplo 401 frente a 403, idempotencia o firma HMAC, y otra de la semana 8 o 9, por ejemplo permisos frente a sandbox o casos de prueba) y 1 de aplicación a un caso nuevo que no esté en el apunte. Después entrégame el bloque de bitácora con lo logrado y las brechas que sigan abiertas.
:::

# 13. Bibliografía y recursos para profundizar

Todos los recursos están disponibles en internet y se verificaron el 07-12-2026. La mayoría está en inglés; se indica el idioma de cada uno. La ruta mínima basta para la semana; el resto sirve para profundizar o consultar más adelante.

:::ruta-minima RUTA MÍNIMA DE LA SEMANA (UNAS 2 HORAS)
- n8n. Elegir cómo usar n8n, licencia de uso sostenible y precios. Documentación de n8n. Inglés. Qué es n8n, sus ediciones, la licencia y los planes. Base del capítulo 2. | https://docs.n8n.io/choose-how-to-use-n8n Elegir cómo usar n8n | https://docs.n8n.io/n8n-community-license/community-license Licencia de uso sostenible | https://n8n.io/pricing/ Planes y precios
- n8n. Nodos, estructura de datos y expresiones. Documentación de n8n. Inglés. Cómo viajan los ítems y cómo se leen. Base del capítulo 3. | https://docs.n8n.io/build/understand-workflows/workflow-components/work-with-nodes Nodos | https://docs.n8n.io/build/work-with-data/understand-n8ns-data-structure Estructura de datos | https://docs.n8n.io/build/work-with-data/transform-data/expressions-for-data-transformation Expresiones
- n8n. Nodo Webhook y credenciales. Documentación de n8n. Inglés. URL de prueba y de producción, autenticación, modos de respuesta y cifrado de credenciales. Base de los capítulos 4 y 5. | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook Nodo Webhook | https://docs.n8n.io/build/understand-workflows/create-and-edit-credentials Crear y editar credenciales
- n8n. Manejo de errores y Error Trigger. Documentación de n8n. Inglés. Reintentos, salidas de error y flujos de errores. Base del capítulo 6. | https://docs.n8n.io/build/flow-logic/handle-errors-gracefully Manejo de errores | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.errortrigger Error Trigger
- n8n. Lista de verificación de seguridad y aviso de Ni8mare. Documentación de n8n y GitHub. Inglés. Endurecimiento de una instalación propia y una vulnerabilidad crítica real. Base del capítulo 7. | https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/security-checklist Lista de verificación de seguridad | https://github.com/advisories/GHSA-v4pr-fm98-w9pg Aviso de Ni8mare
:::

:::fuentes N8N: USO, LICENCIA Y PRECIOS
- n8n. Choose how to use n8n y Compare editions. Documentación de n8n. Inglés. | Cloud, Community, Business y Enterprise, y qué funciones son solo de pago. Complementa el capítulo 2. Verificado el 07-12-2026. | https://docs.n8n.io/choose-how-to-use-n8n | https://docs.n8n.io/deploy/host-n8n/community-edition-features
- n8n. Community license y LICENSE.md del repositorio. Documentación de n8n y GitHub. Inglés. | Licencia de uso sostenible (fair-code), su alcance y los 30 días para corregir un incumplimiento. Capítulos 2 y 9. Verificado el 07-12-2026. | https://docs.n8n.io/n8n-community-license/community-license | https://github.com/n8n-io/n8n/blob/master/LICENSE.md
- n8n. Plans and Pricing y Try free then choose a plan. Inglés. | Precios en euros, ejecuciones por plan y condiciones de la prueba gratuita; cambian seguido. Capítulo 2. Verificado el 07-12-2026. | https://n8n.io/pricing/ | https://docs.n8n.io/deploy/use-n8n-cloud/start-your-free-trial
:::

:::fuentes N8N: INSTALACIÓN Y VERSIONES
- n8n. Install with npm e Install with Docker. Documentación de n8n. Inglés. | Node.js 20.19 a 24.x, la 3.x fuera de npm, el túnel solo para desarrollo, la imagen n8nio/n8n y el volumen n8n_data. Capítulos 2 y 4. Verificado el 07-12-2026. | https://docs.n8n.io/hosting/installation/npm/ | https://docs.n8n.io/deploy/host-n8n/install-options/install-with-npm | https://docs.n8n.io/hosting/installation/docker/
- n8n. Deployment (variables de entorno), Release notes y Releases en GitHub. Inglés. | Puerto y protocolo por defecto, versionado semántico y versiones vigentes al 07-12-2026. Capítulo 2. Verificado el 07-12-2026. | https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment | https://docs.n8n.io/changelog/release-notes | https://github.com/n8n-io/n8n/releases
:::

:::fuentes N8N: NODOS, DATOS Y CREDENCIALES
- n8n. Work with nodes, Understand executions y Save and publish workflows. Inglés. | Nodos, ejecuciones manuales y de producción, guardado y publicación. Capítulo 3. Verificado el 07-12-2026. | https://docs.n8n.io/build/understand-workflows/workflow-components/work-with-nodes | https://docs.n8n.io/build/understand-workflows/understand-executions | https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows
- n8n. Understand n8n's data structure, Expressions for data transformation y Expression reference. Inglés. | Ítems, json y binary, expresiones y variables como $json y $execution.mode. Capítulo 3. Verificado el 07-12-2026. | https://docs.n8n.io/build/work-with-data/understand-n8ns-data-structure | https://docs.n8n.io/build/work-with-data/transform-data/expressions-for-data-transformation | https://docs.n8n.io/build/work-with-data/transform-data/expression-reference
- n8n. Pin and mock data y Configure workflow settings. Inglés. | Datos fijados y ajustes del flujo: zona horaria, orden de ejecución y flujo de errores. Capítulo 3. Verificado el 07-12-2026. | https://docs.n8n.io/build/work-with-data/pin-and-mock-data | https://docs.n8n.io/build/manage-workflows/configure-workflow-settings
- n8n. Nodos Edit Fields, If, Switch, Merge, Loop Over Items, HTTP Request, Code y Wait. Inglés. | Una página por cada nodo de uso diario. Capítulo 3. Verificado el 07-12-2026. | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.set | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.if | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.switch | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.merge | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.splitinbatches | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.code | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.wait
- n8n. Nodos Manual Trigger, Schedule Trigger y Form Trigger. Inglés. | Otros disparadores y sus URL de prueba y de producción. Capítulos 3 y 4. Verificado el 07-12-2026. | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.manualworkflowtrigger | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.scheduletrigger | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.formtrigger
- n8n. Create and edit credentials, Set a custom encryption key, Export and import y Use the command line. Inglés. | Creación de credenciales, clave de cifrado, qué sale al exportar y la opción --decrypted. Capítulo 5. Verificado el 07-12-2026. | https://docs.n8n.io/build/understand-workflows/create-and-edit-credentials | https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/set-a-custom-encryption-key | https://docs.n8n.io/build/manage-workflows/export-and-import | https://docs.n8n.io/deploy/host-n8n/configure-n8n/use-the-command-line
:::

:::fuentes N8N: WEBHOOKS Y ERRORES
- n8n. Webhook node. Documentación de n8n. Inglés. | Métodos, URL de prueba y de producción, autenticación, modos de respuesta y opciones. Esencial para el capítulo 4. Verificado el 07-12-2026. | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook
- n8n. Handle errors gracefully y Error Trigger. Inglés. | Flujos de errores, Error Trigger, Stop and Error y opciones On Error. Esencial para el capítulo 6. Verificado el 07-12-2026. | https://docs.n8n.io/build/flow-logic/handle-errors-gracefully | https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.errortrigger
- n8n. Handle rate limits y propuesta 39667 en GitHub. Inglés. | Límites de Retry On Fail y una propuesta de subirlos que quedó cerrada sin fusionar. Capítulo 6. Verificado el 07-12-2026. | https://docs.n8n.io/integrations/builtin/handle-rate-limits | https://github.com/n8n-io/n8n/pull/39667
- n8n. Variables de entorno de ejecuciones. Inglés. | Retención, guardado de errores y límites de tiempo. Capítulos 6 y 7. Verificado el 07-12-2026. | https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/executions
:::

:::fuentes N8N: SEGURIDAD
- n8n. Securing n8n, Security checklist for production y variables de seguridad y de nodos. Inglés. | Endurecimiento de una instalación propia y valores por defecto de las variables. Esencial para el capítulo 7. Verificado el 07-12-2026. | https://docs.n8n.io/deploy/host-n8n/configure-n8n/security | https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/security-checklist | https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security | https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes
- n8n. Task runners: Set up, Harden y variables. Inglés. | Aislamiento del nodo Code y su endurecimiento en producción. Capítulo 7. Verificado el 07-12-2026. | https://docs.n8n.io/deploy/host-n8n/configure-n8n/set-up-task-runners | https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/harden-task-runners | https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/task-runners
- n8n. Control telemetry, Isolate n8n, Redact execution data y Run security audits. Inglés. | Telemetría, aislamiento, redacción de datos de ejecución y auditorías. Capítulo 7. Verificado el 07-12-2026. | https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/control-telemetry | https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/isolate-n8n | https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/redact-execution-data | https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/run-security-audits
- GitHub Advisory Database. Avisos de Ni8mare, N8scape, CVE-2026-25049 y CVE-2026-42231, y listado de avisos de n8n. Inglés. | Versiones afectadas, versiones corregidas y mitigaciones. Capítulo 7. Verificado el 07-12-2026. | https://github.com/advisories/GHSA-v4pr-fm98-w9pg | https://github.com/advisories/GHSA-62r4-hw23-cc8v | https://github.com/advisories/GHSA-6cqr-8cfr-67f8 | https://github.com/advisories/GHSA-q5f4-99jv-pgg5 | https://github.com/n8n-io/n8n/security/advisories
- Rapid7 (enero de 2026). Ni8mare and N8scape flaws among multiple critical vulnerabilities affecting n8n. Inglés. | Resumen de las vulnerabilidades críticas de comienzos de 2026 y recomendación de actualizar. Capítulo 7. Verificado el 07-12-2026. | https://www.rapid7.com/blog/post/etr-ni8mare-n8scape-flaws-multiple-critical-vulnerabilities-affecting-n8n/
:::

:::fuentes CURSOS Y COMUNIDAD
- n8n Academy. Cursos y rutas de aprendizaje. Inglés. | Cursos con ejercicios, quizzes, examen final, insignias y certificado (70 % para aprobar). Listados el 07-12-2026: Essentials: Your First Workflows (N8N101), Integrations: APIs & Connected Workflows (N8N102), In Practice: AI, Testing & Best Practices (N8N103), n8n Quickstart (QS101) e Introduction to Agents (AI201). Complementa todo el apunte. Verificado el 07-12-2026. | https://learn.n8n.io/courses | https://docs.n8n.io/learning-paths
- n8n. Use templates, galería de flujos y foro de la comunidad. Inglés. | Plantillas y foro oficiales; su contenido no se analizó, así que revisa cada plantilla antes de ejecutarla y úsala solo con datos ficticios. Verificado el 07-12-2026. | https://docs.n8n.io/build/ways-of-building-workflows/use-templates | https://n8n.io/workflows/ | https://community.n8n.io/
:::

:::fuentes SEGURIDAD GENERAL Y NORMATIVA CHILENA
- OWASP. Secrets Management Cheat Sheet. Inglés. | Centralizar, rotar y no registrar secretos. Capítulo 5. Verificado el 07-12-2026. | https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
- NIST. Least Privilege (Glosario CSRC). Inglés. | Definición de mínimo privilegio para usuarios y procesos. Capítulo 5. Verificado el 07-12-2026. | https://csrc.nist.gov/glossary/term/least_privilege
- Biblioteca del Congreso Nacional. Ley 21.719 (publicada el 13-12-2024; vigencia 15-10-2027). Español. | Regula la protección y el tratamiento de datos personales, encargado de tratamiento (art. 15 bis), seguridad y reporte de vulneraciones (art. 14 quinquies y 14 sexies) y transferencia internacional (art. 27). Capítulo 9. Verificado el 07-12-2026. | https://www.bcn.cl/leychile/navegar?idNorma=1209272
- Diario Oficial de la República de Chile. Ley 21.855 (23-11-2026). Español. | Fija el 15 de octubre de 2027 como fecha de entrada en vigencia de la Ley 21.719. Capítulo 9. Verificado el 07-12-2026. | https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf
- CMF. Consulta pública sobre modificación al Capítulo 20-7 de la RAN (07-04-2026) e Informe Normativo (04-2026). Español. | Propuesta de modificación sobre externalización en bancos (en consulta; revisar si fue aprobada) e informe que plantea que externalizar cede cierto control pero no la responsabilidad. Capítulo 9. Verificado el 07-12-2026. | https://www.cmfchile.cl/portal/prensa/625/w4-article-109289.html | https://www.cmfchile.cl/institucional/legislacion_normativa/normativa_tramite_ver_archivo.php?id=2026040763&seq=1
:::

:::fuentes REPASO DE LA SEMANA 10
- IETF. RFC 9110: HTTP Semantics (sección Idempotent Methods, 06-2022) y RFC 8259: JSON (12-2017). Inglés. | Idempotencia de los métodos HTTP y reglas de JSON. Capítulos 3, 4 y 6. Verificado el 07-12-2026. | https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods | https://www.rfc-editor.org/rfc/rfc8259.html
- MDN Web Docs. Códigos 401, 403 y 429, y encabezado Retry-After. Documentación de MDN. Inglés. | Cómo distinguir fallos de credenciales, de permisos y de limitación de tasa. Capítulos 4 y 6. Verificado el 07-12-2026. | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/401 | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403 | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429 | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After
- GitHub Docs, Stripe Docs y Slack Docs. Validación de webhooks, eventos y verificación de solicitudes. Inglés. | Firma HMAC, plazos de respuesta y reintentos de los emisores. Capítulo 4. Verificado el 07-12-2026. | https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries | https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks | https://docs.stripe.com/webhooks | https://docs.slack.dev/authentication/verifying-requests-from-slack | https://docs.slack.dev/apis/events-api/
- OWASP. OWASP API Security Top 10 2023. Inglés. | Los diez riesgos principales de seguridad en APIs, entre ellos autenticación rota y consumo sin límites. Capítulo 5. Verificado el 07-12-2026. | https://api-security.owasp.org/editions/2023/en/0x11-t10
:::
