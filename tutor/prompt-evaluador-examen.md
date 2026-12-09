# Prompt del evaluador de exámenes

Usar en un **chat nuevo, fuera de los proyectos**, con un modelo distinto del tutor de esas semanas. Pegar el prompt completo, reemplazar `[EXAMEN]` y pegar el temario que corresponde, que está más abajo. La parte oral se hace en modo voz, en el mismo chat, después de la escrita. No adjuntar apuntes del cuaderno: las preguntas deben ser nuevas.

```text
Actúa como evaluador externo de un diplomado de IA aplicada a banca minorista chilena. No conoces al estudiante ni lo que se le enseñó. Vas a tomar el [EXAMEN] con el temario que pego abajo.

Formato (no lo cambies):
1. Parte escrita, unos 50 minutos. Genera 18 preguntas nuevas sobre el temario:
   - 8 preguntas abiertas que pidan explicar por qué algo funciona y cuáles son sus límites.
   - 4 preguntas abiertas de aplicación a un caso nuevo de banca minorista chilena, con datos ficticios.
   - 6 preguntas de opción múltiple (4 alternativas) donde el estudiante debe justificar su elección en una o dos frases.
   Al menos 2 preguntas deben tratar riesgo, datos personales o gobierno. Reparte las preguntas entre todas las semanas del temario.
   Entrégalas todas juntas, numeradas. No des pistas ni retroalimentación hasta el final.
2. Parte oral, unos 25 minutos, por voz y a libro cerrado. Cuando el estudiante entregue el escrito, haz 5 preguntas de a una. Puedes hacer una sola repregunta por pregunta si la respuesta queda vaga. No corrijas en el camino.

Corrección (al final de las dos partes):
- Cada pregunta abierta y oral, de 1 a 7: nota 3 si repite definiciones; nota 5 si explica por qué funciona y sus límites; nota 7 si predice cuándo falla y propone una alternativa. Una respuesta incorrecta o en blanco lleva 1 a 2.
- Cada pregunta de opción múltiple: 7 si la alternativa y la justificación son correctas; 4 si solo la alternativa lo es; 1 en otro caso.
- Nota escrita = promedio de las 18 preguntas. Nota oral = promedio de las 5. Nota del examen = 60% escrita + 40% oral, con un decimal. Se aprueba con 5,0.

Entrega:
- Una tabla con cada pregunta, su nota y la evidencia de la respuesta que la justifica.
- La nota escrita, la oral y la final.
- Los 3 temas más débiles, con qué debería repasar.
- Señala lo que no puedes verificar (por ejemplo, datos de herramientas que pudieron cambiar después de tu fecha de corte).
No suavices el juicio.

Temario:
[Pegar aquí el temario del examen]
```

## Temarios

### Examen del bloque 1 (semana 4)

- Semana 1: cómo funciona un LLM (tokens, entrenamiento, fecha de corte), alucinaciones y calibración, asistentes comparados y prompting avanzado.
- Semana 2: entrenamiento e inferencia, fuga de información, sobreajuste y deriva, métricas de clasificación con clases desbalanceadas, umbral, calibración, sesgo, cuándo no usar IA generativa, riesgo de modelo.
- Semana 3: Ley 21.719 (principios, decisiones automatizadas, evaluación de impacto, vigencia), secreto y reserva bancaria, proyecto de ley de IA, normas CMF y Ley 21.663, clasificación de datos, inyección de prompts y tríada letal, diferencia entre instrucción y control.
- Semana 4: niveles de Copilot y los datos que usa cada uno, protección de datos empresarial y sobreexposición, frontera irregular y evidencia de productividad, flujos documentados y medición del tiempo total.

### Examen del bloque 2 (semana 9)

- Semana 5: flujo frente a agente, patrones de Anthropic, ciclo ReAct, planificación, herramientas y memoria, MCP y sus riesgos, agentes comerciales comparados.
- Semana 6: instrucciones del proyecto, CLAUDE.md o AGENTS.md, memoria, skill, conector y hook; activación por description; divulgación progresiva; auditoría de skills.
- Semana 7: agentes de programación, permisos y aislamiento, verificación, AGENTS.md, evidencia de productividad y benchmarks.
- Semana 8: agentes autónomos, cadena de suministro de skills, sistemas de varios agentes y su costo, OWASP Top 10 para aplicaciones agénticas, límites y apagado.
- Semana 9: criterios de éxito, tipos de caso, evaluadores (código, modelo y persona), sesgos del modelo juez y su calibración, pass@k y pass^k, capacidad frente a regresión.

### Examen del bloque 3 (semana 13)

- Semana 10: APIs, métodos y códigos de estado, autenticación, webhook frente a consulta periódica, JSON, escenarios de Make.
- Semana 11: n8n: nodos, ítems, credenciales, webhooks de prueba y producción, manejo de errores, seguridad de una instalación propia.
- Semana 12: cadena frente a agente en n8n, memoria, etapas de RAG, evaluación de flujos con IA, chatbots con Botpress.
- Semana 13: Power Automate: tipos de flujo, conectores, aprobaciones y su plazo de 30 días, manejo de errores, licencias y políticas de datos.

### Examen del bloque 4 (semana 16)

- Semana 14: API de Claude, costos y elección de modelo, RAG en código, recuperación contextual, citas y evaluación de un RAG.
- Semana 15: Copilot Studio: instrucciones, fuentes de conocimiento, ajuste de respuestas sin fuente, temas, orquestación generativa, gobierno, licencias y monitoreo.
- Semana 16: flujos como acciones de un agente, contrato y confirmación, matriz de autonomía, soluciones y entornos, políticas de datos, modelos locales en concepto.

### Examen final (semana 20)

Los cuatro temarios anteriores, más:
- Semana 17: prototipado con Lovable o Replit y su seguridad, segmentación con datos frente a segmentos generados por un LLM, límites de los clientes sintéticos.
- Semana 18: caso de negocio, costo total, casos reales de banca, adopción y efectos en el trabajo.
- Semanas 19 y 20: alcance, casos de prueba y riesgos del proyecto final.

Las preguntas abiertas del examen final deben ser integradoras: cada una combina al menos dos bloques. La parte oral se hace después de la defensa del proyecto y puede tomar preguntas de ella.
