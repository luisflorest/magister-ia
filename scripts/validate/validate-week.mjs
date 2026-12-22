import { spawnSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = path => readFile(resolve(root, path), 'utf8');
const readJson = async path => JSON.parse(await read(path));
const nonEmpty = value => typeof value === 'string' && Boolean(value.trim());
const folded = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const format = new Intl.NumberFormat('es-CL', { useGrouping: 'always' });
const acronymExceptions = new Set([
  'CC', 'DD', 'MM', 'NN', 'AAAA', 'MD', 'ID', 'OK', 'IF', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE',
  'HEAD', 'OPTIONS', 'TRUE', 'FALSE', 'DEV', 'TEST', 'PROD', 'MAJOR', 'MINOR',
  'AGENTS', 'CLAUDE', 'GEMINI', 'README', 'SKILL', 'US', 'UK', 'VS',
  ...(process.env.VALIDATE_WEEK_SIGLAS_EXCLUIDAS ?? '').toUpperCase().split(/[\s,]+/).filter(Boolean),
]);

function decode(value) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, key) => {
    if (!key.startsWith('#')) return named[key] ?? entity;
    const number = key[1].toLowerCase() === 'x' ? parseInt(key.slice(2), 16) : Number(key.slice(1));
    return number <= 0x10ffff ? String.fromCodePoint(number) : entity;
  });
}

function attrs(tag) {
  return Object.fromEntries(Array.from(
    tag.replace(/^<[^\s/>]+/, '').matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g),
    ([, name, double, single, bare]) => [name.toLowerCase(), decode(double ?? single ?? bare ?? '')],
  ));
}

