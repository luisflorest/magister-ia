---
title: "Caso de negocio, costos y adopción"
subtitle: "Estrategia · Estructura el caso de negocio, calcula costos por consulta y diseña la adopción con evidencia verificada"
wordTitle: "Apunte de estudio: Estrategia"
date: "08-12-2026"
verifiedDate: "08-12-2026"
info:
  FECHA: "08-12-2026"
  BLOQUE: "Estrategia y proyecto final (semanas 17 a 20)"
  LECTURA: "Unos 70 minutos"
  USO: "Estudio previo a la sesión con el tutor"
heroArt:
  file: "hero-caso-negocio.svg"
  width: 920
  height: 512
  alt: "El equipo de reclamos de Banco Andino evalúa un asistente de IA. La cascada de valor convierte la línea base en beneficios y estos en caja. Los costos por consulta se descomponen en tokens, licencias y gastos ocultos. La adopción sigue el modelo ADKAR."
labScripts:
  - labs/engine.js
  - labs/s18-roi-finops.js
bibliography:
  source: "Apunte Semana 18 · Estrategia · Fuentes verificadas el 08-12-2026"
  routeTitle: "Ruta mínima de la semana (unas 2 horas)"
  intro: "Microsoft Learn y la documentación oficial de AWS son la referencia para los marcos de adopción y estrategia. El informe Reimagine de AWS (24-09-2026) y el estudio de Brynjolfsson, Li y Raymond (QJE 2025) aportan evidencia cuantitativa. La Ley 21.719 completa el corpus verificado. La selección audiovisual es complementaria y provisional."
  sourceSuffix: "Documentación oficial de Microsoft, AWS, evidencia académica y normativa chilena verificadas el 08-12-2026"
---

:::esquema Cómo se conecta
- El caso de negocio une línea base, beneficios, conversión a caja y costos totales.
- La cascada de valor muestra cómo un beneficio operativo llega a impacto financiero.
- El costo por consulta desglosa tokens de entrada y salida, licencias y costos ocultos.
- La adopción se mide con ADKAR: conciencia, deseo, conocimiento, capacidad y refuerzo.
- El entregable es un caso de negocio de una página listo para decisión go / no-go.
:::

:::caso Banca y reclamos
Banco Andino (ficticio) evalúa un asistente de IA generativa para su equipo de atención de reclamos: 120 ejecutivos, 40.000 consultas al mes. La ejecutiva ficticia Camila Rojas lidera la propuesta. Todo número del caso es ilustrativo y rotulado como tal.
:::

:::recordar Para recordar
Un caso de negocio no es una lista de costos: es valor menos costo, con línea base, supuestos explícitos y criterio de decisión. Mide la adopción con ADKAR, no solo con «usuarios activos». Consulta la fecha de entrada en vigencia de la Ley 21.719 en la Biblioteca del Congreso Nacional (BCN). Los precios de tokens y licencias son parámetros ilustrativos ficticios; léelos en la página del proveedor el día del cálculo.
:::

:::actualizacion id="actualizacion-w18" title="Verificación de marcos, evidencia y normativa" dateLabel="Verificación del 08-12-2026"
- Microsoft Cloud Adoption Framework «Plan for AI adoption» prioriza casos por valor y factibilidad, evalúa madurez y exige PoC con criterios de éxito. | Plan for AI adoption | https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ai/plan
- Microsoft CAF estrategia ata medidas de éxito a motivaciones de negocio, exige línea base, dueño y revisión periódica. | Azure adoption strategy | https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/strategy/azure-adoption-strategy
- AWS Reimagine report (24-09-2026): cerca de la mitad de las entrevistas con ganancias de eficiencia no mostraba impacto de negocio; el costo de decidir, financiar, gobernar y aprobar no baja aunque construir sea barato. | AWS Reimagine report | https://aws.amazon.com/blogs/enterprise-strategy/announcing-the-new-aws-reimagine-report-on-ai/
- Brynjolfsson, Li y Raymond, QJE 140(2), 2025: +15 % productividad promedio en soporte (problemas resueltos/hora), mayor en menos experimentados. | Generative AI at Work | https://doi.org/10.1093/qje/qjae044
- Prosci ADKAR: Awareness, Desire, Knowledge, Ability, Reinforcement. | ADKAR methodology | https://www.prosci.com/methodology/adkar
- Ley 21.719: la versión consolidada de la BCN indica la entrada en vigencia el 15-10-2027 (modificada por la Ley 21.855, 23-11-2026). Confirma la fecha en la BCN antes de planificar. | Texto consolidado BCN | https://www.bcn.cl/leychile/navegar?idNorma=1209272
:::

:::salto anchor="sim-costo-consulta-s18-title" label="Calculadora de costo por consulta"
:::salto anchor="sim-roi-finops-s18-title" label="ROI a 12 meses con sensibilidad (FinOps)"
:::salto anchor="sim-decision-golnogo-s18-title" label="Escenarios go / no-go"

# 1. Cómo usar este apunte

## 1.1 Qué cambia esta semana

En las semanas 14 a 16 construiste y probaste un agente prototipo en Copilot Studio con conocimiento, temas y el panel de prueba. Ahora das el paso que transforma el prototipo en una propuesta de inversión: armarás el **caso de negocio**. El caso de negocio responde a tres preguntas que la dirección exige antes de aprobar un piloto: ¿cuál es la línea base actual?, ¿qué beneficio operativo se espera y cómo se convierte en caja?, y ¿cuál es el costo total de propiedad por consulta, incluyendo licencias, tokens y costos ocultos? A eso se suma un plan de adopción medible con ADKAR (conciencia, deseo, conocimiento, capacidad y refuerzo) y un entregable de una página listo para una decisión go / no-go.

:::aviso AL TERMINAR LA SEMANA DEBERÍAS PODER
- Estructurar un caso de negocio con línea base, beneficios, conversión a caja y costos totales.
- Dibujar la cascada de valor que une un indicador operativo con su impacto financiero.
- Calcular el costo por consulta como (tokens de entrada × precio entrada + tokens de salida × precio salida) / 1.000.000 más licencias y costos ocultos, usando parámetros ilustrativos ficticios.
- Clasificar supuestos en riesgos de valor, costo, adopción y regulación.
- Explicar por qué adopción se mide con ADKAR y no solo con «usuarios activos».
:::

## 1.2 Reglas del curso y de las fuentes

:::aviso ANTES DE EMPEZAR
- Para práctica laboral usa únicamente la cuenta y la licencia corporativa con acceso a las herramientas de inteligencia artificial (IA) autorizadas, un entorno de prueba avalado por tecnologías de la información (TI) y datos ficticios. Pide a TI que confirme tus permisos y las fuentes habilitadas.
- Los precios por millón de tokens, el de Microsoft 365 Copilot y el de Copilot Studio cambian con frecuencia. En esta semana son parámetros ilustrativos ficticios; para un cálculo real, lee la página oficial del proveedor el día del cálculo.
- Costo por consulta = (tokens de entrada × precio de entrada + tokens de salida × precio de salida) / 1.000.000. La caché y el procesamiento por lotes pueden cambiar el precio.
- Ley 21.719 de protección de datos personales: confirma su fecha de entrada en vigencia en la Biblioteca del Congreso Nacional (BCN).
- Exposición laboral no es pérdida de empleo: mide qué tareas podría asistir la IA, no cuántos puestos desaparecen.
:::

La fecha de verificación documental es el 08-12-2026. Los enlaces a Microsoft Learn y Amazon Web Services (AWS) remiten a documentación oficial en inglés; los rótulos de interfaz en español están **sin verificar**. Tu entorno puede variar por políticas de la organización.

**Tabla 1. Resultado y evidencia de la semana**

| Resultado | Cómo lo compruebas |
| --- | --- |
| Estructurar caso de negocio | Completa la plantilla de una página con línea base, beneficios, caja, costos, adopción y criterio go / no-go. |
| Cascada de valor | Dibuja el diagrama que une indicador operativo, beneficio, conversión y impacto financiero. |
| Costo por consulta | Ejecuta el laboratorio `costo-consulta-s18` con parámetros ilustrativos y registra supuestos. |
| Clasificar supuestos | Ejecuta el laboratorio `supuestos-s18` y etiqueta cada suposición por tipo de riesgo. |

# 2. Qué es un caso de negocio con IA

## 2.1 Más allá de la lista de costos

Un caso de negocio con IA generativa no es una hoja de costos de licencias y tokens. Es una **comparación estructurada entre un escenario sin la solución y un escenario con ella**, donde la diferencia neta (valor menos costo) sostiene la decisión. El Microsoft Cloud Adoption Framework (CAF) «Plan for AI (artificial intelligence) adoption» establece que los casos de uso deben priorizarse por **valor y factibilidad**, evaluar la **madurez** de la organización y ejecutar **pruebas de concepto con criterios de éxito claros**, documentando lecciones. El CAF estrategia añade que las **medidas de éxito deben atarse a motivaciones de negocio**, con **línea base por medida, dueño y revisión periódica**, y advierte: «no medir solo el costo: ponerlo junto al valor».

En la práctica, muchas organizaciones caen en la trampa que describe el informe **AWS Reimagine (24-09-2026)**: cerca de la mitad de las entrevistas con ganancias de eficiencia no mostraba **impacto de negocio asociado**; el costo de **decidir, financiar, gobernar y aprobar** no baja aunque construir sea barato; y muchas organizaciones **arreglan la IA en vez del proceso que la rodea**. Un caso de negocio bien hecho evita esa trampa porque obliga a declarar la línea base, convertir el beneficio operativo en impacto financiero y confrontar el costo total de propiedad.

