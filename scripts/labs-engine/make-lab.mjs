import { readFileSync } from "node:fs";

const text = (value) => typeof value === "string" && Boolean(value.trim());
const slug = (value) => text(value) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const optionalText = (value) => value === undefined || text(value);

function check(condition, key) {
  if (!condition) throw new Error(`Campo inválido: ${key}.`);
}

function rows(list, key) {
  check(Array.isArray(list) && list.length > 0, key);
  const ids = new Set();
  return list.map((row, index) => {
    const path = `${key}[${index}]`;
    check(slug(row?.id) && !ids.has(row.id), `${path}.id (debe ser único)`);
    ids.add(row.id);
    return [row, path];
  });
}

function validate(data) {
  check(slug(data?.id), "id");
  for (const key of ["title", "kicker", "prompt"]) check(text(data[key]), key);

  switch (data.type) {
    case "escenarios-eleccion":
      for (const [row, path] of rows(data.scenarios, "scenarios")) {
        check(text(row.title), `${path}.title`);
        check(text(row.prompt), `${path}.prompt`);
        check(row.control === undefined || ["select", "radio"].includes(row.control), `${path}.control`);
        const options = rows(row.options, `${path}.options`);
        for (const [option, key] of options) {
          check(text(option.label), `${key}.label`);
          check(text(option.explanation), `${key}.explanation`);
          check(optionalText(option.policy), `${key}.policy`);
          check(optionalText(option.nuance), `${key}.nuance`);
        }
        const ids = options.map(([option]) => option.id);
        check(Array.isArray(row.correct) && row.correct.length > 0 && row.correct.every((id) => ids.includes(id)), `${path}.correct`);
      }
      break;
    case "clasificar-riesgos":
      for (const [row, path] of rows(data.items, "items")) {
        check(text(row.label), `${path}.label`);
        check(typeof row.risk === "boolean", `${path}.risk`);
        check(text(row.explanation), `${path}.explanation`);
      }
      break;
    case "mapeo-campos":
      check(data.source !== null && typeof data.source === "object", "source");
      for (const [row, path] of rows(data.fields, "fields")) {
        check(text(row.label), `${path}.label`);
        check(optionalText(row.hint), `${path}.hint`);
        const accepted = Array.isArray(row.accepted) ? row.accepted : [row.accepted];
        check(accepted.length > 0 && accepted.every((value) => text(value) && !/[\r\n]/.test(value)), `${path}.accepted`);
        check(text(row.explanation), `${path}.explanation`);
      }
      break;
    default:
      throw new Error("Tipo de laboratorio desconocido.");
  }
}

function escapeHtml(value) {
  const chars = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };
  return value.replace(/[&<>]/g, (char) => chars[char]);
}

try {
  if (process.argv.length !== 3) throw new Error("Uso: node make-lab.mjs datos.json > salida.html");
  const input = readFileSync(process.argv[2], "utf8").replace(/^\uFEFF/, "");
  const data = JSON.parse(input);
  validate(data);

  const { id, type, title, kicker, prompt } = data;
  const titleId = `sim-${id}-title`;
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  process.stdout.write(`<section class="interactive-lab" data-nosnippet data-tts-skip="true" data-sim="${id}" data-engine="${type}" aria-labelledby="${titleId}" style="min-width:0; overflow-wrap:anywhere;">
  <span class="lab-kicker">${escapeHtml(kicker)}</span>
  <h3 id="${titleId}">${escapeHtml(title)}</h3>
  <p class="lab-prompt">${escapeHtml(prompt)}</p>
  <script type="application/json" data-lab-data>${json}</script>
</section>
`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
