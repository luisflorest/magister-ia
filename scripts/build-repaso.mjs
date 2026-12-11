// Extrae las 200 preguntas de autoevaluación de cuaderno/semana-NN.html a cuaderno/repaso.json
// (la usa el repaso espaciado). Uso: node scripts/build-repaso.mjs  (correrlo tras build-cuaderno.mjs)
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'cuaderno');
const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENT[m]).replace(/\s+/g, ' ').trim();

const items = [];
for (let w = 1; w <= 20; w += 1) {
  const week = String(w).padStart(2, '0');
  const html = readFileSync(join(out, `semana-${week}.html`), 'utf8');
  const blocks = html.split('<details class="quiz-item"').slice(1);
  if (blocks.length !== 10) throw new Error(`Semana ${week}: ${blocks.length} preguntas, se esperaban 10`);
  for (const b of blocks) {
    const id = /data-quiz-id="(w\d\d-q\d+)"/.exec(b)?.[1];
    const q = /<summary>([\s\S]*?)<\/summary>/.exec(b)?.[1];
    const crit = [...(/class="quiz-criteria"[\s\S]*?<\/details>/.exec(b)?.[0] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => text(m[1]));
    const anchor = /data-quiz-review="[^"]+"[^>]*>|href="(#[^"]+)" data-quiz-review/.exec(b)?.[1] ?? '';
    if (!id || !q || !crit.length) throw new Error(`Semana ${week}: pregunta sin id, texto o criterios`);
    items.push([id, text(q).replace(/^Pregunta \d+:\s*/, ''), crit, anchor]);
  }
}
writeFileSync(join(out, 'repaso.json'), JSON.stringify(items) + '\n', 'utf8');
console.log(`repaso.json: ${items.length} preguntas.`);