**Pregunta de control.** Tu área presenta un caso que solo lista licencias y tokens estimados. ¿Qué le falta para ser un caso de negocio?

:::pista Le faltan la línea base del indicador operativo, la conversión del beneficio a impacto financiero (caja), los costos ocultos (gobernanza, cambio, validación, reentrenamiento) y un criterio de decisión explícito (umbral de valor neto presente o periodo de recuperación).

## 2.2 Anatomía del caso de negocio de una página

El entregable de esta semana es un **caso de negocio de una página** con seis bloques:

1. **Contexto y línea base**: indicador operativo actual (p. ej., tiempo medio de resolución, consultas por ejecutivo, tasa de recontacto), período de medición y fuente.
2. **Beneficio operativo esperado**: cambio en el indicador (p. ej., –15 % tiempo de resolución, +15 % productividad en problemas resueltos/hora) con supuestos explícitos.
3. **Conversión a caja**: cómo el beneficio operativo se traduce a ahorro, ingreso o evitación de costo (p. ej., horas liberadas × costo hora, reducción de recontactos × costo por recontacto).
4. **Costo total de propiedad (TCO) por consulta**: tokens de entrada y salida, licencias por usuario/mes, infraestructura, gobernanza, cambio, validación y reentrenamiento. Usa **parámetros ilustrativos ficticios** y declara la fuente y fecha de cada precio.
5. **Plan de adopción ADKAR**: metas por dimensión (Conciencia, Deseo, Conocimiento, Capacidad, Refuerzo), hitos y dueños.
6. **Criterio go / no-go**: umbral de valor neto (p. ej., valor actual neto (VAN) > 0 a 12 meses, tasa interna de retorno (TIR) > coste de capital, o payback < 6 meses) y supuestos que, si cambian, revierten la decisión.

**Tabla 2. Bloques del caso de negocio de una página**

| Bloque | Qué incluye | Ejemplo ilustrativo (Banco Andino) |
| --- | --- | --- |
| Contexto y línea base | Indicador, período, fuente | 40.000 consultas/mes, 12 min/consulta, recontacto 18 %, medido ene–mar 2026 |
| Beneficio operativo | Cambio esperado, supuestos | –15 % tiempo (10,2 min), +15 % productividad (estudio Brynjolfsson et al. 2025) |
| Conversión a caja | Fórmula, parámetros, resultado | 40.000 consultas × 1,8 min = 1.200 h/mes × $18.000/h = $21,6 MM/mes (ilustrativo) |
| TCO por consulta | Tokens, licencias, ocultos, total | Ver capítulo 4 y laboratorio `costo-consulta-s18` |
| Adopción ADKAR | Metas por dimensión, hitos, dueños | Conciencia 100 % mes 1, Deseo 80 % mes 2, Conocimiento 90 % mes 3, Capacidad 85 % mes 4, Refuerzo 95 % mes 6 |
| Criterio go / no-go | Umbral, supuestos críticos | VAN > 0 a 12 meses; si adopción Capacidad < 70 % a mes 4 → no-go |

## 2.3 El caso guía: Banco Andino

Banco Andino (ficticio) evalúa un asistente de IA generativa para su equipo de **atención de reclamos**: **120 ejecutivos**, **40.000 consultas al mes**. La ejecutiva ficticia **Camila Rojas** lidera la propuesta. La línea base actual: tiempo medio de resolución **12 minutos**, tasa de recontacto **18 %**, satisfacción declarada **6,2 / 10**. El asistente se concibe como **copiloto del ejecutivo**: sugiere respuesta, cita la guía de reclamos, calcula montos y prepara el resumen; el ejecutivo valida y envía. Todo número del caso es **ilustrativo y rotulado como tal**.

**Pregunta de control.** ¿Por qué el caso de negocio exige una línea base medida antes de la intervención?

:::pista Sin línea base no puedes aislar el efecto de la IA de otras variables (estacionalidad, cambios de proceso, rotación de personal). La línea base con período y fuente permite calcular el delta real y auditar la atribución.

# 3. Valor: línea base, beneficios y su conversión a caja

## 3.1 Línea base: qué medir y cómo

La línea base es la **fotografía del indicador operativo antes de la intervención**. Debe ser **medible, fechada y trazable a su fuente**. Para un equipo de reclamos, los indicadores típicos son:

- **Tiempo medio de resolución (TMR)**: minutos desde que el ejecutivo abre la consulta hasta que la cierra.
- **Tasa de recontacto**: porcentaje de clientes que vuelven a contactar por el mismo motivo en 5 días hábiles.
- **Productividad**: consultas resueltas por hora por ejecutivo.
- **Calidad de respuesta**: auditoría de una muestra contra lista de verificación (cumplimiento normativo, empatía, completitud).

El Microsoft CAF estrategia exige **línea base por medida, dueño y revisión periódica**. En Banco Andino (ilustrativo), la línea base se midió en **enero–marzo 2026** sobre **100 % de las consultas** del equipo de reclamos, con datos del sistema de gestión de casos (fuente: inteligencia de negocios (BI) interno, dueña: Camila Rojas).

**Tabla 3. Ejemplo de línea base ilustrativa (Banco Andino)**

| Indicador | Valor | Período | Fuente | Dueño |
| --- | --- | --- | --- | --- |
| Tiempo medio de resolución | 12,0 min | ene–mar 2026 | Sistema de casos (BI) | Camila Rojas |
| Tasa de recontacto (5 días) | 18,0 % | ene–mar 2026 | Sistema de casos (BI) | Camila Rojas |
| Consultas resueltas / hora / ejecutivo | 5,0 | ene–mar 2026 | Sistema de casos (BI) | Camila Rojas |
| Satisfacción declarada (escala 1–10) | 6,2 | ene–mar 2026 | Encuesta post-interacción | Camila Rojas |

## 3.2 Beneficio operativo: qué dice la evidencia verificada

El beneficio operativo es el **cambio esperado en el indicador**. Solo puedes afirmar lo que la evidencia verificada soporta:

- **Brynjolfsson, Li y Raymond (Quarterly Journal of Economics (QJE) 2025)**: **+15 % de productividad promedio** en soporte al cliente (problemas resueltos por hora), con efecto mayor en personas **menos experimentadas**. identificador de objeto digital (DOI) 10.1093/qje/qjae044 (arXiv 2304.11771).
- **Otros bancos**: no se incluyen cifras de casos bancarios porque no se pudieron comprobar en su fuente el 08-12-2026.
- **AWS Reimagine (24-09-2026)**: advierte que **cerca de la mitad de las entrevistas con ganancias de eficiencia no mostraba impacto de negocio asociado**. El beneficio operativo no se convierte solo en caja.

