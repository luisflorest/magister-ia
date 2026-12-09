---
title: "Prototipado y marketing"
subtitle: "De la segmentación y el análisis de mercado al prototipo de una campaña evaluada con inteligencia artificial"
wordTitle: "Apunte de estudio: Prototipado y marketing"
date: "09-12-2026"
verifiedDate: "09-12-2026"
info:
  FECHA: "09-12-2026"
  BLOQUE: "Estrategia y proyecto final (semanas 17 a 20)"
  LECTURA: "Unos 80 minutos"
  USO: "Estudio previo a la sesión con el tutor"
heroArt:
  file: "hero-marketing-prototipado.svg"
  width: 920
  height: 512
  alt: "El ejercicio parte con la segmentación ficticia, sigue con el mensaje y la página de campaña en Lovable, y termina con una evaluación asistida por inteligencia artificial, una revisión normativa y una decisión."
labScripts:
  - labs/engine.js
bibliography:
  routeTitle: "Ruta mínima de la semana"
  intro: "Documentación de producto, publicaciones de mercado chilenas y referencias normativas. Los hechos provienen de la revisión documental del 08-12-2026. Cada cifra de mercado conserva su período y su fuente."
---

:::esquema Cómo se conecta
- Segmenta la audiencia con datos ficticios y usa datos públicos para explicar el contexto.
- Define la promesa, el canal y el resultado que medirías.
- Construye una página de campaña en Lovable y prueba su recorrido.
- Evalúa el mensaje con una rúbrica, revisa los riesgos y registra tu decisión.
:::

:::caso Banco Ejemplo y la cuenta de ahorro
Banco Ejemplo, una marca ficticia, quiere probar cómo explicaría una cuenta de ahorro. Te toca elegir a quién hablarle, diseñar una página de campaña y evaluar si el mensaje comunica lo que propone y si el recorrido funciona. El formulario simula interés mediante opciones predefinidas y usa memoria temporal. La entrega es el prototipo con la evidencia de tu evaluación.
:::

:::recordar Para recordar
Define primero qué acción quieres observar. La recencia y el saldo te ayudan a plantear una hipótesis sobre la audiencia. La prueba del formulario te ayuda a revisar el recorrido. Para estimar el efecto de una campaña necesitas un grupo de comparación y resultados de una prueba.
:::

:::salto anchor="sim-s17-segmentacion-rfm-title" label="Asigna segmentos en Banco Ejemplo"
:::salto anchor="sim-s17-landing-checklist-title" label="Revisa la landing de campaña de Banco Ejemplo"

# 1. Cómo usar este apunte

:::aviso VERSIÓN PRELIMINAR
Las condiciones de planes y acceso provienen de la revisión documental del 08-12-2026. Al abrir tu cuenta, revisa en pantalla el plan y las opciones de acceso antes de avanzar. El consumo efectivo de la construcción queda como «sin dato» hasta que ejecutes el ejercicio.
:::

## 1.1 Qué vas a entregar

El entregable es el **prototipo de una campaña evaluada con inteligencia artificial (IA)**. Para Banco Ejemplo, vas a diseñar una página de aterrizaje (*landing*), la página a la que llegaría una persona desde la campaña. Antes de construirla, vas a elegir un segmento con una regla explícita, escribir el mensaje y definir qué resultado medirías. Después vas a probar el recorrido y evaluar el mensaje con una rúbrica, de modo que puedas mostrar qué cambiarías y con qué evidencia.

La campaña es una simulación educativa. Distingue desde el inicio el envío simulado del formulario, el resultado comercial que medirías en un piloto y la evaluación del mensaje que te devuelve un modelo. Los tres responden preguntas distintas.

## 1.2 Ruta y tiempos

Tabla 1. Ruta de estudio y práctica (unas 5 horas)

| **Tiempo estimado** | **Qué haces** | **Qué dejas como evidencia** |
| --- | --- | --- |
| **80 minutos** | Lee el apunte. Revisa Lovable y Replit, la segmentación, el mercado y los criterios de evaluación. | Una lista de decisiones que debes tomar para el caso. |
| **90 minutos** | Completa el ejercicio de segmentación y campaña. Justifica tu elección con un dato de contexto y evalúa dos versiones del mensaje. | Segmento, ficha de campaña, métrica y evaluación. |
| **90 minutos** | Construye y prueba la página de Banco Ejemplo. | Vista previa, capturas y registro de las pruebas del formulario. |
| **40 minutos** | Revisa la lista de control, la normativa y los resultados de la evaluación. | Decisión de entrega y ajustes pendientes. |

:::aviso Antes de empezar
- Usa una cuenta personal y trabaja solo con datos ficticios de Banco Ejemplo. Deja fuera las cuentas corporativas, los materiales internos y las conexiones del banco.
- Completa las pruebas en la vista previa. Si necesitas un enlace publicado para revisión, elige acceso solo por invitación y comprueba los permisos antes de compartirlo.
- Ten a mano una planilla para calcular los puntajes del ejercicio y registrar el período, la fuente y la limitación de cada dato público que uses.
:::

# 2. Prototipar con Lovable

## 2.1 Del encargo a la página

Lovable toma instrucciones escritas en lenguaje natural y genera una aplicación web que puedes previsualizar, editar y publicar. Puede generar la interfaz y agregar lógica del lado del servidor, bases de datos, inicio de sesión e integraciones. El proyecto reúne el código, la vista previa, el chat y el historial de versiones. El espacio de trabajo reúne los proyectos que comparten un plan y sus créditos. Para Banco Ejemplo basta una página con textos, un botón y un formulario que simula el envío en el navegador. Consulta la documentación de bienvenida de Lovable.

Antes de abrir el editor, escribe el objetivo, la audiencia, la acción principal, el texto esperado y el recorrido en celular. Indica dónde debería llegar la persona al pulsar el botón y qué mensaje debería leer después de un envío de prueba. Si una prueba falla, pide un cambio acotado y explica cómo vas a comprobarlo.

## 2.2 Build, Plan y Chat

Tabla 2. Modos del editor de Lovable

| **Modo** | **Qué hace** | **Cuándo usarlo en Banco Ejemplo** |
| --- | --- | --- |
| **Build** | Es el modo predeterminado. Implementa cambios en el código y puede verificarlos. Antes se llamaba Agent mode. | Genera la página con el encargo completo o corrige un problema acotado. |
| **Plan** | Investiga y propone un plan sin cambiar el código. Al aprobarlo, la ejecución pasa a Build. | Revisa cómo se armaría el recorrido antes de implementar cambios. |
| **Chat** | Conversa sobre el proyecto sin cambiar el código. Puedes pasar a Plan o Build para aplicar una idea. | Pide que te explique cómo funciona el formulario o discute una mejora de texto. |

Los tres nombres corresponden al selector del editor. Lovable también tiene **Chats** fuera del proyecto, donde la conversación es privada para quien la inicia. Consulta las guías de Build, Plan y Chat de Lovable.

## 2.3 Plan Free y créditos de construcción

Free asigna **5 créditos diarios de construcción**, con un tope de **30 créditos usados por mes calendario y por espacio de trabajo**. Puedes partir sin tarjeta. La cuota diaria se repone a las 00:00 del tiempo universal coordinado (UTC) y el saldo diario sin usar caduca. Si llegas al tope mensual, la asignación vuelve el primer día del mes siguiente a las 00:00 UTC.

Build cobra según la complejidad y el trabajo ejecutado. Plan cuesta 1 crédito por mensaje y puede sumar el costo de investigación que delega. Chat usa primero un cupo diario propio y, al agotarlo, puede consumir créditos de construcción disponibles. El tamaño numérico del cupo de Chat queda **sin dato**. Antes de construir, mira el saldo en **Workspace settings → Plans & credit usage**. Al terminar, revisa **More options → Credits used** en el mensaje. El costo del primer Build del ejercicio queda **sin dato** hasta medirlo.

