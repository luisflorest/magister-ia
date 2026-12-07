# Bitácora del programa

Se actualiza al cierre de cada semana con el bloque que entrega el tutor. Vive en la carpeta `Magister IA Autodidacta/03 Memoria`; los proyectos de Claude y ChatGPT tienen copias que se reemplazan cuando cambia.

## Estado actual

- Semana en curso: 1 (diagnóstico hecho el 13-11; apunte de estudio entregado el 17-11; falta sesión de preguntas, práctica, entregable y quiz). Apuntes de las semanas 1 a 4 (Bloque 1 completo) en versión definitiva y Edición interactiva web (S4 verificada el 04-12-2026); apuntes de las semanas 5 a 10 en versión definitiva y Edición interactiva web (S10 verificada el 07-12-2026); apuntes de las semanas 11 a 20 en versión preliminar del 22-11.
- Herramienta de la última sesión: Claude (22-11-2026)
- Brechas que arrastro: mecanismo de LLM y calibración; sobreajuste vs. deriva y métricas con clases desbalanceadas; inyección de prompt; CLAUDE.md/AGENTS.md vs. skill; activación de skills por description; evaluación y regresión; API vs. webhook y JSON; n8n desde cero; etapas de RAG; temas en Copilot Studio; acotar alcance del proyecto final.
- Patrón detectado: buen criterio de riesgo, permisos y gobierno; débil en fundamentos técnicos y vocabulario. Error recurrente: usar "instruirle a la IA" como control.
- Ajuste de ritmo propuesto: semana 4 a la mitad (refuerzo a semana 2); semana 6 parcial (foco en activación y evaluación de skills). Reforzar semanas 1, 2, 3, 9, 10 a 12 y 14.

## Condiciones previas

- [ ] Política interna del banco sobre uso de IA con herramientas personales: pendiente. En noviembre de 2026 aún no existe una política interna de IA en el banco (urgente: bloquea entregable semana 3 y proyecto final)
- [ ] Entorno de prueba de Copilot Studio: pendiente
- [ ] Conectores habilitados de Power Automate: pendiente
- [ ] Memoria activada en Claude y ChatGPT: pendiente

## Notas por bloque

| Bloque | Semanas | Nota del evaluador | Herramienta que evaluó |
| --- | --- | --- | --- |
| 1. Fundamentos y gobierno | 1 a 4 | — | — |
| 2. Agentes y evaluación | 5 a 9 | — | — |
| 3. Automatización | 10 a 13 | — | — |
| 4. Empresa | 14 a 16 | — | — |
| Proyecto final y examen | 19 y 20 | — | — |

## Errores del tutor

| Semana | Herramienta | Error | Cómo se detectó |
| --- | --- | --- | --- |
| 1 | Claude | Informó 20 recursos en la bibliografía del apunte; eran 21 | Al extraer los enlaces a Enlaces_Semana01.txt (17-11-2026) |

## Registro semanal

