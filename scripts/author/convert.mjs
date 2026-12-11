import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, rmdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const authorDir = fileURLToPath(new URL('.', import.meta.url));
const dataDir = fileURLToPath(new URL('../data/', import.meta.url));
const escapeHtml = text => text.replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const requireValue = (value, message) => {
  if (!value) throw new Error(message);
  return value;
};

function cleanLines(markdown) {
  return markdown.replace(/^\uFEFF/, '').split(/\r?\n/);
}

function readFrontmatter(lines) {
  const end = lines.indexOf('---', 1);
  requireValue(lines[0] === '---' && end > 0, 'Falta el frontmatter entre dos líneas ---');
  const meta = {};
  let group;
  for (const line of lines.slice(1, end)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const outer = /^([A-Za-z][\w]*):\s*(.*)$/.exec(line);
    const nested = /^ {2}(?:([A-Za-z][\w]*):\s*|-\s+)(.+)$/.exec(line);
    if (outer) {
      [, group] = outer;
      meta[group] = outer[2] ? scalar(outer[2]) : undefined;
    } else if (nested && group) {
      const [, key, value] = nested;
      if (meta[group] === undefined) meta[group] = key ? {} : [];
      requireValue(meta[group] && typeof meta[group] === 'object' &&
        Array.isArray(meta[group]) === !key, `Frontmatter inválido en ${group}`);
      if (key) meta[group][key] = scalar(value);
      else meta[group].push(scalar(value));
    } else {
      throw new Error(`Frontmatter inválido: ${line}`);
    }
  }
  return [meta, lines.slice(end + 1)];
}

function scalar(raw) {
  const value = raw.trim();
  return /^["[{]/.test(value) ? JSON.parse(value) : value;
}

function splitFields(text, delimiter = '|') {
  const fields = [];
  let start = 0;
  for (let index = 0; index < text.length; index++) {
    if (text.startsWith(delimiter, index)) {
      fields.push(text.slice(start, index).trim());
      index += delimiter.length - 1;
      start = index + 1;
    } else if (text[index] === '\\') {
      index++;
    }
  }
  return [...fields, text.slice(start).trim()];
}

function attrs(raw) {
  const values = {};
  const attribute = /\s*([A-Za-z][\w]*)=("(?:\\.|[^"\\])*"|[^\s"]+)(?=\s|$)/y;
  let index = 0;
  while (index < raw.length) {
    attribute.lastIndex = index;
    const match = requireValue(attribute.exec(raw), `Atributo inválido: ${raw.slice(index)}`);
    values[match[1]] = scalar(match[2]);
    index = attribute.lastIndex;
  }
  return values;
}

