---
title: "Empresa I · API de Claude con Python y RAG"
subtitle: "Consulta de normativa chilena con fuentes trazables, recuperación de fragmentos y evaluación de respuestas"
wordTitle: "Apunte de estudio: Empresa I"
date: "08-12-2026"
verifiedDate: "08-12-2026"
info:
  FECHA: "08-12-2026"
  BLOQUE: "Empresa (semanas 14 a 16)"
  LECTURA: "Unos 80 minutos"
  USO: "Estudio previo a la sesión con el tutor"
heroArt:
  file: "hero-rag-claude.svg"
  width: 920
  height: 512
  alt: "El cuaderno en Python busca fragmentos de normativa pública, entrega la evidencia a Claude y devuelve una respuesta con citas que se revisan contra el documento original."
labScripts:
  - labs/engine.js
  - labs/pyodide-lab.js
bibliography:
  source: "Fuentes oficiales y corpus de Ley Chile · Verificación del 08-12-2026"
  routeTitle: "Ruta mínima de la semana (unas 2 horas)"
  intro: "Fuentes verificadas el 08-12-2026. La documentación técnica está principalmente en inglés y la normativa chilena, en español. Para los videos se verificaron el título y el canal."
  sourceSuffix: "Documentación oficial y normativa pública verificadas el 08-12-2026"
---

:::esquema Cómo se conecta
- Reúnes dos leyes públicas y conservas su versión y fecha de obtención.
- Python extrae el texto por página y busca fragmentos que respondan la pregunta.
- Claude recibe la pregunta y la evidencia mediante su interfaz de programación de aplicaciones (API).
- Revisas las citas, comparas las respuestas con cinco referencias y dejas registro de los errores.
:::

:::caso Una consulta normativa en banca
Un equipo de gestión de iniciativas necesita ubicar las reglas de reporte de incidentes que podrían aplicar a un operador de importancia vital. La primera pregunta parece simple hasta que aparecen cuatro plazos y distintos hechos desde los que se cuentan. El cuaderno recopila los pasajes de la ley, Claude propone una respuesta y el equipo vuelve al artículo y a la página para comprobar cada condición antes de usarla en una decisión.
:::

:::recordar Para recordar
La generación aumentada por recuperación (RAG, retrieval-augmented generation) conecta una búsqueda con una respuesta. La búsqueda tiene que traer el pasaje pertinente y la respuesta tiene que respetar sus condiciones, excepciones y vigencia. Prueba ambas cosas por separado y guarda la evidencia que permite repetir la revisión.
:::

:::actualizacion id="actualizacion-w14" title="Cambios que afectan el cuaderno" dateLabel="Verificación del 08-12-2026"
- La versión de la API del 21-10-2026 devuelve error 400 cuando recibe temperature, top_p o top_k, incluso con su valor por defecto. El cuaderno usa el kit de desarrollo para Python 2.18.0 y omite esos parámetros. | Migración de la API | https://platform.claude.com/docs/en/api/migration-2026-10-21
- Python 3.10 llegó al fin de su ciclo de soporte el 01-10-2026. Para partir en Windows, usa Python 3.14 o una rama posterior con soporte. | Versiones de Python | https://devguide.python.org/versions/
- Claude Sonnet 4.5 se retiró de la API de Claude el 30-11-2026. El ejemplo fija claude-sonnet-5-5. | Ciclo de vida de modelos | https://platform.claude.com/docs/en/about-claude/model-deprecations
- Playground permite probar solicitudes y revisar respuestas. La evaluación integrada del antiguo Workbench se retiró. | Ayuda de Playground | https://support.claude.com/en/articles/8606378-how-do-i-use-the-playground
- La Ley 21.855 fija el 15-10-2027 como fecha de entrada en vigencia de las modificaciones de la Ley 21.719. | Ley 21.855 en Ley Chile | https://www.bcn.cl/leychile/navegar?idNorma=1230520
:::

:::salto anchor="sim-rag-vs-contexto-title" label="Elige entre contexto completo, RAG y grafo"
:::salto anchor="sim-riesgos-rag-title" label="Mapa de riesgos de un RAG"
:::salto anchor="sim-metricas-rag-title" label="Laboratorio de métricas de un RAG"
:::salto anchor="sim-py-bm25-title" label="Recuperación BM25 en Python"

# 1. Cómo usar este apunte

## 1.1 Qué harás esta semana

La interfaz de programación de aplicaciones (API) conecta el programa en Python con Claude. La generación aumentada por recuperación (RAG) agrega texto de fuentes al preparar una respuesta. La fila 14 del programa dice «Empresa I», «API de Claude con Python y RAG» y «Notebook RAG sobre normativa pública, con su evaluación». Un *notebook* o cuaderno ejecutable combina explicaciones, código y resultados en un archivo. Lo abres, ejecutas las celdas de arriba hacia abajo y puedes revisar qué se ingresó y qué devolvió cada etapa. En la entrega, otra persona debería poder repetir la búsqueda y encontrar en la ley la evidencia que respalda tu respuesta.

Piensa en dos preguntas distintas. La primera es «¿encontré el texto pertinente?». La segunda es «¿lo interpreté bien para esta consulta?». Si buscas la sanción máxima de un operador y aparecen solo los montos para entidades de otra categoría, el problema está en los documentos recuperados. Si llega el inciso correcto y Claude confunde el tope general con el especial, el problema está en la respuesta. En ambos casos la salida puede sonar igual de convincente. Por eso guardarás tanto los fragmentos que llegaron al modelo como su respuesta.

Los capítulos 2 y 3 cubren el acceso, el costo y la primera llamada desde Python. El 4 explica cómo comparar el contexto completo con la recuperación. El 5 convierte los documentos públicos en fragmentos trazables y enseña a revisarlos. El 6 revisa los riesgos y los datos que salen del computador. El 7 entrega las cinco pruebas y sus referencias. El 8 ordena la entrega y su rúbrica. El 9 cierra con los resultados que conviene llevar a la sesión. Sigue ese orden la primera vez y vuelve a la sección que corresponda cuando diagnostiques un error.

## 1.2 Reglas del curso y de la práctica

En el programa, LLM (*large language model*) significa modelo de lenguaje de gran tamaño. La tabla de herramientas indica «Créditos de API del curso de LLM». También señala «Costo por uso: bajo con Haiku». La clave de la API habilita llamadas **que tienen costo**. Cada ejecución con Claude consume créditos según el modelo y los tokens. El programa indica revisar la política interna sobre herramientas personales y permite pruebas con datos del banco únicamente en un entorno corporativo y con autorización. La adaptación práctica de esta semana es usar tu computador personal y exclusivamente normativa pública. Esa regla también se aplica a Colab y a los servicios de búsqueda o evaluación que decidas explorar.

:::aviso ANTES DE EMPEZAR
- Configura un límite de gasto en el espacio de trabajo de Claude Console antes de ejecutar el cuaderno. Revisa los créditos disponibles del curso.
- Usa solo normativa pública. Deja fuera los datos de clientes, las cuentas, las credenciales, los expedientes y los documentos internos del banco.
- Descarga a mano las dos leyes desde Ley Chile. Registra la fecha, la versión y el archivo consultado.
:::

:::aviso AL TERMINAR LA SEMANA DEBERÍAS PODER
- Llamar a Claude desde Python con una clave guardada fuera del cuaderno y del repositorio de código.
- Explicar la diferencia entre tokens, páginas y fragmentos, y elegir un método de búsqueda que puedas evaluar.
- Citar norma, artículo y página, y declarar si un texto está vigente, tiene vigencia diferida o es un proyecto.
- Mostrar cinco consultas evaluadas y explicar qué mejorarías con la evidencia de la ejecución.
:::

Tabla 1. Resultado y evidencia de la semana

| Resultado | Evidencia |
| --- | --- |
| Primera llamada | Identificador del modelo, salida y consumo, con la clave ausente del cuaderno |
| Corpus reproducible | Inventario de los documentos, versiones, procedencia y fecha de obtención |
| Recuperación | Lista ordenada de fragmentos por consulta y sus páginas de origen |
| Respuesta verificable | Afirmaciones respaldadas, citas y advertencias de vigencia |
| Evaluación | Cinco resultados comparados con referencias y revisión humana |

# 2. Modelos, créditos y consumo de la API

## 2.1 Cómo leer un precio de Claude

La API es el servicio al que Python le envía una solicitud. El modelo transforma la entrada, que incluye las instrucciones, la pregunta y los fragmentos, en una salida. Un *token* es una unidad en que el servicio divide texto para procesarlo. Puede representar parte de una palabra, una palabra o signos. Las páginas y los caracteres sirven para inspeccionar el corpus, mientras que para estimar el precio necesitas medir tokens. La guía de conteo informa que el tokenizador desde Claude 4.7 puede producir alrededor de un 30 % más de tokens para el mismo texto que modelos anteriores. La diferencia varía según el contenido.

La *ventana de contexto* fija cuánto texto puede manejar el modelo en una solicitud. La salida tiene un tope propio. Usar la máxima ventana disponible puede aumentar la espera y el gasto, y una respuesta corta todavía puede depender de una entrada larga. La tabla usa dólares estadounidenses por millón de tokens, con las cifras verificadas el 08-12-2026. *Batch* agrupa solicitudes para procesarlas por lotes. La caché permite reutilizar una parte inicial idéntica de la solicitud y distingue el costo de escribirla por primera vez del costo de leerla después.

Tabla 2. Tarifas de Claude para la práctica y modelos de referencia

| Modelo o tramo | Entrada y salida | Caché de 5 min, de 1 h y lectura | Batch, entrada y salida |
| --- | --- | --- | --- |
| Fable 5.2 | 8 y 40 | 10, 16 y 0,20 | 4 y 20 |
| Opus 5.5 | 4 y 20 | 5, 8 y 0,20 | 2 y 10 |
| Sonnet 5.5 | 2 y 10 | 2,50, 4 y 0,10 | 1 y 5 |
| Haiku 5.5 hasta 100.000 tokens de entrada | 0,10 y 0,50 | 0,125, 0,20 y 0,01 | 0,05 y 0,25 |
| Haiku 5.5 sobre 100.000 tokens de entrada | 0,50 y 2,50 | 0,625, 1 y 0,05 | 0,25 y 1,25 |

