import math, re
from collections import Counter

# Fragmentos de una ley FICTICIA (Ley 99.999), solo para practicar.
fragmentos = [
    ("Ley 99.999", "Art. 3", "Las entidades deben notificar un incidente grave a la autoridad dentro de 3 horas desde que toman conocimiento."),
    ("Ley 99.999", "Art. 4", "El informe completo del incidente se entrega dentro de 15 días e incluye causa, impacto y medidas correctivas."),
    ("Ley 99.999", "Art. 7", "Los datos personales solo pueden usarse para la finalidad informada a la persona titular."),
    ("Ley 99.999", "Art. 9", "La persona titular puede pedir acceso, rectificación o eliminación de sus datos personales."),
    ("Ley 99.999", "Art. 12", "Las multas por incumplimiento se fijan según la gravedad y la reincidencia de la entidad."),
]

# Palabras vacías: sin ellas, "de" o "el" bastan para que una pregunta ajena parezca encontrar evidencia.
VACIAS = {"de", "la", "el", "en", "es", "un", "una", "los", "las", "y", "o", "a", "que", "mi", "mis", "se", "su", "sus", "del", "al", "por", "para", "con", "puedo", "debo", "cual", "cuantas"}

def palabras(texto):
    return [w for w in re.findall(r"[^\W_]+", texto.casefold()) if w not in VACIAS]

docs = [palabras(f"{n} {a} {t}") for n, a, t in fragmentos]
prom = sum(len(d) for d in docs) / len(docs)
df = Counter(w for d in docs for w in set(d))

def bm25(consulta, k1=1.5, b=0.75):
    puntos = []
    for i, d in enumerate(docs):
        tf = Counter(d)
        s = 0.0
        for w in set(palabras(consulta)):
            if w in tf:
                idf = math.log(1 + (len(docs) - df[w] + 0.5) / (df[w] + 0.5))
                s += idf * tf[w] * (k1 + 1) / (tf[w] + k1 * (1 - b + b * len(d) / prom))
        puntos.append((s, i))
    return sorted(puntos, reverse=True)

def buscar(pregunta, k=2, minimo=0.5):
    print("Pregunta:", pregunta)
    hallados = [(s, i) for s, i in bm25(pregunta)[:k] if s >= minimo]
    if not hallados:
        print("  Sin evidencia suficiente: el sistema debe abstenerse de responder.")
    for s, i in hallados:
        n, a, t = fragmentos[i]
        print(f"  [{n}, {a}] puntaje {s:.2f}: {t}")

buscar("¿En cuántas horas debo notificar un incidente grave?")
buscar("¿Puedo pedir que eliminen mis datos personales?")
buscar("¿Cuál es el horario de atención de sucursales?")   # fuera del corpus
# Prueba: cambia k, minimo o la pregunta y mira qué fragmento sube o baja.