Llegar a cero puede bloquear solicitudes nuevas de construcción. Puedes probar manualmente en **Preview** y publicar desde el botón **Publish** con saldo cero. Pedir que se publique desde el chat se cobra como Build. El alojamiento de la página y los créditos de ejecución para funciones del lado del servidor se rigen por condiciones distintas. Consulta las guías de planes, créditos, publicación y alojamiento de Lovable.

## 2.4 Publicación y acceso

Desde el **08-10-2026**, Lovable ofrece **Invite only** en Free y Pro. En esos planes, **Public** es el ajuste inicial del sitio y permite el acceso a cualquiera que tenga el enlace. **Invite only** permite invitar hasta 10 personas por proyecto y requiere iniciar sesión en Lovable. Quienes tienen acceso directo al proyecto, además de sus dueños y los del espacio de trabajo, también pueden abrirlo según la guía de acceso al sitio.

La visibilidad del proyecto en el editor se configura por separado. Su ajuste inicial es **Workspace** y el acceso depende del rol. Quien puede entrar al editor puede llegar a ver el código y el historial del chat. En el sitio publicado, el código enviado al navegador se puede inspeccionar.

Para el entregable, puedes hacer todo en **Preview**. Si necesitas mostrar la versión publicada, abre **Publish**, revisa **Who can view your site?**, elige **Invite only** y confirma. Prueba con una sesión autorizada y con una ventana privada sin sesión. La segunda debería quedar fuera. Si corriges la página después de publicar, usa **Publish changes** para actualizar esa versión. Consulta el registro de cambios del 08-10-2026 y las guías de publicación, acceso al sitio y acceso al proyecto de Lovable.

## 2.5 Datos, entrenamiento y seguridad

En **Free y Pro**, Lovable puede usar instrucciones, adjuntos, código, otros contenidos del proyecto y datos de uso para entrenar modelos. Si quieres excluir tus aportes futuros, abre **Account settings → Preferences**, donde el apartado de entrenamiento de modelos de Artificial Intelligence (AI) aparece como `AI model training`, y desactiva **Use my Lovable content for model training**. El ajuste es personal, opera hacia adelante y el servicio sigue procesando tus instrucciones para responder. Los espacios Business y Enterprise excluyen sus datos por defecto según su acuerdo de tratamiento y contrato. Consulta la guía de entrenamiento y privacidad de Lovable.

Antes de compartir, abre **More → Security → Run checks**. Los controles revisan permisos de base de datos, dependencias y otros riesgos. Las comprobaciones avanzadas pueden revisar el código en busca de problemas de acceso, manejo de datos y exposición de secretos. Son gratuitas. Si aparece un hallazgo crítico, revísalo antes de seguir. En el ejercicio el formulario usa memoria temporal y opciones predefinidas. Prueba un envío vacío, uno válido y la recarga. En las herramientas del navegador, revisa que el envío no inicie solicitudes de red ni guarde valores en el almacenamiento local.

:::aviso Qué dejar fuera del proyecto
- Excluye el Rol Único Tributario (RUT), nombres reales, correos, teléfonos, números de cuentas y tarjetas, saldos reales, claves y otras credenciales.
- Excluye logos, campañas, capturas, documentos internos, cuentas corporativas y conectores del banco. Aplica la misma regla a instrucciones, adjuntos, código y formulario.
- Omite el inicio de sesión, la base de datos, la analítica y las conexiones externas. Usa solo la marca y los datos ficticios de Banco Ejemplo.
:::

**Pregunta de control.** Tu página abre en una ventana privada sin iniciar sesión. ¿Qué revisarías para limitar el acceso y dónde cambiarías la preferencia de entrenamiento de tus aportes?

:::pista Revisa Who can view your site? en Publish, elige Invite only y repite la prueba con y sin sesión. La preferencia de entrenamiento se cambia en los ajustes de tu cuenta y se aplica a los aportes futuros.

# 3. Lovable o Replit

## 3.1 Qué ofrece Replit Agent

Replit Agent convierte instrucciones en lenguaje natural en aplicaciones y otros proyectos. Puede configurar el entorno, generar la aplicación, probar cambios y corregir errores. Entre sus salidas están las aplicaciones web y móviles, los tableros y los prototipos en **Design Canvas**. La guía de Replit distingue **Free Mode**, sujeto al cupo del plan, y las opciones pagadas **Auto**, **Power** y **Max**. Para pedir planificación puedes escribir la instrucción o usar **/plan**. En Free Mode, planificar también consume cupo. Consulta la documentación de Agent y la guía de precios y planes de Replit.

Replit registra puntos de control durante la construcción. Puedes volver a un punto anterior para recuperar archivos, configuración y contexto de la conversación. Puedes incluir la base de datos de desarrollo si marcas esa opción. La base de datos de producción queda fuera de esa restauración. Consulta la guía de puntos de control y restauración de Replit.

## 3.2 Qué cambió para una cuenta nueva

En **noviembre de 2026**, Replit cerró **Starter** a nuevos usuarios. Si ya tienes Starter, conservas el plan. Si te registras ahora y cumples las condiciones, Replit ofrece una prueba de **Core por 3 días**. El día exacto del cierre y las condiciones según la cuenta quedan **sin dato**.

Tabla 3. Replit según el tipo de cuenta

| **Cuenta o plan** | **Qué puedes esperar según la documentación revisada** |
| --- | --- |
| **Starter existente** | Free Mode con cupo limitado sin cifra publicada en la revisión, Lite build para cambios acotados y 1 aplicación publicada gratis por 30 días, con la insignia Made with Replit. |
| **Core** | Prueba de 3 días para cuentas nuevas elegibles. Precio publicado de referencia de 20 dólares estadounidenses al mes, con una referencia anual de 18 dólares al mes en la página consultada. La revisión encontró otra cifra anual en una captura de búsqueda. La página de precios indicaba 20 dólares para modelos de mayor capacidad, 60 proyectos en Free Mode y hasta 30 horas de chat en ese modo. |
| **Pro** | Precio de referencia publicado de 100 dólares estadounidenses al mes. |

En Core y Pro, la documentación señala que Free Mode se repone cada 5 horas y tiene un tope semanal. Starter conserva sus límites previos. La guía de publicación de Replit describe opciones de acceso público, con contraseña, para el espacio de trabajo o por invitación. El ajuste inicial para una cuenta personal queda **sin dato**. El precio real de contratación, la elegibilidad y la visibilidad se comprobarían en la cuenta antes de publicar. Consulta la documentación de Starter, la guía de precios y planes, la página de precios y la guía de publicación de Replit.

:::figure file=s17-lovable-vs-replit.svg alt="Lovable Free asigna cinco créditos diarios de construcción con tope de treinta al mes por espacio. Replit cerró Starter para nuevos usuarios en noviembre de 2026 y ofrece a quienes sean elegibles una prueba de Core de tres días." caption="Condiciones que definen si puedes hacer el ejercicio con una cuenta personal nueva. En Lovable Free, desde el 08-10-2026, la publicación es solo por invitación (hasta 10 personas)."

## 3.3 Qué usar esta semana

Para la página ficticia de Banco Ejemplo, **parte con Lovable Free**. Así puedes planificar con una cuota de construcción conocida, hacer la práctica en vista previa y usar invitaciones si necesitas publicar. Replit te sirve para explorar un proyecto si ya tienes Starter o si tu cuenta es elegible para la prueba de Core y te sirven sus condiciones. Para cualquiera de las dos herramientas, conserva el mismo alcance de práctica y usa una cuenta propia con datos ficticios.