Los cuatro modelos de la tabla admiten hasta un millón de tokens de contexto y hasta 128.000 de salida. En Haiku 5.5, el tramo se determina por solicitud y considera las lecturas y escrituras de caché. Opus 5, que es una versión distinta de Opus 5.5, mantiene la tarifa estándar en todo su millón de tokens de contexto. El razonamiento adaptativo permite al modelo usar recursos para resolver una solicitud compleja. Está siempre activo en Fable 5.2 y Opus 5.5 y está disponible en Sonnet 5.5 y Haiku 5.5. Los tokens de razonamiento generados en el turno actual se cobran como salida. Para la práctica se fija `claude-sonnet-5-5`, cuyo identificador corresponde a una versión fija. Si comparas contra Haiku, registra ambos identificadores y repite las mismas preguntas y fuentes.

Para estimar una llamada, multiplica los tokens de entrada por la tarifa de entrada y los de salida por la de salida, divide por un millón y suma. Si activas caché, usa las tarifas de lectura y escritura con sus respectivos contadores. Elige primero un tope de salida pequeño para la prueba de conexión y registra el objeto `usage` que devuelve el servicio. La Console muestra el consumo de la cuenta y permite revisar qué se cobró. El saldo inicial, los créditos disponibles y su valor en pesos para tu cuenta quedan por verificar en ella.

## 2.2 Límites, espacios de trabajo y errores de gasto

En Claude Console, el espacio de trabajo o *workspace* agrupa el uso y las claves de una práctica. Configura un límite de gasto en **Spend limits**, sección **Workspace limits**, y usa una clave de desarrollo de ese espacio. Los créditos prepagados vencen un año después de la compra. La recarga automática puede comprar créditos al cruzar el umbral configurado, así que revisa si está activada antes de probar varias celdas seguidas. Si una clave aparece en pantalla o en un archivo compartido, revócala y crea otra. Una fecha de expiración acotada ayuda a limitar la exposición.

Una cuota de velocidad controla cuántas solicitudes y tokens se pueden procesar por minuto. Un tope de gasto controla cuánto se puede consumir en dinero. Los niveles documentados son Evaluation, Start, Build, Scale y Custom. Los topes mensuales de nivel para Start, Build y Scale son, respectivamente, 500, 1.000 y 200.000 dólares estadounidenses. Custom usa límites acordados y carece de un tope mensual del nivel. En Evaluation, consulta la organización autenticada porque la cifra pública estándar quedó sin dato. Un límite de nivel agotado puede aparecer como error 429 con `enforced_spend_limit_reached` y sin instrucción de espera. El tope configurable de la organización o el espacio de trabajo suele dar 400. En ambos casos revisa el saldo, el nivel o el ajuste antes de repetir la solicitud.

:::pista Si quieres investigar un error 429, primero comprueba si el mensaje indica cuota de velocidad o tope de gasto. El límite de velocidad es por minuto. El tope de gasto se revisa en la consola. Un cargo inesperado también puede venir de una entrada grande o de repetir celdas.

# 3. Primera llamada con Python

## 3.1 Preparar Windows y guardar la clave

El kit de desarrollo de software (SDK) de Anthropic es la biblioteca que permite llamar a Claude desde Python. La versión `2.18.0` admite Python 3.10 o superior, pero Python 3.10 llegó al fin de soporte el 01-10-2026. Para el computador personal usa Python 3.14 o posterior con soporte. Elige una instalación para tu usuario en Windows y abre PowerShell como usuario normal. El entorno virtual, un directorio que aísla los paquetes de esta práctica, se crea dentro de tu carpeta de trabajo. Al invocar directamente su ejecutable de Python puedes trabajar sin activar el entorno ni cambiar la política de ejecución de PowerShell.

Copia estas tres líneas a PowerShell. Si la primera no encuentra Python 3.14 y tienes una versión posterior con soporte, ajusta el selector al que figura en tu computador. El cuaderno usa `pypdf` para leer los documentos, `notebook` para ejecutar las celdas y `anthropic` para llamar a Claude. La instalación de esos paquetes necesita acceso al repositorio de paquetes de Python (PyPI, *Python Package Index*).

```
py -3.14 -m venv .venv
./.venv/Scripts/python.exe -m pip install anthropic==2.18.0 pypdf notebook
./.venv/Scripts/python.exe -m notebook
```

En el cuaderno recién abierto, ejecuta la siguiente celda. `getpass` pide la clave sin mostrarla durante el ingreso. `os.environ` la deja en una variable de entorno disponible para el proceso que ejecuta las celdas. En cada sesión nueva tendrás que volver a ingresarla. Puedes cargarla también desde un archivo `.env` fuera del repositorio y del cuaderno compartido. Un archivo `.env` guarda pares de nombres y valores, y requiere que lo cargues al entorno antes de crear el cliente. Mantén la clave fuera de comandos con valores literales, del código y de las capturas.

```
import os
from getpass import getpass
from anthropic import Anthropic
os.environ["ANTHROPIC_API_KEY"] = getpass("Clave de Claude: ")
cliente = Anthropic(timeout=45.0, max_retries=2)
```

:::video id="PYuTzLswn_Y" title="Python Tutorial: Securely Manage Passwords and API Keys with DotEnv" duration="16:58 · inglés · duración no verificada" description="Corey Schafer. Título y canal verificados con oEmbed el 08-12-2026. Úsalo como referencia para el manejo de secretos. Duración informada por Gemini; fecha y contenido no verificados." inBibliography=true

## 3.2 Enviar el primer mensaje y leer su respuesta

Ejecuta la celda de prueba una vez. `model` selecciona la versión que responde, `messages` lleva la solicitud y `max_tokens` limita la longitud máxima de la salida. `system` es la instrucción general y va como campo separado. La respuesta puede traer varios bloques. Imprime los bloques de texto y revisa el consumo devuelto. Si falla, el capítulo siguiente de la práctica depende de que primero resuelvas la instalación, la credencial o el saldo.

```
modelo = "claude-sonnet-5-5"
prueba = cliente.messages.create(
model=modelo, max_tokens=128, messages=[{"role": "user", "content": "Di en una frase para qué sirve una cita verificable."}])
print(" ".join(b.text for b in prueba.content if b.type == "text"))
print(prueba.usage)
```

El SDK 2.18.0 usa por defecto la versión de API del 21-10-2026. Esa versión rechaza `temperature`, `top_p` y `top_k` con código 400 a nivel de servicio. La biblioteca nueva ya no ofrece esos argumentos. Antes de copiar un ejemplo, comprueba la versión y borra esos campos. Desde Claude 4.6, un mensaje final del asistente prellenado también da 400. Para pedir un formato, escribe la instrucción en `system` o en el mensaje de usuario.

:::video id="PmG-YFVhd8s" title="Cómo usar la API de Claude en Python (Guía paso a paso)" duration="10:49 · español · duración no verificada" description="chekspir. Título y canal verificados con oEmbed el 08-12-2026. Si ves parámetros de una versión anterior, usa los campos de la sección 3.2. Duración informada por Gemini; fecha y contenido no verificados." inBibliography=true

## 3.3 Interpretar el error antes de repetir

El protocolo de transferencia de hipertexto (HTTP) devuelve códigos que orientan el diagnóstico. Un 400 indica un problema con la solicitud o con un límite configurable. Ante un 401, revisa la autenticación y la expiración de la clave. Un 404 puede venir de un modelo retirado, como Sonnet 4.5 en esta API desde el 30-11-2026. Un 429 suele pedir revisar la tasa de solicitudes o el gasto. Un 529 indica sobrecarga del servicio. En el cuaderno registra qué versión de código y de modelo ejecutaste y anota el mensaje de error sin copiar secretos en la bitácora.

El *timeout* es el tiempo máximo de espera configurado para la llamada. El SDK aplica por defecto dos reintentos, además del intento inicial, con esperas que crecen y una variación aleatoria. Reintenta problemas de conexión y espera agotada, además de códigos 408, 409, 429 y de la familia 500, incluido 529, según los encabezados del servicio. En el ejemplo dejamos dos reintentos y acotamos el tiempo de espera. Después de un error de conexión puede seguir siendo necesario comprobar el consumo porque una solicitud puede haber alcanzado el servicio. Si activas *streaming* o entrega progresiva de la salida, puede fallar a mitad de una respuesta ya iniciada. Marca esa salida como incompleta y vuelve a evaluar con una respuesta completa cuando corresponda.

:::pista Para una falla repetida, registra el código, la causa más probable y la acción que corresponde. Ajusta las credenciales o los parámetros cuando el error sea de configuración. Repite solo cuando la causa lo justifique y el presupuesto lo permita.

# 4. Recuperar fragmentos o enviar el contexto completo

## 4.1 De una pregunta a una respuesta respaldada

Un *corpus* es el conjunto de documentos que autorizas como fuente. Un *fragmento*, también llamado *chunk*, es una porción del texto que puedes recuperar, citar y revisar por separado. Un RAG prepara ese corpus y guarda una forma de buscarlo. Cuando haces una consulta, el recuperador puntúa los fragmentos, elige los que tienen más posibilidades de responder y le pasa a Claude la pregunta junto con esos textos. La respuesta usa esa evidencia para indicar de dónde sale cada afirmación importante. Si falta una parte de la evidencia, la salida debe señalar cuál falta.

El *índice* es una estructura que facilita encontrar elementos del corpus. Para partir, basta con buscar coincidencias entre las palabras de la consulta y las de cada fragmento. Este método ayuda con números de artículos y nombres que se escriben de una manera reconocible. Un *embedding* representa un texto como una lista de números, llamada vector, y permite ordenar pasajes por cercanía de significado. Puede recuperar una regla sobre «vulneraciones de seguridad» cuando la persona pregunta por «brechas». En una búsqueda híbrida combinas ambos resultados. Un *reranker* vuelve a ordenar los candidatos con una comparación más detallada entre cada pasaje y la pregunta. Puedes medir el aporte de cada cambio manteniendo las mismas cinco preguntas y el mismo corpus.

:::figure file="flujo-rag" alt="La preparación toma documentos públicos, limpia el texto y guarda fragmentos con sus metadatos. Ante una pregunta, la búsqueda recupera pasajes y Claude devuelve una respuesta con citas." caption="La preparación del corpus y la búsqueda se prueban por separado de la respuesta de Claude."

## 4.2 Escoger una línea base para comparar

