# Programa autodidacta de IA con Claude

Versión 1.2 · 9 de diciembre de 2026 (agrega consignas detalladas, formato de exámenes y tiempos de lectura reales) · Luis Alberto Flores

## Veredicto: es factible, con tres límites

Con Claude como tutor se puede cubrir, como estimación, cerca del 55% del Máster de IA de BIG school completo y cerca del 77% de los bloques que sirven a mi cargo. Además, 5 de las 20 semanas son contenido que el máster no tiene: fundamentos, gobierno y regulación chilena, evaluación de sistemas de IA y un proyecto final defendible. El resultado es un diplomado aplicado, no un magíster ni un equivalente del máster.

Lo que **sí** se replica:

- La explicación de cada tema, adaptada a mi nivel y a casos de banca.
- La práctica guiada, con entregables revisados con rúbrica.
- Los exámenes por bloque y un examen final.
- La búsqueda de novedades: el tutor busca en la web, porque estas herramientas cambian cada mes.

Lo que **no** se replica:

- **El título.** No hay certificado. Para el CV se suman cursos gratuitos con certificado (academia de Anthropic, Microsoft Learn).
- **La práctica en herramientas de terceros.** n8n, Make, Lovable o Copilot Studio se usan con cuentas propias.
- **La comunidad y el networking.** Lo más cercano son comunidades abiertas de n8n o de Claude.

El riesgo real no es el contenido, es la constancia. Por eso hay ritmo semanal, bitácora y recordatorio programado.

### Cobertura estimada por bloque

Estimación propia, no una medición: pondera cada bloque del máster por sus lecciones publicadas (432 en total) y le asigna el nivel de cobertura que logra esta malla. Rango razonable: 50% a 60% del total, y 70% a 85% sin audiovisual ni marketing.

| Bloque de BIG school | Lecciones | Cobertura estimada |
| --- | --- | --- |
| Fundamentos y asistentes | 57 | 85% |
| Ofimática con IA | 30 | 80% |
| Agentes | 81 | 80% |
| Automatizaciones (Make, Botpress, n8n) | 61 | 60% |
| IA audiovisual | 86 | 5% |
| Legal | 5 | 100% |
| Implementación en empresa (incluye Power Automate) | 34 | 85% |
| Marketing con IA | 63 | 25% |
| Cierre | 15 | 60% |

### Antes de partir

- [ ] Confirmar la política interna del banco sobre uso de IA con herramientas personales
- [ ] Pedir a TI un entorno de prueba de Copilot Studio y saber qué conectores de Power Automate quedarán habilitados
- [ ] Activar la memoria en Claude y en ChatGPT

## Malla curricular: 20 semanas, unas 5 horas por semana

Unas 100 horas en total. Agentes y automatización son el núcleo y ocupan 8 de las 20 semanas. n8n tiene dos semanas y Power Automate otras dos: una con Microsoft 365 y otra integrada con Copilot Studio. Audiovisual queda como módulo opcional fuera de la carga.