### Semanas 4 a 20 – Apuntes de estudio, versión preliminar (22-11-2026)
- Herramienta usada: Claude.
- Decisión de Luis: generar por adelantado todos los apuntes restantes e ir actualizando las versiones cuando corresponda cada semana.
- Entregado: 17 apuntes (Apunte_SemanaNN_Tema_20261122.docx, de 6 a 8 páginas cada uno, con 12 a 13 recursos verificados el 22-11-2026) y sus Enlaces_SemanaNN.txt, en la carpeta de cada semana; enlaces agregados a Enlaces_Todas_las_semanas.txt.
- Cada apunte lleva un recuadro de versión preliminar y un prompt que pide al tutor reverificar fuentes y ajustar a las brechas antes de partir la semana.
- Brechas cubiertas: CLAUDE.md/AGENTS.md vs. skill y activación por description (S6); evaluación y regresión (S9); API vs. webhook y JSON (S10); n8n desde cero (S11); etapas de RAG (S12 y S14); temas en Copilot Studio (S15); acotar alcance del proyecto final (S19).
- Pendientes de verificación cerrados (22-11-2026): función "IQ" = Work IQ, parte de Microsoft 365 Copilot Premium (S4); SKILL.md con cuerpo de menos de 500 líneas y menos de 5.000 tokens (S6); Claude Code lee CLAUDE.md y, si no existe, AGENTS.md; CLAUDE.md de menos de 200 líneas (S6 y S7); una ejecución de Power Automate dura máximo 30 días incluidas aprobaciones pendientes (S13); ajuste "Allow ungrounded responses" en Copilot Studio (S15).
- Limitaciones: los apuntes 4 a 20 son más breves que los de las semanas 1 a 3 (6 a 8 páginas frente a 10 a 12); varios títulos de fuentes se citan de forma descriptiva cuando no se pudo confirmar el título exacto. Política Nacional de IA y anexo III del AI Act siguen sin verificar.
- Próximo paso: terminar la semana 1; al iniciar cada semana, pedir al tutor la revisión del apunte preliminar.