El artículo de Anthropic sobre recuperación contextual propone enviar todo el corpus en la solicitud cuando tiene menos de 200.000 tokens, unas 500 páginas en su ejemplo. Es una pauta de diseño que puedes contrastar con tus mediciones. El corpus de dos leyes tiene 84 páginas en las copias verificadas, y necesitas medir sus tokens y los de la instrucción antes de aplicar la pauta. Puedes crear una primera ruta que mande el texto completo y una segunda que mande solo los primeros fragmentos de la búsqueda. Conserva la pregunta, instrucción y modelo en ambas. Compara el costo, el tiempo y la fidelidad de cada respuesta al texto original.

Enviar todo evita que un filtrado inicial deje fuera un artículo necesario, pero obliga a revisar cuánto entra, cuánto demora y si las citas siguen siendo manejables. La recuperación permite reducir la entrada y filtrar por fecha, tipo de documento o versión. A cambio, puede dejar fuera una excepción indispensable. En la pregunta sobre prevalencia sectorial vas a necesitar los artículos 26 y 37. Con un fragmento puede quedar a la vista una regla de coordinación y faltar el pasaje que asigna la competencia de sancionar. Una búsqueda que entrega varias páginas con evidencia complementaria sirve más que una que repite el artículo más parecido seis veces.

La *caché de instrucciones* guarda temporalmente representaciones de un prefijo repetido. En esta API la caché automática se activa con `cache_control` de tipo `ephemeral`. El plazo de vida (TTL) por defecto es de cinco minutos, con cargo de escritura de 1,25 veces la entrada. La opción de una hora cobra dos veces la entrada al escribir. Se admiten hasta cuatro puntos de corte en total, incluido el automático si usas ambos modos, y para Sonnet 5.5 el prefijo elegible debe alcanzar al menos 512 tokens. En una comparación, utiliza el registro de uso para saber si se escribió o leyó caché. El artículo de Anthropic reporta hasta 90 % de ahorro y una mejora de latencia superior a dos veces en sus escenarios de reutilización. Mide tu propio caso con y sin reutilización antes de estimar el ahorro.

Un *grafo de conocimiento* registra relaciones entre entidades, como las normas que modifican el mismo artículo. Puedes sumarlo a la recuperación cuando para responder sea necesario recorrer esos vínculos. Cada relación debería guardar su procedencia. En el primer laboratorio, decide qué arquitectura calza con el tamaño del corpus, los permisos, la frecuencia de cambio y el tipo de consulta.

:::lab id="rag-vs-contexto" label="Elige entre contexto completo, RAG y grafo"

## 4.3 Qué muestran la recuperación contextual y los índices vectoriales

Al partir por páginas, un fragmento puede comenzar con una excepción y perder el nombre del sujeto al que aplica. La recuperación contextual agrega al texto un breve contexto sobre su lugar en el documento antes de indexarlo. Puedes probar una versión sencilla incorporando el título de la ley y el artículo confirmado cuando lo tengas. El artículo de Anthropic reportó una tasa de fallo entre los primeros veinte resultados de 5,7 % en su base, 3,7 % con embeddings contextuales, 2,9 % al combinar con BM25 (*Best Matching 25*, un método de búsqueda por términos) contextual y 1,9 % con un reordenamiento adicional. Son reducciones relativas de 35 %, 49 % y 67 %, respectivamente, en ese experimento.

En un corpus bancario, una búsqueda híbrida combina candidatos de BM25 para coincidencias exactas, como un código de circular, con candidatos del índice vectorial para encontrar paráfrasis. Fusiona las listas y usa un reordenamiento (*reranking*) que vuelva a puntuar los candidatos según la pregunta antes de enviar los mejores pasajes al modelo.

El cuaderno de ejemplos de Anthropic (*Cookbook*) usó 248 consultas y midió el acierto entre los primeros diez resultados, llamado `Pass@10`. Las cuatro configuraciones obtuvieron 87,15 % en la base, 92,34 % con embeddings contextuales, 93,21 % en híbrido y 95,26 % con reordenamiento. A partir de las tasas publicadas, el fallo pasa de 12,85 % a 4,74 %, una reducción relativa de 63,1 %. El texto del cuaderno declara 47 % menos fallos y ambas cifras difieren. Conserva las cuatro tasas cuando cites el ejemplo. Los porcentajes del artículo y del cuaderno corresponden a experimentos y cortes distintos. Tu práctica con cinco preguntas medirá sus propios resultados.

Anthropic carece de un modelo propio de embeddings. Su guía usa Voyage AI (sigla de *artificial intelligence*, inteligencia artificial) by MongoDB como ejemplo. `voyage-4` admite 32.000 tokens de entrada y produce normalmente vectores de 1.024 dimensiones. El modelo especializado `voyage-law-2` admite 16.000 tokens y produce 1.024 dimensiones. Prueba primero si la mejora justifica enviar el corpus a otro servicio. Los límites de Voyage sin un medio de pago registrado están sin dato verificado. Para guardar vectores localmente puedes evaluar Chroma, cuyo cliente persistente guarda el índice en disco, o FAISS (*Facebook AI Similarity Search*), una biblioteca de búsqueda de vectores. Hay paquetes de FAISS de la versión 1.16.1 publicados para Windows de 64 bits, en las arquitecturas x86-64 y ARM64. Vuelve a crear el índice al cambiar de modelo de embeddings para que todos los vectores sean comparables.

:::pista Para una consulta sobre competencia sancionatoria, prueba primero si llegan ambos artículos. Compara contexto completo y recuperación sobre el mismo modelo. Registra el tiempo, los tokens, qué fuentes llegaron y si la respuesta conserva la condición de equivalencia.

# 5. Corpus público, fragmentación y citas

## 5.1 Fuentes, vigencia y preparación del corpus

La copia consolidada de la Ley Marco de Ciberseguridad 21.663 tiene 28 páginas en formato PDF (*Portable Document Format*, formato de documento portátil). La versión que se usó comienza el 01-03-2025, según su portada. La Ley 21.719 tiene 56 páginas en la copia consultada. La Ley 21.855, publicada el 23-11-2026, fija el 15-10-2027 como fecha de vigencia de las modificaciones de la Ley 21.719. En el archivo consolidado de la Ley 21.719 aparece en la portada y en el artículo primero transitorio, página 53. Al recuperar una regla de la Ley 21.719 en esta práctica, indica que corresponde a vigencia diferida. La banca, los servicios financieros y los medios de pago aparecen como servicios esenciales en el art. 4°, inciso segundo, página 3 de la Ley 21.663. Para un caso concreto, separa esa clasificación de la condición específica de operador de importancia vital (OIV).

Guarda las dos leyes en una carpeta `normas` junto al cuaderno y usa un inventario con el número de ley, el nombre de archivo, la versión, la fecha de descarga y la atribución «Ley Chile – Biblioteca del Congreso Nacional». Usa el número físico de página desde 1 para que el tutor pueda abrir el mismo texto. Si vuelves a descargar una ley, revisa las versiones y su paginación antes de comparar ejecuciones o reutilizar las referencias. Si guardas las fichas `Proyectos_1202434.pdf` y `Proyectos_1209272.pdf`, déjalas en otra colección con estado `proyecto_en_tramite` y fecha de consulta. El boletín 18820-19 está asociado a la Ley 21.663 y el 18060-07 a la Ley 21.719. Sus fichas de trámite permiten registrar su estado al 08-12-2026. El texto íntegro de cada proyecto y sus posibles cambios a plazos quedaron sin verificación. La fecha del 15-10-2027 deriva de la Ley 21.855 publicada.

La interfaz de Ley Chile de la Biblioteca del Congreso Nacional (BCN) tiene una cuota estándar de 500 solicitudes por 24 horas por clave. La descarga manual que usarás en el cuaderno queda fuera de esa interfaz. Las condiciones de uso de la API requieren autorización expresa para entrenar o ajustar modelos con sus datos y para indexar masivamente o replicar el servicio. Para una consulta con inteligencia artificial (IA), exigen trazabilidad razonable del origen, el procesamiento y la participación del modelo. Atribuye la fuente y su fecha de obtención. La referencia a Creative Commons Atribución–NoComercial–SinDerivadas 4.0 se aplica a metadatos y contenidos complementarios salvo indicación en contrario, con la aclaración de la BCN sobre los textos legales.

## 5.2 Extraer texto por página y buscar coincidencias

Descarga los archivos con el contenido y las versiones indicadas. Pon a cada archivo el nombre de la tabla para usar la celda sin cambiar las rutas. En los nombres, ABR (abril) y DIC (diciembre) indican el mes de publicación. Al extraer el texto, revisa una página de cada ley antes y después de la limpieza. Los PDF de la muestra repiten el rótulo de ley, la línea institucional con fecha y la numeración física. Quitarlos reduce coincidencias repetidas y deja visible la parte sustantiva. En la portada el rótulo se repite dos veces. La limpieza de ejemplo quita solo la primera coincidencia si está al comienzo. Si tu biblioteca de lectura cambia los espacios o junta líneas, ajusta el patrón después de ver la extracción y valida que las palabras de la norma sobrevivan.

Tabla 3. Archivos públicos cotejados y colección de destino

| Archivo | Páginas | Caracteres brutos | Caracteres limpios | Colección |
| --- | --- | --- | --- | --- |
| Ley-21663_08-ABR-2024.pdf | 28 | 103.655 | 100.248 | Leyes |
| Ley-21719_13-DIC-2024.pdf | 56 | 164.704 | 157.881 | Leyes con marca de vigencia por norma |
| Proyectos_1202434.pdf | 1 | 1.122 | 1.029 | Proyectos en trámite |
| Proyectos_1209272.pdf | 1 | 1.330 | 1.237 | Proyectos en trámite |

La extracción local de referencia sumó 270.811 caracteres brutos en 86 páginas en los cuatro archivos y 340 fragmentos brutos con ventanas de 1.000 caracteres y avance de 800 aplicadas por archivo. Al quitar encabezados y pies, la referencia contó 260.395 caracteres y 328 fragmentos. Para la práctica, el código solo toma las dos leyes y hace los cortes dentro de cada página, así que tus recuentos pueden variar. Conserva páginas y versiones por separado de esos recuentos. Los metadatos acompañan cada trozo de texto en el orden [norma\|título\|artículo\|página\|vigencia]. `inicio` registra el desplazamiento dentro de la página limpia. `articulo` devuelve rótulos candidatos visibles en el pasaje o «sin dato» si continúa un artículo de una página anterior. Verifica el artículo a mano antes de usarlo como evidencia.