// El HTML generado cierra sus elementos. Los elementos vacíos y el contenido de script/style son casos especiales.
function parseHtml(html) {
  const document = { name: '', attrs: {}, children: [] };
  const stack = [document];
  const tokens = /<!--[\s\S]*?-->|<![^>]*>|<(script|style)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1\s*>|<\/?[a-z][\w:-]*(?:[^"'<>]|"[^"]*"|'[^']*')*>|[^<]+|</gi;
  for (const [token, raw] of html.matchAll(tokens)) {
    if (token.startsWith('<!')) continue;
    const tag = /^<(\/?)([\w:-]+)/.exec(token);
    if (!tag) {
      stack.at(-1).children.push(decode(token));
      continue;
    }
    const [, closing, word] = tag;
    const name = word.toLowerCase();
    if (closing) {
      const index = stack.findLastIndex(node => node.name === name);
      if (index > 0) stack.length = index;
      continue;
    }
    const opening = raw ? token.match(/^<(?:[^"'<>]|"[^"]*"|'[^']*')+>/)[0] : token;
    const node = { name, attrs: attrs(opening), children: [] };
    stack.at(-1).children.push(node);
    if (!raw && !/^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(name)
      && !token.endsWith('/>')) stack.push(node);
  }
  return document;
}

function* elements(node) {
  if (!node || typeof node === 'string') return;
  yield node;
  for (const child of node.children) yield* elements(child);
}

const invisible = node => /^(?:head|script|style|template)$/.test(node.name)
  || Object.hasOwn(node.attrs, 'hidden') || /(?:^|\s)sr-only(?:\s|$)/.test(node.attrs.class ?? '')
  || /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/i.test(node.attrs.style ?? '');

function plain(node, skip = invisible) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (skip(node)) return '';
  const content = node.children.map(child => plain(child, skip)).join('');
  return /^(?:a|b|code|em|i|small|span|strong|sub|sup)$/.test(node.name) ? content : ` ${content} `;
}

const clean = value => value.replace(/\s+/g, ' ').trim();
const count = (value, pattern) => Array.from(value.matchAll(pattern)).length;
const hasClass = (node, name) => node.attrs.class?.split(/\s+/).includes(name);
const skipProse = node => invisible(node) || /^(?:table|caption|pre|nav|button|footer|input)$/.test(node.name)
  || 'data-sim' in node.attrs || hasClass(node, 'quiz-actions');
const skipAcronyms = node => invisible(node) || /^(?:nav|button|footer)$/.test(node.name)
  || 'data-sim' in node.attrs || hasClass(node, 'yt-facade')
  || (node.name === 'strong' && /^(?:AL TERMINAR LA SEMANA DEBERÍAS PODER|ANTES DE EMPEZAR|QUÉ ES UNA API|REGLA DE LA MALLA|REGLA DE DISEÑO)$/.test(clean(plain(node))));

function prose(node) {
  if (typeof node === 'string' || skipProse(node)) return '';
  if (/^(?:p|li|figcaption|summary)$/.test(node.name)) return plain(node, skipProse);
  return node.children.map(prose).join(' ');
}

function entriesOfGlossary(section) {
  return new Set(section?.blocks.filter(block => block.kind === 'table').flatMap(block =>
    block.rows.slice(1).map(row => row.cells[0]?.blocks.map(part => part.text).join(' ')))
    .filter(nonEmpty).map(term => folded(clean(term))));
}

function acronymWarnings(chapters) {
  const defined = new Set();
  const warnings = [];
  for (const [id, chapterText] of chapters) {
    const seen = new Set();
    const missing = [];
    for (const match of chapterText.matchAll(/(?<![\p{L}\p{N}_])[\p{Lu}]{2,6}(?:s)?(?![\p{L}\p{N}_])/gu)) {
      const acronym = match[0].replace(/s$/, '');
      if (acronymExceptions.has(acronym)) continue;
      const before = chapterText.slice(0, match.index);
      const after = chapterText.slice(match.index + match[0].length);
      const expansion = /^\s*\(([^()]{3,140})\)/.exec(after)?.[1];
      const precedingExpansion = /\p{L}{2,}(?:[ -]+\p{L}{2,})+\s*\($/u.test(before) && /^\)/.test(after);
      if ((expansion && /\p{Ll}{2,}/u.test(expansion)) || precedingExpansion) defined.add(acronym);
      if (!seen.has(acronym) && !defined.has(acronym)) missing.push(acronym);
      seen.add(acronym);
    }
    if (missing.length) warnings.push(`${id}: ${missing.join(', ')}`);
  }
  return warnings;
}

function evalsWithoutClosure(node, bibliography, inBibliography = false) {
  if (invisible(node)) return 0;
  const bibliographic = inBibliography || node === bibliography;
  if (bibliographic && node.name === 'li') {
    const citation = clean(plain(node));
    if (/cierre de OpenAI Evals/i.test(citation)) {
      return evalsInText(citation.replace(/moving from OpenAI Evals to Promptfoo/i, 'Migración a Promptfoo'));
    }
  }
  let inline = '';
  let violations = 0;
  for (const child of node.children) {
    if (typeof child === 'string' || /^(?:a|b|code|em|i|small|span|strong|sub|sup)$/.test(child.name)) {
      inline += plain(child);
    } else {
      violations += evalsInText(inline) + evalsWithoutClosure(child, bibliography, bibliographic);
      inline = '';
    }
  }
  return violations + evalsInText(inline);
}

function evalsInText(value) {
  const text = clean(value);
  return Array.from(text.matchAll(/\bOpenAI Evals\b/gi)).filter(match => {
    const before = text.slice(0, match.index);
    const after = text.slice(match.index + match[0].length);
    return !/(?:cierre|retiro|descontinuaci[oó]n) de(?:l? (?:la |los |las )?(?:API|dashboards?|panel(?:es)?|servicio)(?: (?:y|o) (?:el |la )?(?:API|dashboards?|panel(?:es)?))? de)?\s+$/i.test(before)
      && !/^(?:\s*\([^)]{1,32}\))?\s*(?:(?:ya|fue(?:ron)?|est[aá](?:n)?|se|es un servicio)\s+)*(?:cerrad[oa]s?|cerr[oó]|cerraron|retirad[oa]s?|descontinuad[oa]s?)\b/i.test(after);
  }).length;
}

function svgProblems(source, hero) {
  const svg = source.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const opening = attrs(svg.match(/<svg\b[^>]*>/)?.[0] ?? '');
  const problems = [];
  if (opening.role !== 'img' || !/<title\b[^>]*>\s*[^<\s][^<]*<\/title>/i.test(svg)
    || !/<desc\b[^>]*>\s*[^<\s][^<]*<\/desc>/i.test(svg)) problems.push('role, title o desc ausente');
  for (const [, size, shorthand] of svg.matchAll(/\bfont-size\s*(?:=\s*["']|:\s*)([^"'\s;<>}]+)|(?:\bfont\s*:\s*)([^;}]+)/gi)) {
    const pixels = size?.match(/^([\d.]+)(?:px)?$/i)?.[1] ?? shorthand?.match(/(?:^|\s)([\d.]+)px(?=\s|\/|$)/i)?.[1];
    if (!(Number(pixels) >= 16)) problems.push(`tamaño inferior a 16 px o indeterminado (${size ?? shorthand.trim()})`);
  }
  if (hero) {
    const viewBox = opening.viewbox?.trim().split(/[\s,]+/).map(Number);
    const lengths = [opening.width, opening.height].map(size => Number(size?.replace(/px$/i, '')));
    const dims = (width, height) => width === 920 && height === 512;
    if ((!viewBox && !dims(...lengths)) || (viewBox && !dims(viewBox[2], viewBox[3]))
      || (opening.width && lengths[0] !== 920) || (opening.height && lengths[1] !== 512)) problems.push('hero distinto de 920×512');
  }
  return problems;
}

async function checkUrl(url) {
  const request = async method => {
    const response = await fetch(url, { method, signal: AbortSignal.timeout(8000) });
    await response.body?.cancel();
    return response.status;
  };
  try {
    const head = await request('HEAD');
    const status = head >= 400 ? await request('GET') : head;
    const level = [403, 429, 503].includes(status) ? 'WARN' : status >= 400 ? 'FAIL' : 'PASS';
    return { level, message: `HTTP ${status} · ${url}` };
  } catch (error) {
    const code = error.cause?.code ?? error.name;
    const level = ['ENOTFOUND', 'EAI_AGAIN', 'EAI_FAIL', 'ENODATA'].includes(code) ? 'FAIL' : 'WARN';
    return { level, message: `${code} · ${url}` };
  }
}

async function validate(week, checkUrls) {
  const [snapshots, edition, html] = await Promise.all([
    readJson('scripts/data/base-sections.json'),
    readJson(`scripts/data/weeks/semana-${week}.json`),
    read(`cuaderno/semana-${week}.html`),
  ]);
  const snapshot = snapshots[week];
  if (!snapshot?.sections) throw new Error('Faltan las secciones base.');
  const document = parseHtml(html);
  const nodes = [...elements(document)];
  const ids = new Map(nodes.filter(node => node.attrs.id).map(node => [node.attrs.id, node]));
  const byId = id => ids.get(id);
  const { sections } = snapshot;
  const glossary = sections.find(section => /^(?:\d+\.\s*)?glosario\b/i.test(section.title));
  const chapters = sections.filter(section => section !== glossary
    && !/^(?:\d+\.\s*)?(?:autoevaluación|cómo usar este apunte con el tutor|bibliografía)/i.test(section.title));
  const chapterNodes = chapters.map(section => byId(`capitulo-${/^\d+/.exec(section.title)?.[0]}`)).filter(Boolean);
  const quiz = byId('autoevaluacion');
  const tutor = byId('tutor');
  const bibliography = byId('fuentes');
  const entries = [];
  const report = (pass, message) => entries.push({ level: pass ? 'PASS' : 'FAIL', message });

  const expectedChapters = week === '03' ? 10 : 9;
  report(chapters.length === expectedChapters && new Set(chapterNodes).size === expectedChapters,
    `Capítulos: ${chapters.length} en datos, ${new Set(chapterNodes).size} en HTML (esperados: ${expectedChapters})`);
  const terms = entriesOfGlossary(glossary).size;
  const renderedTerms = nodes.filter(node => node.name === 'tr' && /^glosario-\d+-/.test(node.attrs.id ?? '')).length;
  report(terms >= 12 && terms === renderedTerms, `Glosario: ${terms} términos en datos, ${renderedTerms} en HTML (mínimo: 12)`);
  const words = count(chapterNodes.concat([quiz, tutor].filter(Boolean)).map(prose).join(' '),
    /\p{L}[\p{L}\p{M}\p{N}]*(?:[’'-][\p{L}\p{N}]+)*/gu);
  report(words >= 4200, `Prosa sin tablas: ${format.format(words)} palabras (mínimo: 4.200)`);

  const assetPath = `cuaderno/assets/semana-${week}`;
  const assetFiles = (await readdir(resolve(root, assetPath))).filter(file => /\.svg$/i.test(file));
  const hero = edition.heroArt;
  const renderedAssets = nodes.filter(node => node.name === 'img'
    && node.attrs.src?.startsWith(`assets/semana-${week}/`) && node.attrs.src.endsWith('.svg'));
  const svgErrors = (await Promise.all(assetFiles.map(async file => {
    const issues = svgProblems(await read(`${assetPath}/${file}`), file === hero?.file);
    return issues.map(issue => `${file}: ${issue}`);
  }))).flat();
  const heroImage = renderedAssets.find(node => node.attrs.src.endsWith(`/${hero?.file}`));
  const sameAssets = new Set(renderedAssets.map(node => node.attrs.src)).size === assetFiles.length
    && assetFiles.every(file => renderedAssets.some(node => node.attrs.src === `assets/semana-${week}/${file}`));
  const heroOk = hero?.width === 920 && hero.height === 512 && assetFiles.includes(hero.file)
    && heroImage?.attrs.width === '920' && heroImage.attrs.height === '512';
  report(assetFiles.length === 4 && sameAssets && heroOk && !svgErrors.length,
    `SVG: ${assetFiles.length} archivos, ${renderedAssets.length} referencias, hero ${heroOk ? '920×512' : 'inválido'}${svgErrors.length ? ` · ${svgErrors.join(' · ')}` : ''}`);

  const quizNodes = [...elements(quiz)];
  const quizSource = sections.find(section => /^(?:\d+\.\s*)?autoevaluación\b/i.test(section.title));
  const questions = quizSource?.blocks.filter(block => block.list?.tag === 'ol' && nonEmpty(block.text)).length ?? 0;
  const quizItems = quizNodes.filter(node => node.name === 'details' && 'data-quiz-id' in node.attrs);
  const guides = Object.entries(edition.quizGuides ?? {});
  const validGuides = guides.filter(([num, guide]) => /^([1-9]|10)$/.test(num) && nonEmpty(guide?.anchor)
    && ids.has(guide.anchor) && nonEmpty(guide.label) && Array.isArray(guide.criteria)
    && guide.criteria.length === 2 && guide.criteria.every(nonEmpty));
  const reviewLinks = quizNodes.filter(node => node.name === 'a' && /^Ir a repasar\b/.test(clean(plain(node))));
  const linkedGuides = validGuides.filter(([num, guide]) => reviewLinks.some(link => link.attrs['data-quiz-num'] === num
    && link.attrs.href === `#${guide.anchor}` && clean(plain(link)) === `Ir a repasar (${clean(guide.label)})`));
  const renderedQuestions = validGuides.filter(([num, guide]) => {
    const item = quizItems.find(node => node.attrs['data-quiz-id'] === `w${week}-q${num}`);
    const criteria = [...elements(item)].find(node => hasClass(node, 'quiz-criteria'));
    const criteriaTexts = [...elements(criteria)].filter(node => node.name === 'li').map(node => clean(plain(node)));
    return [...elements(item)].some(node => node.name === 'summary' && clean(plain(node)).startsWith(`Pregunta ${num}: `))
      && criteriaTexts.length === 2 && guide.criteria.every((criterion, index) => clean(criterion) === criteriaTexts[index]);
  });
  report(questions === 10 && quizItems.length === 10 && guides.length === 10 && validGuides.length === 10
    && renderedQuestions.length === 10 && reviewLinks.length === 10 && linkedGuides.length === 10,
  `Autoevaluación: ${questions} preguntas en datos, ${renderedQuestions.length}/${quizItems.length} válidas en HTML, ${validGuides.length}/${guides.length} guías válidas, ${linkedGuides.length}/${reviewLinks.length} enlaces «Ir a repasar» (esperados: 10)`);

  const labs = new Set(nodes.map(node => node.attrs['data-sim']).filter(nonEmpty));
  const components = [...Object.values(edition.supplements ?? {}).flat(), ...Object.values(edition.chapterIntros ?? {}).flat()]
    .flatMap(component => component.type === 'video-grid' ? component.videos : component);
  const sourceLabs = components.filter(component => component.type === 'lab').flatMap(component =>
    [...elements(parseHtml(component.html))].map(node => node.attrs['data-sim']).filter(nonEmpty));
  const scripts = new Set(edition.labScripts ?? []);
  const scriptErrors = [];
  const contentRoot = resolve(root, 'cuaderno');
  for (const script of scripts) {
    const path = resolve(contentRoot, script);
    const inside = relative(contentRoot, path);
    if (!inside || inside.startsWith('..') || isAbsolute(inside)
      || !nodes.some(node => node.name === 'script' && node.attrs.src === script)) {
      scriptErrors.push(`${script} sin referencia local en el HTML`);
      continue;
    }
    const check = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8' });
    if (check.status !== 0) scriptErrors.push(`${script} ausente o con error de sintaxis`);
  }
  report(labs.size >= 3 && sourceLabs.length === labs.size && sourceLabs.every(lab => labs.has(lab))
    && scripts.size >= 1 && !scriptErrors.length,
  `Laboratorios: ${labs.size} en HTML, ${sourceLabs.length} en datos, ${scripts.size - scriptErrors.length}/${scripts.size} scripts válidos${scriptErrors.length ? ` · ${scriptErrors.join(' · ')}` : ''}`);

  const videos = components.filter(component => component.type === 'video');
  const videoIds = nodes.map(node => node.attrs['data-yt-id']).filter(nonEmpty);
  const hrefs = [...elements(bibliography)].filter(node => node.name === 'a').map(node => node.attrs.href).filter(nonEmpty);
  const urls = [...new Set(hrefs.filter(href => /^https?:\/\//i.test(href)))];
  const missingVideos = videos.filter(video => video.inBibliography !== true || !videoIds.includes(video.id)
    || !hrefs.includes(`https://www.youtube.com/watch?v=${video.id}`));
  const unknownVideos = videoIds.filter(id => !videos.some(video => video.id === id));
  report(!missingVideos.length && !unknownVideos.length,
    `Videos: ${videos.length - missingVideos.length}/${videos.length} en HTML y bibliografía con inBibliography${missingVideos.length || unknownVideos.length ? ` · revisar ${[...missingVideos.map(video => video.id), ...unknownVideos].join(', ')}` : ''}`);

  const visible = clean(plain(document));
  const prompt = clean(plain(byId(`prompt-w${week}`)));
  const forbidden = [
    ['«preliminar» en HTML visible', count(visible, /\bpreliminar\b/gi)],
    ['«versión preliminar» en el prompt', count(prompt, /\bversi[oó]n preliminar\b/gi), Boolean(prompt)],
    ['Voseo', count(visible, /(?<![\p{L}\p{N}_])(?:tenés|podés|sos|hacé|ponés|querés|vos|tomá|mirá)(?![\p{L}\p{N}_])/giu)],
    ['Nombres excluidos', count(clean(plain(document, () => false)), /\b(?:CCAO-F|CCDV-F|CCAR-F|CCAR-P)\b/gi)],
    ['Marcadores provisorios', Math.max(count(decode(html), /@@|texto\s+provisorio/gi),
      count(clean(plain(document, () => false)), /@@|texto provisorio/gi))],
  ];
  for (const [label, matches, exists = true] of forbidden) {
    report(matches === 0 && exists, `${label}: ${matches}${exists ? '' : ' · falta el prompt'}`);
  }
  const evals = evalsWithoutClosure(document, bibliography);
  report(evals === 0, `Menciones de OpenAI Evals sin contexto de cierre: ${evals}`);

  const date = edition.verifiedDate ?? '';
  const [day, month, year] = date.split('-');
  const isoDate = `${year}-${month}-${day}`;
  const calendar = new Date(isoDate);
  const validDate = /^\d{2}-\d{2}-\d{4}$/.test(date) && Number.isFinite(+calendar)
    && calendar.toISOString().startsWith(`${isoDate}T`);
  const hasVerification = value => folded(clean(value)).match(/\bverific(?:acion|ad[oa]s?)\b[^.!?]{0,80}/g)
    ?.some(fragment => fragment.includes(date));
  report(validDate && urls.length > 0 && hasVerification(plain(bibliography)),
    `Bibliografía: ${urls.length} URL externas, fecha de verificación ${validDate && hasVerification(plain(bibliography)) ? date : 'sin dato'}`);

  const warnings = acronymWarnings(chapterNodes.map(node => [node.attrs.id, clean(plain(node, skipAcronyms))]));
  if (warnings.length) entries.push({ level: 'WARN', message: `Siglas sin expansión previa (${warnings.length} capítulos): ${warnings.join(' · ')}` });
  else report(true, 'Siglas sin expansión previa: 0 capítulos');

  if (checkUrls) {
    for (let i = 0; i < urls.length; i += 8) entries.push(...await Promise.all(urls.slice(i, i + 8).map(checkUrl)));
  }
  return entries;
}

const [number, ...options] = process.argv.slice(2);
if (!/^\d{1,2}$/.test(number ?? '') || Number(number) === 0
  || options.length > 1 || options.some(option => option !== '--urls')) {
  console.error('FAIL · Uso: node scripts/validate/validate-week.mjs 11 [--urls]');
  process.exitCode = 1;
} else {
  const week = number.padStart(2, '0');
  try {
    const entries = await validate(week, options.includes('--urls'));
    const tally = { PASS: 0, WARN: 0, FAIL: 0 };
    console.log(`Semana ${week}`);
    for (const { level, message } of entries) {
      tally[level]++;
      console.log(`${level} · ${message}`);
    }
    console.log(`${tally.FAIL ? 'FAIL' : 'PASS'} · ${tally.PASS} PASS, ${tally.WARN} WARN, ${tally.FAIL} FAIL`);
    if (tally.FAIL) process.exitCode = 1;
  } catch (error) {
    console.error(`FAIL · Semana ${week} · ${error.message}`);
    process.exitCode = 1;
  }
}
