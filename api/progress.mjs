import { get, put } from "@vercel/blob";
import { createHash, timingSafeEqual } from "node:crypto";

const BLOB_PATH = "magister-ia/progress.json";
const MAX_BODY_BYTES = 100_000;
const TOTAL_WEEKS = 20;
const VALID_STEPS = new Set([
  "lectura",
  "preguntas",
  "practica",
  "entregable",
  "quiz",
  "evaluador",
]);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function digest(value) {
  return createHash("sha256").update(String(value)).digest();
}

function checkAuth(request) {
  const secret = process.env.SYNC_SECRET;
  if (!secret) {
    return { ok: false, status: 503, error: "Sincronización no configurada en el servidor." };
  }

  const authHeader = request.headers.get("authorization") || "";
  const headerKey = request.headers.get("x-sync-key") || "";
  const bearerMatch = /^Bearer\s+(.+)$/i.exec(authHeader);
  const provided = (bearerMatch ? bearerMatch[1] : headerKey).trim();

  if (!provided) {
    return { ok: false, status: 401, error: "Falta la clave de sincronización." };
  }

  const valid = timingSafeEqual(digest(provided), digest(secret.trim()));
  if (!valid) {
    return { ok: false, status: 401, error: "Clave incorrecta." };
  }

  return { ok: true };
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function sanitizeState(raw) {
  const clean = { version: 1, updatedAt: null, weeks: {}, checks: {} };
  if (!isPlainObject(raw)) return clean;

  if (isPlainObject(raw.weeks)) {
    for (let w = 1; w <= TOTAL_WEEKS; w += 1) {
      const key = String(w).padStart(2, "0");
      const weekObj = raw.weeks[key];
      if (!isPlainObject(weekObj)) continue;
      const cleanWeek = {};
      let hasAny = false;
      for (const step of VALID_STEPS) {
        if (weekObj[step] === true) {
          cleanWeek[step] = true;
          hasAny = true;
        }
      }
      if (hasAny) clean.weeks[key] = cleanWeek;
    }
  }

  if (isPlainObject(raw.checks)) {
    for (const [key, val] of Object.entries(raw.checks)) {
      if (
        val === true &&
        typeof key === "string" &&
        key.length > 0 &&
        key.length <= 80 &&
        key !== "__proto__" &&
        key !== "constructor" &&
        key !== "prototype"
      ) {
        clean.checks[key] = true;
      }
    }
  }

  if (typeof raw.updatedAt === "string" && !Number.isNaN(Date.parse(raw.updatedAt))) {
    clean.updatedAt = new Date(raw.updatedAt).toISOString();
  }

  return clean;
}

export async function GET(request) {
  const auth = checkAuth(request);
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  try {
    const blob = await get(BLOB_PATH, { access: "private", useCache: false });
    if (!blob || blob.statusCode === 404 || !blob.stream) {
      return json({ exists: false, state: null });
    }
    const text = await new Response(blob.stream).text();
    const parsed = JSON.parse(text);
    return json({ exists: true, state: sanitizeState(parsed) });
  } catch (err) {
    if (err?.name === "BlobNotFoundError" || err?.statusCode === 404) {
      return json({ exists: false, state: null });
    }
    console.error("GET /api/progress failed:", err);
    return json({ error: "Error leyendo el avance en la nube." }, 500);
  }
}

export async function PUT(request) {
  const auth = checkAuth(request);
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  let rawBody;
  try {
    rawBody = await request.text();
  } catch (err) {
    console.error("PUT /api/progress body read failed:", err);
    return json({ error: "No se pudo leer el cuerpo de la solicitud." }, 400);
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return json({ error: "El estado de avance excede el límite permitido." }, 413);
  }

  let parsed;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return json({ error: "JSON inválido." }, 400);
  }

  const candidate = isPlainObject(parsed) && "state" in parsed ? parsed.state : parsed;
  if (!isPlainObject(candidate)) {
    return json({ error: "Formato de avance inválido." }, 400);
  }

  const clean = sanitizeState(candidate);
  if (!clean.updatedAt) {
    clean.updatedAt = new Date().toISOString();
  }

  try {
    await put(BLOB_PATH, JSON.stringify(clean), {
      access: "private",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json",
    });
    return json({ ok: true, state: clean });
  } catch (err) {
    console.error("PUT /api/progress failed:", err);
    return json({ error: "Error guardando el avance en la nube." }, 500);
  }
}