| Sem. | Bloque | Contenido | Entregable |
| --- | --- | --- | --- |
| 1 | Fundamentos I | Diagnóstico. Cómo funciona un LLM. Asistentes comparados y prompting avanzado | Mapa de brechas y resultados de aprendizaje por bloque |
| 2 | Fundamentos II | Machine learning y datos para gestores: entrenamiento e inferencia, sobreajuste, métricas, sesgo, cuándo no usar IA generativa | Tres casos del banco: qué técnica corresponde a cada uno y por qué |
| 3 | Gobierno y seguridad | Datos personales, proyecto de ley de IA, normas CMF, política interna, clasificación de datos, inyección de prompts | Checklist de uso responsable, que se aplica a todo entregable posterior |
| 4 | Ofimática con IA | Copilot en Microsoft 365 y Google Workspace | Tres flujos documentados. Examen de bloque 1 |
| 5 | Agentes I | Herramientas, MCP, memoria y planificación. ChatGPT, Genspark y Perplexity comparados | Comparación de agentes en una misma tarea |
| 6 | Agentes II | Claude con carpetas y conectores, Claude Code, diseño de skills | Skill "tutor-ia" y auditoría de un skill propio |
| 7 | Agentes III | Agentes de programación en la práctica: Codex y Antigravity frente a Claude Code | La misma tarea resuelta en dos herramientas, con comparación |
| 8 | Agentes IV | Agentes autónomos con OpenClaw. Flujos con varios agentes, permisos y límites | Flujo con agente autónomo en el computador personal, con revisión de riesgos |
| 9 | Evaluación de IA | Casos de prueba, métricas, pruebas de regresión, revisión humana | Set de 10 casos de prueba para uno de mis agentes. Examen de bloque 2 |
| 10 | Automatización I | APIs, webhooks y JSON. Make | Flujo de punta a punta en Make |
| 11 | Automatización II | n8n I: nodos, credenciales, disparadores, webhooks, manejo de errores | Flujo en n8n con datos ficticios y su revisión de riesgos |
| 12 | Automatización III | n8n II con IA: agentes, memoria, consulta a documentos. Chatbot con Botpress | Flujo de n8n con agente de IA que resume minutas ficticias |
| 13 | Automatización IV | Power Automate I con Microsoft 365: flujos con Outlook, Teams, SharePoint, Excel y Forms; aprobaciones | Flujo de aprobación o seguimiento útil para el trabajo. Tema del proyecto final elegido. Examen de bloque 3 |
| 14 | Empresa I | API de Claude con Python y RAG | Notebook RAG sobre normativa pública, con su evaluación |
| 15 | Empresa II | Copilot Studio: agentes, fuentes de conocimiento, temas | Agente prototipo en entorno de prueba |
| 16 | Empresa III | Power Automate II: acciones para el agente de Copilot Studio, gobierno de flujos. Modelos locales solo en concepto | Agente que ejecuta una acción. Avance del proyecto final. Examen de bloque 4 |
| 17 | Prototipado y marketing | Lovable o Replit. Marketing con IA: segmentación y análisis de mercado | Prototipo de una campaña evaluada con IA |
| 18 | Estrategia | Caso de negocio, costos por uso, adopción, casos reales de banca, mercado laboral | Business case de una iniciativa |
| 19 | Proyecto final I | Construcción y pruebas | Prototipo funcionando y ficha pre-FUID |
| 20 | Proyecto final II | Defensa ante una persona, examen final oral y escrito | Presentación, examen final y portafolio |

La regulación cambia seguido: el tutor verifica el día de la clase la vigencia de la Ley 21.719, el estado del proyecto de ley de IA y las normas de la CMF. Si la licencia de Microsoft 365 llega antes de la semana 13, Power Automate I se puede adelantar. Si no llega, las semanas 13, 15 y 16 se hacen con equivalentes en n8n y Claude, y la parte de Microsoft se estudia en Microsoft Learn.

## Metodología y evaluación

Cada semana sigue el mismo ciclo de unas 5 horas, en un chat llamado "Semana N – Tema". El tutor enseña y da retroalimentación, pero no pone la nota: eso lo hace un evaluador separado.

0. **Apunte de estudio (inicio de semana).** Lo primero que entrega el tutor es un apunte en Word con el marco completo del tema, según `claude/plantilla-apunte-semanal.md`: contenido, preguntas de control, glosario, autoevaluación y bibliografía verificada. Cubre las brechas de la bitácora que correspondan a la semana.
1. **Lectura (45 a 80 min).** Leo el apunte y la ruta mínima de la bibliografía, y anoto mis dudas. El tiempo de cada semana está en la cabecera de su apunte. Las semanas 11, 12 y 13 son las más largas: en ellas la lectura toma tiempo de la práctica guiada, o se reparte en dos días.
2. **Sesión de preguntas (45 min).** Parte solo cuando confirmo que leí el apunte. El tutor resuelve mis dudas, me hace la autoevaluación de a una pregunta y profundiza donde mi respuesta queda incompleta.
3. **Práctica guiada (1,5 h).** Ejercicios paso a paso en la herramienta real. El tutor da pistas, no la solución.
4. **Entregable (1,25 h).** Lo hago yo, con evidencia de que funciona y su revisión de riesgos, y lo guardo en `portafolio/semana-NN/`.
5. **Quiz y cierre (30 min).** Seis preguntas: 3 de la semana, 2 de semanas anteriores y 1 de aplicación a un caso nuevo. El tutor entrega el bloque de bitácora.
6. **Nota.** El entregable se corrige en un chat fuera de los proyectos, con otro modelo y sin contexto, usando `tutor/prompt-evaluador.md` y la **consigna detallada** de la semana (sección «Consignas detalladas de los entregables»), no la línea de la malla.

### Rúbrica de entregables (escala de 1 a 7)

| Criterio | Peso | Nota 3 | Nota 5 | Nota 7 |
| --- | --- | --- | --- | --- |
| Dominio conceptual | 30% | Repite definiciones | Explica por qué funciona y sus límites | Predice cuándo falla y propone una alternativa |
| Ejecución práctica | 30% | No funciona o no hay evidencia | Funciona en el caso base, con evidencia | Funciona en casos límite y trae sus pruebas |
| Riesgo y gobierno | 20% | No identifica datos ni riesgos | Clasifica los datos y nombra controles | Controles aplicados y verificados |
| Aplicabilidad al banco | 20% | Caso genérico | Dolor real, con beneficiario claro | Con métrica y camino de implementación |