**Pregunta de control.** Encuentras un tutorial que enseña a abrir Replit Starter para publicar una página gratis. ¿Qué verificarías antes de seguirlo?

:::pista La aplicación gratis por 30 días corresponde a cuentas que ya tienen Starter. Desde noviembre de 2026, una cuenta nueva elegible puede acceder a la prueba de Core por 3 días. Revisa qué plan aparece en tu cuenta.

# 4. Marketing con IA: segmentación

## 4.1 Describe a la audiencia y define una conducta

Segmentar es formar grupos con criterios explícitos para decidir a quién le puede servir una campaña y cómo llegar a ese grupo. La inteligencia artificial (IA) generativa puede ayudarte a proponer hipótesis, resumir hallazgos y redactar mensajes. Tú eliges las variables, compruebas los cálculos y revisas si la segmentación se justifica. La documentación de Microsoft Learn sobre segmentos de Customer Insights distingue atributos demográficos, transaccionales y conductuales. La guía de audiencias de Google Analytics muestra condiciones basadas en eventos, ventanas temporales y exclusiones.

Tabla 4. Dos formas de describir un segmento

| **Tipo** | **Qué mira** | **Cómo lo usas** |
| --- | --- | --- |
| **Demográfica** | Edad, comuna o región, ingreso o composición del hogar. | Describe al público. Para explicar una conducta necesitas evidencia de esa conducta. |
| **Conductual** | Visitas, uso de la aplicación, transacciones, última interacción, canal o contacto previo. | Especifica la acción y su período. Por ejemplo, uso de la aplicación con una interacción reciente. |

Parte por el evento de negocio que quieres medir. En una campaña de ahorro podrías observar la apertura de una cuenta, su activación o la primera transferencia. Cada opción exige una evidencia distinta. En la práctica de Banco Ejemplo, el clic y el envío simulado te permiten probar la página. Para confirmar una apertura en una campaña real tendrías que observar el evento de apertura.

## 4.2 Recencia, frecuencia y valor monetario

La **recencia, frecuencia y valor monetario (RFM)** permite ordenar registros con tres puntajes. Recencia responde cuántos días pasaron desde la última interacción. Frecuencia cuenta interacciones dentro de una ventana. Valor monetario usa una variable como el saldo o el margen promedio, según la pregunta de negocio. Esta semana usarás saldo promedio como aproximación didáctica. La pauta es una heurística y debes guardar sus umbrales junto con el resultado.

Tabla 5. Umbrales usados en el laboratorio de Banco Ejemplo

| **Dimensión** | **3 puntos** | **2 puntos** | **1 punto** |
| --- | --- | --- | --- |
| **Recencia (R), días desde la última interacción** | Hasta 15 | De 16 a 60 | Más de 60 |
| **Frecuencia (F), transacciones en seis meses** | 15 o más | De 8 a 14 | Hasta 7 |
| **Valor monetario (M), saldo promedio en pesos chilenos** | $1.000.000 o más | De $300.000 a $999.999 | Menos de $300.000 |

Une los tres puntajes en ese orden. En la ficha ficticia **C001**, 12 días, 18 transacciones y $1.200.000 de saldo promedio dan **333**. En **C004**, 90 días, 6 transacciones y $300.000 dan **112**. En **C010**, 30 días, 11 transacciones y $600.000 dan **222**. La regla de este laboratorio llama «Alto valor y alta actividad» a **333**, «Bajo vínculo y en riesgo» a las fichas con **R o F igual a 1** y «Valor medio, activo» al resto. Las etiquetas describen la pauta ficticia. El saldo, por sí solo, deja la rentabilidad como **sin dato**.

Calcula el código de cada ficha y asigna su segmento. Compara tu respuesta con la retroalimentación y anota qué dimensión te hizo cambiar de grupo.

:::lab id=s17-segmentacion-rfm label="Asigna segmentos RFM en Banco Ejemplo"

:::figure file=s17-rfm-segmentos.svg alt="Esquema RFM: recencia, frecuencia y valor monetario puntúan de 1 a 3 cada ficha ficticia, y los tres puntajes se unen en un código que define el segmento." caption="Cómo se arma el puntaje RFM del conjunto ficticio de 12 fichas."

## 4.3 Clusters y elección del segmento

Los *clusters* son grupos estadísticos que surgen a partir de la similitud entre registros en las variables que elegiste. Para explorarlos, limpia los datos, pon en escalas comparables las variables numéricas y revisa qué caracteriza a cada grupo. El método de las *k* medias requiere elegir cuántos grupos buscar. El agrupamiento jerárquico permite explorar cómo se van formando. Después valida si los grupos se pueden explicar en términos de negocio y si se sostienen fuera de la muestra. Las 12 fichas de Banco Ejemplo sirven para practicar una regla y dejan la validación estadística como **sin dato**.

Para elegir el segmento ficticio, compara necesidad, tamaño y acceso por el canal, valor esperado, riesgo y legalidad. Puedes pedirle a un modelo que describa grupos o sugiera nombres y mensajes, usando solo la tabla ficticia o estadísticas públicas agregadas. Revisa las exclusiones y evita variables sensibles o sustitutos injustificados de esas variables. Usa el puntaje para discutir una hipótesis comercial. Deja fuera decisiones de crédito, precio y elegibilidad.

La Ley 21.719 entra en vigencia el **15-10-2027**, según la Ley 21.855. Si una campaña real usa perfilamiento, la revisión debe considerar finalidad, base de licitud, datos mínimos, transparencia y los derechos aplicables a decisiones automatizadas. En este ejercicio trabaja solo con fichas ficticias de Banco Ejemplo.

**Pregunta de control.** Dos fichas tienen el mismo saldo promedio, pero una registra una interacción reciente y la otra lleva meses sin actividad. ¿Qué cambia en el puntaje y qué evidencia te falta para hablar de rentabilidad?

:::pista Con el mismo saldo, el componente M es igual. La ficha con más días desde la última interacción puede bajar de tramo en R. La rentabilidad queda sin dato mientras solo tengas saldo y actividad.

# 5. Análisis de mercado con datos públicos chilenos

## 5.1 Qué pregunta responde cada fuente

Para justificar la campaña, elige un dato que ayude a explicar tu hipótesis y registra el período, la fecha de publicación, la unidad y la población cubierta. Los datos agregados permiten describir el contexto. La caracterización del segmento del ejercicio sale de las fichas ficticias.

Tabla 6. Fuentes para armar el contexto del caso

| **Fuente** | **Qué revisas** | **Qué puedes llevar a la ficha de campaña** |
| --- | --- | --- |
| **Comisión para el Mercado Financiero (CMF)** | Informe mensual de desempeño de bancos y cooperativas supervisadas. Actividad, colocaciones y riesgo. | Contexto de actividad y riesgo de la banca en un período definido. |
| **Banco Central de Chile (BCCh)** | Informe de Estabilidad Financiera (IEF). Condiciones financieras, capacidad de pago y riesgos para el sistema. | Un riesgo del entorno que convenga considerar al redactar la campaña. |
| **Instituto Nacional de Estadísticas (INE)** | Encuesta Suplementaria de Ingresos (ESI) y proyecciones de población. | Una referencia de ingresos laborales o del cambio demográfico, con su población y período. |
| **Asociación de Bancos e Instituciones Financieras (ABIF)** | Informe gremial con cifras de colocaciones y riesgo por cartera. | Una segunda lectura del mercado, con el alcance de su propia serie. |

## 5.2 CMF y ABIF, dos lecturas de octubre de 2026

Tabla 7. Colocaciones y riesgo publicados para octubre de 2026