### Semana 3 – Apunte de estudio (22-11-2026, entregado por adelantado)
- Herramienta usada: Claude.
- Entregado: Apunte_Semana03_GobiernoySeguridad_20261122.docx (12 páginas: gobierno de IA con NIST AI RMF, Ley 21.719 con principios, datos sensibles, art. 8 bis, seguridad, vulneraciones, evaluación de impacto y sanciones; secreto y reserva bancaria; proyecto de ley de IA, AI Act y Política Nacional; normas CMF y Ley 21.663; política interna; clasificación de datos; inyección de prompts y tríada letal; glosario, autoevaluación y bibliografía de 19 recursos verificados) y Enlaces_Semana03.txt.
- Brechas cubiertas: inyección de prompt; error recurrente "instruirle a la IA" como control (tabla instrucción frente a control).
- Fuentes verificadas (22-11-2026, actualizada el 03-12-2026):
  - Secreto y reserva bancaria, art. 154 DFL 3 (Ley General de Bancos): https://iura.cl/dfl-3-minhda/154 y https://www.cmfchile.cl/educa/621/w3-article-27149.html
  - **Postergación de la Ley 21.719 (verificada el 03-12-2026):** promulgada y publicada oficialmente como **Ley N° 21.855** (Boletín 18.623-07) el **23-11-2026** en el Diario Oficial N° 44.606 (https://www.bcn.cl/leychile). Posterga la entrada en vigencia de la Ley 21.719 al **15-10-2027** (la fecha original del 01-12-2026 quedó sin efecto) y amplía el Consejo Directivo de la Agencia de Protección de Datos Personales de 3 a 5 integrantes; obligaciones, derechos y régimen de multas se mantienen intactos.
  - Proyecto de ley de IA (boletines 16.821-19 y 15.869-19): idea de legislar aprobada en comisión del Senado el 4-11-2026; indicaciones hasta el 4-12 (tentativo).
  - RAN 20-7: en consulta desde el 7-04-2026; sin versión definitiva encontrada.
- Pendiente de verificar: decreto de actualización de la Política Nacional de IA (la página de BCN no cargó); clasificación del scoring de crédito en el anexo III del AI Act (dicho de memoria en el apunte). (Cerrado el 03-12-2026: publicación de Ley 21.855 que posterga Ley 21.719 al 15-10-2027.)
- Limitación: el entregable (checklist de uso responsable) se construye sin política interna de IA del banco; se ajusta cuando exista.
- Próximo paso: terminar el ciclo de la semana 1 y luego la semana 2, antes de partir con este apunte.

### Semana 2 – Apunte de estudio (19-11-2026, entregado por adelantado)
- Herramienta usada: Claude.
- Entregado: Apunte_Semana02_FundamentosII_20261119.docx (11 páginas: aprender de datos, entrenamiento e inferencia, fuga de información, sobreajuste y deriva, métricas de clasificación con matriz de confusión, clases desbalanceadas, umbral, ROC/AUC, calibración, sesgo, explicabilidad, riesgo de modelo y cuándo no usar IA generativa; glosario, autoevaluación y bibliografía de 19 recursos verificados) y Enlaces_Semana02.txt.
- Brechas cubiertas: sobreajuste vs. deriva; métricas con clases desbalanceadas; calibración (incluye su conexión con los LLM, pendiente de la semana 1); "un prompt no es un control".
- Próximo paso: terminar primero la semana 1 (sesión de preguntas, práctica, entregable y quiz) y luego partir la semana 2 con la lectura de este apunte.

### Semana 1 – Apunte de estudio (17-11-2026)
- Herramienta usada: Claude.
- Entregado: Apunte_Semana1_FundamentosI_20261117.docx (10 páginas: cómo funciona un LLM, asistentes comparados, prompting avanzado, glosario, autoevaluación y bibliografía de 21 recursos verificados) y Enlaces_Semana01.txt.
- Pendiente del apunte: la brecha "calibración" solo se trata de pasada en la sección de alucinaciones; evaluar agregar una subsección.
- Próximo paso: leer el apunte con la ruta mínima de la bibliografía y abrir la sesión de preguntas con el prompt de la sección 9 del apunte.

### Semana 1 – Diagnóstico (13-11-2026, parcial)
- Herramienta usada: Claude.
- Temas vistos: examen de diagnóstico de 15 preguntas sobre los 4 bloques y el proyecto final.
- Resultado del quiz: no aplica (diagnóstico). Logrado: 1 (P4). A medias: 8 (P1, P3, P6, P7, P8, P12, P14, P15). No logrado: 6 (P2, P5, P9, P10, P11, P13).
- Brechas: mecanismo de LLM y calibración; sobreajuste vs. deriva y métricas con clases desbalanceadas; inyección de prompt; CLAUDE.md/AGENTS.md vs. skill; activación de skills por description; evaluación y regresión; API vs. webhook y JSON; n8n; etapas de RAG; temas en Copilot Studio; acotar alcance del proyecto final (se usa solo con datos ficticios).
- Errores del tutor: ninguno informado.
- Fuentes verificadas (13-11-2026):
  - Ley 21.719 entra en vigencia el 1-12-2026: https://wikiguias.digital.gob.cl/datos-personales/guia-practica-implementacion-nueva-ley-datos-personales
  - Proyecto del Ejecutivo para postergarla al 1-12-2027: https://www.garrigues.com/es_ES/noticia/chile-ejecutivo-presenta-proyecto-postergar-entrada-vigor-nueva-ley-proteccion-datos
  - Estado del proyecto a octubre 2026 (primer trámite, sin votación): https://www.globalsuitesolutions.com/es/claves-proyecto-ley-organica-proteccion-de-datos-personales-chile/
- Pendiente de verificar: artículo de secreto bancario en la Ley General de Bancos y estado actual del proyecto de postergación en senado.cl (semana 3, verificado el 22-11-2026); función "IQ" de Copilot (semana 4); tamaño recomendado de SKILL.md (semana 6); nombres CLAUDE.md y AGENTS.md (semana 7); plazo de aprobaciones en Power Automate (semana 13); ajuste de conocimiento general en Copilot Studio (semana 15). Todos verificados el 22-11-2026 (ver entrada de semanas 4 a 20).
- Próximo paso: clase de semana 1 (cómo funciona un LLM y calibración). Entregable: mapa de brechas, que arma Luis a partir de esta lista.

<!-- Pegar aquí, de la más reciente a la más antigua, el bloque "Bitácora semana N" que entrega el tutor:

### Semana N – Tema (fecha)
- Herramienta usada:
- Temas vistos:
- Resultado del quiz:
- Brechas:
- Errores del tutor:
- Fuentes verificadas:
- Próximo paso:
-->
