# Ficha de bolsillo 4 · Agente con acción y gobierno

## Para qué sirve

Diseñar y demostrar una acción acotada desde Copilot Studio, con autorización, confirmación y evidencia del efecto.

## Arquitectura de referencia de agente seguro

**Agente → confirmación → flujo que valida y autoriza → lista de prueba → estado y folio.**

| Punto de control | Qué compruebo |
| --- | --- |
| Contrato | Entradas requeridas y tipos definidos. Éxito con folio verificado y rama de error con salida controlada. |
| Confirmación | La persona ve los campos, la operación y el destino antes de decidir. La cancelación deja la lista intacta. |
| Mínimo privilegio y lista de control de acceso (ACL) | Identifico la conexión que escribe y compruebo que puede ejecutar solo la operación permitida en la lista prevista. |
| Detención de emergencia (kill switch) | Defino quién bloquea nuevas invocaciones, cancela ejecuciones pendientes y revoca la conexión. Compruebo en prueba que se detengan nuevas escrituras. |
| Registro | Vinculo confirmación, identidad de la conexión, identificador de ejecución, estado y folio cuando corresponde. |

- [ ] Extiende la matriz de la semana 15 con éxito y folio, dato faltante, duplicado y confirmación rechazada. Coteja cada resultado con la lista.
- [ ] Adjunta la ficha de gobierno con controles verificados, simulados o pendientes y el avance del proyecto final.

## Errores comunes

Tratar la confirmación como permiso. Usar una conexión con acceso excesivo. Dar un folio antes de confirmar la escritura.

## Cómo la uso en mi trabajo real

Revisa el contrato, los permisos, la detención y la bitácora con TI y con la persona responsable de la operación. Usa datos reales solo en el entorno autorizado y con el alcance aprobado.