| **Publicación** | **Fecha de publicación** | **Colocaciones totales reportadas** | **Crecimiento real en 12 meses** | **Mora de 90 días o más** | **Provisiones** |
| --- | --- | --- | --- | --- | --- |
| **CMF, desempeño bancario** | 27-11-2026 | 293.580 millones de dólares estadounidenses | 2,03% | 2,33% | 2,47% |
| **ABIF Informa N.º 243** | 30-11-2026 | 257 mil millones de dólares estadounidenses | 1,1% | 2,35% | 3,28% |

ABIF excluye filiales y sucursales extranjeras y ajusta montos por unidad de fomento (UF). La conciliación exacta del alcance y de las provisiones de ambas publicaciones queda **sin dato**. Si citas el 2,03%, identifica a la CMF y el período de su serie. Si citas el 1,1%, identifica el informe de ABIF y su alcance. Conserva los indicadores de cada serie juntos.

## 5.3 Ingreso, población y estabilidad

En la **Encuesta Suplementaria de Ingresos 2025**, publicada el **14-07-2026**, el INE informó un ingreso laboral promedio de **$962.945** y una mediana de **$680.000**. La mediana indica que la mitad de las personas ocupadas percibió ese monto o menos. Si quieres describir el centro de la distribución, usa la mediana e identifica a las personas ocupadas como la población de referencia. El ingreso de tu segmento ficticio depende de sus propias fichas.

Las **proyecciones de población Base 2024**, publicadas por el INE el **30-11-2026**, estiman **20.150.948** habitantes para 2026 y un máximo de **20.643.490** en 2035, seguido de una disminución a **19.816.858** en 2050. Son proyecciones. Puedes usarlas para preguntarte si la audiencia que elegiste cubre las necesidades que quieres explorar a futuro.

En el **Informe de Estabilidad Financiera del segundo semestre de 2026**, publicado el **17-11-2026**, el BCCh describe riesgos internacionales elevados, señales de deterioro en la capacidad de pago de hogares y empresas, y capacidad de la banca local para mantenerse solvente ante un escenario de tensión severa. El resumen también destaca riesgos crecientes de ciberseguridad. Para Banco Ejemplo, el informe puede orientar una revisión de riesgos. La respuesta de la audiencia al mensaje requiere una prueba de campaña.

## 5.4 Del dato a la decisión

Escribe el fundamento de campaña en tres pasos. Primero registra un dato con su fuente y período. Después explica qué hipótesis te ayuda a formular. Por último, señala cómo probarías esa hipótesis. Por ejemplo, puedes usar la mediana de ingresos laborales como contexto, proponer un mensaje claro sobre cómo funciona el ahorro y probar si las personas entienden la acción sugerida. La comprensión del mensaje se mide con una prueba y queda **sin dato** hasta observarla.

**Pregunta de control.** En la ficha de campaña aparecen el crecimiento de colocaciones de la CMF y las provisiones de ABIF como si fueran de una misma serie. ¿Cómo corregirías la lectura?

:::pista Registra cada indicador con su publicación, fecha, período y alcance. ABIF excluye filiales y sucursales extranjeras y ajusta montos por unidad de fomento. La conciliación exacta entre series queda sin dato.

# 6. Evaluar una campaña con IA

## 6.1 Del alcance a la conversión

La inteligencia artificial (IA) te ayuda a revisar el mensaje antes de mostrarlo. Para medir el resultado de una campaña necesitas definir qué acción cuenta como éxito, quién entra en el cálculo y durante qué período vas a observarla. En Banco Ejemplo, la página permite simular interés por una cuenta de ahorro. Completar ese formulario demuestra que funciona el recorrido del prototipo. En el diseño de campaña, abrir una cuenta y hacer la primera transacción son eventos distintos y se medirían por separado.

:::figure file=s17-flujo-campana.svg alt="Flujo de seis pasos: segmentar con datos ficticios, redactar la campaña, prototipar la página, evaluarla con una rúbrica, revisar normativa y datos, y decidir." caption="Del segmento a la decisión. El modelo revisa el borrador y la revisión humana comprueba los hallazgos y las restricciones."

Antes de diseñar el mensaje, elige una métrica primaria y escribe cómo la calcularías. Si el objetivo es abrir cuentas, define la conversión como cuenta abierta y declara el denominador. En la pizarra del ejercicio, la tasa divide las conversiones por las personas alcanzadas. Si estás observando un experimento, usa poblaciones comparables y aplica la misma regla en ambos grupos. Registra el período junto a cada tasa. Cuando dos tasas usan distintos denominadores, la comparación puede cambiar aunque el número de conversiones sea el mismo.

Tabla 8. Embudo mínimo para revisar una campaña
| Etapa | Qué puedes contar | Qué te ayuda a diagnosticar |
| --- | --- | --- |
| Alcance | Impresiones y personas únicas | Si el mensaje llegó al segmento |
| Interacción | Clics y tasa de clics (CTR) | Si el mensaje despertó interés |
| Página de campaña | Sesiones, rebote y tiempo | Qué pasó al llegar a la página |
| Formulario | Inicios y formularios completos | En qué paso aparece fricción |
| Conversión | Cuenta abierta o contacto calificado, según el objetivo | Si ocurrió el evento definido de antemano |
| Activación | Primera transacción o uso de la aplicación | Si hubo uso después de la apertura |
| Retención | Saldo o transacción a 30, 60 o 90 días | Si el uso se sostuvo |

Lee el embudo en orden. Si aumentan los clics y las aperturas quedan iguales, revisa la relación entre el mensaje, las condiciones de la oferta y el formulario. Ese patrón orienta la revisión, pero admite más de una explicación. Añade al tablero los reclamos y el costo de atenderlos. Un aumento de conversiones puede venir acompañado de dudas sobre la promesa que conviene indagar antes de sostener la campaña.

## 6.2 Costos, efecto incremental y prueba A/B

En este ejercicio, el costo de adquisición de clientes (CAC) es el costo total de la campaña dividido por los clientes nuevos atribuidos. El costo por acción (CPA) divide ese costo por las conversiones atribuidas según el evento que hayas definido. Si la conversión es completar un formulario, el cálculo te da el costo por formulario completo. Declara si sumaste medios, agencia, producción y tecnología. Registra también cómo atribuiste los resultados y distingue los canales pagado, orgánico, directo y de referidos. Si faltan el costo o un denominador utilizable, consigna qué dato falta y deja el resultado como «sin dato».

El efecto incremental (*uplift*) absoluto es la tasa de conversión del grupo tratado menos la tasa del grupo de control, expresada en puntos porcentuales. Para el efecto incremental relativo, divide esa diferencia por la tasa del control y expresa el resultado como porcentaje. Si la tasa del control es cero, el efecto relativo queda indefinido. Conservar los numeradores y denominadores junto a los porcentajes te permite revisar la cuenta y entender cuántos casos explican la diferencia.

Una prueba A/B compara dos variantes. Define si quieres estimar el efecto de enviar la campaña frente a un control sin campaña o el efecto de cambiar una pieza frente a la versión de referencia. Elige la unidad de asignación, como persona, cuenta o territorio, y aleatoriza a ese nivel. Mantén el mismo período, evita cambiar los mensajes a mitad de la prueba y fija antes la métrica primaria y la regla de decisión. Estima el tamaño muestral necesario y, al reportar, incluye la duración, el tamaño del efecto y su intervalo de confianza. Una diferencia pequeña con pocos casos deja abierta la decisión.

En la tabla de Banco Ejemplo, cinco de los siete registros con contacto previo tienen una compra registrada y ninguno de los cinco registros sin contacto tiene compra. La tabla no documenta asignación aleatoria. Registra «diferencia observada, no causal» y conserva las fracciones 5/7 y 0/5. Para practicar el cálculo incremental, define por separado un escenario simulado con tratamiento y control y rotula el resultado como simulación. Las doce filas enseñan el procedimiento y sirven para discutir el diseño de una prueba.