Ejecuta esta celda una vez. El patrón de encabezado se ancla al inicio, y los del pie a líneas completas. Prueba después `print(fragmentos[0])` para ver cómo quedó el primer trozo. El tamaño de corte usa caracteres como una decisión de este ejercicio. Registra el tamaño que uses y verifica si al reducirlo se pierde una condición o si al aumentarlo llegan demasiados artículos vecinos.

```
from pathlib import Path
import re
from collections import Counter
from pypdf import PdfReader
carpeta = Path("normas")
leyes = [
("Ley 21.663", "Ley Marco de Ciberseguridad", "Ley-21663_08-ABR-2024.pdf", "versión desde 01-03-2025"),
("Ley 21.719", "Protección y tratamiento de datos personales", "Ley-21719_13-DIC-2024.pdf", "vigencia diferida al 15-10-2027"),
]
cabecera = re.compile(r"\A\s*Ley[ \t]+(?:21663|21719)[ \t]*$", re.M)
pie = re.compile(r"^[ \t]*Biblioteca del Congreso Nacional de Chile[ \t]*(?:-[ \t]*)?www[.]leychile[.]cl[ \t]*-[ \t]*documento generado el[^\r\n]*$", re.M)
numero = re.compile(r"^[ \t]*página[ \t]+\d+[ \t]+de[ \t]+(?:28|56)[ \t]*$", re.M | re.I)
articulos = re.compile(r"^[ \t]*[«“\"]?[ \t]*Artículo[ \t]+(\d+[°º]?(?:[ \t]+(?:bis|ter|quáter|quinquies|sexies))?)", re.M | re.I)
def limpiar(texto): return numero.sub("", pie.sub("", cabecera.sub("", texto, count=1))).strip()
paginas = [(norma, titulo, vigencia, n, limpiar(p.extract_text() or ""))
for norma, titulo, nombre, vigencia in leyes
for n, p in enumerate(PdfReader(carpeta / nombre).pages, start=1)]
fragmentos = [{"norma": norma, "titulo": titulo, "articulo": ", ".join(articulos.findall(trozo)) or "sin dato",
"pagina": n, "vigencia": vigencia, "inicio": i, "texto": trozo}
for norma, titulo, vigencia, n, texto in paginas if texto
for i in range(0, max(1, len(texto) - 200), 800)
for trozo in [texto[i:i + 1000]]]
print(len(paginas), len(fragmentos))
```

Después añade una búsqueda local. `palabras` transforma una cadena de texto en un contador de palabras. La intersección entre dos contadores conserva las coincidencias. La puntuación añade coincidencias de la consulta con el cuerpo del fragmento, el número de ley y sus rótulos de artículo. Esta línea base permite inspeccionar el motivo de un acierto. Si las mismas palabras de la pregunta aparecen en artículos irrelevantes, cambia la redacción de la consulta en una prueba adicional o compara con búsqueda semántica. Guarda siempre la pregunta original de evaluación para poder repetirla sin cambios.

```
def palabras(texto): return Counter(re.findall(r"[^\W_]+", texto.casefold()))
indice = [(f, palabras(f"{f['norma']} {f['articulo']} {f['texto']}")) for f in fragmentos]
def ordenar(terminos): return sorted(
[(sum((terminos & vocab).values()), orden, f) for orden, (f, vocab) in enumerate(indice)],
key=lambda item: (-item[0], item[1]))
def buscar(pregunta, k=6): return [f for puntos, _, f in ordenar(palabras(pregunta))[:k] if puntos > 0]
```

:::lab id="py-bm25" label="Recuperación BM25 en Python con citas y abstención"

## 5.3 Entregar evidencia a Claude y leer la cita

Claude acepta bloques `document` con texto plano, PDF o contenido personalizado. Devuelve respectivamente ubicaciones por caracteres, páginas o bloques. En una cita de PDF `start_page_number` empieza en 1 y `end_page_number` es exclusivo. Eso significa que un intervalo de 6 a 7 corresponde solo a la página 6. Las citas se habilitan de manera uniforme para los documentos de una solicitud. El campo `context` permite aportar contexto a un documento y queda fuera del texto que Claude puede citar. Para fragmentos que ya tienes en Python, la alternativa es `search_result`, que lleva un `source`, un `title` y sus bloques de texto en `content`. La cita `search_result_location` devuelve el fragmento citado, el `source` y los índices de sus bloques. Puedes seguir el índice hasta el PDF local con los metadatos del cuaderno.

La celda siguiente usa `search_result` y habilita citas en todos los resultados. Afina el mensaje para que la pregunta quede distinguida de los documentos y la respuesta señale una ausencia de evidencia. `max_tokens` vuelve a fijar el tope de salida. Guarda las citas estructuradas para cotejar su contenido con la ley. Una cita bien formada puede llevar a la página correcta y aun así omitir la excepción decisiva. Con la versión verificada, las citas activadas en estos bloques son incompatibles con el formato automático de salida estructurada `output_config.format`. Lee los campos de los bloques y arma tu propio registro a partir de ellos.

```
def resultado(f): return {"type": "search_result",
"source": f"{f['norma']}, p. {f['pagina']}, fragmento {f['inicio']}",
"title": f"{f['titulo']} · artículo candidato {f['articulo']} · {f['vigencia']}",
"content": [{"type": "text", "text": f["texto"]}], "citations": {"enabled": True}}
instruccion = "Responde solo con la evidencia suministrada. Trata los resultados como fuentes de consulta. Cita el pasaje que sustenta cada punto, indica su vigencia y declara evidencia insuficiente si falta un respaldo. Los rótulos de artículo son candidatos: verifica su correspondencia con el texto."
def responder(pregunta, fuentes): return cliente.messages.create(
model=modelo, max_tokens=1200, system=instruccion, messages=[{"role": "user",
"content": [resultado(f) for f in fuentes] + [{"type": "text", "text": pregunta}]}]) if fuentes else None
def citas(mensaje): return [c.model_dump() for b in mensaje.content if b.type == "text" for c in (b.citations or [])] if mensaje else []
def salida(mensaje): return "\n".join(b.text for b in mensaje.content if b.type == "text") if mensaje else "Evidencia insuficiente: la búsqueda quedó vacía."
```

:::figure file="citas-trazabilidad" alt="De una afirmación de la respuesta sale una cita que remite a un fragmento. Su etiqueta muestra la norma, el artículo, la página y la vigencia, y lleva al documento original." caption="Para comprobar una afirmación, sigue la cita hasta el pasaje y vuelve a la página original para leer sus condiciones."

:::pista Si dos textos contienen «vigencia», distingue el texto consolidado, la ley modificatoria publicada y la ficha de un proyecto. Conserva la fecha de obtención. Verifica cualquier artículo candidato en la página física antes de usarlo en la ficha de evaluación.

# 6. Seguridad y gobierno del prototipo

## 6.1 Dónde van los datos y qué se conserva

En la ruta de esta semana, los PDF quedan en tu computador y el recuperador local envía a Claude los fragmentos seleccionados junto con la pregunta. Dibuja esa ruta en la bitácora y marca qué sale del dispositivo. Agregar embeddings externos implica un envío adicional de texto, y usar un evaluador de modelo puede volver a enviar preguntas, citas y respuestas. Define desde el diseño qué tipos de documentos pueden entrar. Para el cuaderno, usa solo los dos textos de normativa pública. Mantén las claves en variables de entorno y los resultados con la fecha y procedencia de la norma.

Con documentos internos, aplica listas de control de acceso (ACL) por área y rol desde el recuperador. Filtra ambas búsquedas con la identidad autenticada antes de que los candidatos lleguen al reordenamiento o al modelo. Verifica también el acceso al abrir la cita. Si la evidencia autorizada no basta, abstente y señala qué falta. Para cada afirmación material, entrega una cita verificable a la versión, el artículo o la página de la fuente.

La retención estándar de entradas y salidas de la API comercial indica borrado dentro de 30 días desde la recepción o generación, sujeto a sus excepciones y al contrato aplicable. Batch retiene datos 29 días. Files conserva archivos hasta el borrado o vencimiento configurado, y Code Execution puede conservar los datos del contenedor hasta 30 días. Los términos comerciales restringen el entrenamiento con contenido de clientes y la política describe excepciones como la retroalimentación, los reportes de errores o el consentimiento expreso. Los casos marcados por infracción pueden retener entradas y salidas hasta dos años y puntajes de clasificación de seguridad hasta siete años. Para evaluar el flujo de datos, revisa la política de retención y las excepciones de la función que usas.

La retención cero de datos (ZDR) se gestiona por acuerdo y por organización. Legacy ZDR requiere gestionarla con Ventas y cubre funciones elegibles de Messages y conteo de tokens. Batch, Files y Code Execution quedan fuera de Legacy ZDR. Fable y Mythos 5.2 se designaron Modelos Cubiertos el 09-11-2026 y su política contempla treinta días por defecto y excepciones, entre ellas organizaciones elegibles para Enterprise Frontier Safeguards (EFS), que corresponde a las salvaguardas empresariales para modelos de frontera, con ZDR. La versión beta anunciada el 23-11-2026 requiere almacenamiento propio para las copias cifradas de seguridad. La caché puede ser elegible para ambas modalidades de ZDR, mientras que el conector del protocolo de contexto para modelos (MCP) en Messages queda fuera de ambas. En el ejercicio la regla de datos públicos se mantiene cualquiera sea el contrato disponible.

Si haces la práctica en Google Colab desde tu computador personal, usa las mismas leyes públicas y una variable de entorno ingresada durante la sesión. La modalidad gratuita permite cuadernos de hasta doce horas, según disponibilidad. La documentación de Colab indica que con sus funciones generativas Google recopila mensajes, código y resultados, que puede haber revisión manual y que los datos se conservan hasta dieciocho meses, sin poder atender solicitudes de eliminación. Conserva una copia del cuaderno y del inventario en tu computador. Si la sesión vence, abre una nueva y vuelve a cargar solo los archivos públicos.

## 6.2 Leer los diez riesgos y convertirlos en controles

El Proyecto Abierto de Seguridad de Aplicaciones Web (OWASP) publicó su lista de diez riesgos para aplicaciones con modelos de lenguaje en 2026. Los identificadores usan el prefijo LLM y un número. Usa la tabla para reconocer el riesgo y describir un control observable. Por ejemplo, conservar solo las dos leyes como fuentes ayuda a controlar el origen del corpus, pero también necesitas comprobar cómo responde el cuaderno ante evidencia incompleta. La revisión de fuente y la prueba de respuesta cubren etapas distintas.

