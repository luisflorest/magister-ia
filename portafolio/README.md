# Portafolio

Una carpeta por semana (`semana-01`, `semana-02`, ...). Cada una guarda:

- El entregable.
- La evidencia de que funciona: capturas, exportación del flujo o un enlace a un video corto.
- La revisión de riesgos.
- La nota y las observaciones del evaluador externo.

Solo datos ficticios o públicos. Nada de información de clientes ni interna del banco.

## Publicar una evidencia

1. Al cerrar el entregable, prepara una copia para publicar con datos exclusivamente ficticios. Quita toda información personal, de clientes e interna del banco. Revisa también las capturas, archivos, metadatos y enlaces.
2. Abre [cuaderno/portafolio-publico.json](../cuaderno/portafolio-publico.json), conserva `version` en `1` y actualiza `actualizado` a la fecha de edición (`AAAA-MM-DD`). Agrega un objeto al arreglo `evidencias` con `id` único, `semana` como entero del 1 al 20, `tipo`, `titulo`, `resumen` y `fecha` de publicación (`AAAA-MM-DD`). Escribe los campos de texto sin HTML.
3. Si hay un archivo público, guarda la copia en `cuaderno/assets/` y usa en `url` la ruta relativa a `cuaderno/`. También puedes usar el enlace HTTP(S) de una evidencia pública. Omite `url` si basta con el resumen.
4. Tras publicar los archivos del sitio, abre `portafolio.html` y verifica que aparezca la ficha de la evidencia y que su enlace abra la copia pública.