:::pista Si el texto A consigue más clics que el texto B, ¿qué datos del embudo y del diseño experimental necesitas antes de afirmar que produjo más aperturas?

## 6.3 Un modelo de lenguaje como evaluador

Usa un modelo de lenguaje grande (LLM) para revisar dos borradores con las mismas instrucciones. Dale el segmento ficticio, el objetivo, las condiciones permitidas y la rúbrica. Pídele que puntúe de 1 a 5 la claridad, la veracidad, el tono, la ausencia de promesas engañosas, la adecuación al segmento y el respeto de las restricciones. Por cada puntaje, exige la frase de la pieza que lo explica. Guarda la versión del texto evaluado para que otra persona pueda reproducir la revisión.

:::caso Dos borradores de Banco Ejemplo
Eres evaluador de una campaña ficticia de Banco Ejemplo. Recibirás un segmento, las condiciones permitidas y dos textos. Evalúa cada texto de 1 a 5 en claridad, veracidad, tono, ausencia de promesas engañosas, adecuación al segmento y cumplimiento de las restricciones. Devuelve los puntajes, una cita de la pieza por criterio, los riesgos, los cambios sugeridos y tu nivel de confianza. Escribe «no verificable» si te falta respaldo. Usa únicamente el material entregado y evita inventar cifras, condiciones o normas.
:::

Haz una pasada con cada orden, primero A y B y luego B y A. Mantén las condiciones iguales y revisa si el puntaje sigue a la pieza o a su posición. El modelo puede premiar el texto más largo, el formato más vistoso, la primera o la última opción, e incluso inventar una justificación. Compara sus razones con tu lectura. Si el modelo ofrece una cita, ubícala en la pieza. Si dice que un beneficio es verdadero, busca el respaldo. Que una explicación suene segura no aporta evidencia por sí solo.

Guarda la revisión humana junto con la evaluación del modelo. Puedes conservar una sugerencia de claridad, devolver una promesa para que se corrija o dejar un punto abierto por falta de antecedentes. La rúbrica de textos orienta esa decisión editorial. La evidencia de impacto comercial viene del diseño de medición, y la revisión normativa y de riesgos requiere consultar las fuentes y comprobar los controles.

# 7. Normativa y riesgos

## 7.1 Publicidad y conducta de mercado

El artículo 28 de la **Ley 19.496**, recogido por el Servicio Nacional del Consumidor (SERNAC), aborda mensajes publicitarios que inducen a error o engaño sobre aspectos como las características relevantes, el precio, las tarifas, la forma de pago, el costo del crédito o la garantía. El texto refundido de la ley se fijó mediante el Decreto con Fuerza de Ley N.º 3, publicado el 31-05-2021. Para revisar la pieza del ejercicio, subraya la promesa principal y contrástala con las condiciones que se muestran en la misma página. Usa el ejemplo ficticio «Simula tu interés en una cuenta de ahorro» y revisa que la confirmación también describa una simulación.

El **Documento de Política de Conducta de Mercado** de la Comisión para el Mercado Financiero (CMF), de junio de 2021, es una guía de estándares y buenas prácticas. Expone cinco principios: trato justo, gestión de conflictos de interés, protección de la información, transparencia en la comercialización y publicidad, y gestión diligente de reclamos. El capítulo 1-13, letra G, de la Recopilación Actualizada de Normas (RAN) aborda la calidad de atención a usuarios y la transparencia de la información en la evaluación de gestión y solvencia.

Al revisar el prototipo, registra el respaldo de cualquier afirmación sobre condiciones, costos o beneficios. Si una pieza sugiere una rentabilidad, una aprobación o una ventaja que el caso ficticio no respalda, corrígela antes de compartir. Para un proyecto posterior, deja señalada la necesidad de revisar con cumplimiento las disposiciones específicas del producto. La práctica de esta semana se completa en tu cuenta personal y con Banco Ejemplo.

## 7.2 Datos personales y vigencia

El artículo 4 de la **Ley 19.628** se refiere a la autorización legal o al consentimiento expreso para el tratamiento de datos, y contempla excepciones. Entre las reglas de autorización, el artículo indica que debe informarse la finalidad y la posible comunicación al público, que la autorización debe constar por escrito y que puede revocarse sin efecto retroactivo.

La **Ley 21.719**, publicada el 13-12-2024, regula la protección y el tratamiento de datos personales y crea la Agencia de Protección de Datos Personales. Su entrada en vigencia quedó fijada para el **15-10-2027** por la **Ley 21.855**, publicada en el Diario Oficial el 23-11-2026.

La Ley 21.719 define el perfilamiento en el artículo 2 y aborda el ámbito territorial en el artículo 1 bis. El artículo 12 regula el consentimiento. El artículo 16 aborda los datos sensibles. El artículo 8 bis se refiere a las decisiones basadas en tratamiento automatizado, incluido el perfilamiento, que producen efectos jurídicos o afectan significativamente a la persona. El artículo 14 ter, letra l, incluye deberes de información sobre estas decisiones. El artículo 4 recoge los derechos de acceso, rectificación, supresión, oposición, portabilidad y bloqueo.

En la ficha del ejercicio, indica qué finalidad tendría cada dato si se planteara un piloto, qué información sería indispensable, qué queda por validar sobre la base de licitud y la conservación, y cómo se atenderían los reclamos y el ejercicio de derechos. En el prototipo, reemplaza la captura por opciones de prueba predefinidas. Mantén credenciales, identificadores, datos de contacto y material interno fuera de los mensajes, adjuntos y código.

## 7.3 Riesgos al usar inteligencia artificial

El Instituto Nacional de Estándares y Tecnología de Estados Unidos (NIST) describe riesgos de la inteligencia artificial (IA) generativa como el sesgo dañino, la confabulación y la exposición de datos. En una campaña, revisa el segmento, la pieza, los recursos visuales y los permisos de la herramienta. La revisión debe dejar una prueba o una acción concreta por riesgo.

Tabla 9. Señales y controles para la campaña
| Riesgo | Qué observar | Qué puedes comprobar |
| --- | --- | --- |
| Sesgo o exclusión | Una variable funciona como sustituto de vulnerabilidad o un grupo recibe una oferta peor sin justificación | Revisa las variables, compara los resultados por subgrupo y documenta la decisión |
| Confabulación | Aparece una tasa, una cifra de mercado o una cita que el material de trabajo no respalda | Contrasta cada afirmación con la fuente oficial y guarda la evidencia |
| Contenido engañoso | La promesa contradice las condiciones o una imagen o voz sintética podría confundirse con una persona real | Corrige la pieza, revisa condiciones y costos y deja señalada la necesidad de revisión legal si se plantea usar imagen o voz de este tipo |
| Privacidad | Se cargaron datos reales o hay valores persistentes en el formulario | Usa datos ficticios, reduce los campos y revisa las condiciones de retención y entrenamiento |
| Seguridad | Hay claves en el chat o accesos más amplios que los definidos para la prueba | Excluye secretos, limita permisos y prueba el acceso a la página desde una sesión sin autorización |
| Derechos de autor | Una imagen, una tipografía, un texto o una marca carece de respaldo de procedencia | Usa material propio o con licencia y deja constancia de la procedencia |

Una pieza puede quedar clara y mantener un sesgo en el segmento. Por ejemplo, mira si el canal elegido deja fuera a parte de la audiencia antes de dar por válida la segmentación. Revisa también que las afirmaciones que el modelo dio por válidas tengan evidencia propia. Para activos generados con IA, la protección puede variar según la jurisdicción. Registra qué recurso usaste y qué términos revisaste.

:::pista ¿Qué evidencia guardarías para demostrar que corregiste una promesa y que el formulario simulado no transmite ni conserva los valores ingresados?

# 8. Laboratorio guiado: de la medición a la decisión