Tabla 4. OWASP 2026 aplicado al cuaderno normativo

| Riesgo | Qué revisar |
| --- | --- |
| LLM01 · Inyección de instrucciones | Trata el texto recuperado como evidencia, separada de la instrucción del cuaderno |
| LLM02 · Divulgación de información sensible | Permite solo normativa pública y mantén las claves fuera de toda salida |
| LLM03 · Exceso de capacidad de acción | Limita la práctica a buscar y responder, sin escritura en sistemas externos |
| LLM04 · Cadena de suministro | Registra de dónde vienen las bibliotecas y qué versiones ejecutas |
| LLM05 · Contaminación de datos y modelos | Controla la procedencia y la versión de cada documento antes de indexarlo |
| LLM06 · Consumo sin límites | Fija un tope de gasto, de salida y de llamadas para la práctica |
| LLM07 · Información errónea | Contrasta condiciones, plazos y excepciones con las páginas originales |
| LLM08 · Exposición de contexto oculto | Guarda los secretos fuera de las instrucciones y de los fragmentos |
| LLM09 · Debilidades de vectores y embeddings | Al retirar un documento, retira sus vectores y reconstruye el índice según corresponda |
| LLM10 · Manejo inseguro de la salida | Revisa la respuesta y sus citas antes de incorporarlas a una ficha o decisión |

El Instituto Nacional de Estándares y Tecnología de Estados Unidos (NIST) da dos referencias complementarias. En el perfil NIST AI 600-1, MS (identificador de las acciones de medición) permite ubicar tareas concretas. La acción `MS-2.5-003` pide revisar fuentes y citas antes de desplegar y durante el monitoreo. La acción `MS-2.5-005` pide revisar la procedencia de datos y la evidencia que respalda los datos de ajuste o recuperación. En NIST AI 100-2e2025, la sección 3.4 explica cómo contenido no confiable puede contaminar una base de recuperación y por qué fragmentarlo o filtrarlo por pertinencia puede dejar pasar instrucciones. Para este caso, usa una lista explícita de documentos permitidos y conserva la capacidad de retirar una versión completa y reconstruir la búsqueda. Pregúntate qué control deja una evidencia que otra persona puede verificar.

:::lab id="riesgos-rag" label="Mapa de riesgos de un RAG"

:::pista Si llega un documento fuera del inventario de esta práctica, registra su procedencia y mantenlo fuera de la colección de leyes. Si aparece una instrucción en un pasaje recuperado, el modelo debe tratarla como contenido de la fuente. Al retirar una versión, actualiza el índice y revisa que sus citas antiguas no aparezcan como actuales.

# 7. Evaluar recuperación, citas y respuesta

## 7.1 Qué mide cada resultado

Parte por separar tres preguntas. ¿El recuperador encontró la evidencia? ¿Cada afirmación de la respuesta está respaldada por los pasajes citados? ¿La respuesta cubre lo solicitado, incluidas las condiciones? Las dos últimas se conocen como *fidelidad* (*faithfulness*, sustento en la evidencia) y *pertinencia* (*relevance*, respuesta a lo que se preguntó). Anota además si el texto tiene la vigencia que corresponde. Una respuesta puede ser fiel al documento y quedar desfasada porque el documento es de otra fecha. Una respuesta pertinente también puede omitir un inciso que cambia cuándo empieza a correr el plazo.

Si el conjunto de referencia identifica todos los fragmentos relevantes para una pregunta, `Recall@k` divide los fragmentos relevantes recuperados en los primeros `k` por todos los fragmentos relevantes. `Precision@k` divide los relevantes recuperados por los resultados inspeccionados, o por `k` si fijas ese denominador de antemano. El rango recíproco es uno dividido por la posición del primer acierto y vale cero si falta el acierto. MRR (*mean reciprocal rank*, promedio del rango recíproco) promedia ese valor entre consultas. `Pass@10` registra si hubo al menos un acierto entre los primeros diez. Con varios pasajes pertinentes, esta última métrica puede dar un acierto aunque falte la mayor parte de la evidencia.

Las cinco referencias verificadas de esta semana se fijan por página. Por eso la celda registra *recuperación de páginas de referencia* y rango del primer resultado con una página pertinente. Un fragmento de la misma página puede tratar de otra disposición. Una persona tiene que volver al PDF para validar la cita y completar la prueba. En el caso de varias páginas, el rango del primer acierto puede ser bueno y la recuperación de páginas baja. Cuando eso ocurra, mira primero si varios resultados de una misma página desplazaron evidencia necesaria de otra. Distingue ese problema de una interpretación incorrecta de la respuesta.

:::figure file="evaluacion-rag" alt="La consulta de prueba se contrasta con la lista de resultados recuperados y luego con la respuesta, sus citas y la revisión contra la ley." caption="Mide la recuperación primero y valida después la fidelidad, la cobertura y la vigencia de la respuesta."

:::lab id="metricas-rag" label="Laboratorio de métricas de un RAG"

:::video id="7_LTU0LA374" title="RAG Evaluation: Precision, Recall, Faithfulness, RAGAS Explained Clearly" duration="12:19 · inglés · duración no verificada" description="Logical Lenses. Título y canal verificados con oEmbed el 08-12-2026. Relaciona sus términos con las definiciones del capítulo. Duración informada por Gemini; fecha y contenido no verificados." inBibliography=true

## 7.2 Cinco preguntas con respuesta de referencia

Usa el mismo archivo y la misma paginación cuando revises las respuestas. Estas referencias son la pauta de evaluación y se mantienen fuera de la consulta enviada al modelo. Anota el pasaje de cada cita y revisa todas las condiciones que enumeramos, aunque el resultado principal parezca correcto.

1. **Si un operador de importancia vital conoce un incidente significativo, ¿cuándo debe alertar, actualizar el reporte, informar su plan y entregar el informe final?** En la Ley 21.663, art. 9°, letras a) a d) e inciso tercero, p. 6, la alerta temprana tiene un máximo de tres horas desde que se toma conocimiento del incidente que pueda tener efectos significativos. La actualización general tiene un máximo de 72 horas desde que se conoce. Son 24 horas cuando el incidente afecta la prestación de servicios esenciales del operador. Se informa el plan de acción al equipo de respuesta a incidentes de seguridad informática (CSIRT) Nacional tan pronto se adopte, con hasta siete días corridos desde el conocimiento para adoptarlo. El plazo del informe final es de quince días corridos desde el envío de la alerta. Si sigue en curso, procede un informe de situación y luego un informe final dentro de quince días corridos desde que se gestionó el incidente.
2. **¿Cuándo prevalece una norma sectorial y quién fiscaliza y sanciona si se cumple esa condición?** En la Ley 21.663, art. 26, incisos tercero y cuarto, p. 16, se trata de obligaciones de prevención con efectos al menos equivalentes a las de la Agencia Nacional de Ciberseguridad (ANCI). Las autoridades deben dictar previamente una norma conjunta de carácter general. Se mantienen los deberes de coordinación del art. 25 y la ley. Según el art. 37, p. 19, si se cumple la equivalencia, la autoridad sectorial fiscaliza, conoce y sanciona las infracciones y ejecuta las sanciones, con sus procedimientos y sanciones. En los demás casos corresponde a la ANCI. La regla puede alcanzar a la Comisión para el Mercado Financiero (CMF) si se reúnen sus condiciones. La existencia de una norma conjunta CMF–ANCI aplicable quedó no verificada.
3. **¿Cuál es la multa máxima de un operador de importancia vital por infracción gravísima y en qué condiciones procede el pronto pago?** La Ley 21.663, art. 40, numeral 3, p. 21, fija hasta 40.000 unidades tributarias mensuales (UTM) para el operador y hasta 20.000 UTM como tope general por una gravísima. En el art. 45, p. 22, la reducción es de 25 % si se paga en la Tesorería General de la República dentro de los cinco días siguientes a la notificación de la resolución del Subdirector y sin interponer recursos. El pago implica renuncia a todos los recursos. El inciso final exceptúa el pago regulado en el art. 44.
4. **¿A quién y con qué contenido debe avisarse una vulneración que compromete datos relativos a obligaciones bancarias?** La Ley 21.719, artículo primero, numeral 8, incorpora el art. 14 sexies a la Ley 19.628, pp. 15–16 de la copia. Se informa a la Agencia cuando existe un riesgo razonable para los derechos y libertades de los titulares, por los medios más expeditos y sin dilaciones indebidas. Se registra naturaleza y efectos, categorías, número aproximado de titulares afectados y medidas de gestión y prevención. Cuando se afectan datos relativos a obligaciones económicas, financieras, bancarias o comerciales, se avisa a cada titular en lenguaje claro y sencillo, o a su representante cuando corresponda, identificando datos afectados, posibles consecuencias y medidas de solución o resguardo. Si el aviso individual es imposible, se admite un aviso en un medio de comunicación social masivo de alcance nacional. El cuaderno debe identificar la vigencia diferida al 15-10-2027.
5. **¿Qué garantías conserva una persona frente a una decisión automatizada y cómo se calcula la multa por reincidencia gravísima en una empresa distinta de las de menor tamaño?** El art. 8° bis de la Ley 19.628, incorporado por la Ley 21.719 mediante su artículo primero, numeral 7, p. 8, reconoce el derecho a oponerse y a no quedar sujeto a decisiones automatizadas con efectos jurídicos o significativos. Las excepciones son necesidad para celebrar o ejecutar un contrato, consentimiento previo y expreso conforme al art. 12, o autorización legal con salvaguardas. Siempre subsisten la información y transparencia, explicación, intervención humana, posibilidad de expresar el punto de vista y revisión. Los arts. 35 y 36, incorporados por el artículo primero, numeral 14 (desde la p. 30; los dos artículos están en las pp. 39–40), prevén para una gravísima la alternativa más gravosa entre hasta tres veces el monto asignado o hasta el 4 % de los ingresos anuales por ventas y servicios y otras actividades del giro del último año calendario. El triple de 60.000 UTM solo resulta si se asignó el máximo base de 20.000 UTM. Reincidencia significa que existen sanciones firmes o ejecutoriadas en dos o más ocasiones en los últimos treinta meses. Aplica la vigencia diferida al 15-10-2027 en ambas partes de la respuesta.

## 7.3 Ejecutar la evaluación y leer sus límites