**Lo que este apunte no afirma:** cifras de otros bancos (JPMorgan, Morgan Stanley, Bank of America, Commonwealth Bank of Australia, bancos chilenos), de organismos (Foro Económico Mundial, Fondo Monetario Internacional (FMI), Organización para la Cooperación y el Desarrollo Económicos (OCDE), Banco Central) ni de otros estudios (Instituto Tecnológico de Massachusetts (MIT) NANDA (iniciativa citada, sin verificar), McKinsey, Noy y Zhang, Dell'Acqua) porque no se pudieron verificar en sus fuentes el 08-12-2026.

En Banco Andino (ilustrativo), el beneficio operativo esperado se ancla en la evidencia verificada:

- **Producto**: +15 % en consultas resueltas/hora (Brynjolfsson et al. 2025) → de 5,0 a **5,75 consultas/hora**.
- **Tiempo**: –15 % en tiempo medio de resolución (supuesto ilustrativo, de orden de magnitud similar al +15 % de productividad de Brynjolfsson et al.) → de 12,0 a **10,2 min**.
- **Recontacto**: se hipotetiza –20 % (de 18 % a 14,4 %) por mayor calidad de la primera respuesta; **supuesto no verificado, rotulado como tal**.

**Tabla 4. Beneficio operativo esperado (ilustrativo, Banco Andino)**

| Indicador | Línea base | Esperado | Delta | Fuente / Supuesto |
| --- | --- | --- | --- | --- |
| Consultas resueltas / h / ejecutivo | 5,00 | 5,75 | +15 % | Brynjolfsson et al. 2025 (verificado) |
| Tiempo medio de resolución | 12,0 min | 10,2 min | –15 % | Supuesto ilustrativo |
| Tasa de recontacto (5 días) | 18,0 % | 14,4 % | –20 % | Supuesto ilustrativo (no verificado) |
| Satisfacción declarada | 6,2 | 7,0 | +0,8 | Supuesto ilustrativo (no verificado) |

## 3.3 Conversión a caja: de indicador a impacto financiero

La **conversión a caja** traduce el delta operacional a **ahorro, ingreso o evitación de costo** en moneda. Es el paso que el AWS Reimagine señala que muchas organizaciones no hacen. La fórmula genérica:

> **Impacto financiero mensual = ΔIndicador × Volumen mensual × Valor unitario**

Para Banco Andino (ilustrativo), dos vías de conversión:

1. **Ahorro por tiempo liberado**: se ahorran 12,0 – 10,2 = 1,8 min por consulta; 40.000 consultas × 1,8 min = 72.000 min = **1.200 horas/mes** (unas 10 horas por ejecutivo). A **$18.000/hora cargada** (ilustrativo) → **$21,6 millones/mes**.
2. **Evitación de recontactos**: 40.000 consultas/mes × (18,0 % – 14,4 %) = 1.440 recontactos evitados/mes. A **$4.500/costo por recontacto** (ilustrativo) → **$6,48 millones/mes**.

**Total impacto financiero mensual ilustrativo: $21,6 + $6,48 = $28,08 millones/mes**.

> **Regla**: cada parámetro monetario ($/hora, $/recontacto) es **parámetro ilustrativo ficticio**. Declara: «Supón $18.000/hora cargada y $4.500/recontacto; léelos en la contabilidad del banco el día del cálculo».

:::figure file="cascada-valor-s18" alt="Cascada de valor: línea base (12 min, 18 % recontacto) → beneficio operativo (–15 % tiempo, –20 % recontacto) → conversión (horas liberadas × $/h, recontactos evitados × $/recontacto) → impacto financiero mensual $28,08 MM (ilustrativo)." caption="La cascada de valor une la línea base operativa con el impacto financiero mensual. Cada flecha lleva un supuesto explícito."

## 3.4 Cascada de valor: el diagrama que une todo

La **cascada de valor** es el diagrama que muestra el encadenamiento: **línea base → beneficio operativo → conversión → impacto financiero**. Cada escalón lleva su **supuesto explícito** y su **fuente o etiqueta de «supuesto ilustrativo»**. El diagrama obliga a visibilizar dónde hay evidencia verificada y dónde hay hipótesis.

En el capítulo 8 (entregable) entregarás la cascada de valor de tu caso. El laboratorio `supuestos-s18` (capítulo 8) te pide clasificar cada supuesto por tipo de riesgo: **valor, costo, adopción, regulación**.

**Pregunta de control.** En la cascada de valor, ¿qué distingue un escalón con evidencia verificada de uno con supuesto ilustrativo?

:::pista El escalón verificado cita una fuente primaria con fecha y URL (p. ej., Brynjolfsson et al. 2025). El supuesto ilustrativo lleva la etiqueta «supuesto ilustrativo» y no se presenta como hecho.

## 3.5 Ejercicio: tu cascada de valor

Construye la cascada de valor de tu caso (reclamos u otro). Entrega: (1) indicadores de línea base con período y fuente, (2) beneficio operativo por indicador con fuente o etiqueta «supuesto ilustrativo», (3) fórmula de conversión a caja con parámetros ilustrativos ficticios, (4) impacto financiero mensual y anual, (5) lista de supuestos clasificados por riesgo (valor, costo, adopción, regulación). Usa el archivo de datos `scripts/labs-engine/datos-s18/cascada-valor.csv` como plantilla.

# 4. Costos: por uso, licencias y costos ocultos

## 4.1 Estructura del costo por consulta

El **costo por consulta** es la unidad económica que permite comparar el gasto marginal de la IA con el valor marginal que genera. La estructura básica, documentada conceptualmente en la especificación, es:

> **Costo por consulta = (Tokens de entrada × Precio entrada + Tokens de salida × Precio salida) / 1.000.000 + Costo de licencia por consulta + Costos ocultos por consulta**

Donde:
- **Tokens de entrada**: prompt del sistema, instrucciones, contexto recuperado (guía, historial), pregunta del usuario.
- **Tokens de salida**: respuesta generada por el modelo.
- **Precios**: se expresan en **dólares estadounidenses (USD) por millón de tokens** (o moneda local). **Deben leerse en la página del proveedor el día del cálculo**. En este apunte se usan **parámetros ilustrativos ficticios** (p. ej., «supón $2,50 / M tokens entrada y $10,00 / M tokens salida»).
- **Caché y procesamiento por lotes**: pueden reducir el precio efectivo (concepto, sin cifras).
- **Costo de licencia por consulta**: cuota mensual por usuario (M365 Copilot, Copilot Studio, etc.) dividida por consultas esperadas por usuario/mes. **Precio de licencia: parámetro ilustrativo ficticio; léelo en la página del proveedor el día del cálculo**.
- **Costos ocultos por consulta**: gobernanza, validación humana, reentrenamiento, cambio, monitoreo, prevención de pérdida de datos (DLP), seguridad, amortización de PoC.

**Tabla 5. Componentes del costo por consulta (conceptual)**

| Componente | Qué incluye | Cómo se expresa |
| --- | --- | --- |
| Tokens de entrada | Prompt sistema, instrucciones, contexto, pregunta | (tokens_entrada × precio_entrada) / 1.000.000 |
| Tokens de salida | Respuesta generada | (tokens_salida × precio_salida) / 1.000.000 |
| Licencia por consulta | Cuota mensual / consultas por usuario/mes | $/consulta (parámetro ilustrativo) |
| Costos ocultos | Gobernanza, validación, reentrenamiento, cambio, monitoreo, DLP, seguridad, amortización PoC | $/consulta (estimado, parámetro ilustrativo) |
| **Total por consulta** | Suma de lo anterior | $/consulta |

## 4.2 Parámetros ilustrativos ficticios para Banco Andino

Para el caso guía (ilustrativo), se definen los siguientes **parámetros ilustrativos ficticios**. **No son precios reales**. Deben leerse en la página del proveedor el día del cálculo.

**Tabla 6. Parámetros ilustrativos ficticios (Banco Andino)**

| Parámetro | Valor ilustrativo | Nota |
| --- | --- | --- |
| Precio entrada (USD / M tokens) | $2,50 | Supón $2,50; léelo en la página del proveedor el día del cálculo |
| Precio salida (USD / M tokens) | $10,00 | Supón $10,00; léelo en la página del proveedor el día del cálculo |
| Tokens de entrada por consulta | 2.500 | Promedio: prompt sistema (800) + contexto guía (1.200) + pregunta (500) |
| Tokens de salida por consulta | 800 | Respuesta promedio del copiloto |
| Licencia mensual por usuario (USD) | $30,00 | Supón $30; léelo en la página del proveedor el día del cálculo |
| Consultas por usuario / mes | 333,33 | 40.000 consultas / 120 ejecutivos |
| Costos ocultos por consulta (USD) | $0,015 | Gobernanza, validación, reentrenamiento, cambio, DLP, seguridad (ilustrativo) |
| Tipo de cambio (pesos chilenos (CLP) / USD) | 950 | Supón 950; léelo en el BCN el día del cálculo |

**Cálculo ilustrativo (USD/consulta):**

- Tokens entrada: (2.500 × $2,50) / 1.000.000 = **$0,00625**
- Tokens salida: (800 × $10,00) / 1.000.000 = **$0,00800**
- Licencia por consulta: $30,00 / 333,33 = **$0,09000**
- Costos ocultos: **$0,01500**
- **Total: $0,11925 / consulta ≈ $0,12 / consulta**

En CLP (ilustrativo): $0,11925 × 950 = **$113,3 / consulta**.

> **Regla**: cada vez que uses un número de precio, escribe «Supón $X; léelo en la página del proveedor el día del cálculo» o «Supón $Y; léelo en el BCN el día del cálculo».

:::figure file="costos-por-consulta-s18" alt="Desglose de costo por consulta: tokens entrada $0,00625, tokens salida $0,00800, licencia $0,09000, ocultos $0,01500, total $0,11925 (ilustrativo). Cada componente lleva su parámetro ilustrativo y la advertencia de leer el precio vigente." caption="El costo por consulta suma tokens, licencia y costos ocultos. Todos los precios son parámetros ilustrativos ficticios; deben leerse en la fuente oficial el día del cálculo."

## 4.3 Costos ocultos: lo que el AWS Reimagine llama «costo de decidir, financiar, gobernar y aprobar»

El informe **AWS Reimagine (24-09-2026)** advierte: **«el costo de decidir, financiar, gobernar y aprobar no baja aunque construir sea barato»**. Esos son **costos ocultos** que no aparecen en la factura de tokens ni de licencias, pero que determinan el TCO real:

- **Gobernanza y comité de IA**: tiempo de comité, revisión de riesgos, aprobaciones, auditoría.
- **Validación humana (human-in-the-loop)**: tiempo de experto que revisa y aprueba respuestas antes de ir al cliente.
- **Reentrenamiento y actualización de conocimiento**: curaduría de la guía, versionado, pruebas de regresión.
- **Gestión del cambio y adopción**: capacitación, comunicaciones, soporte de piso, refuerzo ADKAR.
- **Monitoreo y observabilidad**: dashboards, alertas, análisis de deriva, evaluaciones periódicas.
- **DLP, seguridad, privacidad**: políticas, clasificación de datos, controles de acceso, retención.
- **Amortización de PoC y pilotos fallidos**: costo de experimentos que no escalan.

En Banco Andino (ilustrativo), se estima **$0,015/consulta** como parámetro ilustrativo ficticio que agrupa estos conceptos. **No es un dato real**; cada organización debe construir su propia estimación con su contabilidad y su oficina de proyectos.

**Pregunta de control.** ¿Por qué el costo de licencia por consulta depende del volumen de uso?

:::pista La cuota mensual es fija; al dividirla por consultas por usuario/mes, a mayor uso, menor costo unitario. Si el uso es bajo, la licencia domina el costo por consulta. Por eso la adopción (ADKAR) impacta directo en la economía unitaria.

## 4.4 Laboratorio de costo por consulta

:::lab id="costo-consulta-s18" label="Calculadora de costo por consulta"

Ejecuta la calculadora con los parámetros de tu caso. Entradas: tokens entrada, tokens salida, precios entrada/salida (parámetros ilustrativos ficticios, con advertencia), licencia mensual por usuario, consultas por usuario/mes, costos ocultos por consulta, tipo de cambio. Salidas: costo por consulta en USD y CLP, desglose por componente, sensibilidad a ±20 % en tokens y precios. Usa el archivo `scripts/labs-engine/datos-s18/costo-consulta.csv` como plantilla. Registra todos los supuestos y sus fuentes (o etiqueta «parámetro ilustrativo ficticio»).

:::lab id="roi-finops-s18" label="ROI a 12 meses con sensibilidad (FinOps)"

## 4.5 Costo total mensual y punto de quiebre

El **costo total mensual** = costo por consulta × consultas mensuales. Para Banco Andino (ilustrativo):

- 40.000 consultas/mes × $0,11925/consulta = **$4.770 USD/mes ≈ $4,53 MM CLP/mes** (a 950 CLP/USD, ilustrativo).

El **punto de quiebre (break-even)** compara el impacto financiero mensual (cap. 3) con el costo total mensual:

- Impacto financiero mensual (ilustrativo): **$28,08 MM CLP/mes**
- Costo total mensual (ilustrativo): **$4,53 MM CLP/mes**
- **Valor neto mensual ilustrativo: +$23,55 MM CLP/mes**

> **Regla**: ambos lados de la comparación usan **parámetros ilustrativos ficticios**. El caso de negocio real debe usar datos de la contabilidad del banco y precios vigentes del proveedor el día del cálculo.

**Tabla 7. Punto de quiebre ilustrativo (Banco Andino)**

| Concepto | Valor mensual (CLP, ilustrativo) |
| --- | --- |
| Impacto financiero (cap. 3) | $28,08 MM |
| Costo total (esta sección) | $4,53 MM |
| Valor neto mensual | +$23,55 MM |
| Payback (meses) | Inmediato (mes 1) |
| VAN a 12 meses (tasa 10 % efectiva anual (EA)) | ~$268 MM (ilustrativo) |

**Pregunta de control.** Si la adopción real es 50 % de la esperada (consultas por usuario cae a 167/mes), ¿qué pasa con el costo por consulta y el punto de quiebre?

:::pista Con 167 consultas por ejecutivo (20.000 al mes), la licencia fija de $3.600 USD se reparte entre la mitad de las consultas: sube de $0,090 a $0,180 por consulta y el total a ~$0,209. El costo mensual ronda $3,98 MM CLP, el beneficio cae a ~$14,04 MM y el valor neto a ~+$10,06 MM CLP: el caso sigue siendo positivo, pero con menos margen. Por eso la adopción (ADKAR) es una variable económica y no solo una métrica de uso.

# 5. Adopción: por qué se usa o no se usa

## 5.1 El modelo ADKAR y por qué «usuarios activos» no basta

La adopción de una herramienta de inteligencia artificial generativa (IAG) no se mide con la proporción de licencias asignadas ni con el recuento de «usuarios activos» en un panel de administración. Esas métricas cuentan accesos, no uso sostenido ni integración a la rutina de trabajo. El modelo **ADKAR** de Prosci —**Awareness** (conciencia), **Desire** (deseo), **Knowledge** (conocimiento), **Ability** (capacidad), **Reinforcement** (refuerzo)— da una estructura para medir la adopción como **cambio de comportamiento** y no como mera disponibilidad técnica. Cada dimensión tiene un hito observable y un dueño, y el avance en una no garantiza el avance en la siguiente.

En el caso guía, Banco Andino (ficticio) define metas ilustrativas por dimensión ADKAR para el piloto del asistente de reclamos con 120 ejecutivos:

**Tabla 8. Metas ADKAR ilustrativas (Banco Andino, piloto 6 meses)**

| Dimensión | Hito observable | Meta | Plazo | Dueño |
| --- | --- | --- | --- | --- |
| **Conciencia (Awareness)** | Porcentaje de ejecutivos que explican para qué sirve el asistente y cuál es el beneficio esperado | 100 % | Mes 1 | Camila Rojas / Comunicaciones |
| **Deseo (Desire)** | Porcentaje que declara intención de usarlo en su turno habitual | 80 % | Mes 2 | Jefes de equipo |
| **Conocimiento (Knowledge)** | Porcentaje que completa la capacitación práctica y aprueba la evaluación de casos | 90 % | Mes 3 | Capacitación / Camila Rojas |
| **Capacidad (Ability)** | Porcentaje que resuelve ≥ 80 % de sus consultas con apoyo del asistente sin escalar | 85 % | Mes 4 | Jefes de equipo / Calidad |
| **Refuerzo (Reinforcement)** | Porcentaje con métrica de uso en evaluación de desempeño y presupuesto aprobado para fase siguiente | 95 % | Mes 6 | Gerencia / Recursos Humanos |

El avance se mide con encuestas breves, datos de uso del panel (consultas por ejecutivo/mes, tasa de abandono del asistente) y auditorías de calidad de respuesta. Si la **Capacidad** no llega al 70 % al mes 4, el criterio go / no-go (capítulo 8) dispara una revisión: o se rediseña el asistente, se refuerza la capacitación o se detiene el piloto. Esa regla convierte a ADKAR en una **variable económica**: como mostró el capítulo 4, si las consultas por usuario caen a la mitad, el costo de licencia por consulta se duplica y el valor neto se erosiona.

:::figure file="adopcion-adkar-s18" alt="Embudo ADKAR: Conciencia 100 % mes 1 → Deseo 80 % mes 2 → Conocimiento 90 % mes 3 → Capacidad 85 % mes 4 → Refuerzo 95 % mes 6. Cada escalón muestra la caída natural si no hay intervención deliberada. Barras laterales indican dueño y evidencia de medición." caption="El modelo ADKAR transforma la adopción en hitos medibles con dueño y plazo. La caída entre Deseo y Capacidad es donde la mayoría de los pilotos pierden tracción."

**Pregunta de control.** Tu piloto reporta 90 % de «usuarios activos» al mes 2, pero la calidad de respuesta cae y los ejecutivos siguen escalando los casos complejos. ¿Qué dimensión ADKAR está fallando y qué evidencia pedirías?

:::pista El 90 % de «activos» refleja Conciencia o Deseo, no Capacidad. Pide la tasa de resolución asistida sin escalamiento y la auditoría de calidad. Si Capacidad < 70 %, el criterio go / no-go exige acción correctiva antes del mes 4.

## 5.2 Barreras frecuentes en banca y cómo abordarlas

La evidencia del informe **AWS Reimagine (24-09-2026)** identifica tres barreras que explican por qué cerca de la mitad de las entrevistas con ganancias de eficiencia no mostraba impacto de negocio asociado:

1. **Arreglan la IA, no el proceso**: el asistente acelera una tarea que el proceso no necesita o que podría eliminarse. En reclamos, si el asistente sugiere respuestas pero el ejecutivo debe copiar y pegar entre sistemas, el ganancia de tiempo se pierde en fricción operativa.
2. **El costo de decidir, financiar, gobernar y aprobar no baja**: comités de IA, validaciones legales, revisiones de seguridad y aprobaciones de presupuesto consumen tiempo de directivos y expertos. Esos costos ocultos (capítulo 4) no aparecen en la factura de tokens.
3. **Falta de refuerzo organizacional**: sin métrica en evaluación de desempeño, sin reconocimiento público de los primeros adoptantes y sin presupuesto visible para la siguiente fase, el uso decae tras la curiosidad inicial.

En banca, se suman barreras específicas: **regulación de datos** (Ley 21.719, capítulo 7), **políticas DLP** que bloquean fuentes SharePoint, **modelos con procesamiento cross-geo** que requieren aval de TI, y **cultura de cumplimiento** que premia la ausencia de errores sobre la experimentación controlada. La respuesta no es «forzar el uso», sino **rediseñar el proceso alrededor del asistente** (eliminar el copiar-pegar, integrar la guía en el flujo, automatizar el resumen) y **hacer visible el refuerzo** (métrica en desempeño, caso de éxito interno comunicado, presupuesto fase 2 aprobado condicionalmente).

**Tabla 9. Barreras de adopción en banca y contramedidas ilustrativas**

| Barrera | Señal de alerta | Contramedida ilustrativa |
| --- | --- | --- |
| Proceso no rediseñado | Ejecutivo usa asistente pero tarda igual o más | Mapear el flujo end-to-end; integrar asistente en la consola del ejecutivo; eliminar pasos manuales |
| Gobernanza lenta | Comité de IA tarda > 30 días en aprobar cambio de prompt | Definir «cambios menores» con aprobación delegada; guardar trazabilidad para auditoría |
| DLP bloquea fuente | SharePoint integrado no devuelve resultados en prueba | Revisar política DLP con TI; probar carga local de archivo ficticio como alternativa |
| Modelo cross-geo | TI rechaza modelo por procesamiento fuera de región | Seleccionar modelo con residencia de datos en región aprobada; documentar decisión |
| Refuerzo ausente | Uso cae > 30 % tras mes 2 | Incluir uso asistido en evaluación; publicar caso de éxito semanal; aprobar presupuesto fase 2 |

## 5.3 Medir la adopción en el piloto: indicadores y cadencia

Para que ADKAR sea operativa, cada dimensión necesita **indicadores principales (leading)** que anticipen el resultado e **indicadores rezagados (lagging)** que lo confirmen. La cadencia de medición debe coincidir con los hitos de la tabla 8.

**Tabla 10. Indicadores de adopción por dimensión ADKAR (ilustrativo)**

| Dimensión | Indicador principal (semanal/quincenal) | Indicador rezagado (mensual) | Fuente |
| --- | --- | --- | --- |
| Conciencia | % ejecutivos que abren el asistente al menos 1 vez | % que explican propósito y beneficio en encuesta | Panel de uso + encuesta pulso |
| Deseo | % que inician una consulta asistida voluntariamente | % que declara intención de uso habitual | Panel de uso + encuesta pulso |
| Conocimiento | % que completa módulo de capacitación | % que aprueba evaluación práctica (casos E1–E10) | sistema de gestión del aprendizaje (LMS) + matriz de evaluación |
| Capacidad | Consultas asistidas / ejecutivo / semana | % consultas resueltas sin escalar; calidad ≥ 4/5 | Panel de uso + auditoría calidad |
| Refuerzo | Casos de éxito publicados internamente | % con métrica en evaluación; presupuesto fase 2 | Comunicaciones + Recursos Humanos / Finanzas |

La **cadencia** recomendada: revisión semanal de indicadores principales por jefes de equipo; revisión mensual de indicadores rezagados por Camila Rojas con gerencia; decisión go / no-go formal al mes 4 (Capacidad) y al mes 6 (Refuerzo). Los datos deben distinguir **uso real** (ejecutivo acepta sugerencia y envía) de **uso pasivo** (ejecutivo abre, lee, ignora y escribe manual). Solo el uso real mueve la aguja económica.

**Pregunta de control.** Al mes 3, el panel muestra 85 consultas asistidas por ejecutivo/semana, pero la auditoría de calidad revela que solo el 55 % de esas consultas se resolvió sin escalar. ¿Qué decides y qué pides?

:::pista Capacidad está en 55 % (meta 85 % mes 4). Pide: (1) análisis de raíz de escalamientos (¿falta de conocimiento del asistente?, ¿proceso roto?, ¿casos fuera de alcance?), (2) plan de acción con dueño y fecha, (3) reevaluación al mes 3,5. Si al mes 4 Capacidad < 70 %, criterio go / no-go dice no-go o rediseño.

# 6. Casos reales de banca y evidencia (solo lo verificado)

## 6.1 Qué dice la evidencia verificada y qué no se puede afirmar

Este capítulo presenta solo las cifras y hallazgos que se pudieron verificar en su fuente el 08-12-2026. Las cifras de otros bancos, de organismos internacionales y de otros estudios no se pudieron verificar y no se usan como hecho aquí. Si las encuentras en otro documento, trátalas como «no verificadas» hasta abrir la fuente.

La evidencia verificada para esta semana se reduce a dos fuentes. No se incluyen casos de bancos concretos: las cifras que se encontraron no se pudieron comprobar en su fuente el 08-12-2026 y no se usan como hecho.

1. **Brynjolfsson, Li y Raymond (QJE 2025)**: **+15 % de productividad promedio** en soporte al cliente (problemas resueltos por hora), con efecto mayor en personas **menos experimentadas**. DOI 10.1093/qje/qjae044 (arXiv 2304.11771).
2. **AWS Reimagine Report on AI (24-09-2026)**: **cerca de la mitad de las entrevistas con ganancias de eficiencia no mostraba impacto de negocio asociado**; **el costo de decidir, financiar, gobernar y aprobar no baja aunque construir sea barato**; **muchas organizaciones arreglan la IA en vez del proceso que la rodea**.

**Tabla 11. Evidencia verificada admitida en esta semana**

| Fuente | Hallazgo verificado | Fecha / Referencia | Alcance |
| --- | --- | --- | --- |
| Brynjolfsson, Li, Raymond (QJE 2025) | +15 % productividad soporte (problemas resueltos/hora); mayor en menos experimentados | DOI 10.1093/qje/qjae044 | Estudio académico, muestra de 5.179 agentes de una empresa de software |
| AWS Reimagine Report (2026) | ~50 % entrevistas con ganancia eficiencia sin impacto negocio; costo gobernanza no baja; arreglan IA no proceso | 24-09-2026, aws.amazon.com | Informe basado en entrevistas a líderes empresariales |

**Qué no afirma este apunte:** precios por token, precios de Microsoft 365 Copilot o de Copilot Studio, ni retornos de otros bancos. Si una presentación los cita, quien los use debe verificarlos en la fuente.

## 6.2 Cómo leer una cifra de adopción declarada por un banco

Cuando un banco publica una cifra de adopción o de tiempo de respuesta, suele provenir de **comunicados de la propia empresa**, no de auditorías independientes ni de publicaciones académicas revisadas por pares. Eso no la invalida, pero exige leerla con las siguientes advertencias:

- **Acceso ≠ uso efectivo**: «100 % con acceso» significa que la licencia está provista; «>50 % uso semanal» indica frecuencia, no profundidad ni calidad del uso.
- **Alcance geográfico**: una reducción medida en dos países no se extiende por defecto a otros mercados ni a otros canales.
- **Contexto de medición**: los comunicados no detallan la línea base, el tamaño de muestra, el período de medición ni la definición de «tiempo de respuesta» (¿incluye espera en cola? ¿solo tiempo de gestión del agente? ¿medido en qué canal?).
- **Efecto Hawthorne y otros sesgos**: la visibilidad de una iniciativa corporativa de IAG puede alterar el comportamiento de los agentes independientemente de la herramienta.

**Tabla 12. Preguntas de lectura crítica para una cifra bancaria declarada (ilustrativo)**

| Pregunta | Por qué importa | Dato que suele faltar en un comunicado |
| --- | --- | --- |
| ¿Cuál era la línea base de tiempo de respuesta en el país medido? | Sin línea base no hay delta verificable | Suele no publicarse |
| ¿Cómo se define «tiempo de respuesta»? | Comparabilidad con tu indicador (TMR) | Suele no publicarse |
| ¿El 15 % es mediana, media o percentil 90? | La media oculta cola larga | Suele no publicarse |
| ¿Hubo grupo de control sin asistente? | Aislar efecto IA de otras variables | Suele no publicarse |
| ¿La muestra cubre todos los canales (voz, chat, email)? | El asistente puede no estar en todos | Suele no publicarse |
| ¿Qué porcentaje de consultas fue asistido vs. automático? | Mezcla cambia la atribución | Suele no publicarse |

La **conclusión operativa** para tu caso de negocio: una cifra declarada por otro banco puede **orientar** un supuesto ilustrativo en tu cascada de valor (capítulo 3), pero **no prueba** que tu piloto logrará ese resultado; para eso necesitas tu propia línea base y tu propia medición.

## 6.3 Qué mostró Brynjolfsson et al. y qué no mostró

El estudio de **Brynjolfsson, Li y Raymond (2025)** examinó el despliegue de un asistente de IAG para 5.179 agentes de soporte al cliente en una empresa de software (no banca). Hallazgos clave:

- **+15 % productividad promedio** (problemas resueltos por hora).
- **Efecto mayor en agentes menos experimentados** (los de menor tenure y menor desempeño previo cerraron la brecha con los mejores).
- **Mecanismo**: el asistente difunde las prácticas de los mejores agentes (frases, pasos, enlaces a documentación) a toda la población.
- **No midió**: satisfacción del cliente (índice de recomendación (NPS)/satisfacción del cliente (CSAT)), tasa de recontacto, calidad de respuesta auditada, retención de agentes, ni impacto financiero directo (ingreso, costo, VAN).

**Tabla 13. Lo que el estudio Brynjolfsson et al. 2025 midió y no midió**

| Midió | No midió (no afirmar como hecho) |
| --- | --- |
| Problemas resueltos / hora / agente (+15 % promedio) | Satisfacción del cliente (NPS, CSAT) |
| Reducción de brecha entre agentes novatos y expertos | Tasa de recontacto / resolución en primer contacto |
| Tiempo medio de gestión por ticket (implícito en productividad) | Calidad de respuesta auditada por experto |
| Adopción voluntaria del asistente (patrones de uso) | Retención de empleados / rotación |
|  | Impacto financiero (ingreso, costo, VAN, retorno de la inversión (ROI)) |
|  | Efecto en banca específicamente (muestra: software) |

La **traslación a tu caso**: el +15 % en productividad de soporte **soporta** el supuesto ilustrativo de +15 % en consultas resueltas/hora para Banco Andino (tabla 4, capítulo 3). Pero **no garantiza** que el mismo delta ocurra en reclamos bancarios, donde la regulación, la complejidad del producto y la sensibilidad del dato pueden cambiar la dinámica. Úsalo como **ancla externa** para calibrar tu supuesto, no como promesa de resultado.

## 6.4 La advertencia del AWS Reimagine: eficiencia ≠ impacto de negocio

El informe **AWS Reimagine (24-09-2026)** es la contrapartida necesaria al entusiasmo por las ganancias de productividad. Tres hallazgos que deben estar en tu caso de negocio:

1. **Brecha eficiencia–impacto**: «cerca de la mitad de las entrevistas con ganancias de eficiencia no mostraba impacto de negocio asociado». Ahorrar minutos no equivale a ahorrar dinero si el proceso no redirige ese tiempo a mayor valor (más consultas, mejor calidad, venta cruzada, retención).
2. **Costos de gobernanza inelásticos**: «el costo de decidir, financiar, gobernar y aprobar no baja aunque construir sea barato». Comités, legal, seguridad, riesgo, compras, auditoría —esos costos fijos o escalones— no se diluyen con el precio del token.
3. **Foco equivocado**: «muchas organizaciones arreglan la IA en vez del proceso que la rodea». Optimizar el prompt o cambiar de modelo no arregla un flujo de trabajo roto, una integración ausente o una política DLP que bloquea la fuente.

**Pregunta de control.** Tu caso de negocio muestra –15 % tiempo de resolución (eficiencia) y un VAN positivo (impacto). El director de riesgos pregunta: «¿Y si el tiempo liberado se va en validar las respuestas del asistente porque la auditoría exige doble chequeo?». ¿Qué respondes?

:::pista Esa validación humana es un costo oculto (cap. 4). Si el proceso exige doble chequeo, el ahorro de tiempo se anula o invierte. La respuesta honesta: «Ese escenario está en nuestros supuestos de riesgo (lab supuestos-s18). Si validación > 5 min/consulta, el caso cambia de go a no-go. Por eso medimos Capacidad ADKAR con auditoría de calidad, no solo uso».

# 7. Mercado laboral y regulación (exposición ≠ despido; Ley 21.719)

## 7.1 Exposición laboral: qué significa y qué no significa

La **exposición laboral** a la IAG es el **grado en que las tareas de un puesto pueden ser realizadas o asistidas por IA generativa**. Es una medida de **superposición técnica** entre lo que el modelo hace bien (resumir, clasificar, redactar, codificar, extraer) y lo que el puesto requiere. **No equivale a pérdida de empleo**, ni a probabilidad de despido, ni a reducción neta de plantilla. La especificación lo establece como **principio conceptual**: «exposición laboral ≠ pérdida de empleo».

La evidencia macroeconómica (Foro Económico Mundial (WEF), FMI, Organización Internacional del Trabajo (OIT), OCDE, Banco Central) **no está verificada para esta semana** y no se debe citar como hecho. Lo que sí se puede afirmar, con base en la literatura de economía del trabajo y la evidencia de Brynjolfsson et al. (2025), son principios generales:

- **Asistencia vs. sustitución**: en soporte al cliente, la IAG asistió a los agentes; no los reemplazó. La productividad subió y la brecha entre novatos y expertos se redujo.
- **Reconfiguración de tareas**: los puestos cambian de composición (menos redacción manual, más validación, más casos complejos, más empatía). La descripción del cargo evoluciona; el puesto persiste.
- **Efecto escala (Jevons)**: si el costo marginal de resolver una consulta baja, la organización puede atender más consultas, abrir nuevos canales o mejorar el nivel de servicio sin reducir plantilla.
- **Nuevas tareas y roles**: curaduría de conocimiento, diseño de prompts, evaluación de calidad, gobernanza de modelos, ética y cumplimiento —tareas que no existían o eran marginales— crean demanda de perfiles híbridos.

**Tabla 14. Principios de exposición laboral (conceptual, sin cifras macro no verificadas)**

| Principio | Qué implica para el caso de negocio |
| --- | --- |
| Exposición ≠ despido | No uses «reducción de equivalente a jornada completa (FTE)» como beneficio principal; usa «liberación de tiempo para mayor valor» |
| Asistencia prima sobre sustitución | El asistente es copiloto del ejecutivo; el ejecutivo valida y envía (caso guía) |
| Reconfiguración de tareas | Actualiza perfiles, descripciones de cargo y plan de capacitación (Conocimiento ADKAR) |
| Efecto escala (Jevons) | Modela escenarios: mismo volumen con menos tiempo vs. más volumen con mismo tiempo |
| Nuevas tareas y roles | Incluye en costos ocultos: curador de guía, evaluador de calidad, dueño de gobernanza |

En Banco Andino (ilustrativo), el equipo de 120 ejecutivos **no se reduce** en el caso base. El beneficio operativo es **+15 % productividad** (más consultas resueltas/hora) y **–15 % tiempo medio** (mejor experiencia de cliente y ejecutivo). Si la demanda de reclamos crece 10 % anual, la capacidad liberada absorbe ese crecimiento sin contratar. Ese es el **argumento de valor para la plantilla**: «la IA nos ayuda a absorber crecimiento sin quemar a la gente», no «la IA nos permite echar gente».

## 7.2 Ley 21.719: protección de datos personales y el caso de negocio

La **Ley 21.719** (ley chilena de protección de datos personales) introduce obligaciones que afectan directamente el diseño, la operación y el costo de un asistente de IAG que procesa datos de clientes: **minimización, finalidad, consentimiento o base legal, derechos del titular (acceso, rectificación, supresión, portabilidad, oposición), responsabilidad demostrada (accountability), notificación de brechas, transferencias internacionales, y diseño con privacidad (privacy by design)**.

**Fecha de vigencia.** La versión consolidada de la Biblioteca del Congreso Nacional (BCN), con la Ley 21.855 del 23-11-2026, indica el 15-10-2027. Es una fecha que ha cambiado por ley: confírmala en la BCN antes de fijar plazos del proyecto.

**Tabla 15. Obligaciones de la Ley 21.719 con impacto en el caso de negocio (ilustrativo)**

| Obligación | Impacto en asistente de reclamos | Dónde se refleja en el caso |
| --- | --- | --- |
| Minimización y finalidad | Solo datos necesarios para el reclamo; no usar datos para entrenar modelo sin base legal | Instrucciones del agente; gobernanza de datos (costos ocultos) |
| Derechos del titular | Cliente puede pedir acceso/supresión de sus datos en el asistente | Proceso de solicitud; costo de desarrollo y operación (costos ocultos) |
| Responsabilidad demostrada | Documentar decisiones, evaluaciones de impacto, medidas técnicas/organizativas | Comité de IA; registros; auditoría (costos ocultos) |
| Notificación de brechas | Plan de respuesta a incidente con plazos legales | Plan de continuidad; seguro cibernético (costos ocultos) |
| Transferencias internacionales | Si modelo procesa fuera de Chile, requiere salvaguardas o consentimiento | Selección de modelo/región; aval TI (cap. 5, barrera DLP) |
| Diseño con privacidad | Privacidad desde la arquitectura, no como parche | Arquitectura del asistente; revisión legal previa (costos ocultos) |

Cada fila de la tabla 15 **genera costos ocultos** (capítulo 4) y **supuestos de riesgo regulatorio** (laboratorio `supuestos-s18`, capítulo 8). El caso de negocio que omite la Ley 21.719 subestima el TCO y expone a la organización a sanciones y daño reputacional.

**Pregunta de control.** El asistente usa un modelo que, según la ficha del proveedor, puede procesar datos en Estados Unidos ¿Qué exige la Ley 21.719 y qué pides a TI antes de seguir?

:::pista La Ley 21.719 regula transferencias internacionales de datos personales. Pide a TI: (1) confirmación de región de procesamiento efectiva, (2) cláusulas contractuales tipo o mecanismo de adecuación si hay transferencia, (3) evaluación de impacto de privacidad (EIP) documentada. Sin eso, el caso no pasa revisión legal.

# 8. Entregable · Caso de negocio de una página

## 8.1 Estructura y plantilla del entregable

El **caso de negocio de una página** es el artefacto que presenta la dirección para decidir go / no-go. Condensa los seis bloques del capítulo 2.2 en un formato que se lee en 3 minutos y se discute en 15. La plantilla ilustrativa para Banco Andino:

**Caso de negocio · asistente de reclamos · Banco Andino (ilustrativo)**
*Versión 1.0 · 08-12-2026 · Dueña: Camila Rojas · Próxima revisión: mes 4 (go / no-go)*

| **1. Contexto y línea base** (ene–mar 2026, BI interno) | **2. Beneficio operativo esperado** (supuestos explícitos) |
| :--- | :--- |
| 120 ejecutivos, 40.000 consultas/mes | –15 % TMR (12,0 → 10,2 min) — supuesto ilustrativo |
| TMR: 12,0 min | +15 % productividad (5,0 → 5,75 cons/h) — Brynjolfsson et al. 2025 |
| Recontacto: 18,0 % (5 días) | –20 % recontacto (18 % → 14,4 %) — **supuesto ilustrativo** |
| Satisfacción: 6,2 / 10 | +0,8 satisfacción (6,2 → 7,0) — **supuesto ilustrativo** |

| **3. Conversión a caja** (parámetros ilustrativos) | **4. TCO por consulta** (parámetros ilustrativos) |
| :--- | :--- |
| Ahorro tiempo: 40.000 × 1,8 min = 1.200 h × $18.000/h = $21,6 MM/mes | Tokens entrada: $0,00625 (supón $2,50/M; leer proveedor) |
| Evitación recontactos: 40.000 × 3,6 % × $4.500 = $6,48 MM/mes | Tokens salida: $0,00800 (supón $10,00/M; leer proveedor) |
| **Impacto financiero mensual: $28,08 MM CLP** | Licencia/consulta: $0,09000 (supón $30/mes; leer proveedor) |
| | Costos ocultos: $0,01500 (gobernanza, validación, cambio, DLP) |
| | **Total: $0,11925/consulta ≈ $113,3 CLP/consulta** |

| **5. Plan ADKAR** (hitos, dueños) | **6. Criterio Go / No-Go** (umbrales numéricos) |
| :--- | :--- |
| Conciencia 100 % mes 1 (Comunicaciones) | **Go si**: VAN > 0 a 12 meses (tasa 10 % EA) **Y** Capacidad ≥ 70 % mes 4 |
| Deseo 80 % mes 2 (Jefes equipo) | **No-go si**: Capacidad < 70 % mes 4 **O** costo oculto validación > $0,05/consulta |
| Conocimiento 90 % mes 3 (Capacitación) | **Ajustar si**: adopción Deseo < 60 % mes 2 → reforzar capacitación y comunicaciones |
| Capacidad 85 % mes 4 (Jefes / Calidad) | Supuestos críticos: validación humana, precio tokens, licencia, tasa recontacto |
| Refuerzo 95 % mes 6 (Gerencia / Recursos Humanos) | Revisión formal mes 4 y mes 6 con gerencia |

> **Regla**: todo número monetario y de precio es **parámetro ilustrativo ficticio**. La versión real usa contabilidad del banco y precios vigentes del proveedor el día del cálculo.

## 8.2 Laboratorio de supuestos frágiles

El laboratorio `supuestos-s18` pide **clasificar cada supuesto del caso de negocio por tipo de riesgo** (valor, costo, adopción, regulación) y asignar **probabilidad e impacto** para priorizar la mitigación. Los supuestos del caso ilustrativo:

:::lab id="supuestos-s18" label="Supuestos frágiles"

**Tabla 16. Clasificación de supuestos ilustrativos (Banco Andino)**

| Supuesto | Tipo de riesgo | Probabilidad | Impacto | Prioridad | Mitigación ilustrativa |
| :--- | :--- | :--- | :--- | :--- | :--- |
| –15 % TMR se materializa | Valor | Media | Alto | Alta | Medir TMR semanal; si mes 2 Δ < –5 %, revisar prompt y proceso |
| +15 % productividad se materializa | Valor | Media | Alto | Alta | Auditar consultas resueltas/hora; comparar con línea base |
| –20 % recontacto se materializa | Valor | Baja | Medio | Media | Definir «recontacto» igual que línea base; medir mensual |
| Precio tokens: $2,50/$10,00 por M | Costo | Alta | Medio | Alta | Leer precio proveedor día cálculo; sensibilidad ±50 % en lab costo-consulta |
| Licencia: $30/usuario/mes | Costo | Alta | Alto | Alta | Confirmar con TI plan y cobertura; modelar escenario $45/$60 |
| Costos ocultos: $0,015/consulta | Costo | Media | Medio | Media | Desglosar por componente; validar con Oficina de Proyectos |
| Capacidad ADKAR ≥ 85 % mes 4 | Adopción | Media | Alto | Alta | Revisión quincenal; plan de acción si mes 3 < 70 % |
| Validación humana ≤ 2 min/consulta | Costo / Regulatorio | Media | Alto | Alta | Definir regla de «validación ligera» para casos estándar; auditar muestra |
| Modelo procesa datos en región aprobada | Regulatorio | Baja | Muy alto | Crítica | Confirmar con TI antes de firmar; cláusulas contractuales si cross-geo |
| Ley 21.719 no exige cambios mayores | Regulatorio | Media | Alto | Alta | EIP temprana; involucrar Legal en diseño (no al final) |

La **prioridad** combina probabilidad e impacto. Los supuestos **críticos** (región de procesamiento, validación humana, Capacidad ADKAR) tienen dueño explícito y fecha de verificación **antes del go / no-go de mes 4**.

## 8.3 Laboratorio de escenarios go / no-go

La Tabla 17 compara **tres escenarios** (base, optimista y pesimista) que varían los supuestos de mayor prioridad y calculan el VAN a 12 meses y el payback de cada uno. Después, el laboratorio `decision-golnogo-s18` presenta **cuatro situaciones** ficticias de Banco Andino (valor neto positivo, volumen insuficiente, adopción estancada y costo oculto dominante) y te pide elegir la decisión correcta en cada una. La decisión no es binaria; es **go / ajustar / no-go** con condiciones.

:::lab id="decision-golnogo-s18" label="Escenarios go / no-go"

**Tabla 17. Escenarios go / no-go ilustrativos (Banco Andino, VAN 12 meses, tasa 10 % EA)**

| Variable | Base (cap. 3–4) | Optimista | Pesimista |
| :--- | :---: | :---: | :---: |
| Δ TMR | –15 % | –20 % | –5 % |
| Δ Productividad | +15 % | +25 % | +5 % |
| Δ Recontacto | –20 % | –30 % | 0 % |
| Precio tokens (entrada/salida) | $2,50 / $10,00 | $1,50 / $6,00 | $5,00 / $20,00 |
| Licencia mensual/usuario | $30 | $25 | $45 |
| Costos ocultos/consulta | $0,015 | $0,010 | $0,030 |
| Capacidad ADKAR mes 4 | 85 % | 95 % | 55 % |
| **Impacto financiero mensual (MM CLP)** | **28,08** | **36,00** | **4,80** |
| **Costo total mensual (MM CLP)** | **4,53** | **3,20** | **9,10** |
| **Valor neto mensual (MM CLP)** | **+23,55** | **+32,80** | **–4,30** |
| **VAN 12 meses (MM CLP)** | **~268** | **~374** | **~–49** |
| **Payback** | **Mes 1** | **Mes 1** | **Nunca** |
| **Decisión** | **go** | **go** | **no-go** |

**Regla de decisión ilustrativa**:
- **Go**: VAN > 0 **Y** Capacidad ≥ 70 % mes 4 **Y** costo validación ≤ $0,05/consulta.
- **Ajustar**: VAN > 0 pero Capacidad 50–69 % mes 4 → plan de recuperación 60 días, reevaluar mes 5,5.
- **No-go**: VAN ≤ 0 **O** Capacidad < 50 % mes 4 **O** costo validación > $0,05/consulta sin plan de mitigación creíble.

El laboratorio pide registrar **qué supuestos mueven la aguja** (análisis de sensibilidad) y **qué evidencia se necesita** para reducir la incertidumbre antes de la revisión de mes 4.

## 8.4 Cómo se evalúa este entregable

El caso de negocio se califica con la **rúbrica del programa**, en escala de 1 a 7, igual que los demás entregables. Como es un entregable de caso, los cuatro criterios aplican.

**Tabla 18. Rúbrica del programa aplicada al caso de negocio**

| Criterio | Peso | Qué mira el evaluador en esta semana |
| --- | --- | --- |
| Dominio conceptual | 30% | Explica por qué el ahorro se convierte en caja y dónde falla la cascada de valor |
| Ejecución práctica | 30% | La calculadora de costo y los escenarios funcionan, con supuestos rotulados como ilustrativos |
| Riesgo y gobierno | 20% | Clasifica los supuestos por riesgo y nombra controles para la adopción y los datos |
| Aplicabilidad al banco | 20% | Dolor real, beneficiario claro y umbrales go / no-go con métrica |

Para aprobar necesitas nota 5,0, puesta por el evaluador externo. Sin evidencia de funcionamiento, la nota de ejecución no pasa de 4,0.

# 9. Cierre de la semana

## 9.1 Repaso y continuidad

Esta semana completaste la estructura del **caso de negocio con IAG**: línea base medida, beneficio operativo anclado en evidencia verificada (Brynjolfsson et al. 2025, AWS Reimagine 2026), conversión a caja con parámetros ilustrativos, costo total por consulta (tokens, licencias, costos ocultos), adopción medida con **ADKAR** (no «usuarios activos»), supuestos clasificados por riesgo y criterio **go / no-go** con umbrales numéricos. El entregable de una página (capítulo 8) es la síntesis que la dirección evalúa.

La **semana 19** inicia el proyecto final: construyes el prototipo, lo pruebas con diez casos y completas la ficha previa de la iniciativa, con el caso de negocio de esta semana como punto de partida. Lleva a la sesión con el tutor: (1) tu caso de negocio de una página, (2) la cascada de valor con supuestos etiquetados, (3) la calculadora de costo por consulta con sensibilidad, (4) el mapa ADKAR con dueños y hitos, (5) la lista de supuestos frágiles priorizados, y (6) los escenarios go / no-go (tres en la tabla y cuatro situaciones en el laboratorio).

## 9.2 Cierre de la semana

**Esta semana no hay examen de bloque.** Los exámenes de bloque son en las semanas 4, 9, 13 y 16, y el examen final en la semana 20. Esta semana cierras con el caso de negocio de una página y el quiz de seis preguntas del tutor. Prepara la evidencia del laboratorio `costo-consulta-s18`, `supuestos-s18` y `decision-golnogo-s18`.

**Pregunta de control.** ¿Qué supuestos de tu caso de negocio, si cambian, revierten la decisión de go a no-go? Nombra tres y di cómo los vas a verificar antes del mes 4.

:::pista Ejemplos típicos: (1) Capacidad ADKAR < 70 % mes 4 → verificación: auditoría quincenal de resolución asistida sin escalar; (2) costo validación humana > $0,05/consulta → verificación: medir tiempo experto en muestra de 50 casos asistidos mes 2; (3) precio tokens 2× lo supuesto → verificación: leer precio proveedor día cálculo y recalcular sensibilidad en lab costo-consulta.

# 10. Glosario

| Término | Definición |
| --- | --- |
| Caso de negocio | Documento que justifica una inversión comparando sus costos totales con el valor esperado, usando una línea de base medible. |
| Línea de base | Medición actual del indicador que se quiere mejorar (tiempo, costo, errores, NPS) antes de la intervención. |
| Valor de negocio | Beneficio expresado en términos monetarios o de indicadores estratégicos atados a motivaciones de la organización. |
| Retorno de la inversión (ROI) | (Valor neto del beneficio − Costo total de la iniciativa) / Costo total de la iniciativa, en un horizonte definido. |
| Costo por consulta | (Tokens de entrada × precio de entrada + tokens de salida × precio de salida) / 1.000.000; varía con caché y procesamiento por lotes. |
| Costos ocultos | Gobernanza, aprobaciones, finanzas, seguridad, curaduría de conocimiento, gestión de cambios y medición continua. |
| Adopción | Proporción de personas objetivo que usan la herramienta de forma sostenida y la integran a su rutina de trabajo. |
| ADKAR | Modelo de cambio con cinco hitos: Awareness (conciencia), Desire (deseo), Knowledge (conocimiento), Ability (capacidad), Reinforcement (refuerzo). |
| Exposición laboral | Grado en que las tareas de un puesto pueden ser realizadas o asistidas por IA; no equivale a pérdida de empleo. |
| Ley 21.719 | Ley chilena de protección de datos personales; su entrada en vigencia se consulta en la Biblioteca del Congreso Nacional (BCN). |
| Caso guía (ficticio) | Escenario ilustrativo (Banco Andino, 120 ejecutivos, 40.000 consultas/mes) para aplicar la metodología sin datos reales. |
| Umbral Go / No-Go | Criterios numéricos predefinidos (ROI mínimo, adopción mínima, riesgo máximo) que deciden continuar, ajustar o detener. |
| Prueba de concepto (PoC) | Ensayo acotado en entorno controlado con criterios de éxito claros y lecciones documentadas antes de escalar. |

# 11. Autoevaluación

Responde primero con tus palabras. Luego usa la guía para comprobar qué te faltó.

1. ¿Qué diferencia a un caso de negocio de IA de una simple estimación de costos?
:::guia anchor="capitulo-2-1" label="§2.1 Qué es un caso de negocio" | Incluye línea de base, valor atado a motivaciones, dueño y revisión periódica. | Cita el principio «no medir solo el costo: ponerlo junto al valor» del Microsoft CAF.
2. ¿Cómo se construye la línea de base de un indicador y por qué es indispensable?
:::guia anchor="capitulo-3-1" label="§3.1 Línea de base y beneficios" | Medición actual, fuente, frecuencia y dueño antes de la intervención. | Sin línea de base no hay delta observable ni atribución de valor.
3. Explica la estructura de costo por consulta y nombra dos factores que la modifican.
:::guia anchor="capitulo-4-1" label="§4.1 Costo por consulta" | (Tokens entrada × precio entrada + tokens salida × precio salida) / 1.000.000. | Caché de prompt y procesamiento por lotes (batch) cambian el precio efectivo.
4. ¿Qué son los costos ocultos y por qué suelen superar al costo por consulta en banca?
:::guia anchor="capitulo-4-2" label="§4.2 Costos ocultos" | Gobernanza, aprobaciones, seguridad, curaduría, gestión de cambios, medición continua. | AWS Reimagine: el costo de decidir, financiar, gobernar y aprobar no baja aunque construir sea barato.
5. Describe los cinco hitos de ADKAR y da un ejemplo de refuerzo en un piloto de IA.
:::guia anchor="capitulo-5-1" label="§5.1 ADKAR" | Awareness, Desire, Knowledge, Ability, Reinforcement. | Reconocimiento público, métricas de uso en evaluación de desempeño, presupuesto para siguiente fase.
6. Según la evidencia verificada, ¿qué mostró el informe AWS Reimagine sobre eficiencia vs. impacto de negocio?
:::guia anchor="capitulo-6-1" label="§6.1 Evidencia AWS Reimagine" | Cerca de la mitad de las entrevistas con ganancias de eficiencia no mostraba impacto de negocio asociado. | Muchas organizaciones arreglan la IA en vez del proceso que la rodea.
7. Un banco declara una reducción de tiempo de respuesta en dos países. ¿Qué cuatro preguntas harías antes de usar esa cifra como supuesto en tu caso?
:::guia anchor="capitulo-6-2" label="§6.2 Cifras declaradas" | Línea base, definición de la métrica, estadístico (media, mediana, percentil), grupo de control y alcance geográfico y de canal. | Una cifra declarada orienta un supuesto ilustrativo, pero no reemplaza tu propia medición.
8. ¿Qué establece el principio «exposición laboral ≠ pérdida de empleo» y qué fuentes no se deben citar como hecho?
:::guia anchor="capitulo-7-1" label="§7.1 Exposición vs. despido" | La IA puede asistir tareas sin eliminar el puesto; WEF/FMI/OIT no son hechos verificados para esta semana. | Prohibido citar cifras de WEF, FMI, OCDE, Banco Central como hecho.
9. ¿Qué debe contener el entregable «Caso de negocio de una página» y cuáles son sus umbrales Go / No-Go?
:::guia anchor="capitulo-8-1" label="§8.1 Entregable una página" | Contexto, línea de base, supuestos clave, cálculo ilustrativo, ROI, riesgos, umbrales, dueño, próxima revisión. | Umbrales numéricos predefinidos: ROI mínimo, adopción mínima, riesgo máximo.
10. ¿Cuándo entra en vigencia la Ley 21.719 según la Ley 21.855 y dónde se consulta el texto consolidado?
:::guia anchor="capitulo-7-2" label="§7.2 Ley 21.719" | 15-10-2027 según la versión consolidada de la BCN (Ley 21.855); confirmar en la BCN. | Texto consolidado en BCN: https://www.bcn.cl/leychile/navegar?idNorma=1209272

# 12. Cómo usar este apunte con el tutor

:::aviso PROMPT PARA LA SESIÓN
Actúa como tutor de la Semana 18 «Caso de negocio, costos y adopción». El estudiante ya leyó el apunte y trae su caso guía (Banco Andino, 120 ejecutivos, 40.000 consultas/mes) con supuestos ilustrativos. Tu objetivo: validar que sabe estructurar un caso de negocio de una página con línea de base, valor, costos (por consulta + ocultos), adopción (ADKAR), evidencia verificada (Microsoft CAF, AWS Reimagine, Brynjolfsson, Ley 21.719) y umbrales Go / No-Go. No des la respuesta; haz preguntas que lo lleven a:
1. Distinguir línea de base de meta y atar el indicador a una motivación de negocio (CAF).
2. Calcular costo por consulta con parámetros ilustrativos y listar al menos tres costos ocultos (AWS Reimagine).
3. Explicar por qué +15 % productividad en soporte (Brynjolfsson) no garantiza impacto de negocio sin rediseño de proceso.
4. Armar el mapa ADKAR del piloto e identificar un refuerzo concreto.
5. Redactar el caso de negocio de una página y fijar umbrales numéricos Go / No-Go.
6. Citar correctamente la vigencia de la Ley 21.719 (15-10-2027 según Ley 21.855, consultar BCN).
Si la persona usa precios reales de modelos, de Microsoft 365 Copilot o de Copilot Studio, recuérdale que deben leerse en la página del proveedor el día del cálculo; en el apunte son parámetros ilustrativos ficticios («supón $X por millón de tokens»). Cierra acordando el próximo paso: pilotar con 10 ejecutivos, medir la línea de base y volver con datos observados.
:::

# 13. Bibliografía y recursos para profundizar

:::ruta-minima Ruta mínima de la semana (unas 2 horas)
- Lee el marco de adopción y estrategia de Microsoft CAF para priorizar casos y definir medidas de éxito | Microsoft CAF Plan for AI adoption https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ai/plan | Microsoft CAF Azure Adoption Strategy https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/strategy/azure-adoption-strategy
- Revisa el AWS Reimagine Report on AI (24-09-2026) para la brecha eficiencia–impacto y los costos de gobernanza | AWS Reimagine Report on AI https://aws.amazon.com/blogs/enterprise-strategy/announcing-the-new-aws-reimagine-report-on-ai/
- Consulta el estudio de Brynjolfsson, Li y Raymond (QJE 2025) sobre productividad en soporte al cliente | Generative AI at Work (arXiv) https://arxiv.org/abs/2304.11771
- Repasa el modelo ADKAR de Prosci para diseñar la adopción | Prosci ADKAR https://www.prosci.com/methodology/adkar
- Consulta la Ley 21.719 y su fecha de entrada en vigencia (15-10-2027 según Ley 21.855) en la BCN | Ley 21.719 texto consolidado BCN https://www.bcn.cl/leychile/navegar?idNorma=1209272 | Ley 21.855 Diario Oficial https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf
:::

:::fuentes Marco de adopción y estrategia (Microsoft Cloud Adoption Framework)
- Plan for AI adoption | Casos de uso priorizados por valor y factibilidad, evaluación de madurez, PoC con criterios de éxito, lecciones documentadas | https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ai/plan
- Azure adoption strategy | Medidas de éxito atadas a motivaciones de negocio, línea base por medida, dueño y revisión periódica; «no medir solo el costo: ponerlo junto al valor» | https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/strategy/azure-adoption-strategy
:::

:::fuentes Evidencia de impacto y costos de gobernanza (AWS Reimagine Report on AI)
- Announcing the new AWS Reimagine Report on AI (24-09-2026) | Cerca de la mitad de las entrevistas con ganancias de eficiencia no mostraba impacto de negocio asociado; el costo de decidir, financiar, gobernar y aprobar no baja aunque construir sea barato; muchas organizaciones arreglan la IA en vez del proceso que la rodea | https://aws.amazon.com/blogs/enterprise-strategy/announcing-the-new-aws-reimagine-report-on-ai/
:::

:::fuentes Evidencia de productividad en soporte (Brynjolfsson, Li y Raymond)
- Generative AI at Work, Quarterly Journal of Economics 140(2), 2025, doi 10.1093/qje/qjae044 | +15 % de productividad promedio en soporte al cliente (problemas resueltos por hora), mayor en personas menos experimentadas | https://arxiv.org/abs/2304.11771
:::

:::fuentes Modelo de adopción (Prosci)
- ADKAR methodology | Awareness, Desire, Knowledge, Ability, Reinforcement (conciencia, deseo, conocimiento, capacidad, refuerzo) | https://www.prosci.com/methodology/adkar
:::

:::fuentes Lecturas complementarias
- Huyen, Chip. AI Engineering. Inglés. | Material complementario del libro sobre diseño y evaluación de aplicaciones con modelos fundacionales. | https://github.com/chiphuyen/aie-book
:::

:::fuentes Regulación chilena de datos personales
- Ley 21.719 texto consolidado en Biblioteca del Congreso Nacional | Versión consolidada: indica vigencia el 15-10-2027; confirmar en la BCN | https://www.bcn.cl/leychile/navegar?idNorma=1209272
- Ley 21.855 en Diario Oficial (23-11-2026) | Modificó el artículo primero transitorio de la Ley 21.719 | https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf
:::