## 8.1 Calcula el efecto de una campaña ficticia

Este laboratorio junta lo que viste en los capítulos 4 a 7. Parte de un ensayo ficticio de Banco Ejemplo: 800 personas ficticias repartidas al azar en un grupo tratado y un grupo de control, con el mismo período para ambos. En el tratado hubo 36 cuentas abiertas de 400 personas y en el control, 20 de 400. La campaña costó $1.200.000 ficticios.

Haz primero los cálculos en una planilla o a mano, con el numerador y el denominador a la vista. Luego responde en el laboratorio. Las cuentas son estas: tasa del tratado, tasa del control, diferencia en puntos porcentuales, efecto relativo sobre la tasa del control y costo por conversión incremental. Cada resultado se explica en el laboratorio al revisar las respuestas.

:::lab id=s17-efecto-incremental label="Calcula el efecto incremental de una campaña ficticia"

:::pista Si el grupo tratado tuvo 36 cuentas y el de control 20, ¿por qué el costo por cuenta incremental no se calcula dividiendo el gasto por 36?

## 8.2 De la cifra a la decisión

Con los cálculos hechos, escribe una decisión de tres líneas: qué observaste, qué puedes afirmar con este diseño y qué medirías antes de ampliar la campaña. Una sola prueba pequeña pide cautela. Revisa también el reclamo, la retención y las restricciones normativas del capítulo 7 antes de proponer escalar. Si en tu ejercicio real no hay grupo de control, registra la cifra como diferencia observada y no como efecto de la campaña.

# 9. El entregable: prototipo de una campaña evaluada con IA

## 9.1 Encuadre y agenda de 90 minutos

Prepara una campaña de cuenta de ahorro para **Banco Ejemplo**. Trabaja con tu cuenta personal, en la vista previa de la herramienta elegida, y con los doce registros ficticios del ejercicio de segmentación. El objetivo es entregar un prototipo navegable y una decisión de revisión respaldada por evidencia. Si el caso ya está armado en Lovable, usa esa versión como punto de partida para dedicar el tiempo a revisar la campaña y el formulario.

Tabla 10. Agenda del ejercicio
| Minutos | Actividad | Evidencia que dejas |
| --- | --- | --- |
| 0–10 | Define el objetivo y fija las reglas de datos | Encargo de una página |
| 10–30 | Calcula recencia, frecuencia y valor monetario (RFM) y propone tres segmentos | Tabla con las reglas, los grupos y sus límites |
| 30–45 | Elige un segmento y contrasta el contexto con la Comisión para el Mercado Financiero (CMF), el Instituto Nacional de Estadísticas (INE) o el Banco Central de Chile (BCCh) | Un párrafo con el fundamento, la fuente y el alcance de la cifra |
| 45–60 | Define la promesa, el canal, la métrica primaria y el grupo de control | Ficha de campaña y recorrido de la página |
| 60–75 | Evalúa dos textos con un modelo de lenguaje grande (LLM) y la rúbrica | Puntajes, evidencia textual y cambios |
| 75–90 | Aplica el checklist, prueba la página y revisa la decisión | Registro de pruebas, riesgos y asuntos pendientes |

Para calcular RFM, aplica la misma regla a todos los registros y conserva los puntajes por separado. C001 queda con 333 por sus 12 días de recencia, 18 transacciones y saldo promedio ficticio de $1.200.000. C004 queda con 112 y C010 con 222. Revisa qué necesidad y qué canal justificarían elegir uno de esos segmentos. Si usas una cifra oficial, consigna el universo y el período. Del saldo ficticio puedes describir el valor de la variable observada. Para estimar rentabilidad te faltan otros antecedentes.

La tabla reúne las variables ficticias que necesitas para calcular los puntajes y comparar los resultados registrados según contacto previo. En las dos últimas columnas, 1 significa «sí» y 0 significa «no».

Tabla 11. Registros ficticios de Banco Ejemplo para la planilla
| Ficha | Recencia en días | Transacciones en seis meses | Saldo promedio en pesos chilenos | Contacto previo | Compra registrada |
| --- | --- | --- | --- | --- | --- |
| C001 | 12 | 18 | $1.200.000 | 1 | 1 |
| C002 | 45 | 9 | $450.000 | 0 | 0 |
| C003 | 5 | 30 | $8.500.000 | 1 | 1 |
| C004 | 90 | 6 | $300.000 | 0 | 0 |
| C005 | 20 | 14 | $700.000 | 1 | 0 |
| C006 | 150 | 4 | $150.000 | 0 | 0 |
| C007 | 60 | 7 | $250.000 | 1 | 0 |
| C008 | 10 | 22 | $4.200.000 | 1 | 1 |
| C009 | 200 | 3 | $80.000 | 0 | 0 |
| C010 | 30 | 11 | $600.000 | 1 | 1 |
| C011 | 75 | 8 | $350.000 | 0 | 0 |
| C012 | 15 | 16 | $900.000 | 1 | 1 |

## 9.2 Qué guardar como evidencia

1. **Segmentación y ficha de campaña.** Entrega el segmento, la necesidad, el fundamento de mercado, una frase de promesa, la condición que debe verse en la pieza, el canal, la métrica primaria, el control y la duración. Registra el costo estimado, el costo de adquisición de clientes (CAC) objetivo, el efecto incremental mínimo aceptable y el riesgo principal con su medida de mitigación. Marca como supuestos las cifras del escenario simulado. Si un valor falta, escribe «sin dato» y deja la fórmula con sus insumos.
2. **Planilla de medición.** Deja los numeradores y denominadores de conversión, los costos incluidos y el cálculo de CAC. Separa el ejercicio de efecto incremental con tratamiento y control simulados de la comparación descriptiva que permiten las doce filas. Anota qué haría falta para medir causalidad y qué evento usarías si el objetivo cambiara de apertura a activación.
3. **Prototipo y pruebas.** Muestra la identificación de campaña ficticia, la promesa, el botón que lleva al formulario y la confirmación de prueba. Guarda evidencia del envío vacío, del envío con una opción ficticia, del uso con teclado y del recorrido en móvil. Comprueba los enlaces. Si revisas el envío en el navegador, verifica que no genere solicitudes de red del formulario y que sus valores no aparezcan en el almacenamiento local.
4. **Evaluación con inteligencia artificial (IA) y revisión humana.** Conserva las dos versiones, la rúbrica, las frases que fundamentaron el puntaje y la corrección que incorporaste. Deja el registro de revisión de promesas, licencias, sesgos, permisos y privacidad. Cierra con una decisión sobre el prototipo y con los puntos que quedan por verificar antes de cualquier piloto.

:::lab id=s17-landing-checklist

En el laboratorio, marca los hallazgos que requieren una corrección o una prueba adicional. Cuando termines, aplica esos controles a tu propia página. Una confirmación en pantalla demuestra lo que ve la persona. Para comprobar el manejo de datos, revisa también el almacenamiento y las solicitudes del navegador. Si una prueba queda pendiente, anota cuál y guarda el resultado de las que sí hiciste.

## 9.3 Rúbrica del programa

El modelo puntúa las piezas de 1 a 5. Para el entregable completo usa la rúbrica del programa, de 1 a 7. Evalúa la aplicabilidad como ejercicio de caso: describe la necesidad y el beneficio esperado con Banco Ejemplo, y plantea una métrica y una ruta de validación usando solo información ficticia. Sin evidencia de funcionamiento, la nota de ejecución práctica no pasa de 4,0.

