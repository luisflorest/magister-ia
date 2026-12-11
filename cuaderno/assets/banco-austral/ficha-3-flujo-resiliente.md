# Ficha de bolsillo 3 · Flujo resiliente

## Para qué sirve

Diseñar una aprobación con seguimiento que deje evidencia del resultado y derive las excepciones a la persona indicada.

## Patrones de resiliencia y escalamiento

| Situación | Respuesta del flujo | Evidencia |
| --- | --- | --- |
| Solicitud válida | Formulario → registro en SharePoint → aprobación → actualización → aviso. Guarda un identificador único. | Fila e historial con el mismo identificador. |
| Falla transitoria | Configura un tope de intentos y espera entre ellos. Antes de repetir una escritura o aviso, verifica si ya ocurrió. | Intentos y resultado final sin duplicados. |
| Falla persistente | Deriva a `Catch` con `Run after`, registra la excepción y avisa a quien debe resolverla. Deja visible el fallo. | Ejecución fallida y aviso de escalamiento. |
| Rechazo | Registra el rechazo como resultado de la aprobación y comunica el estado. | Decisión, actualización y aviso. |
| Aprobación vencida o superior a 30 días | Marca el vencimiento y deriva el seguimiento. Para esperas largas, separa creación y seguimiento y conserva el estado y el identificador. | Rama de vencimiento y responsable del seguimiento. |

- [ ] Completa la bitácora con identificador, paso, fecha, estado, intentos, motivo, responsable y resolución.
- [ ] Adjunta una ejecución y la evidencia del manejo de errores. Añade tu elección de proyecto final con una tabla de valor, factibilidad y riesgo.

## Errores comunes

Reintentar todas las fallas. Crear filas repetidas. Confiar en que la plataforma escale el vencimiento por sí sola.

## Cómo la uso en mi trabajo real

Ensaya con registros sintéticos y acuerda a quién llega el aviso y quién puede resolverlo. Usa datos reales solo en el entorno autorizado, con conexiones y bitácora de acceso acotado.
