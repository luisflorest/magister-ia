import json

# Respuesta ficticia de una API de pagos (no hay datos reales).
respuesta = '''{
  "estado": "ok",
  "eventos": [
    {"id": "evt-001", "tipo": "pago_recibido", "monto": 12500, "cliente": {"alias": "Cliente A"}},
    {"id": "evt-002", "tipo": "pago_recibido", "monto": 8900},
    {"id": "evt-001", "tipo": "pago_recibido", "monto": 12500, "cliente": {"alias": "Cliente A"}}
  ]
}'''

datos = json.loads(respuesta)          # texto -> diccionario y listas
vistos = set()                          # guarda los id ya procesados
total = 0

for ev in datos["eventos"]:
    if ev["id"] in vistos:              # control de duplicados (idempotencia)
        print("Duplicado ignorado:", ev["id"])
        continue
    vistos.add(ev["id"])
    alias = ev.get("cliente", {}).get("alias", "sin cliente")   # campo opcional
    total += ev["monto"]
    print(ev["id"], "|", alias, "|", ev["monto"])

print("Total procesado:", total)
# Prueba: borra la coma de la línea del evt-002 y ejecuta de nuevo para ver un JSON inválido.