La aplicabilidad se evalúa solo en entregables de caso; cuando no aplica, su peso se reparte entre los otros tres criterios. Sin evidencia de funcionamiento, la nota de ejecución no pasa de 4,0.

**Aprobación:** nota 5,0 en cada bloque, puesta por el evaluador externo. La nota del bloque es 50% el promedio de sus entregables y 50% su examen, y cada parte también debe llegar a 5,0. Bajo eso, el tutor arma un repaso de 1 hora antes de avanzar. Exámenes de bloque en las semanas 4, 9, 13 y 16. El examen final de la semana 20 suma la defensa del proyecto ante una persona del banco.

### Formato de los exámenes

Todos los exámenes usan el mismo formato y los toma el evaluador externo con `tutor/prompt-evaluador-examen.md`, en un chat nuevo, con otro modelo y sin contexto. Las preguntas son nuevas: el evaluador no usa las preguntas de práctica ni los simuladores del cuaderno, que sirven solo para ensayar.

| Examen | Semana | Cubre | Parte escrita | Parte oral, a libro cerrado y por voz |
| --- | --- | --- | --- | --- |
| Bloque 1 | 4 | Semanas 1 a 4 | 12 preguntas abiertas y 6 de opción múltiple con justificación | 5 preguntas |
| Bloque 2 | 9 | Semanas 5 a 9 | Igual | Igual |
| Bloque 3 | 13 | Semanas 10 a 13 | Igual | Igual |
| Bloque 4 | 16 | Semanas 14 a 16 | Igual | Igual |
| Final | 20 | Las 20 semanas | 12 preguntas abiertas integradoras y 6 de opción múltiple con justificación | 5 preguntas, después de la defensa del proyecto |

- **Duración:** unos 75 minutos (50 de escrito y 25 de oral). El escrito se responde sin apuntes ni otras herramientas de IA.
- **Composición de la parte escrita:** de las 12 abiertas, 8 piden explicar por qué algo funciona y cuáles son sus límites, y 4 aplicar lo aprendido a un caso nuevo de banca minorista chilena con datos ficticios. Al menos 2 tratan riesgo, datos o gobierno.
- **Corrección:** cada pregunta abierta y oral se pone de 1 a 7 con la escala de dominio conceptual de la rúbrica (3: repite definiciones; 5: explica por qué funciona y sus límites; 7: predice cuándo falla y propone una alternativa). La opción múltiple vale 7 si la alternativa y la justificación son correctas, 4 si solo la alternativa lo es y 1 en otro caso.
- **Nota del examen:** 60% la parte escrita y 40% la oral. Aprueba con 5,0.
- **Examen final:** se aprueba con 5,0 en el examen y 5,0 en el proyecto final, que se evalúa aparte con la rúbrica de entregables.

**Bitácora de errores del tutor:** cada error del tutor se anota, para calibrar cuánto confiar en él.

**Certificados opcionales para el CV:** cursos gratuitos de la academia de Anthropic y rutas de Microsoft Learn sobre Copilot Studio. El tutor verifica nombre y catálogo vigentes en las semanas 6 y 15.

## Proyecto final

Una solución de IA para un dolor real de la Gerencia, implementable dentro del ecosistema corporativo y presentada como ficha pre-FUID. Tres opciones, para elegir en la semana 13 y mostrar avance en la 16:

- **Agente de demanda en Copilot Studio.** Responde dudas sobre el proceso de fichas y V°B°, usando documentos internos aprobados.
- **Flujo de minutas automatizado.** Transcribe, resume y registra acuerdos de mesas de demanda con Power Automate.
- **Asistente de propuesta de valor.** RAG sobre normativa CMF pública y benchmark para un segmento, como pensionados.

Entregables: prototipo funcionando con datos ficticios, ficha pre-FUID, análisis de riesgos y datos personales, set de 10 casos de prueba y presentación de 5 láminas. Se construye en las semanas 19 y 20 y se defiende ante una persona del banco. La nota la pone el evaluador externo.

Nunca se usan datos reales de clientes en herramientas personales. Lo que toque datos del banco se prueba solo en el entorno corporativo y con autorización.

## Consignas detalladas de los entregables