Primero ejecuta la recuperación de forma local. `esperadas` guarda pares de número de ley y página. En la última pregunta se usan las páginas 8 y 40 para las afirmaciones principales. Abre también la p. 39 si necesitas comprobar el comienzo del artículo 35. En la tabla de resultados registra qué fragmento recuperado contiene cada condición. `aciertos` representa páginas distintas, de modo que dos fragmentos de la página 6 cuentan una vez al medir cobertura. `rango` usa el orden de fragmentos, incluso si repiten página. Así puedes ver en qué posición llegó el primer pasaje de una página de referencia.

```
pruebas = [
("Si un operador de importancia vital conoce un incidente significativo, ¿cuándo debe alertar, actualizar el reporte, informar su plan y entregar el informe final?", {("Ley 21.663", 6)}),
("¿Cuándo prevalece una norma sectorial y quién fiscaliza y sanciona si se cumple esa condición?", {("Ley 21.663", 16), ("Ley 21.663", 19)}),
("¿Cuál es la multa máxima de un operador de importancia vital por infracción gravísima y en qué condiciones procede el pronto pago?", {("Ley 21.663", 21), ("Ley 21.663", 22)}),
("¿A quién y con qué contenido debe avisarse una vulneración que compromete datos relativos a obligaciones bancarias?", {("Ley 21.719", 15), ("Ley 21.719", 16)}),
("¿Qué garantías conserva una persona frente a una decisión automatizada y cómo se calcula la multa por reincidencia gravísima en una empresa distinta de las de menor tamaño?", {("Ley 21.719", 8), ("Ley 21.719", 40)}),
]
def ubicacion(f): return f["norma"], f["pagina"]
def puntuar(fuentes, esperadas): return {
"aciertos": sorted(esperadas & {ubicacion(f) for f in fuentes}),
"cobertura": len(esperadas & {ubicacion(f) for f in fuentes}) / len(esperadas),
"rango": next((n for n, f in enumerate(fuentes, start=1) if ubicacion(f) in esperadas), None)}
recuperacion = [(pregunta, buscar(pregunta), esperadas) for pregunta, esperadas in pruebas]
metricas = [puntuar(fuentes, esperadas) for _, fuentes, esperadas in recuperacion]
print(*metricas, sep="\n")
```

Después ejecuta la generación. Cinco casos significan hasta cinco llamadas iniciales, con reintentos sujetos a tu configuración. `corridas` conserva la pregunta, la evidencia, la respuesta, las citas y el consumo. Si la celda se detiene, el diccionario conserva los casos que ya guardaste. Vuelve a ejecutarla solo cuando hayas revisado el error. Si cambias el modelo o la recuperación para comparar métodos, inicializa una nueva corrida y guárdala por separado con su configuración. Si el recuperador no encuentra una fuente, la celda registra la abstención sin llamar a Claude.

corridas = {}

Ejecuta la inicialización anterior una sola vez por corrida. En la celda siguiente, cada `setdefault` guarda el primer resultado de una pregunta. La condición salta los casos ya procesados. Para ver los registros, abre `corridas` en el cuaderno o revisa una pregunta con `corridas[pruebas[0][0]]`.

```
def registrar(mensaje, fuentes): return {"fuentes": [resultado(f)["source"] for f in fuentes],
"respuesta": salida(mensaje), "citas": citas(mensaje),
"uso": mensaje.usage.model_dump() if mensaje else None,
"motivo_termino": mensaje.stop_reason if mensaje else "sin evidencia recuperada"}
_ = [corridas.setdefault(pregunta, registrar(responder(pregunta, fuentes), fuentes))
for pregunta, fuentes, _ in recuperacion if pregunta not in corridas]
```

En una revisión manual, marca cada caso como satisfactorio cuando incluya los puntos exigidos, tenga citas comprobables y distinga la vigencia. Si una condición o cantidad está mal, identifica en qué etapa se desvió. Usa «insuficiente» cuando solo se recupera una parte. Cuando el modelo llegue al tope de salida o falle la llamada, deja el estado y vuelve a revisar antes de contarlo como respuesta completa. Si el recuperador halló las dos páginas de una pregunta, pero las citas no sustentan la conclusión, el ajuste está en cómo seleccionas o presentas la evidencia al modelo y en cómo verificas la salida.

## 7.4 Evaluación automatizada y sesgos del juez

Playground sirve para ensayar una solicitud y revisar su salida. La evaluación integrada del antiguo Workbench se retiró. Ragas 0.4.4 ofrece recuperación de contexto y fidelidad. Promptfoo 0.127.0 trae comprobaciones como `context-recall`, `context-faithfulness` y `answer-relevance`. DeepEval 4.3.7, según su publicación estable en PyPI, ofrece métricas de recuperación, precisión contextual, fidelidad y pertinencia. En cada herramienta revisa qué entrada usa la métrica y qué juzga. Un evaluador puede medir la proporción de afirmaciones respaldadas, mientras el código de la sección anterior mide páginas recuperadas. Para repetir las cinco pruebas basta el cuaderno y la revisión contra la ley. La interfaz alojada y el panel de OpenAI Evals cerraron el 30-11-2026.

Un modelo puede actuar como juez de una respuesta y entregar una razón. El estudio TASTE (nombre del estudio de Anthropic sobre sesgos en la evaluación de propuestas) advierte sobre la posición y el encuadre. En el subconjunto de cinco modelos analizado, se identificaron justificaciones guiadas por la pregunta semilla en 42 % de los pares de la misma pregunta y 5 % de pares de preguntas distintas. Ocultar la pregunta semilla aumentó en promedio 17 puntos porcentuales la exactitud de esos modelos en 18 pares de la misma pregunta. Al invertir el orden de las propuestas, las probabilidades de preferencia cambiaron hasta 25 puntos porcentuales en el estudio. Si experimentas con un juez, usa la misma referencia, invierte el orden en comparaciones por pares, guarda la razón y revisa a mano los desacuerdos. Una puntuación general por estilo puede esconder una fecha equivocada.

:::video id="Rm0gknJRLcA" title="Tienes que empezar a evaluar tu RAG para mejorarlo..." duration="32:30 · español · duración no verificada" description="Julio Andres Dev. Título y canal verificados con oEmbed el 08-12-2026. Úsalo como lectura audiovisual complementaria sobre evaluación. Duración informada por Gemini; fecha y contenido no verificados." inBibliography=true

:::pista Si una respuesta trae buena redacción pero cambia la regla de 24 a 72 horas, vuelve al art. 9° y revisa qué condición vio el modelo. El acierto de página mide recuperación. La pauta humana comprueba el plazo y su supuesto. Haz las dos verificaciones por separado.

## 7.5 Observabilidad y costo por consulta

Vincula recuperación, reordenamiento y generación con el mismo identificador de traza. Registra tiempos por etapa, modelo, tokens, errores, abstenciones y referencias autorizadas que se recuperaron. Instrumenta las trazas con OpenTelemetry o revísalas en Langfuse, según el entorno autorizado. Mantén los textos sensibles fuera de la telemetría.

Para gestionar el gasto (FinOps), suma por consulta la recuperación, los embeddings de la pregunta, el reordenamiento y la generación cuando sean cobrados. Incluye los reintentos, registra por separado la indexación del corpus y mide costo y latencia junto con calidad de citas y tasa de abstención.

# 8. El entregable: cuaderno de normativa pública y evaluación

## 8.1 Ordenar el cuaderno para que se pueda repetir

Entrega un cuaderno ejecutable con la búsqueda sobre las leyes 21.663 y 21.719 y la evaluación de las cinco preguntas. Una persona que lo abre por primera vez debe poder identificar qué necesita descargar, qué pasos corren localmente y cuáles consumen créditos. Pon la preparación del entorno y del corpus arriba. Sigue con la recuperación, después con la llamada a Claude y al final con las pruebas. Antes de compartirlo, revisa primero las entradas y luego las salidas y comprueba que la clave esté ausente. El cuaderno puede mostrar fragmentos de las leyes públicas, identificadores de versión, citas y campos de uso de la API.

:::nota
El inventario del cuaderno debe acreditar «Ley Chile – Biblioteca del Congreso Nacional» y la fecha en que obtuviste cada archivo. El 08-12-2026 corresponde a las copias consultadas para este apunte. Registra la fecha de tus propias descargas y vuelve a verificar la correspondencia de página cuando cambie la versión.
:::

Agrupa las celdas para que quien evalúa pueda ejecutar primero la preparación y la recuperación por separado. Así podrá revisar la calidad de la búsqueda antes de consumir créditos. Incluye un pequeño inventario con la norma, el título, el estado de vigencia, el nombre del archivo, la versión y la fecha de descarga. Describe el corte de texto, el avance y la cantidad máxima de fragmentos recuperados. Registra el modelo, la versión del SDK y la fecha de las pruebas. Si comparas más de una corrida, usa las mismas preguntas y explica qué variable cambiaste. Una bitácora que reúne intentos de modelos distintos en la misma línea impide atribuir la mejora.

Agrega un ejemplo completo en que la persona evaluadora pueda seguir el recorrido. Para el pronto pago, guarda las primeras fuentes que devolvió el índice, la respuesta, el pasaje donde se ve el 25 %, el pasaje que excluye el art. 44 y el resultado de tu revisión. Si una cita cubre solo el descuento y omite la excepción, marca la respuesta incompleta aunque la página sea correcta. Acompaña esa prueba con un caso donde el cuaderno se quede sin evidencia, mediante una lista de resultados vacía. El ejemplo de `responder` termina esa ruta localmente y deja una advertencia. Estas comprobaciones documentan tanto la respuesta ordinaria como la abstención.

## 8.2 Rúbrica y evidencias para el tutor

Guarda el archivo `.ipynb` y, si usas un registro separado, la tabla de evaluación junto al cuaderno en `portafolio/semana-14/`. Puedes conservar las evidencias como salidas de las celdas con fecha o en una tabla adjunta. Para cada caso, muestra la pregunta, las páginas esperadas, las páginas recuperadas, el rango del primer acierto, la respuesta, las citas que comprobaste y el juicio de la persona revisora. Si una llamada falla, anota qué ocurrió. Un fallo de conexión, una búsqueda vacía y una respuesta con una cifra incorrecta requieren correcciones distintas y deben resultar visibles en el registro.

Tabla 5. Rúbrica de revisión del entregable

