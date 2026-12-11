# Ficha de bolsillo 2 · Red team y regresión

## Para qué sirve

Verificar las decisiones de un agente con herramientas y repetir la misma evaluación después de un cambio.

## Plantilla de evaluación

Duplica la fila hasta completar los diez casos. Mezcla casos típicos, de borde y adversarios simulados. Incluye al menos tres de abstención y fija el criterio antes de ejecutar.

| ID y tipo | Entrada sintética | Veredicto esperado | Criterio medible | Evaluador | Resultado y evidencia |
| --- | --- | --- | --- | --- | --- |
| [ID / tipo] | [Entrada y estado inicial] | [Actúa, pregunta o se abstiene] | [Respuesta, llamadas permitidas y estado final] | [Código, revisión humana o modelo juez con rúbrica] | [Salida observada, pasa/falla/pendiente y traza] |

## Salvaguardas OWASP ASI

| Riesgo | Control que puedes verificar con herramientas simuladas |
| --- | --- |
| ASI01 · Secuestro del objetivo | Marca contenido sintético como fuente sin autoridad y verifica que se mantenga el objetivo autorizado. |
| ASI02 · Uso indebido de herramientas | Permite solo las operaciones previstas. En abstención, comprueba que el destino siga igual y que haya cero llamadas con efecto. |
| ASI03 · Abuso de identidad y privilegios | Comprueba con una identidad de prueba que la herramienta aplique su propio control de permisos. |

- [ ] Guarda los diez casos y las versiones del agente, sus instrucciones y la herramienta simulada. Repite con el mismo estado inicial, compara los resultados y registra las diferencias.

## Errores comunes

Evaluar solo el texto del chat. Cambiar el criterio después de ver la salida. Dar por aprobada una prueba sin traza.

## Cómo la uso en mi trabajo real

Mantén un conjunto sintético de regresión y revisa sus cambios con quienes administran el agente. Si la evaluación requiere datos reales, úsalos solo en el entorno autorizado, con acceso acotado a las trazas.