Tabla 12. Rúbrica del entregable de la semana 17
| Criterio | Peso | Nota 3 | Nota 5 | Nota 7 |
| --- | --- | --- | --- | --- |
| Dominio conceptual | 30% | Enumera definiciones | Explica la segmentación, la métrica y los límites de la evaluación | Predice cuándo falla la atribución o la evaluación y plantea una alternativa |
| Ejecución práctica | 30% | El prototipo falla o falta evidencia | El recorrido base funciona y tiene evidencia | Presenta evidencia del caso base y de las pruebas de borde del formulario |
| Riesgo y gobierno | 20% | Omite los datos o los riesgos | Clasifica los datos ficticios e identifica controles | Aplica y verifica controles de datos, acceso, contenido y procedencia |
| Aplicabilidad al banco | 20% | La campaña describe una necesidad genérica | El caso de Banco Ejemplo define la necesidad y a quién beneficia | Vincula la necesidad con una métrica y una ruta de implementación por validar |

:::pista Cuando presentes el prototipo, ¿qué evidencia mostrarías de una decisión basada en datos, de una corrección sugerida por el modelo y de un control que probaste por tu cuenta?

# 10. Glosario

| Término | Definición |
| --- | --- |
| Activación | Primera acción que muestra uso del producto después de la apertura, como la primera transacción. |
| Atribución | Regla con la que asignas una conversión a una campaña o canal. Por sí sola describe a qué canal se asignó el resultado. |
| Costo de adquisición de clientes (CAC) | Costo total de campaña dividido por los clientes nuevos atribuidos. Debes declarar los costos incluidos. |
| Costo por acción (CPA) | Costo total de campaña dividido por las conversiones atribuidas al evento definido. |
| Tasa de clics (CTR) | Proporción de impresiones que generan un clic. |
| Segmentación demográfica | Agrupación por atributos descriptivos, como edad o comuna. |
| Segmentación conductual | Agrupación a partir de eventos observables, como uso de la aplicación o transacciones. |
| Recencia, frecuencia y valor monetario (RFM) | Heurística que puntúa cuánto tiempo pasó desde la última actividad, cuántas veces ocurrió y qué valor se observó. |
| Clúster | Grupo que resulta de aplicar un método estadístico a variables seleccionadas. |
| Página de campaña (*landing*) | Página a la que llega la persona desde una pieza y donde puede realizar la acción propuesta. |
| Embudo (*funnel*) | Secuencia de etapas que permite observar dónde avanzan las personas y dónde dejan el recorrido. |
| Conversión | Acción que definiste como resultado de campaña, como una apertura o un contacto calificado. |
| Prueba A/B | Comparación de dos variantes con asignación aleatoria y una regla de decisión definida antes de comenzar. |
| Grupo de control | Grupo de referencia que permite comparar la tasa observada con la del grupo tratado. |
| Efecto incremental (*uplift*) | Diferencia entre la tasa de conversión del grupo tratado y la del control. Su versión relativa divide esa diferencia por la tasa del control. |
| Modelo de lenguaje grande (LLM) | Modelo que puede generar textos y aplicar una rúbrica a un borrador. Sus juicios requieren revisión. |
| Confabulación | Producción de contenido falso o erróneo que parece seguro, como una cifra o una cita inventada. |
| Perfilamiento | Tratamiento automatizado de datos para evaluar o predecir aspectos de una persona, como preferencias o comportamiento. |
| Variable sustituta (*proxy*) | Variable usada en lugar de otra. Puede reproducir una exclusión si se relaciona con una característica sensible o con vulnerabilidad. |
| Minimización de datos | Uso de los datos indispensables para la finalidad declarada. |

# 11. Autoevaluación

Responde primero sin mirar las secciones. Cuando revises la guía de cada pregunta, marca qué parte puedes explicar con tu prototipo o con un registro de prueba.

1. ¿Qué probarías en la vista previa para demostrar que la página de Banco Ejemplo funciona y que el envío simulado no conserva ni transmite la selección?
:::guia anchor="capitulo-9-2" label="§8.2 Qué guardar como evidencia" | Describe el recorrido base, el envío vacío y con una opción de prueba, y el uso en móvil y con teclado. | Pide revisión de solicitudes de red y almacenamiento, además de registrar el resultado de cada prueba.
2. Si partes hoy con tu cuenta personal, ¿qué revisarías antes de elegir entre Lovable y Replit? ¿Dónde probarías la página antes de decidir si la compartes?
:::guia anchor="capitulo-3-3" label="§3.3 Qué usar esta semana" | Distingue el acceso disponible para una cuenta nueva y comprueba el plan o cupo de construcción. | Usa la vista previa antes de compartir y verifica el acceso con una sesión que no esté autorizada si publicas por invitación.
3. ¿Por qué C001 queda con 333 en recencia, frecuencia y valor monetario (RFM)? ¿Qué conclusión puedes sacar de ese código?
:::guia anchor="capitulo-4-2" label="§4.2 Recencia, frecuencia y valor monetario" | Aplica los umbrales de la práctica a 12 días de recencia, 18 transacciones y $1.200.000 de saldo promedio ficticio. | Describe el nivel de actividad y el saldo observado, y explica qué antecedentes faltan para inferir rentabilidad.
4. ¿Cómo usarías un dato de mercado para justificar el contexto de la campaña? ¿Qué revisarías al comparar dos fuentes sobre colocaciones?
:::guia anchor="capitulo-5-2" label="§5.2 Dos lecturas de octubre de 2026" | Identifica la fuente y el período, y explica qué te ayuda a preguntar el dato para el segmento. | Revisa cobertura, unidades y definición antes de comparar las cifras, y distingue el dato agregado de la evidencia sobre las personas del caso.
5. Si suben los clics pero las aperturas quedan iguales, ¿cuál es el resultado de campaña si habías definido la apertura como conversión? ¿Qué revisarías primero?
:::guia anchor="capitulo-6-1" label="§6.1 Del alcance a la conversión" | Identifica la apertura como métrica primaria y el clic como dato de diagnóstico. | Propone revisar la página, los pasos del formulario y la coherencia de la promesa con las condiciones, y pide numeradores, denominadores y período.
6. ¿Cuándo coincide el costo de adquisición de clientes (CAC) con el costo por acción (CPA)? ¿Qué evidencia necesitas para calcularlos?
:::guia anchor="capitulo-6-2" label="§6.2 Costos, efecto incremental y prueba A/B" | Da el numerador y el denominador de cada cálculo y explica cuándo la conversión equivale a adquirir un cliente nuevo. | Declara costos incluidos, ventana y atribución, y consigna «sin dato» cuando un insumo indispensable falta.
7. ¿Qué cambia entre agrupar por contacto previo y asignar al azar tratamiento y control? ¿Cómo calcularías el efecto incremental en el segundo caso?
:::guia anchor="capitulo-6-2" label="§6.2 Costos, efecto incremental y prueba A/B" | Distingue una comparación descriptiva de una prueba con control y asignación aleatoria, e indica el límite de las doce filas. | Resta la tasa de control de la tasa tratada y divide esa diferencia por la tasa de control para calcular el efecto relativo cuando la tasa de control es mayor que cero.
8. Si un modelo de lenguaje grande (LLM) da mejor puntaje al texto más largo y cita una frase que no encuentras, ¿cómo revisas su juicio?
:::guia anchor="capitulo-6-3" label="§6.3 Un modelo de lenguaje como evaluador" | Repite con el orden cambiado y compara con la rúbrica y una revisión humana. | Busca la cita en la pieza, documenta si falta respaldo y corrige o descarta el juicio según la evidencia.
9. ¿Qué fuente consultarías para revisar una promesa publicitaria, cuál orienta la conducta de mercado y desde cuándo entra en vigencia la Ley 21.719?
:::guia anchor="capitulo-7-1" label="§7.1 Publicidad y conducta de mercado" | Relaciona el artículo 28 de la Ley 19.496 con la promesa y distingue la guía de conducta de mercado de la normativa. | Ubica la Ley 19.628 en el tratamiento de datos y señala la entrada en vigencia de la Ley 21.719 el 15-10-2027, fijada por la Ley 21.855.
10. Al cerrar el ejercicio, ¿qué harías si el segmento usa una variable que puede excluir a un grupo y la landing muestra una imagen sin procedencia registrada?
:::guia anchor="capitulo-7-3" label="§7.3 Riesgos al usar inteligencia artificial" | Revisa la variable, comprueba su efecto por subgrupo y documenta la decisión. | Comprueba la licencia o reemplaza el recurso y guarda la evidencia junto con el registro de riesgos.