Es la consigna que se pega al evaluador externo, junto con `tutor/prompt-evaluador.md`. Resume el capítulo «Entregable» del cuaderno de cada semana. Si el cuaderno y esta sección no coinciden, se corrige el cuaderno. En todas las semanas rigen tres reglas: solo datos ficticios o públicos, evidencia de que funciona (sin ella, la ejecución no pasa de 4,0) y una revisión de riesgos con el checklist de la semana 3, desde la semana 3 en adelante. Todo se guarda en `portafolio/semana-NN/`.

| Sem. | Consigna detallada | Evidencia mínima | ¿Se evalúa aplicabilidad? |
| --- | --- | --- | --- |
| 1 | Mapa de brechas y resultados de aprendizaje por bloque: para cada bloque, las brechas del diagnóstico con su estado y 2 o 3 resultados de aprendizaje verificables. | El mapa, vinculado a las preguntas del diagnóstico. | No |
| 2 | Tres casos del banco. Para cada uno: la decisión que apoya, la técnica que corresponde (regla, modelo predictivo o IA generativa) y por qué, la métrica con que se evaluaría y el error más caro. | Los tres casos con su justificación. | Sí |
| 3 | Checklist de uso responsable de una página: qué datos toca y de qué clase, qué permisos y conexiones tiene la herramienta, qué pasa si falla o la manipulan, qué controles existen fuera del modelo y qué norma podría aplicar. | El checklist aplicado a un caso ficticio. | No |
| 4 | Tres flujos documentados del trabajo con IA de oficina, cada uno con su ficha: tarea, herramienta y licencia, entrada y su clasificación, prompt completo, revisión, medición y riesgos. | Prompt completo, tiempo sin IA, con IA y de corrección, y la revisión de riesgos de cada flujo. | Sí |
| 5 | Una tarea útil para el trabajo con información pública, resuelta con el mismo prompt en ChatGPT, Genspark y Perplexity, y comparada con una matriz de criterios fijada antes de ver los resultados (exactitud, trazabilidad, completitud, tiempo, control y datos). | Salidas de las tres herramientas, la matriz llena y los riesgos de cada una. | Sí |
| 6 | El skill «tutor-ia», con description y divulgación progresiva, y la auditoría de un skill propio con la lista del capítulo 7 del cuaderno, usando datos ficticios en las pruebas. | 8 solicitudes de prueba del skill (4 donde debe activarse y 4 donde no) con su resultado, y la auditoría con sus mejoras. | No |
| 7 | Una calculadora de cuota de crédito de consumo con cuota fija y pruebas automáticas, con datos ficticios, hecha en Claude Code y en Codex o Antigravity a partir del mismo AGENTS.md y el mismo prompt, y comparada con la rúbrica del capítulo 8 del cuaderno. | Pruebas ejecutadas en ambas herramientas, la tabla de comparación y el tiempo y las intervenciones de cada una. | No |
| 8 | Un flujo con agente autónomo en el computador personal (resumen matinal de noticias públicas del banco ficticio), con cuentas de prueba: matriz de riesgos OWASP para aplicaciones agénticas, plan de límites, apagado y revocación. Documentar que no se pudo aislar es un resultado válido. | Configuración de límites y aislamiento, la auditoría de seguridad de la herramienta y una ejecución o, si no se pudo aislar, la decisión fundada. | No |
| 9 | Un set de 10 casos de prueba para uno de los agentes del curso (el de la semana 6, el skill tutor-ia u otro), con casos típicos, de borde y adversarios, y al menos 3 donde el agente no debe actuar. | Por caso: entrada, veredicto esperado, criterio medible, evaluador y resultado. Además, el set de regresión. | No |
| 10 | Un flujo de punta a punta en Make que recibe un aviso por webhook, lee el JSON, filtra, escribe o avisa, y tiene manejo de errores definido. | El escenario, el JSON de ejemplo, el historial de una ejecución exitosa y de una fallida, y los créditos gastados. | No |
| 11 | Un flujo en n8n que recibe un aviso por un webhook autenticado, valida y transforma, escribe en una planilla de prueba o avisa, con reintento, salida de error y un flujo de errores que avise. | El flujo, una ejecución exitosa y una fallida, y la revisión de credenciales y de la exposición del webhook. | No |
| 12 | Un flujo en n8n que recibe una minuta ficticia, la resume con una cadena y usa un agente con herramientas para registrar tareas y avisar al responsable con aprobación humana antes del aviso. | Resultados de 4 casos (normal, sin acuerdos, acuerdos incompletos e instrucción escondida) y la revisión de riesgos. | No |
| 13 | Un flujo de aprobación con seguimiento en Power Automate (formulario, lista de SharePoint, aprobación, actualización y aviso, con manejo de errores), o su equivalente en n8n si TI no lo autoriza. Además, el tema del proyecto final elegido con una tabla de valor, factibilidad y riesgo. | Una ejecución, el manejo de errores, el plan para aprobaciones que superen 30 días y la tabla del proyecto final. | Sí |
| 14 | Un notebook ejecutable de RAG sobre normativa pública (Leyes 21.663 y 21.719) con respuestas citadas y la evaluación de 5 preguntas en recuperación, fidelidad, utilidad y abstención, incluida una pregunta sin respuesta en los documentos. | El notebook con el inventario del corpus, sin la clave de API, la tabla de evaluación y la estimación de costo. | No |
| 15 | Un agente prototipo en el entorno de prueba de Copilot Studio (o equivalente en n8n y Claude, declarado) con una fuente ficticia, un tema guiado y el ajuste de respuestas sin fuente justificado. | 10 casos con entrada, expectativa, salida observada, evidencia y estado; controles verificados, simulados y pendientes, por separado. | Sí |
| 16 | El agente de la semana 15 ejecuta una acción mediante un flujo, con contrato de entrada y salida, confirmación del usuario y rama de error. Además, el avance del proyecto final. | La matriz de casos extendida (caso feliz con folio, dato faltante, duplicado y rechazo de confirmación), la ficha de gobierno y el avance del proyecto. | Sí |
| 17 | Una campaña ficticia de cuenta de ahorro: segmentación RFM sobre los 12 registros del ejercicio, un segmento elegido con una fuente oficial, una ficha de campaña con métrica y grupo de control, dos textos evaluados con un LLM y una página prototipo en Lovable o Replit. | Tabla RFM, ficha de campaña, puntajes con evidencia, pruebas del formulario y riesgos. | Sí |
| 18 | Un caso de negocio de una página para una iniciativa, idealmente la del proyecto final: línea base, beneficio, costo total por consulta, supuestos por tipo de riesgo, adopción y criterio go / no-go. | Fuente y fecha de cada cifra, y los supuestos marcados como tales. | Sí |
| 19 | Proyecto final, construcción: la opción elegida en la semana 13 como prototipo con datos ficticios en un entorno autorizado (o equivalente declarado), la ficha pre-FUID, el análisis de riesgos y datos personales, y 10 casos de prueba ejecutados. | Prototipo funcionando, matriz de 10 casos con pasa, falla o pendiente, y análisis de riesgos. | Sí |
| 20 | Proyecto final, cierre: presentación de 5 láminas, defensa ante una persona del banco, examen final y portafolio completo. | Las láminas, el registro de la defensa y el portafolio con un entregable por semana. | Sí |