const unescapeText = text => text.replace(/\\([\\*\[\]()|#:.+<>-]|n)/g,
  (_, char) => char === 'n' ? '\n' : char);

function inline(text, inherited = {}) {
  const tokens = /\\(?:[\\*\[\]()|#:.+<>-]|n)|\[((?:\\.|[^\]\\])+)\]\((<[^>]+>|(?:[^()\s]|\([^()\s]*\))+)\)|(\*\*\*|\*\*|\*)((?:\\.|[^\\])+?)\3(?!\*)/g;
  const runs = [];
  const push = (value, style = inherited) => {
    if (value) runs.push({ text: value, ...style });
  };
  let cursor = 0;
  for (const match of text.matchAll(tokens)) {
    push(text.slice(cursor, match.index));
    if (match[1]) {
      const url = match[2].replace(/^<|>$/g, '');
      push(unescapeText(match[1]), { ...inherited, url });
    } else if (match[3]) {
      const style = { ...inherited };
      if (match[3].length !== 1) style.bold = true;
      if (match[3].length !== 2) style.italic = true;
      runs.push(...inline(match[4], style));
    } else {
      push(unescapeText(match[0]));
    }
    cursor = match.index + match[0].length;
  }
  push(text.slice(cursor));
  return runs.reduce((merged, run) => {
    const prev = merged.at(-1);
    if (prev && prev.bold === run.bold && prev.italic === run.italic && prev.url === run.url) {
      prev.text += run.text;
    } else {
      merged.push(run);
    }
    return merged;
  }, []);
}

function paragraph(markdown, style, list) {
  const runs = inline(markdown);
  return {
    kind: 'p', text: runs.map(run => run.text).join(''), runs,
    ...(style && { style }), ...(list && { list }),
  };
}

function box(blocks) {
  return { kind: 'table', rows: [{ cells: [{ blocks, span: 1 }] }] };
}

function boxLabel(title) {
  return { kind: 'p', text: title, runs: [{ text: title, bold: true }] };
}

function tableRow(line) {
  const cells = splitFields(line.trim());
  if (cells[0] === '') cells.shift();
  if (cells.at(-1) === '') cells.pop();
  return cells;
}

function tableBlock(lines) {
  const rows = [lines[0], ...lines.slice(2)].map(line => ({
    cells: tableRow(line).map(cell => {
      const span = /^@([1-9]\d*)\s+/.exec(cell);
      const text = span ? cell.slice(span[0].length) : cell;
      return {
        blocks: splitFields(text, '\\p').map(part => paragraph(part, 'TableText')),
        span: span ? Number(span[1]) : 1,
      };
    }),
  }));
  const width = row => row.cells.reduce((sum, cell) => sum + cell.span, 0);
  requireValue(rows[0].cells.length && rows.every(row => width(row) === width(rows[0])),
    'Las filas de la tabla deben tener el mismo ancho');
  requireValue(tableRow(lines[1]).length === rows[0].cells.length
    && tableRow(lines[1]).every(cell => /^:?-{3,}:?$/.test(cell)), 'Separador de tabla inválido');
  return { kind: 'table', rows };
}

const listItem = /^( *)(-|\d+\.)[ \t]+(.+)$/;
const chapterHeading = /^# (\d+)\. (.+)$/;
const topicHeading = /^## (\d+(?:\.\d+)+) (.+)$/;
const caption = /^Tabla \d+\./i;
const directive = /^:::([a-z-]+)(?:\s+(.*))?$/;
const tableLine = /^\s*\|/;
const isQuiz = section => /^\d+\. Autoevaluaci[oó]n/i.test(section?.title ?? '');
const isBibliography = section => /^\d+\. Bibliograf[ií]a/i.test(section?.title ?? '');
const noteTitles = { aviso: 'AVISO', caso: 'CASO FICTICIO', recordar: 'PARA RECORDAR' };

function bulletFields(lines) {
  return lines.filter(line => line.trim()).map(line => {
    const match = requireValue(/^-\s+(.+)$/.exec(line), `Se esperaba una viñeta: ${line}`);
    return splitFields(match[1]);
  });
}

function extra(type, title, lines, options = {}) {
  const kind = { esquema: 'flow', caso: 'case', recordar: 'takeaway' }[type];
  const id = options.id ?? { esquema: 'esquema', caso: 'caso' }[type];
  const defaultTitle = { esquema: 'Cómo se conecta', caso: 'Caso ficticio', recordar: 'Para recordar' }[type];
  const heading = `          <h2>${escapeHtml(title || defaultTitle)}</h2>`;
  const content = type === 'esquema'
    ? ['          <ol role="list">', ...bulletFields(lines).map(([step]) =>
      `            <li>${escapeHtml(unescapeText(step))}</li>`), '          </ol>']
    : lines.filter(line => line.trim()).map(line => `          <p>${escapeHtml(unescapeText(line.trim()))}</p>`);
  const html = [
    `<section class="${kind}"${id ? ` id="${id}"` : ''}>`,
    ...(type === 'caso' ? ['          <span class="eyebrow">Caso ficticio</span>'] : []),
    heading, ...content,
    ...(options.download ? [`          <p><a href="${escapeHtml(options.download)}" download>Descargar ficha de bolsillo (Markdown)</a></p>`] : []),
    '        </section>',
  ].join('\n');
  const anchorTitle = type === 'caso' && !options.id ? defaultTitle : title || defaultTitle;
  const snippet = options.download && unescapeText(lines.find(line => line.trim())?.trim() ?? '');
  return { kind, ...(id && { id }), title: anchorTitle, ...(snippet && { snippet }), html };
}

export function parseWeek(markdown, week) {
  const [meta, lines] = readFrontmatter(cleanLines(markdown));
  const { title, subtitle, wordTitle, info = {}, date = 'sin dato', verifiedDate, heroArt,
    labScripts = [], bibliography: bibliographyMeta = {} } = meta;
  requireValue(title, 'Falta title en el frontmatter');
  const { source, routeTitle = 'Ruta mínima de la semana', intro, sourceSuffix } = bibliographyMeta;
  const bibliography = { ...(source && { source }), routeTitle, route: [], categories: [] };
  const base = { title, ...(subtitle !== undefined && { subtitle }), ...(wordTitle !== undefined && { wordTitle }),
    info, date, bibliography, sections: [], extras: [] };
  const edition = {
    ...(heroArt && { heroArt: { ...heroArt, width: Number(heroArt.width), height: Number(heroArt.height) } }),
    labScripts, visuals: {}, supplements: {}, controlHints: {}, quizGuides: {},
    ...(verifiedDate && { verifiedDate }), ...(intro !== undefined && { bibliographyIntro: intro }),
    ...(sourceSuffix !== undefined && { bibliographySourceSuffix: sourceSuffix }), tutorReplacements: [],
  };
  let nextListId = 0;
  let question = 0;
  let section;
  let anchor;

  function addDirective(name, args, body, blocks, nested) {
    if (name === 'caso' && args.startsWith('id=') && !nested) {
      const { id, title, download } = attrs(args);
      requireValue(/^[a-z][a-z\d-]*$/.test(id ?? '') && title && body.some(line => line.trim())
        && /^assets\/(?:[a-z\d-]+\/)*[a-z\d-]+\.md$/.test(download ?? ''),
        ':::caso con id requiere title, contenido y un download Markdown local');
      base.extras.push(extra(name, title, body, { id, download }));
    } else if (Object.hasOwn(noteTitles, name) && section && !nested) {
      blocks.push(box([boxLabel(args || noteTitles[name]), ...parseBlocks(body, true)]));
    } else if (name === 'nota' && section && !nested) {
      blocks.push(...parseBlocks(body, true).map(block => {
        requireValue(block.kind === 'p' && !block.style, ':::nota admite solo párrafos');
        return { ...block, style: 'Nota' };
      }));
    } else if (['esquema', 'caso', 'recordar'].includes(name) && !section) {
      base.extras.push(extra(name, args, body));
    } else if (name === 'ruta-minima' && isBibliography(section) && !nested) {
      const items = bulletFields(body);
      const list = { id: String(++nextListId), depth: 0, tag: 'ul', start: 1 };
      bibliography.route.push(...items.map(([, ...links]) => links.map(unescapeText)));
      blocks.push(box([boxLabel(args || routeTitle.toLocaleUpperCase('es-CL')),
        ...items.map(([text]) => paragraph(text, 'ListParagraph', list))]));
    } else if (name === 'fuentes' && isBibliography(section) && !nested) {
      bibliography.categories.push({ title: requireValue(args, 'Falta la categoría de fuentes'),
        entries: bulletFields(body).map(entry => entry.map(unescapeText)) });
    } else if (name === 'actualizacion' && !section) {
      const { id, title, dateLabel } = attrs(args);
      requireValue(id && title && dateLabel, ':::actualizacion requiere id, title y dateLabel');
      const paragraphs = bulletFields(body).map(([text, label, url]) => {
        requireValue(text && label && url, 'Cada actualización requiere texto | etiqueta | URL');
        return { text: unescapeText(text), source: { url: unescapeText(url), label: unescapeText(label) } };
      });
      edition.update = { id, title, dateLabel, paragraphs };
    } else if (name === 'salto' && !section) {
      const { anchor, label } = attrs(args);
      requireValue(anchor && label, ':::salto requiere anchor y label');
      (edition.visualJump ??= []).push([anchor, label]);
    } else if (name === 'pista' && section && !nested) {
      edition.controlHints[section.number] = unescapeText(args);
    } else if (name === 'guia' && isQuiz(section) && !nested) {
      const [fields, ...criteria] = splitFields(args);
      const { anchor, label } = attrs(fields);
      requireValue(blocks.at(-1)?.list?.tag === 'ol' && anchor && label && !edition.quizGuides[question],
        'Cada :::guia requiere una pregunta numerada anterior, anchor y label');
      edition.quizGuides[question] = { anchor, label, criteria: criteria.map(unescapeText) };
    } else if (['video', 'figure', 'lab'].includes(name) && section && !nested) {
      requireValue(anchor !== section.number, `:::${name} requiere un encabezado ## numerado`);
      const data = attrs(args);
      if (name === 'lab') {
        const { id, label } = data;
        requireValue(id && /^[a-z\d][a-z\d-]*$/i.test(id), 'Identificador de laboratorio inválido');
        const html = readFileSync(join(authorDir, 'labs-html', `${id}.html`), 'utf8');
        const headingId = data.headingId || /^\s*<section\b[^>]*\baria-labelledby="([^"]+)"/.exec(html)?.[1];
        (edition.supplements[anchor] ??= []).push({ type: name, html,
          ...(headingId && { headingId }), ...(label && { label }) });
      } else if (name === 'figure') {
        const { file, alt, caption } = data;
        requireValue(file && /^[\w-]+(?:\.svg)?$/.test(file) && alt && caption,
          ':::figure requiere file, alt y caption');
        (edition.supplements[anchor] ??= []).push({ type: name, file: file.replace(/\.svg$/, ''), alt, caption });
      } else {
        const { id, title, duration, description, inBibliography } = data;
        requireValue(/^[\w-]{11}$/.test(id) && title && duration && description,
          ':::video requiere id de YouTube, title, duration y description');
        requireValue(inBibliography === undefined || ['true', 'false'].includes(inBibliography),
          'inBibliography debe ser true o false');
        (edition.supplements[anchor] ??= []).push({ type: name, id, title, duration, description,
          ...(inBibliography !== undefined && { inBibliography: inBibliography === 'true' }) });
      }
    } else {
      throw new Error(`Directiva fuera de contexto o desconocida: :::${name}`);
    }
  }

  function parseBlocks(input, nested = false) {
    const blocks = [];
    const lists = [];
    const blockStart = line => !line.trim() || directive.test(line.trim()) || topicHeading.test(line)
      || tableLine.test(line) || caption.test(line) || listItem.test(line) || line.trim().startsWith('```');
    for (let index = 0; index < input.length; index++) {
      const line = input[index];
      if (!line.trim()) {
        lists.length = 0;
        continue;
      }
      const command = directive.exec(line.trim());
      if (command) {
        const [, name, args = ''] = command;
        const hasBody = ['aviso', 'caso', 'recordar', 'nota', 'esquema', 'ruta-minima', 'fuentes', 'actualizacion'].includes(name);
        const close = hasBody ? input.findIndex((next, i) => i > index && next.trim() === ':::') : index;
        requireValue(close >= 0, `Falta cerrar :::${name}`);
        addDirective(name, args, input.slice(index + 1, close), blocks, nested);
        if (hasBody) lists.length = 0;
        index = close;
        continue;
      }
      requireValue(section && line.trim() !== ':::', `Contenido fuera de un capítulo o cierre sin apertura: ${line}`);
      if (line.trim().startsWith('```')) {
        const close = input.findIndex((next, i) => i > index && next.trim() === '```');
        requireValue(close >= 0, 'Falta cerrar el bloque de código');
        const text = input.slice(index + 1, close).join(String.fromCharCode(10));
        blocks.push({ kind: 'p', text, runs: [{ text }], style: 'Code' });
        lists.length = 0;
        index = close;
        continue;
      }
      const heading = topicHeading.exec(line);
      const item = listItem.exec(line);
      if (item) {
        const [, indent, marker, text] = item;
        const depth = indent.length / 2;
        const tag = marker === '-' ? 'ul' : 'ol';
        requireValue(Number.isInteger(depth) && depth <= lists.length && (depth === 0 || !isQuiz(section)),
          `Sangría inválida en la lista: ${line}`);
        lists.length = Math.min(lists.length, depth + 1);
        if (lists[depth]?.tag !== tag) {
          lists[depth] = { id: String(++nextListId), depth, tag, start: tag === 'ol' ? Number.parseInt(marker, 10) : 1 };
        }
        blocks.push(paragraph(text, 'ListParagraph', lists[depth]));
        if (tag === 'ol' && isQuiz(section) && !nested) question++;
        continue;
      }
      lists.length = 0;
      if (heading && !nested) {
        requireValue(heading[1].startsWith(section.number + '.'), `Subsección fuera de su capítulo: ${line}`);
        anchor = heading[1];
        blocks.push(paragraph(line.slice(3), 'Heading2'));
      } else if (tableLine.test(line)) {
        let end = index + 1;
        while (end < input.length && tableLine.test(input[end])) end++;
        requireValue(end >= index + 2, 'Falta el separador de la tabla');
        blocks.push(tableBlock(input.slice(index, end)));
        index = end - 1;
      } else if (caption.test(line)) {
        blocks.push(paragraph(line, 'Caption'));
      } else {
        const parts = [line.trim()];
        while (index + 1 < input.length && !blockStart(input[index + 1])) parts.push(input[++index].trim());
        blocks.push(paragraph(parts.join(' ')));
      }
    }
    return blocks;
  }

  let start = 0;
  for (let index = 0; index <= lines.length; index++) {
    const heading = chapterHeading.exec(lines[index] ?? '');
    if (!heading && index < lines.length) continue;
    const blocks = parseBlocks(lines.slice(start, index));
    if (section) base.sections.push({ title: section.title, blocks });
    if (heading) {
      section = { number: heading[1], title: lines[index].slice(2) };
      anchor = section.number;
      question = 0;
      start = index + 1;
    }
  }
  requireValue(base.sections.length, 'Faltan capítulos con formato # N. Título');
  const first = base.sections.find(section => /^1\. /.test(section.title));
  if (first && Number(week) >= 4 && !first.blocks.some(block =>
    block.rows?.length === 1 && block.rows[0].cells.length === 1 &&
    /^VERSI[OÓ]N PRELIMINAR/i.test(block.rows[0].cells[0].blocks[0]?.text))) {
    first.blocks.splice(Math.min(1, first.blocks.length), 0, box([boxLabel('VERSIÓN PRELIMINAR')]));
  }
  return { base, edition };
}

export function replaceWeek(raw, week, base) {
  const snapshot = JSON.parse(raw.replace(/^\uFEFF/, ''));
  requireValue(snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot),
    'base-sections.json debe contener un objeto de semanas');
  requireValue(!Object.hasOwn(snapshot, week) || (snapshot[week] && typeof snapshot[week] === 'object'
    && !Array.isArray(snapshot[week])), `La semana ${week} debe contener un objeto`);
  const tokens = /"(?:\\[^]|[^"\\])*"|[{}\[\]]/g;
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const pretty = raw.trimEnd().includes('\n');
  const defaultIndent = /\n([ \t]+)"/.exec(raw)?.[1] ?? '  ';
  const serialize = indent => JSON.stringify(base, null, pretty ? indent : undefined)
    .replaceAll('\n', newline + indent);
  let depth = 0;
  let keyIndex;
  let valueIndex;
  for (const { 0: token, index } of raw.matchAll(tokens)) {
    if (depth === 1 && token[0] === '"' && keyIndex === undefined
        && JSON.parse(token) === week && /^\s*:\s*\{/.test(raw.slice(index + token.length))) {
      keyIndex = index;
    }
    if (token === '{' || token === '[') {
      if (depth === 1 && keyIndex !== undefined) valueIndex = index;
      depth++;
    } else if (token === '}' || token === ']') {
      depth--;
      if (depth === 1 && valueIndex !== undefined) {
        const indent = /^[ \t]*/.exec(raw.slice(raw.lastIndexOf('\n', keyIndex) + 1, keyIndex))[0];
        return raw.slice(0, valueIndex) + serialize(indent || (pretty ? defaultIndent : '')) + raw.slice(index + 1);
      }
      if (depth === 0) {
        const prefix = raw.slice(0, index).trimEnd();
        const separator = prefix.endsWith('{') ? '' : ',';
        const indent = pretty ? defaultIndent : '';
        const pair = `"${week}":${pretty ? ' ' : ''}${serialize(indent)}`;
        const suffix = raw.slice(prefix.length);
        return prefix + separator + (pretty ? newline + indent : '') + pair
          + (pretty && !suffix.startsWith(newline) ? newline : '') + suffix;
      }
    }
  }
  throw new Error('base-sections.json debe contener un objeto de semanas');
}