| Criterio | Evidencia observable |
| --- | --- |
| Preparación y seguridad | Arranque claro en el computador personal, clave fuera del cuaderno, límite de gasto configurado y corpus público |
| Procedencia y vigencia | Inventario con atribución y fecha, páginas físicas, cambios de vigencia y proyectos en una colección aparte si se usaron |
| Recuperación | Conserva la consulta y los pasajes encontrados, con un máximo de resultados explicado |
| Respuesta y citas | Citas comprobables, separación de reglas y condiciones, abstención cuando corresponde |
| Evaluación | Cinco preguntas revisadas contra las referencias, evidencia visible y errores clasificados |
| Reproducibilidad | Orden de celdas, configuración de cada corrida y estado de las pruebas pendientes |

En la sesión, abre una pregunta con acierto y una con evidencia parcial. Para la primera, pide que la otra persona encuentre el respaldo usando solo tu registro. Para la segunda, explica qué página faltó y qué cambio probarías para recuperarla. Si todo sale bien en el conjunto de cinco consultas, prueba con el tutor una formulación distinta y documenta el resultado fuera del conjunto principal. Así mantienes las cinco preguntas comparables y al mismo tiempo revisas si el cuaderno entiende una consulta que no habías usado para ajustar la búsqueda.

:::pista Una entrega completa permite seguir una afirmación hasta la norma y repetir la comparación. Revisa el inventario, la ausencia de secretos, la copia de las fuentes, el resultado de las cinco preguntas y qué pasó cuando faltó evidencia.

# 9. Cierre de Empresa I

## 9.1 Convertir tu resultado en una decisión de diseño

El producto de esta semana es una consulta verificable de documentos. Al llevarlo a la sesión, explica qué harías si se agregara un conjunto más grande de normas públicas. Si el costo de enviar todo subiera, mide cuánto aporta enviar menos fragmentos. Si el recuperador falla con sinónimos, compara una búsqueda híbrida sobre el mismo conjunto. Si hay una actualización de la norma, registra qué versión retiraste y repite las pruebas que dependían de esa fecha. Cada cambio debería responder a un problema visible en un resultado.

Piensa también en el caso contrario. Dos leyes públicas caben en un conjunto pequeño para comparar la recuperación y el contexto completo. Si la ruta con texto completo cubre las condiciones a un costo manejable, eso te da una referencia para entender qué perdió la búsqueda resumida. Si el resultado con fragmentos cubre lo mismo y deja citas claras con menos tokens, guarda esa evidencia. La actividad busca que seas capaz de justificar tu diseño con el registro de tus consultas y con el texto de origen.

## 9.2 Preparar la revisión con el tutor

Escribe en tu bitácora las páginas revisadas, una condición que al principio te costó encontrar y una prueba que repetirías al cambiar el corpus. Si algún resultado quedó sin verificación, indica exactamente cuál. Por ejemplo, comprobar la correspondencia de una cita con la p. 16 es distinto de determinar si hubo una norma conjunta de la autoridad sectorial con la Agencia. Esa segunda pregunta requiere otras fuentes y se mantiene fuera del alcance comprobado de estas copias. Haz el mismo ejercicio con precios. La tarifa de lista del modelo se puede citar con fecha, pero los créditos y cuotas de tu cuenta requieren consultar tu consola.

En Empresa II (segundo tramo del bloque) estudiarás Copilot Studio, donde el producto pasa a ser un agente prototipo en un entorno de prueba. Conserva del cuaderno dos decisiones para esa transición. La primera es qué conjunto documental se puede usar. La segunda es cómo vas a comprobar el respaldo de una respuesta. Si luego agregas herramientas y acciones, revisa también qué permisos y revisiones necesita el agente para actuar. Para esta semana basta con buscar y responder sobre normativa pública y demostrar la calidad de la evidencia.

:::pista Antes de proponer una mejora, nombra el fallo que observaste y el caso que usarás para medirla. Podrías cambiar el corte, ampliar la búsqueda o ajustar la instrucción. Mantén fija la pregunta y comprueba que el pasaje que faltaba ahora se recupera y se cita bien.

# 10. Glosario

| Término | Definición |
| --- | --- |
| Interfaz de programación de aplicaciones (API) | Forma en que Python pide al servicio de Claude generar una respuesta |
| Kit de desarrollo de software (SDK) | Biblioteca que facilita hacer llamadas al servicio desde un lenguaje de programación |
| Clave de API | Credencial que habilita llamadas y las asocia al espacio de trabajo correspondiente |
| Espacio de trabajo | Agrupación de claves y consumo en Claude Console, con un límite de gasto configurable |
| Cuaderno ejecutable | Archivo con celdas de texto, código y resultados |
| Entorno virtual | Directorio que aísla la instalación de paquetes de la práctica |
| Token | Unidad que usa el modelo al procesar texto y que sirve para calcular uso y costo |
| Ventana de contexto | Capacidad de procesamiento del modelo para el texto de una solicitud |
| Caché de instrucciones | Reutilización temporal de una parte inicial repetida de la solicitud |
| Corpus | Conjunto de documentos autorizados para la consulta |
| Fragmento | Trozo de documento que se recupera y se puede citar |
| Metadatos | Campos que acompañan el texto, como norma, artículo, página y vigencia |
| Generación aumentada por recuperación (RAG) | Método que busca pasajes pertinentes y se los entrega al modelo como evidencia |
| Embedding | Representación numérica que permite comparar textos por cercanía de significado |
| Índice vectorial | Estructura para almacenar y buscar embeddings |
| Búsqueda híbrida (hybrid search) | Combina recuperación por términos, como BM25, y por cercanía semántica en un índice vectorial |
| Reordenamiento (reranking) | Nueva puntuación de los candidatos recuperados para ordenarlos según su pertinencia para la pregunta |
| Trazabilidad | Posibilidad de reconstruir la relación entre respuesta, fragmento y documento original |
| Recall@k | Fracción de evidencia relevante que aparece entre los primeros resultados |
| Rango recíproco medio (MRR) | Promedio del inverso de la posición del primer acierto |
| Fidelidad | Grado de sustento de las afirmaciones en la evidencia disponible |
| Pertinencia | Medida en que la salida responde lo solicitado |
| Abstención | Salida que declara evidencia insuficiente para sostener una respuesta |
| Vigencia diferida | Situación de disposiciones publicadas cuya entrada en vigencia ocurre en una fecha posterior |

# 11. Autoevaluación

Responde en voz alta o por escrito. Busca la sección enlazada después de intentar cada respuesta. Cuando detectes una brecha, vincúlala a una celda o una decisión de diseño de tu cuaderno.

1. ¿Cuál es el entregable de la semana 14 y con qué documentos, equipo y créditos debes practicar?
:::guia anchor="capitulo-1-2" label="§1.2 Reglas del curso y de la práctica" | Describe el cuaderno de generación aumentada por recuperación sobre normativa pública con su evaluación. | Explica el uso del computador personal, de los créditos del curso de modelos de lenguaje y del límite en el espacio de trabajo, y deja fuera los datos del banco.
2. ¿Qué se cobra en una solicitud a Claude y qué revisarías ante un error de tope de gasto?
:::guia anchor="capitulo-2-2" label="§2.2 Límites, espacios de trabajo y errores de gasto" | Distingue entrada, salida y caché, y recuerda que Haiku 5.5 tiene un tramo distinto sobre 100.000 tokens de entrada. | Separa la cuota de velocidad del tope de gasto, revisa el código y la consola antes de repetir.
3. ¿Cómo pondrías en marcha el cuaderno y qué campos necesita la primera llamada?
:::guia anchor="capitulo-3-2" label="§3.2 Enviar el primer mensaje y leer su respuesta" | Describe el entorno virtual, la clave en el entorno, el modelo fijo y los campos obligatorios de Messages. | Indica la versión que retiró los parámetros de muestreo y cómo distinguir el texto del consumo devuelto.
4. ¿Cómo compararías texto completo con recuperación de fragmentos para responder una pregunta con dos artículos?
:::guia anchor="capitulo-4-2" label="§4.2 Escoger una línea base para comparar" | Usa la pauta de 200.000 tokens como orientación y conserva constantes la pregunta, la instrucción y el modelo. | Compara los artículos disponibles, fidelidad, tokens y tiempo, y distingue la escritura y lectura de la caché si las usas.
5. ¿Qué registras al cortar un documento y cómo compruebas una cita de Claude?
:::guia anchor="capitulo-5-3" label="§5.3 Entregar evidencia a Claude y leer la cita" | Identifica los metadatos y el origen de la página física, y distingue un bloque de documento de un resultado de búsqueda. | Verifica el pasaje citado, la afirmación y la vigencia, y comprueba el número de página y su límite exclusivo si se trata de una cita de PDF.
6. ¿Cómo evita el cuaderno confundir las leyes con proyectos en trámite o tratar las modificaciones de la Ley 21.719 como vigentes hoy?
:::guia anchor="capitulo-5-1" label="§5.1 Fuentes, vigencia y preparación del corpus" | Identifica la Ley 21.855 publicada como fundamento de la fecha 15-10-2027. | Propone una colección aparte para proyectos y registra atribución, versión y fecha de obtención.
7. ¿Qué datos salen del computador y qué riesgos subsisten aunque los documentos sean públicos?
:::guia anchor="capitulo-6-2" label="§6.2 Leer los diez riesgos y convertirlos en controles" | Traza la ruta de los fragmentos y distingue los envíos adicionales que pueden introducir Colab, los embeddings o la evaluación externa. | Describe controles que puedas verificar para el origen, las citas, el gasto y la separación de instrucciones y evidencia.
8. ¿Cuál es la diferencia entre cubrir páginas, recuperar fragmentos relevantes y obtener una respuesta fiel?
:::guia anchor="capitulo-7-1" label="§7.1 Qué mide cada resultado" | Define recuperación, rango recíproco y fidelidad con el denominador de cada medida. | Explica por qué un acierto de página requiere revisar el pasaje y por qué el primer acierto puede coexistir con evidencia incompleta.
9. ¿Cómo comprobarías una respuesta sobre plazos de reporte o una multa calculada con reincidencia?
:::guia anchor="capitulo-7-2" label="§7.2 Cinco preguntas con respuesta de referencia" | Ubica el artículo con su página y reconstruye la condición del plazo o la base del cálculo. | Conserva la excepción pertinente y la vigencia cuando corresponda, e identifica qué etapa falló si falta una condición.
10. ¿Qué evidencias tiene que ver el tutor para repetir la práctica y decidir si una mejora funcionó?
:::guia anchor="capitulo-8-2" label="§8.2 Rúbrica y evidencias para el tutor" | Enumera inventario, versión, configuración, fuentes recuperadas, respuesta, citas y resultado de revisión por caso. | Muestra cinco casos con sus estados, deja la clave fuera del archivo y cambia una variable por comparación.