# 12. Cómo usar este apunte con el tutor

Lleva la ficha de Banco Ejemplo, la planilla de métricas, las dos versiones del mensaje y el registro de pruebas. Pídele al tutor que elija una conclusión que parezca firme y te haga defenderla con los datos del ejercicio. Después, pídele que cambie el objetivo de apertura a activación o que retire el grupo de control. Explica qué evidencia conservarías y qué resultados quedarían pendientes.

:::aviso PROMPT PARA LA SESIÓN
Eres mi tutor de la semana 17, «Prototipado y marketing». Ya leí el apunte e hice la autoevaluación. Voy a mostrarte un prototipo de Banco Ejemplo, una campaña ficticia de cuenta de ahorro preparada en mi cuenta personal. Todo lo que comparta para el ejercicio será ficticio. Antes de empezar, revisa las condiciones actuales de Lovable y Replit y la fecha de vigencia de la Ley 21.719. Si alguna fuente queda pendiente, identifica cuál.

Hazme cinco preguntas de comprobación, una a la vez y sin pistas. Pídeme justificar el segmento, distinguir la métrica primaria de las métricas de diagnóstico, explicar qué puedo concluir con y sin control, mostrar cómo revisé un juicio del modelo de lenguaje y enseñar la evidencia de una prueba de la página. Si falta un elemento en mi respuesta, pregúntame por ese punto. Para cerrar la revisión, aplica los cuatro criterios del capítulo 8 e indica qué evidencia falta para cada criterio que lo requiera.

Cuando diga que cerramos la semana, hazme un quiz de seis preguntas, una a la vez y sin pistas. Usa tres de esta semana, dos de semanas anteriores y una de aplicación a un caso nuevo. Al terminar, dame una bitácora breve con lo que logré y las brechas que siguen abiertas.
:::

# 13. Bibliografía y recursos para profundizar

Revisión documental de las fuentes de la semana el 08-12-2026. Verificación de la fecha de vigencia en el Diario Oficial el 09-12-2026. Los dos enlaces legales tienen respuesta 200 en el registro previo de comprobación del cuaderno. Para las demás referencias, el enlace queda pendiente de comprobar con curl.

:::ruta-minima RUTA MÍNIMA DE LA SEMANA
- Consulta la documentación de Lovable para preparar la vista previa y la de Replit para revisar el acceso de una cuenta nueva.
- Revisa las ayudas de Google para definir el evento de conversión y distinguir una comparación descriptiva de una prueba con control.
- Contrasta la revisión del mensaje con el artículo 28 de la Ley 19.496 y revisa la fecha de entrada en vigencia del nuevo régimen de datos. | https://www.bcn.cl/leychile/navegar?idNorma=1209272 Ley 21.719 | https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf Ley 21.855
:::

:::fuentes HERRAMIENTAS Y DISEÑO DE CAMPAÑA
- Lovable. Quick start y Website access. Inglés. | Vista previa, publicación y permisos de acceso. | https://docs.lovable.dev/introduction/getting-started
- Replit. Replit Agent y Starter plan. Inglés. | Prototipado y condiciones de acceso al plan. | https://docs.replit.com/replitai/agent
- Microsoft Learn. Segments overview. Inglés. | Segmentación demográfica, transaccional y conductual. | https://learn.microsoft.com/en-us/dynamics365/customer-insights/data/segments-overview
- Comisión para el Mercado Financiero. Desempeño bancario a octubre de 2026. Español. | Contexto para el análisis de mercado. | https://www.cmfchile.cl/portal/prensa/625/w4-article-115228.html
- Instituto Nacional de Estadísticas. Encuesta Suplementaria de Ingresos 2025. Español. | Mediana y promedio de ingresos, con su universo de referencia. | https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/2026/07/14/la-mitad-de-las-personas-ocupadas-en-chile-percibieron-ingresos-menores-o-iguales-a-$680.000-en-2025
- Banco Central de Chile. Resumen del Informe de Estabilidad Financiera del segundo semestre de 2026. Español. | Condiciones de financiamiento y riesgos. | https://www.bcentral.cl/resumen-ief/-/detalle/resumen-ief-segundo-semestre-2026
:::

:::fuentes MEDICIÓN Y REVISIÓN DE TEXTOS
- Google Analytics. Conversiones y eventos clave. Inglés. | Definición de eventos para el seguimiento. | https://support.google.com/analytics/answer/13965727?hl=en
- Google Ads. Conversion Lift. Inglés. | Comparación con control para estimar conversiones incrementales. | https://support.google.com/google-ads/answer/14102450?hl=en&foo=1
- Firebase. A/B Testing. Inglés. | Pruebas de variantes y métricas. | https://firebase.google.com/docs/ab-testing
- Anthropic. Develop tests. Inglés. | Criterios de éxito y evaluación de salidas. | https://platform.claude.com/docs/en/test-and-evaluate/develop-tests
- Google Cloud. Auditoría de evaluadores basados en modelos de lenguaje. Inglés. | Revisión de los juicios del modelo de lenguaje. | https://cloud.google.com/blog/topics/consulting/three-ways-to-audit-your-llm-evaluators
:::

:::fuentes NORMATIVA CHILENA Y RIESGOS
- Servicio Nacional del Consumidor. Ley 19.496, artículo 28. Español. | Publicidad que induce a error o engaño. | https://www.sernac.cl/portal/609/w3-propertyvalue-58760.html
- Comisión para el Mercado Financiero. Documento de Política de Conducta de Mercado. Español. | Guía de junio de 2021 para la transparencia y la publicidad. | https://www.cmfchile.cl/portal/principal/623/articles-47839_doc_pdf.pdf?ts=1624395924
- Comisión para el Mercado Financiero. Recopilación Actualizada de Normas, capítulo 1-13, letra G. Español. | Calidad de atención y transparencia de información. | https://www.cmfchile.cl/portal/normativa/624/articles-28898_doc_pdf.pdf
- Biblioteca del Congreso Nacional. Ley 19.628, artículo 4. Español. | Autorización, consentimiento y excepciones. | https://www.bcn.cl/leychile/navegar?idNorma=141599&idVersion=2023-05-09&idParte=8642683
- Biblioteca del Congreso Nacional. Ley 21.719. Español. | Protección y tratamiento de datos. Para el articulado se revisó el documento oficial en formato de documento portátil (PDF, por su nombre en inglés). | https://www.bcn.cl/leychile/navegar?idNorma=1209272
- Diario Oficial de la República de Chile. Ley 21.855. Español. | Publicada el 23-11-2026. Fija la entrada en vigencia de la Ley 21.719 para el 15-10-2027. Fecha de vigencia verificada el 09-12-2026 en el Diario Oficial. | https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf
- Instituto Nacional de Estándares y Tecnología de Estados Unidos. Perfil de riesgo de la inteligencia artificial generativa. Inglés. | Sesgo, confabulación y privacidad. | https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf
- Organización Mundial de la Propiedad Intelectual. Estudio sobre entrenamiento de inteligencia artificial y derechos de autor. Inglés. | Revisión comparada de derechos de autor. | https://www.wipo.int/edocs/mdocs/copyright/en/sccr_49/sccr_49_6.pdf
:::