function writeWeek(week, base, edition) {
  const basePath = join(dataDir, 'base-sections.json');
  const editionPath = join(dataDir, 'weeks', `semana-${week}.json`);
  const lock = basePath + '.lock';
  const suffix = `.${randomUUID()}.tmp`;
  const baseTemp = basePath + suffix;
  const editionTemp = editionPath + suffix;
  const editionBackup = editionPath + suffix + '.bak';
  mkdirSync(lock);
  try {
    const updated = replaceWeek(readFileSync(basePath, 'utf8'), week, base);
    let previous;
    try {
      previous = readFileSync(editionPath);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    writeFileSync(baseTemp, updated);
    writeFileSync(editionTemp, JSON.stringify(edition, null, 2) + '\n');
    if (previous) writeFileSync(editionBackup, previous);
    renameSync(editionTemp, editionPath);
    try {
      renameSync(baseTemp, basePath);
    } catch (error) {
      if (previous) renameSync(editionBackup, editionPath);
      else rmSync(editionPath);
      throw error;
    }
  } finally {
    for (const file of [baseTemp, editionTemp, editionBackup]) rmSync(file, { force: true });
    rmdirSync(lock);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const input = process.argv[2];
    const week = input && /^semana-(\d{2})\.md$/.exec(basename(input))?.[1];
    requireValue(week && process.argv.length === 3, 'Uso: node scripts/author/convert.mjs ruta/semana-NN.md');
    const { base, edition } = parseWeek(readFileSync(input, 'utf8'), week);
    writeWeek(week, base, edition);
    console.log(`Semana ${week}: datos base y edición escritos.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