## Herramientas, cuentas y límites

Los planes y precios cambian seguido; el tutor los verifica cada semana.

| Herramienta | Semana | Cómo acceder | Ojo con |
| --- | --- | --- | --- |
| Claude | Todas | Plan actual | Activar la memoria |
| ChatGPT | Todas | Plan actual | Activar la memoria del proyecto |
| Gemini, Perplexity, Genspark | 1 y 5 | Planes gratuitos | Funciones avanzadas pueden ser de pago |
| Microsoft 365 Copilot | 4 | Cuenta corporativa, cuando llegue la licencia | Confirmar con TI qué incluye |
| Codex, Antigravity y OpenClaw | 7 y 8 | Cuentas personales, en el computador personal | No instalarlos en el equipo del banco ni darles acceso a cuentas reales |
| Make | 10 | Plan gratuito | No conectar cuentas ni datos del banco |
| n8n y Botpress | 11 y 12 | n8n en prueba en la nube o instalado en el computador personal; Botpress con plan gratuito | No conectar cuentas ni datos del banco |
| Power Automate | 13 y 16 | Licencia corporativa de Microsoft 365 | Confirmar con TI qué conectores quedan habilitados |
| API de Claude | 14 | Créditos de API del curso de LLM | Costo por uso: bajo con Haiku |
| Copilot Studio | 15 y 16 | Licencia corporativa. No admite cuentas personales | Pedir entorno de prueba antes de la semana 1 |
| Lovable o Replit | 17 | Planes gratuitos | Límite de créditos diarios |
| Magnific | Opcional | Conectado a Claude | Fuera de la carga de 5 horas |

**Referencia:** [Plan de estudios Máster IA – BIG school](https://thebigschool.com/wp-content/uploads/2025/08/Plan_Estudios_Master_IA_BIG_school.pdf), revisado el 12 de noviembre de 2026.