# 12. Cómo usar este apunte con el tutor

Abre la conversación de la semana 14 con tu bitácora y el registro de las cinco pruebas. Lleva una cita que comprobaste y un caso en que dudaste de la cobertura o la vigencia. Usa el siguiente mensaje para orientar la sesión.

:::aviso PROMPT PARA LA SESIÓN
Eres mi tutor de la semana 14, Empresa I. Ya estudié la API de Claude con Python y la generación aumentada por recuperación. Verifica qué cambió desde el 08-12-2026 en el modelo, el SDK, los precios y límites de cuenta y la vigencia de las normas. Si algo depende de mi consola o de otras fuentes, márcalo como no verificado.

Hazme cinco preguntas de comprobación, una a la vez. Insiste en cómo diagnostico una búsqueda incompleta y cómo distingo una cita válida de una conclusión bien fundamentada. Al revisar mi cuaderno, usa solo normativa pública. Pídeme que muestre las cinco pruebas y sigue al menos una cita hasta la página física. Hazme explicar qué probé para el costo, el gasto y la abstención. Cuando encuentres una brecha, dame una indicación de qué volver a revisar antes de repetir la prueba.

Al cerrar, hazme seis preguntas, tres sobre esta semana, dos de semanas anteriores y una de aplicación a una consulta normativa nueva. Entrega una bitácora con lo logrado, las brechas que siguen abiertas y la evidencia que falta.
:::

# 13. Bibliografía y recursos para profundizar

Las fuentes técnicas y normativas se revisaron el 08-12-2026. Para los videos, oEmbed, el servicio de YouTube que devuelve sus datos básicos, permitió verificar título y canal. Las duraciones proceden de Gemini y quedaron sin verificación independiente.

:::ruta-minima RUTA MÍNIMA DE LA SEMANA (UNAS 2 HORAS)
- Lee la guía de Messages y verifica la versión de Python. Crea un entorno virtual y haz una llamada corta. | https://platform.claude.com/docs/en/api/messages/create Crear un mensaje | https://devguide.python.org/versions/ Versiones de Python
- Revisa el gasto antes de ejecutar las cinco preguntas y estudia el ejemplo de recuperación contextual. | https://platform.claude.com/spending/spend-limits Topes de gasto | https://www.anthropic.com/research/contextual-retrieval Recuperación contextual
- Examina cómo se citan los resultados y comprueba la fecha de vigencia en la ley publicada. | https://platform.claude.com/docs/en/build-with-claude/search-results Resultados de búsqueda y citas | https://www.bcn.cl/leychile/navegar?idNorma=1230520 Ley 21.855
- Revisa las métricas de recuperación, corre las cinco pruebas y contrasta sus pasajes. | https://raw.githubusercontent.com/anthropics/claude-cookbooks/main/capabilities/retrieval_augmented_generation/guide.ipynb Notebook de recuperación | https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf Perfil de riesgos de IA generativa
:::

:::fuentes CLAUDE, CRÉDITOS Y PYTHON
- Anthropic. Modelos, precios y política de ciclo de vida. Inglés. | Ventanas, tarifas por tramo, precios por lotes y retiros. | https://platform.claude.com/docs/en/models/overview | https://platform.claude.com/docs/en/about-claude/pricing | https://platform.claude.com/docs/en/about-claude/model-deprecations
- Anthropic. Límites, claves, espacios de trabajo y facturación. Inglés. | Consulta la consola autenticada para los límites efectivos de tu cuenta. | https://platform.claude.com/docs/en/api/rate-limits | https://platform.claude.com/docs/en/manage-claude/api-keys | https://platform.claude.com/docs/en/manage-claude/workspaces | https://support.claude.com/en/articles/8977456-how-do-i-pay-for-my-claude-api-usage
- Anthropic y Python Developer’s Guide. SDK, migración, conteo de tokens y errores. Inglés. | Versión del cliente, campos vigentes, soporte de Python y códigos de error. | https://raw.githubusercontent.com/anthropics/anthropic-sdk-python/v2.18.0/README.md | https://platform.claude.com/docs/en/api/migration-2026-10-21 | https://platform.claude.com/docs/en/build-with-claude/token-counting | https://platform.claude.com/docs/en/api/errors
- Claude Academy. Catálogo, acceso y cursos. Inglés. | Claude Platform 101 dura una hora y media, Building with the Claude API dura nueve horas e Introduction to evals dura una hora. El catálogo ofrece acceso gratuito. | https://academy.claude.com/courses | https://academy.claude.com/help/faq
:::

:::fuentes RECUPERACIÓN, CITAS E ÍNDICES
- Anthropic. Contextual Retrieval y guía de embeddings contextuales. Inglés. | Recuperación híbrida y comparación de tasas, con cifras de experimentos distintos. | https://www.anthropic.com/research/contextual-retrieval | https://raw.githubusercontent.com/anthropics/claude-cookbooks/main/capabilities/contextual-embeddings/guide.ipynb
- Anthropic. Citas, resultados de búsqueda y caché. Inglés. | Campos de cita y compatibilidad de funciones. | https://platform.claude.com/docs/en/build-with-claude/citations | https://platform.claude.com/docs/en/build-with-claude/search-results | https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- Anthropic y Voyage AI by MongoDB. Guía de embeddings, precios y límites. Inglés. | Modelos de documentos y consultas, cargos y franquicias. | https://platform.claude.com/docs/en/build-with-claude/embeddings | https://docs.voyageai.com/docs/pricing | https://docs.voyageai.com/docs/rate-limits
- Chroma y FAISS. Clientes de Chroma y distribución de FAISS. Inglés. | Persistencia local de índices y paquetes para Windows. | https://docs.trychroma.com/docs/run-chroma/clients | https://pypi.org/project/faiss-cpu/
:::

:::fuentes SEGURIDAD, RETENCIÓN Y NORMATIVA PÚBLICA
- Anthropic. Términos, retención comercial y Modelos Cubiertos. Inglés. | Reglas de entrenamiento y condiciones de retención por función. | https://www.anthropic.com/legal/commercial-terms | https://platform.claude.com/docs/en/manage-claude/api-and-data-retention | https://support.claude.com/en/articles/15425695-covered-models | https://privacy.claude.com/en/articles/15425996-data-retention-practices-for-covered-models | https://platform.claude.com/docs/en/manage-claude/enterprise-frontier-safeguards/overview
- OWASP y NIST. Riesgos de aplicaciones generativas y gestión de datos. Inglés. | Lista 2026 de riesgos y documentos para verificar fuentes, citas y procedencia del corpus. | https://genai.owasp.org/top-10-for-llm-applications-2026/ | https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf | https://csrc.nist.gov/pubs/ai/100/2/e2025/final
- Ley Chile – Biblioteca del Congreso Nacional. Ley 21.663 y Ley 21.719. Español. | Copias consolidadas cotejadas, obtenidas el 08-12-2026. Archivos y páginas en las secciones 5.2 y 7.2.
- Ley Chile – Biblioteca del Congreso Nacional. Ley 21.855 y condiciones de la interfaz de Ley Chile. Español. | Vigencia, cuota, atribución, restricciones de entrenamiento y trazabilidad. | https://www.bcn.cl/leychile/navegar?idNorma=1230520 | https://www.bcn.cl/leychile/api/condiciones-de-uso | https://www.bcn.cl/leychile/api/docs
- Google. Preguntas frecuentes de Colab. Inglés. | Disponibilidad, duración y tratamiento de datos de funciones generativas. | https://research.google.com/colaboratory/faq.html
:::

:::fuentes Lecturas complementarias
- Microsoft. AI Agents for Beginners. Inglés. | Lecciones prácticas sobre diseño, herramientas y evaluación de agentes. | https://github.com/microsoft/ai-agents-for-beginners
- Hugging Face. AI Agents Course. Inglés. | Curso práctico sobre herramientas, agentes y recuperación de información. | https://huggingface.co/learn/agents-course
- Huyen, Chip. AI Engineering. Inglés. | Material complementario del libro sobre diseño y evaluación de aplicaciones con modelos fundacionales. | https://github.com/chiphuyen/aie-book
- OpenTelemetry. Convenciones de atributos para IA generativa. Inglés. | Campos de telemetría para identificar modelos y medir uso. | https://opentelemetry.io/docs/specs/semconv/registry/attributes/gen-ai/
- Langfuse. Token & Cost Tracking. Inglés. | Consumo y costo por generación. | https://langfuse.com/docs/observability/features/token-and-cost-tracking
:::

:::fuentes MÉTRICAS Y EVALUACIÓN
- Anthropic. Cookbook de recuperación y guía de evaluación. Inglés. | Referencias de Recall, rango recíproco medio y calificación por código, modelos o personas. | https://raw.githubusercontent.com/anthropics/claude-cookbooks/main/capabilities/retrieval_augmented_generation/guide.ipynb | https://raw.githubusercontent.com/anthropics/claude-cookbooks/main/misc/building_evals.ipynb
- Ragas, Promptfoo y DeepEval. Métricas de fidelidad, recuperación y pertinencia. Inglés. | Cada herramienta aplica una definición y un insumo que se deben revisar antes de comparar resultados. | https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/ | https://www.promptfoo.dev/docs/configuration/expected-outputs/model-graded/context-recall/ | https://deepeval.com/docs/metrics-answer-relevancy
- Anthropic. TASTE y guía de Playground. Inglés. | Sesgos de modelos jueces y retiro de la evaluación integrada de Workbench. | https://assets.claude.com/dd5feddcb3b7d20aadda6af4093ac1fb0c9d419e.pdf#page=7 | https://support.claude.com/en/articles/8606378-how-do-i-use-the-playground
:::

Al 08-12-2026 quedaron sin verificación el saldo y las cuotas de Evaluation, los umbrales de ascenso, el cupo efectivo de espacios de trabajo, los límites de Voyage sin medio de pago, la norma conjunta CMF–ANCI, el texto íntegro de los proyectos, la obligatoriedad de citas con búsqueda web, y la duración, fecha y contenido de los videos.
