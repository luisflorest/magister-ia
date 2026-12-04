import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'cuaderno');
const defaultSource = 'D:/Plugin/Magister IA Autodidacta';
const weekId = number => String(number).padStart(2, '0');
const read = file => readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const htmlChars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => htmlChars[char]);
const xmlChars = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unescapeXml = value => value.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi, (_, entity) => {
  if (entity.startsWith('#x')) return String.fromCodePoint(parseInt(entity.slice(2), 16));
  if (entity.startsWith('#')) return String.fromCodePoint(Number(entity.slice(1)));
  return xmlChars[entity];
});
const fold = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const slug = value => fold(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const compact = value => value.replace(/\s+/g, ' ').trim();
const lawUrl = 'https://www.bcn.cl/leychile/navegar?idNorma=1230520';
const lawNote = 'La Ley N° 21.855 (Boletín 18.623-07), publicada el 23-11-2026 en el Diario Oficial N° 44.606, posterga la vigencia de la Ley N° 21.719 al 15-10-2027 y amplía de 3 a 5 integrantes el Consejo Directivo de la Agencia de Protección de Datos Personales.';
const weekFourDate = '04-12-2026';
const workIqUrl = 'https://learn.microsoft.com/en-us/microsoft-365-copilot/extensibility/work-iq-api-overview';
const workIqNote = 'Work IQ está incluido en Microsoft 365 Copilot (Premium). El uso de la API de Work IQ, también desde agentes personalizados que se conectan a ella, se cobra por consumo mediante Copilot Credits.';
const interactiveWeek = week => ['01', '02', '03', '04'].includes(week);

function externalLink(url, label = url) {
  if (!/^https?:\/\//i.test(url)) return escapeHtml(label);
  return `<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>`;
}

function linkify(text) {
  let result = '';
  let offset = 0;
  for (const match of text.matchAll(/https?:\/\/[^\s<>)]+/gi)) {
    const url = match[0].replace(/[.,;!?]+$/, '');
    result += escapeHtml(text.slice(offset, match.index)) + externalLink(url);
    offset = match.index + url.length;
  }
  return result + escapeHtml(text.slice(offset));
}

function readZip(file) {
  const zip = readFileSync(file);
  let end = zip.length - 22;
  for (; end >= Math.max(0, zip.length - 65_557); end--) {
    if (zip.readUInt32LE(end) === 0x06054b50 && end + 22 + zip.readUInt16LE(end + 20) === zip.length) break;
  }
  if (end < Math.max(0, zip.length - 65_557)) throw new Error(`ZIP incompleto: ${file}`);
  if (zip.readUInt32LE(end + 4) !== 0) throw new Error(`ZIP dividido: ${file}`);
  const entries = new Map();
  const count = zip.readUInt16LE(end + 10);
  const directoryEnd = zip.readUInt32LE(end + 16) + zip.readUInt32LE(end + 12);
  let cursor = zip.readUInt32LE(end + 16);
  if (directoryEnd > end) throw new Error(`Directorio ZIP inválido: ${file}`);
  for (let index = 0; index < count; index++) {
    if (cursor + 46 > directoryEnd || zip.readUInt32LE(cursor) !== 0x02014b50) {
      throw new Error(`Entrada ZIP inválida: ${file}`);
    }
    const nameLength = zip.readUInt16LE(cursor + 28);
    const next = cursor + 46 + nameLength + zip.readUInt16LE(cursor + 30) + zip.readUInt16LE(cursor + 32);
    if (next > directoryEnd) throw new Error(`Directorio ZIP truncado: ${file}`);
    const name = zip.toString('utf8', cursor + 46, cursor + 46 + nameLength);
    entries.set(name, cursor);
    cursor = next;
  }
  return name => {
    const entry = entries.get(name);
    if (entry === undefined) return '';
    const local = zip.readUInt32LE(entry + 42);
    if (local + 30 > directoryEnd || zip.readUInt32LE(local) !== 0x04034b50 || zip.readUInt16LE(entry + 8) & 1) {
      throw new Error(`Encabezado ZIP inválido: ${file} (${name})`);
    }
    const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const finish = start + zip.readUInt32LE(entry + 20);
    const size = zip.readUInt32LE(entry + 24);
    const method = zip.readUInt16LE(entry + 10);
    if (finish > directoryEnd || size > 32 * 1024 * 1024 || ![0, 8].includes(method)) {
      throw new Error(`Compresión ZIP no admitida: ${file} (${name})`);
    }
    const bytes = zip.subarray(start, finish);
    const data = method === 8 ? inflateRawSync(bytes, { maxOutputLength: Math.max(1, size) }) : bytes;
    if (data.length !== size) throw new Error(`Tamaño ZIP incorrecto: ${file} (${name})`);
    return data.toString('utf8');
  };
}

function xmlTree(xml) {
  const rootNode = { name: '', children: [], text: '' };
  const stack = [rootNode];
  for (const [token] of xml.matchAll(/<!--[^]*?-->|<\?[^]*?\?>|<!\[CDATA\[[^]*?\]\]>|<(?:"[^"]*"|'[^']*'|[^>"'])+>|[^<]+/g)) {
    const parent = stack.at(-1);
    if (token.startsWith('<![CDATA[')) {
      parent.text += token.slice(9, -3);
    } else if (token.startsWith('<!') || token.startsWith('<?')) {
      continue;
    } else if (token.startsWith('</')) {
      if (stack.length === 1 || parent.tag !== token.slice(2, -1).trim()) throw new Error('XML mal formado');
      stack.pop();
    } else if (token.startsWith('<')) {
      const [, tag, attributes] = /^<([^\s/>]+)([^]*)>$/.exec(token);
      const attrs = Object.fromEntries(Array.from(attributes.matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g),
        ([, key, doubleQuoted, singleQuoted]) => [key, unescapeXml(doubleQuoted ?? singleQuoted)]));
      const node = { tag, name: tag.split(':').at(-1), attrs, children: [], text: '' };
      parent.children.push(node);
      if (!token.endsWith('/>')) stack.push(node);
    } else {
      parent.text += unescapeXml(token);
    }
  }
  if (stack.length !== 1) throw new Error('XML truncado');
  return rootNode.children[0];
}

const children = (node, name) => node?.children.filter(child => child.name === name) ?? [];
const child = (node, name) => children(node, name)[0];
const wordValue = node => node?.attrs['w:val'];
const wordOn = node => !!node && !['0', 'false', 'off'].includes(wordValue(node));

function readNumbering(rootNode) {
  const levels = new Map(children(rootNode, 'abstractNum').map(abstract => [
    abstract.attrs['w:abstractNumId'],
    new Map(children(abstract, 'lvl').map(level => [level.attrs['w:ilvl'], level])),
  ]));
  const nums = new Map(children(rootNode, 'num').map(num => [num.attrs['w:numId'], num]));
  return (id, depth) => {
    const num = nums.get(id);
    const override = children(num, 'lvlOverride').find(level => Number(level.attrs['w:ilvl']) === depth);
    const level = child(override, 'lvl') ?? levels.get(wordValue(child(num, 'abstractNumId')))?.get(String(depth));
    const format = wordValue(child(level, 'numFmt')) ?? 'bullet';
    const styles = { lowerLetter: 'a', upperLetter: 'A', lowerRoman: 'i', upperRoman: 'I' };
    return {
      tag: ['bullet', 'none'].includes(format) ? 'ul' : 'ol',
      type: styles[format],
      start: Number(wordValue(child(override, 'startOverride')) ?? wordValue(child(level, 'start')) ?? 1),
    };
  };
}

function wordRuns(paragraph, relationships) {
  const runs = [];
  function visit(node, url = '') {
    if (node.name === 'hyperlink') url = relationships.get(node.attrs['r:id']) ?? '';
    if (node.name === 'r') {
      const props = child(node, 'rPr');
      const text = node.children.map(part => {
        if (part.name === 't') return part.text;
        if (part.name === 'br' || part.name === 'cr') return part.attrs['w:type'] === 'page' ? '' : '\n';
        if (part.name === 'tab') return '\t';
        if (part.name === 'noBreakHyphen') return '‑';
        return '';
      }).join('');
      if (text) runs.push({ text, url, bold: wordOn(child(props, 'b')), italic: wordOn(child(props, 'i')) });
      return;
    }
    if (!['pPr', 'del'].includes(node.name)) {
      for (const part of node.children) visit(part, url);
    }
  }
  visit(paragraph);
  return runs;
}

function readWord(file) {
  const part = readZip(file);
  const body = child(xmlTree(part('word/document.xml')), 'body');
  if (!body) throw new Error(`Falta el cuerpo del apunte: ${file}`);
  const numbering = readNumbering(xmlTree(part('word/numbering.xml')));
  const relationships = new Map(children(xmlTree(part('word/_rels/document.xml.rels')), 'Relationship')
    .filter(node => node.attrs.TargetMode === 'External')
    .map(node => [node.attrs.Id, node.attrs.Target]));

  function paragraph(node) {
    const props = child(node, 'pPr');
    const style = wordValue(child(props, 'pStyle')) ?? '';
    const num = child(props, 'numPr');
    const id = wordValue(child(num, 'numId'));
    const depth = Number(wordValue(child(num, 'ilvl')) ?? 0);
    const list = id && id !== '0' ? { id, depth, ...numbering(id, depth) } : null;
    const runs = wordRuns(node, relationships);
    return { kind: 'p', style, list, runs, text: runs.map(run => run.text).join('').trim() };
  }

  function blocks(nodes) {
    return nodes.flatMap(node => {
      if (node.name === 'p') {
        const value = paragraph(node);
        return value.text ? [value] : [];
      }
      if (node.name === 'tbl') {
        const rows = children(node, 'tr').map(row => ({
          cells: children(row, 'tc').map(cell => ({
            blocks: blocks(cell.children),
            span: Number(wordValue(child(child(cell, 'tcPr'), 'gridSpan')) ?? 1),
          })),
        }));
        return [{ kind: 'table', rows }];
      }
      if (node.name === 'sdt') return blocks(child(node, 'sdtContent')?.children ?? []);
      return [];
    });
  }
  return blocks(body.children);
}

function renderRuns(paragraph, { skip = 0 } = {}) {
  const mixedBold = paragraph.runs.some(run => !run.bold && run.text.trim());
  const groups = [];
  for (const run of paragraph.runs) {
    const text = run.text.slice(skip);
    skip = Math.max(0, skip - run.text.length);
    if (!text) continue;
    const style = { bold: mixedBold && run.bold, italic: run.italic, url: run.url };
    const previous = groups.at(-1);
    if (previous && previous.bold === style.bold && previous.italic === style.italic && previous.url === style.url) {
      previous.text += text;
    } else {
      groups.push({ ...style, text });
    }
  }
  return groups.map(({ text, bold, italic, url }) => {
    if (url) return externalLink(url, text);
    const match = /^(\s*)([^]*?)(\s*)$/.exec(text);
    if (!match[2]) return escapeHtml(text).replaceAll('\n', '<br>');
    let content = linkify(match[2]).replaceAll('\n', '<br>');
    if (italic) content = `<em>${content}</em>`;
    if (bold) content = `<strong>${content}</strong>`;
    return escapeHtml(match[1]).replaceAll('\n', '<br>') + content + escapeHtml(match[3]).replaceAll('\n', '<br>');
  }).join('');
}

function paragraphHtml(block) {
  const heading = /^Heading([2-6])$/.exec(block.style);
  const tag = heading ? `h${Math.min(Number(heading[1]) + 1, 6)}` : 'p';
  const className = ['Caption', 'Nota'].includes(block.style) ? ' class="study-caption"' : '';
  const id = block.id ? ` id="${block.id}"` : '';
  return `<${tag}${className}${id}>${renderRuns(block)}</${tag}>`;
}

function cellText(cell) {
  return cell.blocks.filter(block => block.kind === 'p').map(block => block.text).join(' ');
}

function noteTable(table) {
  return table.rows.length === 1 && table.rows[0].cells.length === 1;
}

function captionFor(block, fallback) {
  return block?.kind === 'p' && block.style === 'Caption' && /^Tabla\b/i.test(block.text) ? block.text : fallback;
}

function cssLabel(text) {
  return "'" + compact(text).replace(/['\\]/g, char => '\\' + char) + "'";
}

function responsiveTable({ id, caption, header, body, glossaryTable }) {
  const labels = header.map(({ text }, index) => `--label-${index + 1}:${cssLabel(text)};`).join('');
  const head = header.map(({ text, span }) => `<th scope="col"${span > 1 ? ` colspan="${span}"` : ''}>${escapeHtml(text)}</th>`).join('');
  return `<div class="study-table table-wrapper" role="region" tabindex="0" aria-labelledby="${id}"${glossaryTable ? ' data-glossary-table' : ''}>
  <table style="${escapeHtml(labels)}">
    <caption id="${id}">${escapeHtml(caption)}</caption>
    <thead><tr>${head}</tr></thead>
    <tbody>
${body.map(({ id: rowId, cells }) => `      <tr${rowId ? ` id="${rowId}"` : ''}>${cells.map(({ html, span }, index) => {
    const tag = index === 0 ? 'th scope="row"' : 'td';
    return `<${tag}${span > 1 ? ` colspan="${span}"` : ''}>${html}</${index === 0 ? 'th' : 'td'}>`;
  }).join('')}</tr>`).join('\n')}
    </tbody>
  </table>
</div>`;
}

function renderWordTable(table, context, caption) {
  if (noteTable(table)) {
    const [first, ...rest] = table.rows[0].cells[0].blocks;
    if (context.week === '04' && first?.text.startsWith('PENDIENTE DE LA BITÁCORA: LA FUNCIÓN')) {
      return `<div class="study-note"><p><strong>Work IQ y Copilot Credits</strong></p>
<p>Microsoft usa Work IQ junto con Microsoft Graph para incorporar contexto de trabajo. ${escapeHtml(workIqNote)} ${externalLink(workIqUrl, 'Documentación de Microsoft Learn')}.</p></div>`;
    }
    const label = first?.kind === 'p' && !first.list && first.text === first.text.toLocaleUpperCase('es-CL');
    const note = label ? `<p><strong>${escapeHtml(first.text)}</strong></p>${renderBlocks(rest, context)}`
      : renderBlocks(table.rows[0].cells[0].blocks, context);
    return `<div class="study-note">${note}</div>`;
  }
  const number = ++context.tables;
  const [first, ...rows] = table.rows;
  const header = first.cells.map((cell, index) => ({
    text: cellText(cell) || (index === 0 ? 'Criterio' : 'sin dato'),
    span: cell.span,
  }));
  const body = rows.map(({ cells }) => ({
    id: context.glossary?.(cells),
    cells: cells.map((cell, index) => {
      if (index === 0) return { html: escapeHtml(cellText(cell)), span: cell.span };
      const [firstBlock] = cell.blocks;
      const inline = cell.blocks.length === 1 && firstBlock.kind === 'p' && !firstBlock.list;
      return { html: inline ? renderRuns(firstBlock) : '\n' + renderBlocks(cell.blocks, context), span: cell.span };
    }),
  }));
  return responsiveTable({
    id: `tbl-w${context.week}-${number}`,
    caption: (context.week === '04' ? caption?.replace(/^Tabla \d+\b/i, `Tabla ${number}`) : caption)
      ?? `Tabla ${number}. ${context.title.replace(/^\d+\.\s*/, '')}`,
    header,
    body,
    glossaryTable: interactiveWeek(context.week) && Boolean(context.glossary),
  });
}

function renderList(blocks, start) {
  const { id, tag, type, start: first, depth } = blocks[start].list;
  let index = start;
  let items = '';
  while (index < blocks.length && blocks[index].list?.depth === depth && blocks[index].list?.id === id) {
    let item = renderRuns(blocks[index++]);
    while (blocks[index]?.list?.depth > depth) {
      const nested = renderList(blocks, index);
      item += nested.html;
      index = nested.end;
    }
    items += `<li>${item}</li>\n`;
  }
  const attrs = (type ? ` type="${type}"` : '') + (tag === 'ol' && first !== 1 ? ` start="${first}"` : '');
  return { html: `<${tag}${attrs}>\n${items}</${tag}>`, end: index };
}

function renderBlocks(blocks, context) {
  const output = [];
  for (let index = 0; index < blocks.length; index++) {
    const block = blocks[index];
    if (block.kind === 'table') {
      const caption = !noteTable(block) && captionFor(blocks[index + 1]);
      output.push(renderWordTable(block, context, caption || undefined));
      if (caption) index++;
    } else if (captionFor(block) && blocks[index + 1]?.kind === 'table' && !noteTable(blocks[index + 1])) {
      output.push(renderWordTable(blocks[++index], context, block.text));
    } else if (block.list) {
      const list = renderList(blocks, index);
      output.push(list.html);
      index = list.end - 1;
    } else {
      const question = /^\s*Pregunta de control(?: aplicada a banca)?[.:–—]?\s*/i.exec(block.runs.map(run => run.text).join(''));
      if (question) {
        const hint = context.controlHint ? `
    <details class="control-hint">
      <summary>Ver pista / criterio clave</summary>
      <div class="details-body"><p>${escapeHtml(context.controlHint)}</p></div>
    </details>` : '';
        output.push(`<details class="control-question">
  <summary>Pregunta de control aplicada a banca</summary>
  <div class="details-body"><p>${renderRuns(block, { skip: question[0].length })}</p>${hint}</div>
</details>`);
      } else {
        output.push(paragraphHtml(block));
      }
    }
  }
  return output.join('\n');
}

function sectionsByHeading(blocks) {
  const sections = [];
  let section;
  for (const block of blocks) {
    if (block.style === 'Heading1') {
      section = { title: block.text, blocks: [] };
      sections.push(section);
    } else if (section) {
      section.blocks.push(block);
    }
  }
  return sections;
}

function readBibliography(content) {
  const lines = content.split(/\r?\n/).map(line => line.trim());
  const routeStart = lines.findIndex(line => /^RUTA M[IÍ]NIMA/i.test(line));
  if (routeStart === -1) throw new Error('Falta la ruta mínima en el archivo de enlaces');
  const route = [];
  const categories = [];
  let category;
  for (let index = routeStart + 1; index < lines.length; index++) {
    const line = lines[index];
    if (!line) continue;
    if (/^-{3,}$/.test(lines[index + 1] ?? '')) {
      category = { title: line, entries: [] };
      categories.push(category);
      index++;
      continue;
    }
    const item = /^\d+\.\s+(.+)$/.exec(line);
    const group = category?.entries ?? route;
    if (item) group.push([item[1]]);
    else if (group.length) group.at(-1).push(line);
  }
  return {
    source: lines.find(line => line.startsWith('Fuente:')),
    routeTitle: lines[routeStart].replace(/^RUTA M[IÍ]NIMA DE LA SEMANA/i, 'Ruta mínima de la semana'),
    route,
    categories,
  };
}

function referenceUrl(value) {
  if (!/^https?:\/\/\S+$/i.test(value)) return '';
  const url = new URL(value);
  const host = url.hostname.replace(/^www\./, '');
  const path = url.pathname.replace(/\/+$/, '');
  let videoId;
  if (host === 'youtu.be') videoId = path.slice(1);
  if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) {
    videoId = url.searchParams.get('v') || /^\/(?:embed|shorts|live)\/([^/]+)$/.exec(path)?.[1];
  }
  if (videoId) return `youtube:${videoId}`;
  // Keep query parameters that identify the resource itself.
  const identifier = { 'bcn.cl': 'idNorma', 'papers.ssrn.com': 'abstract_id' }[host];
  const id = identifier && url.searchParams.get(identifier);
  return host + path + (id ? `?${identifier}=${id}` : '');
}

function referenceTitle(value) {
  const title = slug(value).replace(/sanderson(?:-g)?(?:-3blue1brown)?/g, '3blue1brown');
  if (title.startsWith('karpathy-') &&
      /intro-to-large-language-models|introduccion-a-los-modelos-de-lenguaje-de-gran-escala/.test(title)) {
    return 'karpathy-intro-to-large-language-models';
  }
  return title;
}

function sameReferenceTitle(left, right) {
  if (left === right) return true;
  const a = left.split('-');
  const b = right.split('-');
  const mismatch = a.findIndex((word, index) => word !== b[index]);
  const prefixLength = mismatch < 0 ? a.length : mismatch;
  return prefixLength >= 6 && prefixLength >= Math.min(a.length, b.length) * 0.7;
}

function wordBibliography(blocks) {
  const groups = [];
  let group;
  let entry = [];
  for (const block of blocks) {
    if (block.style === 'Heading2') {
      if (entry.length) group.entries.push(entry);
      group = { title: block.text.replace(/^[\d.]+\s*/, ''), entries: [] };
      groups.push(group);
      entry = [];
    } else if (group && block.kind === 'p') {
      // In the Word sources a URL paragraph ends each reference.
      entry.push(block.text);
      const url = block.runs.find(run => run.url)?.url;
      if (referenceUrl(block.text) || url) {
        if (url && url !== block.text) entry.push(url);
        group.entries.push(entry);
        entry = [];
      }
    }
  }
  if (entry.length) group.entries.push(entry);
  return groups;
}

function bibliographyItems(entries, routeUrls, videoIds) {
  const seen = new Set();
  return entries.flatMap(([name, ...notes]) => {
    const urls = notes.map(referenceUrl).filter(Boolean);
    const unique = notes.filter(line => {
      const key = referenceUrl(line);
      if (!key) return true;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const firstUrl = unique.findIndex(line => referenceUrl(line));
    if (urls.length && firstUrl < 0) return [];
    const heading = firstUrl < 0 ? linkify(name) : externalLink(unique[firstUrl], name);
    const tags = [
      urls.some(url => routeUrls.has(url)) && 'En ruta mínima',
      urls.some(url => videoIds.has(url)) && 'Video en la lectura',
    ].filter(Boolean).map(tag => ` <span class="bib-tag">${tag}</span>`).join('');
    const description = unique.filter((_, index) => index !== firstUrl).map(line => `<p>${linkify(line)}</p>`).join('');
    return `  <li>${heading}${tags}${description}</li>`;
  });
}

function bibliographyHtml(bibliography, blocks, context) {
  const routeBox = blocks.find(block => block.kind === 'table' && noteTable(block));
  const reading = routeBox?.rows[0].cells[0].blocks.slice(1) ?? [];
  const wordGroups = wordBibliography(blocks);
  const historicalNote = 'Antecedente previo a la promulgación de la Ley 21.855.';
  const categories = bibliography.categories.map(({ title, entries }) => {
    const label = wordGroups.find(group => fold(group.title) === fold(title))?.title ?? title;
    if (context.week !== '03') return { title: label, entries };
    if (fold(title) === 'normativa chilena') {
      return {
        title: label,
        entries: [
          ['Ley N° 21.855 · LeyChile', lawNote, lawUrl],
          ...entries.map(([name, ...notes]) => [name, ...notes.map(line =>
            line.replace('Versión navegable y, cuando se publique la postergación, versión actualizada.',
              'Versión navegable con la modificación de la Ley 21.855.'))]),
        ],
      };
    }
    return { title: label, entries: entries.map(entry =>
      /^(Tus Datos Protegidos|The Next Security)\b/.test(entry[0]) ? [...entry, historicalNote] : entry) };
  });
  if (context.week === '04') {
    categories.unshift({ title: 'Videos', entries: weekFourVideos.map(({ id, title, description }) =>
      [title, description, `https://www.youtube.com/watch?v=${id}`]) });
  }
  const titlesByUrl = new Map();
  const titles = [];
  for (const { entries } of categories) {
    for (const [title, ...notes] of entries) {
      titles.push(referenceTitle(title));
      for (const line of notes) {
        const url = referenceUrl(line);
        if (url) titlesByUrl.set(url, title);
      }
    }
  }
  const routeUrls = new Set();
  const route = bibliography.route.map((lines, index) => {
    const links = lines.map(line => {
      const match = /^(https?:\/\/\S+)(?:\s+(?:·\s+)?(.*))?$/.exec(line);
      if (!match) return linkify(line);
      const [, url, label] = match;
      const key = referenceUrl(url);
      routeUrls.add(key);
      const link = externalLink(url, label || titlesByUrl.get(key) || url);
      return context.week === '03' && key.startsWith('tusdatosprotegidos.cl/')
        ? `${link} · ${historicalNote}` : link;
    });
    const instructions = reading[index] ? `<p>${renderRuns(reading[index])}</p>` : '';
    if (context.week === '03' && index === 2) {
      const key = referenceUrl(lawUrl);
      if (!routeUrls.has(key)) links.unshift(externalLink(lawUrl, 'Ley N° 21.855 publicada en LeyChile'));
      routeUrls.add(key);
    }
    return `<li>${instructions}<ul>${links.map(link => `<li>${link}</li>`).join('')}</ul></li>`;
  });
  for (const block of reading.slice(route.length)) route.push(`<li>${renderRuns(block)}</li>`);
  const firstGroup = blocks.findIndex(block => block.style === 'Heading2');
  const introEnd = routeBox ? blocks.indexOf(routeBox) : (firstGroup < 0 ? blocks.length : firstGroup);
  const intro = blocks.slice(0, introEnd);
  const printedUrls = new Set([...titlesByUrl.keys(), ...routeUrls, ...context.videoIds]);
  const additional = [];
  for (const [name, ...notes] of wordGroups.flatMap(group => group.entries)) {
    const title = referenceTitle(name);
    const urls = notes.map(referenceUrl).filter(Boolean);
    if (urls.some(url => printedUrls.has(url)) || titles.some(known => sameReferenceTitle(known, title))) continue;
    additional.push([name, ...notes]);
    titles.push(title);
    for (const url of urls) printedUrls.add(url);
  }
  if (additional.length) categories.push({ title: 'Referencias adicionales del Word', entries: additional });
  const accordionId = `bib-accordion-w${context.week}`;
  return `<div class="study-note reading-route">
  <h3>${escapeHtml(bibliography.routeTitle)}</h3>
  <ol>${route.join('\n')}</ol>
</div>
${bibliography.source ? `<p class="study-source">${escapeHtml(context.week === '04'
    ? 'Fuente: Apunte_Semana04_OfimaticaConIA_20261122.docx · Enlaces verificados el 22-11-2026 · Videos oficiales y Work IQ verificados el 04-12-2026' : bibliography.source)}</p>` : ''}
${context.week === '04'
    ? '<p>Recursos verificados en internet (base 22-11-2026; videos de Microsoft Mechanics y Stanford Digital Economy Lab más licenciamiento Work IQ verificados el 04-12-2026). La ruta mínima basta para la semana; el resto queda comprimido para profundizar.</p>'
    : renderBlocks(intro, context)}
<div class="accordion bib-accordion" id="${accordionId}" role="group" aria-label="Recursos complementarios por categoría">
  <div class="section-head-row bib-head-row">
    <h3>Recursos para profundizar</h3>
    <button type="button" class="btn-secondary" commandfor="${accordionId}" command="--toggle-all" aria-expanded="false">
      <span class="expand">Abrir todas</span><span class="collapse">Cerrar todas</span>
    </button>
  </div>
${categories.map(({ title, entries }) => {
    const items = bibliographyItems(entries, routeUrls, context.videoIds);
    return `  <details class="bib-group">
    <summary>${escapeHtml(title)} <span class="bib-count">(${items.length})</span></summary>
    <div class="details-body">
      <ul class="bibliography">
${items.join('\n')}
      </ul>
    </div>
  </details>`;
  }).join('\n')}
</div>`;
}

const searchDialog = `<dialog id="buscar-dialog" class="search-dialog" closedby="any" aria-labelledby="buscar-title">
  <div class="search-dialog-head">
    <h1 id="buscar-title">Buscar en el cuaderno</h1>
    <form method="dialog">
      <button class="dialog-close" value="close" aria-label="Cerrar buscador">Cerrar</button>
    </form>
  </div>
  <div class="search-dialog-body">
    <label class="sr-only" for="buscar-input">Buscar semanas, temas o términos del glosario</label>
    <input id="buscar-input" class="search-input" type="search" placeholder="Ej. RAG, Ley 21.719, temperatura, n8n, Copilot…" autocomplete="off" autofocus>
    <div class="search-filters" role="group" aria-label="Filtrar resultados">
      <button type="button" class="filter-chip" data-filter="all" aria-pressed="true">Todo</button>
      <button type="button" class="filter-chip" data-filter="week" aria-pressed="false">Semanas</button>
      <button type="button" class="filter-chip" data-filter="glossary" aria-pressed="false">Glosario</button>
      <button type="button" class="filter-chip" data-filter="chapter" aria-pressed="false">Secciones</button>
    </div>
    <p id="buscar-status" class="search-status" role="status" aria-live="polite">Escribe para buscar en las 20 semanas y el glosario global.</p>
    <ul id="buscar-results" class="search-results"></ul>
  </div>
</dialog>`;

function pageHtml({ page, week, title, description, content }) {
  const current = active => active ? ' aria-current="page"' : '';
  return `<!doctype html>
<html lang="es-CL">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <script>
    try {
      const s = localStorage.getItem("color-scheme");
      if (s === "light" || s === "dark") {
        document.querySelector('meta[name="color-scheme"]').content = s;
      }
    } catch {}
  </script>
  <meta name="description" content="${escapeHtml(description)}">
  <title>${escapeHtml(title)} · Magíster IA autodidacta</title>
  <link rel="stylesheet" href="estilos.css">
  <script src="cuaderno.js" defer></script>
</head>
<body data-page="${page}"${week ? ` data-week="${week}"` : ''}${interactiveWeek(week) ? ' data-pilot="true"' : ''}>
  <div id="reading-progress" class="reading-progress" aria-hidden="true"></div>
  <a class="skip" href="#contenido">Saltar al contenido</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="site-logo" href="index.html">Magíster IA autodidacta</a>
      <nav class="site-nav" aria-label="Principal">
        <button class="menu-button" type="button" popovertarget="site-menu" popovertargetaction="toggle" aria-controls="site-menu">
          <span class="icon-menu" aria-hidden="true"></span>
          <span>Menú</span>
        </button>
        <ul id="site-menu" class="site-menu" popover="auto">
          <li><a href="index.html"${current(page === 'index')}>Malla</a></li>
          <li><a href="semana-01.html"${current(week === '01')}>Semana actual</a></li>
          <li><a href="bitacora.html"${current(page === 'bitacora')}>Bitácora y progreso</a></li>
          <li>
            <button type="button" class="nav-action" id="open-search" command="show-modal" commandfor="buscar-dialog">
              <span class="icon-search" aria-hidden="true"></span>
              <span>Buscar</span>
              <kbd class="kbd-hint" aria-hidden="true">Ctrl K</kbd>
            </button>
          </li>
          <li>
            <button type="button" class="nav-action theme-toggle" id="theme-toggle">
              <span class="theme-option theme-to-dark">
                <span class="icon-moon" aria-hidden="true"></span>
                <span class="sr-only">Cambiar a tema oscuro</span>
              </span>
              <span class="theme-option theme-to-light">
                <span class="icon-sun" aria-hidden="true"></span>
                <span class="sr-only">Cambiar a tema claro</span>
              </span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  </header>
  <main id="contenido">
${content}
  </main>
  <footer class="site-footer">
    <div class="wrap">Cuaderno de estudio · IA aplicada a banca</div>
${searchDialog}
  </footer>
</body>
</html>
`;
}

function hero({ eyebrow, title, lead, extra = '' }) {
  return `<header class="hero">
  <div class="wrap">
    <span class="eyebrow">${escapeHtml(eyebrow)}</span>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(lead)}</p>
${extra}
  </div>
</header>`;
}

function progressPanel(controls = '') {
  return `<section class="progress-panel" aria-labelledby="progreso-global-title">
  <h2 id="progreso-global-title">Avance del programa</h2>
  <progress id="global-progress" max="120" value="0" aria-labelledby="progreso-global-title"></progress>
  <p id="global-progress-text" class="progress-meta" role="status" aria-live="polite">0 de 20 semanas completadas (0 de 120 hitos)</p>
${controls}
</section>`;
}

const cycleSteps = [
  ['lectura', 'Lectura del apunte y ruta mínima (1 h)'],
  ['preguntas', 'Sesión de preguntas y autoevaluación con tutor (45 min)'],
  ['practica', 'Práctica guiada en herramienta real (1,5 h)'],
  ['entregable', 'Entregable + evidencia + revisión de riesgos (1,25 h)'],
  ['quiz', 'Quiz de 6 preguntas y cierre en bitácora (30 min)'],
  ['evaluador', 'Nota del evaluador externo (chat separado, mínimo 5,0)'],
];

function cycleHtml({ week, number }) {
  return `<section class="study-chapter cycle-panel" id="ciclo" aria-labelledby="ciclo-heading" data-week-checklist="${week}">
  <h2 id="ciclo-heading">Seguimiento de la semana ${number}</h2>
  <progress class="week-progress-bar" max="6" value="0" aria-labelledby="ciclo-heading"></progress>
  <p class="progress-meta" data-week-progress-label role="status" aria-live="polite">0 de 6 pasos completados</p>
  <ul class="cycle-list">
${cycleSteps.map(([id, label], index) => `    <li><label><input type="checkbox" data-step="${id}"> ${index + 1}. ${label}</label></li>`).join('\n')}
  </ul>
</section>`;
}

function quizHtml(blocks, context) {
  const questions = blocks.filter(block => block.list?.tag === 'ol');
  if (questions.length !== 10) throw new Error(`Semana ${context.week}: ${questions.length} preguntas de autoevaluación`);
  const other = blocks.filter(block => !questions.includes(block)
    && !(context.week === '04' && block.text?.startsWith('Respóndelas sin mirar el apunte')));
  const tutorNote = context.week === '04'
    ? ' Lleva a la sesión con el tutor las preguntas que no puedas explicar en dos o tres frases.' : '';
  return `<section class="study-chapter accordion" id="autoevaluacion" aria-labelledby="autoeval-heading">
  <div class="section-head-row">
    <h2 id="autoeval-heading">Autoevaluación</h2>
    <button type="button" class="btn-secondary" commandfor="autoevaluacion" command="--toggle-all" aria-expanded="false">
      <span class="expand">Abrir todas</span>
      <span class="collapse">Cerrar todas</span>
    </button>
  </div>
  <p class="study-caption">Responde sin mirar el apunte (idealmente en voz alta) y marca cada pregunta que domines.${tutorNote}</p>
${renderBlocks(other, context)}
${questions.map((question, index) => {
    const key = `w${context.week}-q${index + 1}`;
    const update = context.week === '03' && /vigencia la Ley 21\.719/.test(question.text)
      ? '      <p>Considera la <a href="#actualizacion-ley-21855">verificación del 03-12-2026</a> al responder.</p>\n'
      : '';
    return `  <details class="quiz-item" data-quiz-id="${key}">
    <summary>Pregunta ${index + 1}: ${renderRuns(question)}</summary>
    <div class="details-body">
${update}      <label class="self-check">
        <input type="checkbox" data-check-key="${key}">
        <span>La respondí con precisión sin mirar el apunte</span>
      </label>
    </div>
  </details>`;
  }).join('\n')}
</section>`;
}

function tutorHtml(blocks, context) {
  const index = blocks.findIndex(block => block.kind === 'table' && noteTable(block)
    && /^PROMPT PARA LA SESI[OÓ]N/i.test(cellText(block.rows[0].cells[0])));
  if (index < 0) throw new Error(`Semana ${context.week}: falta el prompt del tutor`);
  const sourcePrompt = blocks[index].rows[0].cells[0].blocks.slice(1).map(block => block.text).join('\n\n');
  const prompt = context.week === '04' ? sourcePrompt.replace(
    'Antes, reverifica las fuentes y herramientas del apunte, que es una versión preliminar del 22-11-2026, y dime qué cambió.',
    `Usa la edición verificada el ${weekFourDate}. Revisa si Microsoft 365 Copilot cambió desde esa fecha y, si corresponde, dime qué cambió y cita la documentación oficial.`,
  ) : sourcePrompt;
  if (!prompt) throw new Error(`Semana ${context.week}: prompt vacío`);
  const id = `prompt-w${context.week}`;
  return `<section class="study-chapter tutor-box" id="tutor" aria-labelledby="tutor-heading">
  <div class="section-head-row">
    <h2 id="tutor-heading">Cómo usar este apunte con el tutor</h2>
    <button type="button" class="btn-primary copy-prompt-btn" data-copy-target="${id}">Copiar prompt</button>
  </div>
${renderBlocks(blocks.slice(0, index), context)}
  <pre id="${id}" class="prompt-pre"><code>${escapeHtml(prompt)}</code></pre>
  <p class="copy-status sr-only" role="status" aria-live="polite"></p>
${renderBlocks(blocks.slice(index + 1), context)}
</section>`;
}

function cleanStyles(fragment) {
  return fragment.replace(/<style\b[^>]*>[^]*?<\/style>/gi, '');
}

function sourceVisuals(content) {
  const figures = new Map();
  for (const [figure, id] of content.matchAll(/<figure class="week-visual" id="([^"]+)"[^>]*>[^]*?<\/figure>/g)) {
    figures.set(id, cleanStyles(figure));
  }
  const jump = content.match(/<nav\b[^>]*>\s*<ul class="viz-jump"[^>]*>[^]*?<\/ul>\s*<\/nav>/)?.[0];
  if (figures.size !== 6 || !jump) throw new Error('Semana 01: faltan las figuras originales o su navegación');
  return { figures, jump: cleanStyles(jump) };
}

function visual({ id, title, caption, cards, lanes = false, heading = 'h4' }) {
  const group = lanes ? 'viz-lanes' : 'viz-grid';
  const item = lanes ? 'viz-lane' : 'viz-card';
  return `<figure class="week-visual" id="${id}" aria-labelledby="${id}-title">
  <${heading} id="${id}-title">${escapeHtml(title)}</${heading}>
  <div class="${group}">
${cards.map(([label, description]) => `    <div class="${item}"><strong>${escapeHtml(label)}</strong><span>${escapeHtml(description)}</span></div>`).join('\n')}
  </div>
  <figcaption>${escapeHtml(caption)}</figcaption>
</figure>`;
}

function visualsBySection(week, originals) {
  if (week === '01') {
    const placements = [
      ['3.1', ['visual-generacion']],
      ['3.3', ['visual-entrenamiento']],
      ['3.4', ['visual-atencion', 'visual-embeddings']],
      ['3.5', ['visual-contexto']],
      ['5.1', ['visual-prompt']],
    ];
    return new Map(placements.map(([section, ids]) => [section, ids.map(id => {
      if (!originals.figures.has(id)) throw new Error(`Semana 01: falta ${id}`);
      return originals.figures.get(id);
    }).join('\n')]));
  }
  if (week === '02') {
    return new Map([
      ['4.2', visual({
        id: 'visual-deriva', title: 'Sobreajuste vs. deriva', lanes: true,
        cards: [
          ['Sobreajuste · al validar', 'El modelo rinde bien con los datos de entrenamiento y cae con datos que nunca vio. Revisa la separación de datos y la complejidad del modelo.'],
          ['Deriva · en producción', 'El modelo validado pierde desempeño a medida que cambia la población o la relación entre las variables y el resultado. Monitorea el cambio antes de ajustar o volver a entrenar.'],
        ],
        caption: 'Ubica la caída de desempeño respecto de la puesta en producción y revisa qué cambió en los datos.',
      })],
      ['5.1', visual({
        id: 'visual-matriz', title: 'Matriz de confusión en banca',
        cards: [
          ['Alerta + se fugó', '150 verdaderos positivos'],
          ['Alerta + siguió como cliente', '450 falsos positivos'],
          ['Sin alerta + se fugó', '50 falsos negativos'],
          ['Sin alerta + siguió como cliente', '9.350 verdaderos negativos'],
        ],
        caption: 'Ejemplo del apunte. Si el equipo llama a quienes reciben alerta, realiza 600 llamadas. De ellas, 450 son a personas que no se iban a ir.',
      })],
    ]);
  }
  if (week === '03') {
    return new Map([
      ['8', visual({
        id: 'visual-clasificacion', title: 'Clasificación de datos en banca', heading: 'h3',
        cards: [
          ['Pública', 'Tarifas publicadas y normativa. Se pueden usar según las reglas del ejercicio.'],
          ['Interna', 'Fichas y minutas. Solo en herramientas corporativas autorizadas.'],
          ['Confidencial', 'Estrategias y resultados comerciales inéditos. Acceso acotado y entorno autorizado.'],
          ['Restringida', 'Datos identificables, secreto bancario o credenciales. Nunca en IA personal; exige autorización y controles según la clasificación oficial.'],
        ],
        caption: 'Esquema de estudio. Para practicar en herramientas personales, usa datos públicos o ficticios.',
      })],
      ['9.2', visual({
        id: 'visual-triada', title: 'Tríada letal de inyección de prompts', lanes: true,
        cards: [
          ['Acceso a información privada', 'Reduce el alcance al conjunto de datos que exige la tarea.'],
          ['Lectura de contenido no confiable', 'Trata correos, páginas y adjuntos como datos en un entorno de lectura de acceso acotado.'],
          ['Salida hacia terceros', 'Retira el permiso de envío o exige aprobación humana y valida los destinatarios fuera del modelo.'],
        ],
        caption: 'Revisa las tres capacidades al diseñar el flujo. Separar la lectura del envío reduce el riesgo de divulgación.',
      })],
    ]);
  }
  if (week === '04') {
    return new Map([
      ['3.2', visual({
        id: 'visual-permisos', title: 'Capas de permisos y sobreexposición en SharePoint',
        cards: [
          ['Identidad corporativa', 'La cuenta de Microsoft Entra identifica a la persona y sus grupos.'],
          ['Permisos de SharePoint', 'Los permisos del sitio, de la biblioteca y del archivo determinan qué contenido puede consultar.'],
          ['Confidencialidad', 'Las etiquetas de Microsoft Purview pueden imponer restricciones de acceso y uso.'],
          ['Sobreexposición', 'Un permiso demasiado amplio puede hacer que Copilot recupere un archivo accesible que no se quería compartir.'],
        ],
        caption: 'Antes de activar Copilot con datos de trabajo, revisa los grupos, los enlaces compartidos y las etiquetas de los documentos.',
      })],
      ['5', visual({
        id: 'visual-flujo', title: 'Anatomía de un flujo documentado de 7 campos', heading: 'h3',
        cards: [
          ['Tarea y frecuencia', 'Describe qué se hace, cada cuánto y quién usa el resultado.'],
          ['Herramienta y licencia', 'Registra el asistente autorizado, la licencia y la cuenta.'],
          ['Entrada y clasificación', 'Identifica el insumo y su clase de dato según la Semana 3.'],
          ['Prompt', 'Deja el texto completo con objetivo, contexto, fuentes y expectativas.'],
          ['Revisión', 'Define quién coteja el borrador y qué verifica contra el original.'],
          ['Medición', 'Anota el tiempo sin IA, el tiempo con IA y la corrección. Registra los errores.'],
          ['Riesgos', 'Documenta qué puede fallar y qué control detecta el error antes de usar el resultado.'],
        ],
        caption: 'Usa la ficha para que otra persona pueda repetir el flujo y comprobar su ahorro neto.',
      })],
    ]);
  }
  return new Map();
}

function readLegacy(file) {
  try {
    return read(file);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return '';
  }
}

function readWeek(course, entry) {
  const number = Number(entry[0]);
  const week = weekId(number);
  const dir = readdirSync(course, { withFileTypes: true })
    .filter(item => item.isDirectory() && new RegExp(`^Semana ${week}(?:\\s|$)`, 'i').test(item.name));
  if (dir.length !== 1) throw new Error(`Semana ${week}: esperaba una carpeta de apuntes`);
  const folder = join(course, dir[0].name);
  const files = readdirSync(folder).filter(name => /^Apunte_.*\.docx$/i.test(name));
  if (files.length !== 1) throw new Error(`Semana ${week}: esperaba un archivo Apunte_*.docx`);
  const blocks = readWord(join(folder, files[0]));
  const front = blocks.slice(0, blocks.findIndex(block => block.style === 'Heading1'));
  const metadata = front.find(block => block.kind === 'table' && cellText(block.rows[0].cells[0]).startsWith('FECHA'));
  const info = Object.fromEntries((metadata?.rows[0].cells ?? []).map(cell => {
    const [label, ...values] = cell.blocks.map(block => block.text);
    return [label, values.join(' ')];
  }));
  const legacy = readLegacy(join(course, `semana-${week}.html`)) || readLegacy(join(output, `semana-${week}.html`));
  const originalTitle = legacy.match(/<h1>([^<]+)<\/h1>/)?.[1];
  const wordTitle = front.find(block => block.style === 'Title')?.text;
  const completeTitles = [
    'Cómo funciona un LLM',
    'Machine learning y datos para gestores',
    'Datos, regulación chilena y control de acceso',
  ];
  const title = completeTitles[number - 1] ?? (originalTitle
    ? unescapeXml(originalTitle) : (wordTitle?.replace(/^Apunte de estudio:\s*/, '') ?? entry[1]));
  return {
    week, number, title, weekTitle: entry[1], planContent: entry[2], deliverable: entry[3],
    subtitle: front.find(block => block.style === 'Subtitle')?.text ?? entry[2],
    wordTitle, info, date: week === '04' ? weekFourDate : info.FECHA?.match(/\d{1,2}-\d{2}-\d{4}/)?.[0] ?? 'sin dato',
    bibliography: readBibliography(read(join(folder, `Enlaces_Semana${week}.txt`))),
    sections: sectionsByHeading(blocks),
    extras: Array.from(legacy.matchAll(/<section class="(?:flow|case|takeaway)"[^>]*>[^]*?<\/section>/g),
      ([section]) => cleanStyles(section)),
  };
}

function sectionId(title) {
  const plain = fold(title.replace(/^\d+\.\s*/, ''));
  if (plain.startsWith('autoevaluacion')) return 'autoevaluacion';
  if (plain.startsWith('como usar este apunte con el tutor')) return 'tutor';
  if (plain.startsWith('bibliografia')) return 'fuentes';
  return `capitulo-${/^\d+/.exec(title)?.[0] ?? slug(title)}`;
}

const pilotArtwork = {
  '01': ['hero-llm.jpg', 1376, 768,
    'Ilustración editorial: tokens fluyendo por arcos de atención hacia barras de probabilidad y la predicción del siguiente token'],
  '02': ['hero-ml.svg', 920, 512,
    'Los datos históricos se separan para entrenar y validar un modelo. Un umbral divide las predicciones en dos clases.'],
  '03': ['hero-gobierno.svg', 920, 512,
    'Los cuatro pilares del marco NIST rodean los datos bancarios, protegidos por controles técnicos y normas chilenas.'],
  '04': ['hero-ofimatica.svg', 920, 512,
    'Un documento autorizado pasa por un borrador asistido con IA y una revisión humana cuyo tiempo se mide.'],
};

function pilotHero({ week, eyebrow, title, lead, extra }) {
  const [image, width, height, alt] = pilotArtwork[week];
  return `<header class="lesson-hero-editorial">
  <div class="wrap lesson-hero-grid">
    <div class="lesson-hero-copy">
      <span class="eyebrow">${escapeHtml(eyebrow)}</span>
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(lead)}</p>
      ${extra.replaceAll('\n', '\n      ')}
    </div>
    <figure class="hero-art"><img src="assets/semana-${week}/${image}" alt="${escapeHtml(alt)}" width="${width}" height="${height}" fetchpriority="high" decoding="async"></figure>
  </div>
</header>`;
}

const comfortBar = chapterCount => `    <div class="comfort-bar" role="region" aria-label="Preferencias de lectura">
      <div class="comfort-group" role="group" aria-label="Tamaño de letra">
        <span class="comfort-label">Texto</span>
        <button type="button" class="comfort-btn" data-font-scale-btn="sm" aria-pressed="false" aria-label="Texto compacto">A−</button>
        <button type="button" class="comfort-btn" data-font-scale-btn="md" aria-pressed="true" aria-label="Texto estándar">A</button>
        <button type="button" class="comfort-btn" data-font-scale-btn="lg" aria-pressed="false" aria-label="Texto grande">A+</button>
      </div>
      <button type="button" class="comfort-btn" id="focus-mode-toggle" aria-pressed="false">Modo foco</button>
      <span class="comfort-progress" id="chapter-read-summary" role="status" aria-live="polite">0 de ${chapterCount} secciones leídas</span>
    </div>`;

function editorialFigure(week, file, alt, caption) {
  return `<figure class="editorial-figure" role="region" tabindex="0" aria-label="${escapeHtml(alt)}">
  <img src="assets/semana-${week}/${file}.svg" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">
  <figcaption>${escapeHtml(caption)}</figcaption>
</figure>`;
}

function youtubeFacade(id, title, duration, description) {
  const label = escapeHtml(title);
  return `<div class="yt-facade" data-yt-id="${id}" data-yt-title="${label}">
  <button type="button" class="yt-trigger" aria-label="Reproducir video: ${label}">
    <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" decoding="async" width="480" height="360">
    <span class="yt-play" aria-hidden="true"></span>
    <span class="yt-duration">${escapeHtml(duration)}</span>
  </button>
  <div class="yt-meta">
    <strong>${label}</strong>
    <p>${escapeHtml(description)}</p>
  </div>
</div>`;
}

const hierarchyFigure = editorialFigure('01', 'jerarquia-ia',
  'Mapa de la inteligencia artificial, del aprendizaje automático y profundo a la IA generativa y los LLM.',
  'En banca, un modelo predictivo puede estimar el riesgo de fuga y un modelo generativo puede redactar el borrador de una respuesta.');

const weekOneExtras = new Map([
  ['3.3', `<div class="yt-grid">
${youtubeFacade('eiJUl90Qw38', 'Andrej Karpathy · Introducción a los LLM (español)', '59:47 · Español',
    'Complementa secciones 2 y 3 · Ruta mínima esencial.')}
${youtubeFacade('wjZofJX0v4M', '3Blue1Brown · Transformers (capítulo 5)', '27 min · Audio español',
    'Visualiza cómo un Transformer predice el siguiente token y representa palabras con embeddings.')}
</div>`],
  ['3.4', youtubeFacade('eMlx5fFNoYc', '3Blue1Brown · Atención en Transformers (capítulo 6)', '26 min · Audio español',
    'Sigue paso a paso cómo el mecanismo de atención relaciona los tokens de un texto.')],
  ['3.6', `<section class="interactive-lab" data-sim="temperature" aria-labelledby="sim-temp-title">
  <span class="lab-kicker">Laboratorio interactivo · Predicción y temperatura</span>
  <h4 id="sim-temp-title">Cómo cambia la elección del siguiente token</h4>
  <p class="lab-prompt">Contexto bancario: <q>El cliente reportó un cargo desconocido y el ejecutivo…</q></p>
  <div class="lab-controls">
    <label for="temp-slider">Temperatura: <strong data-temp-value>0.3</strong></label>
    <input id="temp-slider" type="range" min="0" max="1.2" step="0.1" value="0.3" data-temp-slider>
    <button type="button" class="btn-primary" data-temp-sample>Muestrear siguiente token</button>
  </div>
  <ul class="prob-bars" data-prob-bars></ul>
  <p class="lab-output" data-temp-output role="status" aria-live="polite"></p>
</section>`],
  ['3.7', editorialFigure('01', 'alucinacion-vs-evidencia',
    'Comparación entre una circular inventada y una respuesta que cita la ficha adjunta y declara el plazo como sin dato.',
    'Delimita la fuente, pide que se declare la información faltante y verifica cifras y normas contra el original.')],
  ['4.2', editorialFigure('01', 'cuatro-ecosistemas',
    'Cuadrante de fortalezas y entornos de uso de ChatGPT, Claude, Gemini y Microsoft Copilot.',
    'Para elegir un asistente, revisa la política de datos, la integración con el entorno de trabajo, la tarea y los límites de uso.')],
  ['5.3', `<section class="interactive-lab" data-sim="prompt-lab" aria-labelledby="sim-prompt-title">
  <span class="lab-kicker">Laboratorio interactivo · Anatomía de un prompt</span>
  <h4 id="sim-prompt-title">Activa las 7 piezas y observa cómo cambia la calidad</h4>
  <div class="prompt-toggles" role="group" aria-label="Componentes del prompt">
    <label class="toggle-chip"><input type="checkbox" data-piece="rol" checked><span>1. Rol</span></label>
    <label class="toggle-chip"><input type="checkbox" data-piece="contexto" checked><span>2. Contexto</span></label>
    <label class="toggle-chip"><input type="checkbox" data-piece="tarea" checked><span>3. Tarea</span></label>
    <label class="toggle-chip"><input type="checkbox" data-piece="insumo"><span>4. Insumo delimitado</span></label>
    <label class="toggle-chip"><input type="checkbox" data-piece="formato"><span>5. Formato</span></label>
    <label class="toggle-chip"><input type="checkbox" data-piece="restricciones"><span>6. Restricciones</span></label>
    <label class="toggle-chip"><input type="checkbox" data-piece="ejemplos"><span>7. Ejemplo</span></label>
  </div>
  <div class="prompt-score-row">
    <span class="prompt-score-label" data-prompt-score>3 de 7 piezas activas</span>
    <progress class="prompt-score-bar" max="7" value="3" data-prompt-meter aria-label="Nivel de completitud del prompt"></progress>
    <button type="button" class="btn-secondary" data-prompt-copy>Copiar prompt armado</button>
  </div>
  <pre class="prompt-preview" data-prompt-preview></pre>
  <p class="lab-feedback" data-prompt-feedback role="status" aria-live="polite"></p>
</section>`],
]);

const weekTwoExtras = new Map([
  ['3.2', editorialFigure('02', 'fuga-y-particion',
    'Los periodos de entrenamiento, validación y prueba se ordenan por fecha. Una variable posterior al evento produce fuga de información.',
    'Fija la fecha en que harás la predicción y usa solo variables conocidas en ese momento.')],
  ['4.1', youtubeFacade('EuBBz3bI-aA', 'StatQuest · Bias and Variance', '6 min · Inglés / subt. ES',
    'Compara los errores en entrenamiento y validación para distinguir sobreajuste y subajuste.')],
  ['5.3', `<section class="interactive-lab" data-sim="threshold-ml" aria-labelledby="sim-ml-title">
  <span class="lab-kicker">Laboratorio interactivo · Clases desbalanceadas y umbral</span>
  <h4 id="sim-ml-title">Cómo cambia la matriz de confusión al mover el umbral</h4>
  <p class="lab-prompt">Cartera ficticia: <strong>1.000 transacciones</strong> con <strong>2% de fraude</strong> (20 fraudes reales, 980 legítimas).</p>
  <div class="lab-controls">
    <label for="ml-threshold-slider">Umbral de alerta: <strong data-ml-threshold-val>0.50</strong></label>
    <input id="ml-threshold-slider" type="range" min="0.10" max="0.90" step="0.05" value="0.50" data-ml-threshold>
  </div>
  <div class="sim-matrix" data-ml-matrix></div>
  <div class="sim-metrics" data-ml-metrics></div>
  <p class="lab-feedback" data-ml-feedback role="status" aria-live="polite"></p>
</section>`],
  ['5.4', youtubeFacade('4jRBRDbJemM', 'StatQuest · ROC and AUC, Clearly Explained!', '16 min · Inglés / subt. ES',
    'Sigue cómo se construye la curva ROC al variar el umbral de alerta.')],
  ['6.2', youtubeFacade('aircAruvnKk', '3Blue1Brown · But what is a neural network?', '19 min · Audio/subt. ES',
    'Recorre las capas de una red neuronal y cómo transforman sus entradas en una predicción.')],
  ['7', `${editorialFigure('02', 'regla-ml-llm',
    'Tres columnas comparan una regla fija, un modelo predictivo clásico y un modelo generativo con un ejemplo bancario por técnica.',
    'Identifica el resultado que requiere la tarea. Aplicar una política, estimar una probabilidad y redactar texto requieren técnicas distintas.')}
<section class="interactive-lab" data-sim="ml-chooser" aria-labelledby="sim-chooser-title">
  <span class="lab-kicker">Laboratorio interactivo · Regla, ML clásico o LLM</span>
  <h4 id="sim-chooser-title">Elige la técnica adecuada para 4 casos bancarios</h4>
  <div class="scenario-list" data-scenario-list></div>
  <p class="lab-feedback" data-scenario-summary role="status" aria-live="polite">Responde los 4 casos para ver tu diagnóstico.</p>
</section>`],
]);

const weekThreeExtras = new Map([
  ['6', editorialFigure('03', 'marco-regulatorio-chile',
    'Mapa que reúne protección de datos, secreto y reserva bancaria, ciberseguridad y el proyecto de ley de IA.',
    'Ubica qué norma aplica al dato y al proceso. Revisa el estado del proyecto de ley de IA al usarlo como referencia.')],
  ['8', `<section class="interactive-lab" data-sim="data-classifier" aria-labelledby="sim-data-title">
  <span class="lab-kicker">Laboratorio interactivo · Clasificación de datos en banca</span>
  <h4 id="sim-data-title">¿Qué nivel tiene cada insumo y dónde puede usarse?</h4>
  <div class="scenario-list" data-classifier-list></div>
  <p class="lab-feedback" data-classifier-summary role="status" aria-live="polite">Evalúa los 5 insumos bancarios para comprobar tu criterio.</p>
</section>`],
  ['9', `<section class="interactive-lab" data-sim="control-checker" aria-labelledby="sim-control-title">
  <span class="lab-kicker">Laboratorio interactivo · Instrucción frente a control técnico</span>
  <h4 id="sim-control-title">Identifica qué medidas resisten una inyección de prompts</h4>
  <div class="scenario-list" data-control-list></div>
  <p class="lab-feedback" data-control-summary role="status" aria-live="polite">Clasifica las 5 medidas propuestas para el agente.</p>
</section>`],
  ['9.1', editorialFigure('03', 'instruccion-vs-control',
    'Una instrucción escrita en el prompt se compara con controles técnicos aplicados fuera del modelo.',
    'Define permisos mínimos, separa entornos y exige confirmación humana antes de acciones sensibles.')],
]);

const weekFourVideos = [
  {
    id: 'F1ARVMTBAak',
    title: 'Microsoft Mechanics · Oversharing Control at Enterprise Scale (Microsoft 365 Copilot & Purview)',
    description: 'Revisa cómo los controles de Microsoft Purview ayudan a detectar y limitar la sobreexposición.',
  },
  {
    id: 'dPJ6Bxsky0s',
    title: 'Stanford Digital Economy Lab · Ethan Mollick: "Navigating the Jagged Technological Frontier"',
    description: 'Ethan Mollick explica por qué conviene medir el desempeño de la IA tarea por tarea.',
  },
];

const weekFourExtras = new Map([
  ['3.2', `${editorialFigure('04', 'niveles-copilot-oversharing',
    'Tres niveles de Copilot y un archivo de SharePoint expuesto por permisos demasiado amplios.',
    'La sobreexposición empieza en el permiso. Revisa quién puede acceder al contenido y aplica las etiquetas que correspondan.')}
${youtubeFacade(weekFourVideos[0].id, weekFourVideos[0].title, 'Inglés · subt. ES', weekFourVideos[0].description)}`],
  ['4', `${editorialFigure('04', 'frontera-irregular-flujo',
    'Ejemplos de tareas de oficina a ambos lados de la frontera irregular y cálculo del ahorro neto.',
    'Descuenta el tiempo de preparación con IA y el de corrección del tiempo que habría tomado la tarea sin IA.')}
${youtubeFacade(weekFourVideos[1].id, weekFourVideos[1].title, 'Inglés · subt. ES', weekFourVideos[1].description)}
<section class="interactive-lab" data-sim="roi-ofimatica" aria-labelledby="sim-roi-title">
  <span class="lab-kicker">Laboratorio interactivo · Frontera irregular y medición real</span>
  <h4 id="sim-roi-title">Calcula el ahorro neto real incluyendo la corrección</h4>
  <p class="lab-prompt">Elige una tarea de oficina bancaria y ajusta los tiempos reales para comprobar si el ahorro sobrevive a la revisión humana.</p>
  <div class="roi-presets" role="group" aria-label="Elegir tarea bancaria" data-roi-presets></div>
  <div class="roi-sliders">
    <div class="roi-slider-row">
      <label for="roi-base">Tiempo sin IA: <strong data-roi-base-val>45 min</strong></label>
      <input id="roi-base" type="range" min="10" max="120" step="5" value="45" data-roi-base>
    </div>
    <div class="roi-slider-row">
      <label for="roi-ai">Preparación con IA: <strong data-roi-ai-val>10 min</strong></label>
      <input id="roi-ai" type="range" min="2" max="90" step="1" value="10" data-roi-ai>
    </div>
    <div class="roi-slider-row">
      <label for="roi-review">Revisión y corrección humana: <strong data-roi-review-val>12 min</strong></label>
      <input id="roi-review" type="range" min="0" max="90" step="1" value="12" data-roi-review>
    </div>
  </div>
  <div class="sim-metrics" data-roi-metrics></div>
  <p class="lab-feedback" data-roi-feedback role="status" aria-live="polite"></p>
</section>`],
  ['5', `<section class="interactive-lab" data-sim="flow-builder" aria-labelledby="sim-flow-title">
  <span class="lab-kicker">Laboratorio interactivo · Entregable de la semana</span>
  <h4 id="sim-flow-title">Construye y valida una ficha de flujo documentado</h4>
  <p class="lab-prompt">Completa los 7 campos de la tabla, revisa las alertas de gobierno (S3) y copia tu ficha lista en Markdown para el portafolio.</p>
  <div class="flow-form" data-flow-form>
    <div class="flow-grid">
      <label class="flow-field"><span>1. Tarea y frecuencia</span><input type="text" data-flow-field="tarea" value="Resumen de minuta semanal de mesa de demanda (1 vez por semana)"></label>
      <label class="flow-field"><span>2. Herramienta y licencia</span>
        <select data-flow-field="herramienta">
          <option value="copilot-basic" selected>Copilot Chat (Basic · cuenta corporativa)</option>
          <option value="copilot-premium">Microsoft 365 Copilot (Premium · corporativa)</option>
          <option value="copilot-free">Copilot gratuito (cuenta personal)</option>
          <option value="gemini-personal">Gemini / ChatGPT (cuenta personal)</option>
        </select>
      </label>
      <label class="flow-field"><span>3. Clasificación del dato (S3)</span>
        <select data-flow-field="clase">
          <option value="publica">Pública / Ficticia (práctica)</option>
          <option value="interna" selected>Interna (minutas, procedimientos)</option>
          <option value="confidencial">Confidencial (estrategia, metas inéditas)</option>
          <option value="restringida">Restringida (clientes, secreto bancario)</option>
        </select>
      </label>
      <label class="flow-field"><span>6. Medición (sin IA / con IA / corrección)</span><input type="text" data-flow-field="medicion" value="40 min sin IA → 8 min con IA + 12 min cotejo (ahorro neto: 20 min)"></label>
    </div>
    <label class="flow-field"><span>4. Prompt (objetivo, contexto, fuentes y expectativas)</span><textarea rows="3" data-flow-field="prompt">Resume los acuerdos de &lt;minuta&gt; en tabla con responsable y fecha. Usa solo el texto adjunto; si falta responsable o fecha, escribe «sin dato».</textarea></label>
    <label class="flow-field"><span>5. Revisión humana contra el original</span><input type="text" data-flow-field="revision" value="Cotejar cada acuerdo, responsable y plazo con las notas originales antes de circular."></label>
    <label class="flow-field"><span>7. Riesgos y control de detección</span><input type="text" data-flow-field="riesgos" value="Riesgo de omitir un acuerdo o asignar mal un responsable; se mitiga con revisión línea por línea y etiqueta de confidencialidad."></label>
  </div>
  <ul class="flow-alerts" data-flow-alerts aria-live="polite"></ul>
  <div class="prompt-score-row">
    <span class="prompt-score-label" data-flow-status>Ficha lista para exportar</span>
    <button type="button" class="btn-primary" data-flow-copy>Copiar ficha en Markdown</button>
  </div>
  <pre class="prompt-preview" data-flow-preview></pre>
</section>`],
  ['6', `<section class="interactive-lab" data-sim="block1-exam" aria-labelledby="sim-exam-title">
  <span class="lab-kicker">Simulador de cierre · Examen oral del Bloque 1 (S1 a S4)</span>
  <h4 id="sim-exam-title">Práctica a libro cerrado: 12 preguntas integradoras</h4>
  <p class="lab-prompt">Responde cada pregunta en voz alta en 60–90 segundos sin mirar los apuntes, luego abre la rúbrica (nota 5 y nota 7) y evalúa tu respuesta.</p>
  <div class="exam-toolbar">
    <span class="exam-counter" data-exam-counter role="status" aria-live="polite">Pregunta 1 de 12 · Semana 1</span>
    <div class="exam-timer-group">
      <span class="exam-timer" data-exam-timer aria-live="off">01:30</span>
      <button type="button" class="btn-secondary" data-exam-timer-toggle>Iniciar 90 s</button>
      <button type="button" class="btn-secondary" data-exam-timer-reset>Reiniciar</button>
    </div>
  </div>
  <div class="exam-card" data-exam-card>
    <span class="exam-week-tag" data-exam-week-tag>Semana 1 · Fundamentos I</span>
    <p class="exam-question" data-exam-question></p>
    <details class="exam-rubric" data-exam-rubric>
      <summary>Ver criterios de nota 5 y nota 7 (rúbrica)</summary>
      <div class="details-body" data-exam-rubric-body></div>
    </details>
    <div class="scenario-options exam-ratings" role="group" aria-label="Autoevaluar respuesta oral" data-exam-ratings>
      <button type="button" class="option-btn" data-exam-rate="logrado" aria-pressed="false">✓ Logrado (≥ 5,5)</button>
      <button type="button" class="option-btn" data-exam-rate="medias" aria-pressed="false">~ A medias (4,5–5,4)</button>
      <button type="button" class="option-btn" data-exam-rate="repasar" aria-pressed="false">✕ Repasar (&lt; 4,5)</button>
    </div>
  </div>
  <div class="exam-nav">
    <button type="button" class="btn-secondary" data-exam-prev>Anterior</button>
    <button type="button" class="btn-secondary" data-exam-next>Siguiente</button>
    <button type="button" class="btn-primary" data-exam-copy>Copiar resumen de brechas</button>
  </div>
  <p class="lab-feedback" data-exam-summary role="status" aria-live="polite"></p>
</section>`],
]);

const pilotExtras = {
  '01': weekOneExtras, '02': weekTwoExtras, '03': weekThreeExtras, '04': weekFourExtras,
};

const pilotHints = {
  '01': {
    2: 'Define qué necesitas para ordenar las llamadas. Piensa cómo validarías el riesgo de fuga usando el historial de clientes.',
    3: 'Comprueba si la circular existe en la CMF, si está vigente y si su texto respalda el dato para tu caso.',
    4: 'Parte por la política de datos del banco y ubica dónde están los correos. Revisa el entorno autorizado y los permisos que aplica.',
    5: 'Toma un prompt laboral anonimizado. Revisa rol, contexto, tarea, insumo delimitado, formato, restricciones y ejemplo. Identifica qué queda a interpretación del asistente.',
  },
  '02': {
    2: 'Distingue si el resultado que quieres predecir es un monto o una categoría. Para el aumento de cupo, define primero cuál sería la clase positiva.',
    3: 'Fija la fecha en que se hará la oferta. Revisa si alguna variable se registra después de que la persona contrata el crédito.',
    4: 'Ubica el cambio después de la puesta en producción. Compara el uso de medios de pago y la relación entre esas variables y los fraudes confirmados.',
    5: 'Suma las dos celdas de la fila con alerta para contar las llamadas. Dentro de esa fila, identifica el falso positivo.',
    6: 'Evalúa si comuna y tipo de establecimiento actúan como variables sustitutas. Compara tasas de aprobación y errores por grupo en una validación autorizada.',
    7: 'Define el resultado de cada paso. Priorizar requiere una estimación de riesgo por persona y el guion requiere texto ajustado al caso.',
  },
  '03': {
    2: 'Recorre las cuatro preguntas de la tabla. Vincula cada respuesta con el uso de reclamos, el riesgo para las personas y la revisión del resumen.',
    3: 'Revisa la finalidad y la proporcionalidad del tratamiento. Identifica qué menciones permiten inferir condiciones de salud y qué reglas aplican a datos sensibles.',
    4: 'Parte por el artículo 154. Identifica qué dato proviene de una operación de captación y qué datos corresponden a otras operaciones bancarias.',
    5: 'Revisa el efecto de cada sistema sobre el acceso al crédito y quién decide qué respuesta se envía. Aplica las categorías del proyecto que cita el apunte.',
    6: 'Distingue el reporte de ciberseguridad, los avisos bajo normativa CMF y la notificación por datos personales. Verifica el plazo y el inicio del cómputo en cada regla aplicable.',
    7: 'Prioriza riesgos que el equipo pueda controlar desde el primer piloto. Piensa en datos permitidos, herramientas autorizadas y revisión antes de usar resultados.',
    8: 'Evalúa si el agregado es interno o publicado y si el reclamo puede reidentificarse cruzando sucursal y fecha. Contrasta ambos con una tasa ya publicada.',
    9: 'Identifica quién escribe los correos de entrada, qué datos puede leer el agente y a quién puede enviar información. Elige un control técnico para interrumpir esa combinación.',
  },
  '04': {
    2: 'Distingue lo que Copilot Chat puede leer en el contexto abierto de lo que exigiría una búsqueda automática en el buzón. Piensa cómo reunir insumos autorizados para el resumen.',
    3: 'Imagina un archivo de SharePoint compartido por error con toda la organización. Distingue respetar los permisos vigentes de comprobar que estén bien asignados.',
    4: 'Separa el tiempo que las personas declaran haber ahorrado de una medición comparable. ¿Cómo medirías el tiempo total y la calidad para una misma tarea?',
    5: 'Elige qué campos cotejarías con cada correo original antes de circular el resumen. Para cada error posible, identifica una forma de detectarlo.',
  },
};

const pilotJumps = {
  '02': [
    ['visual-deriva', 'Sobreajuste y deriva'],
    ['visual-matriz', 'Matriz de confusión'],
    ['sim-ml-title', 'Simulador de umbral'],
    ['sim-chooser-title', 'Selector de técnica'],
  ],
  '03': [
    ['visual-clasificacion', 'Clasificación de datos'],
    ['visual-triada', 'Tríada letal'],
    ['sim-data-title', 'Clasificador de datos'],
    ['sim-control-title', 'Instrucciones y controles'],
  ],
  '04': [
    ['visual-permisos', 'Permisos en SharePoint'],
    ['visual-flujo', 'Ficha de flujo documentado'],
    ['sim-roi-title', 'Calculadora de ahorro neto'],
    ['sim-flow-title', 'Constructor de fichas'],
    ['sim-exam-title', 'Simulador de examen oral'],
  ],
};

function visualJump(week, originals) {
  if (week === '01') return originals.jump;
  return `<nav aria-label="Esquemas y laboratorios de la semana">
  <ul class="viz-jump" role="list">
${pilotJumps[week].map(([id, label]) => `    <li><a href="#${id}">${label}</a></li>`).join('\n')}
  </ul>
</nav>`;
}

function pilotGlossary(week, table, cards) {
  const [first] = cards;
  // Escape raw HTML tag openers while keeping the script text valid JSON.
  const data = JSON.stringify(cards).replaceAll('<', '\\u003c');
  return `<div class="view-switch" role="group" aria-label="Vista del glosario">
  <button type="button" class="switch-btn" data-glossary-mode="table" aria-pressed="true">Tabla</button>
  <button type="button" class="switch-btn" data-glossary-mode="cards" aria-pressed="false">Flashcards (${cards.length})</button>
</div>
${table}
<div class="flashcard-deck" data-flashcards data-fc-prefix="fc-w${week}-" hidden>
  <button type="button" class="flashcard" data-flashcard-flip aria-pressed="false">
    <span class="flashcard-front">${escapeHtml(first.term)}</span>
    <span class="flashcard-back">${escapeHtml(first.definition)}</span>
  </button>
  <div class="flashcard-controls">
    <button type="button" class="btn-secondary" data-fc-prev>Anterior</button>
    <span data-fc-counter role="status" aria-live="polite">1 de ${cards.length}</span>
    <button type="button" class="btn-secondary" data-fc-next>Siguiente</button>
    <label class="self-check"><input type="checkbox" data-fc-known><span>Lo domino</span></label>
  </div>
  <script type="application/json" data-flashcards-data>${data}</script>
</div>`;
}

function chapterFooter(week, id) {
  return `<div class="chapter-footer">
  <button type="button" class="chapter-read-btn" data-chapter-read="w${week}-${id}" data-chapter-anchor="${id}" aria-pressed="false">
    <span class="chapter-check" aria-hidden="true"></span>
    <span>Marcar sección leída</span>
  </button>
</div>`;
}

function weekHtml(entry, entries, originals, items) {
  const { week, number, title, weekTitle, subtitle, info, date, sections, extras } = entry;
  const pilot = interactiveWeek(week);
  const file = `semana-${week}.html`;
  const context = { week, title, tables: 0, glossary: null, videoIds: new Set() };
  const visuals = visualsBySection(week, originals);
  const anchors = new Map();
  let chapterCount = 0;
  const indexItem = (type, title, snippet, id = '') => items.push({
    type, week, weekTitle, title, snippet: compact(snippet), url: file + (id ? '#' + id : ''),
  });
  indexItem('week', title, `${subtitle} · ${entry.planContent}`);
  const preliminary = !pilot;
  let prelim = '';
  const content = sections.map(section => {
    let blocks = section.blocks;
    const id = sectionId(section.title);
    const textTitle = id === 'fuentes' ? 'Bibliografía y ruta de lectura' : section.title;
    anchors.set(id, textTitle.replace(/^\d+\.\s*/, ''));
    const introduction = (week === '03' && id === 'capitulo-3')
      ? lawNote
      : (blocks.find(block => block.kind === 'p' && !block.style)?.text ?? textTitle);
    indexItem('chapter', textTitle, introduction, id);

    if (number >= 4 && id === 'capitulo-1') {
      const prelimBlock = blocks.find(block => block.kind === 'table' && noteTable(block)
        && /^VERSI[OÓ]N PRELIMINAR/i.test(cellText(block.rows[0].cells[0])));
      if (!prelimBlock) throw new Error(`Semana ${week}: falta el aviso de versión preliminar`);
      if (preliminary) {
        prelim = renderWordTable(prelimBlock, context).replace('class="study-note"', 'class="prelim-banner" role="note"');
      }
      blocks = blocks.filter(block => block !== prelimBlock);
    }
    if (week === '04' && id === 'capitulo-6') {
      blocks = blocks.map(block => {
        if (!block.text?.startsWith('Semana 3: Ley 21.719,')) return block;
        const text = block.text.replace('Ley 21.719', 'Ley 21.719 / Ley 21.855 (vigencia 15-10-2027)');
        return { ...block, text, runs: [{ text }] };
      });
    }

    const chapterNumber = /^capitulo-(\d+)$/.exec(id)?.[1];
    context.title = section.title;
    context.controlHint = pilotHints[week]?.[chapterNumber];
    const glossary = /^(?:\d+\.\s*)?Glosario/i.test(section.title);
    const cards = pilot && glossary ? [] : null;
    let terms = 0;
    context.glossary = glossary ? cells => {
      const term = cellText(cells[0]);
      if (!term) throw new Error(`Semana ${week}: término de glosario sin texto`);
      const anchor = `glosario-${++terms}-${slug(term)}`;
      const definition = cells.slice(1).map(cellText).join(' ');
      indexItem('glossary', term, definition, anchor);
      cards?.push({ term: compact(term), definition: compact(definition) });
      return anchor;
    } : null;

    if (id === 'autoevaluacion') return quizHtml(blocks, context);
    if (id === 'tutor') return tutorHtml(blocks, context);
    if (id === 'fuentes') {
      return `<section class="study-chapter refs" id="fuentes"><h2>Bibliografía y ruta de lectura</h2>
${bibliographyHtml(entry.bibliography, blocks, context)}
</section>`;
    }

    const parts = [{ number: chapterNumber, blocks: [] }];
    for (const [index, block] of blocks.entries()) {
      if (/^Heading[2-6]$/.test(block.style)) {
        const number = /^\d+(?:\.\d+)+/.exec(block.text)?.[0];
        const headingId = number ? `capitulo-${number.replaceAll('.', '-')}` : `tema-${slug(block.text)}`;
        const after = blocks[index + 1];
        const subSnippet = (week === '03' && number === '3.1')
          ? lawNote
          : (after?.kind === 'p' ? after.text : section.title);
        indexItem('chapter', block.text, subSnippet, headingId);
        parts.push({ number, blocks: [{ ...block, id: headingId }] });
      } else {
        parts.at(-1).blocks.push(block);
      }
    }
    const body = parts.map(part => {
      let html;
      if (week === '03' && part.number === '3.1') {
        const [heading, ...original] = part.blocks;
        html = `${paragraphHtml(heading)}
<p>${escapeHtml(lawNote)} ${externalLink(lawUrl, 'Texto oficial en LeyChile')}.</p>
<details class="source-notes"><summary>Antecedentes del apunte al 22-11-2026</summary>
  <div class="details-body">${renderBlocks(original, context)}</div>
</details>`;
      } else {
        html = renderBlocks(part.blocks, context);
      }
      const supplement = pilotExtras[week]?.get(part.number) ?? '';
      for (const [, id] of supplement.matchAll(/data-yt-id="([^"]+)"/g)) context.videoIds.add(`youtube:${id}`);
      return [html, visuals.get(part.number), supplement].filter(Boolean).join('\n');
    });
    if ((glossary || cards) && terms === 0) throw new Error(`Semana ${week}: glosario vacío`);
    const intro = pilot && chapterNumber === '1' ? visualJump(week, originals)
      : week === '01' && chapterNumber === '2' ? hierarchyFigure : '';
    const chapterBody = body.join('\n');
    const footer = pilot && chapterNumber ? '\n' + chapterFooter(week, id) : '';
    if (footer) chapterCount++;
    return `<section class="study-chapter concept" id="${id}">
  <h2>${escapeHtml(section.title)}</h2>
${intro}
${cards ? pilotGlossary(week, chapterBody, cards) : chapterBody}${footer}
</section>`;
  });

  const status = preliminary ? 'Versión preliminar' : 'Apunte completo';
  let update = '';
  if (week === '03') {
    indexItem('chapter', 'Ley N° 21.855 y nueva vigencia de la Ley 21.719', lawNote, 'actualizacion-ley-21855');
    update = `<div class="update-banner" role="note" id="actualizacion-ley-21855">
  <p><strong>Verificación oficial del 03-12-2026</strong></p>
  <p>${escapeHtml(lawNote)} ${externalLink(lawUrl, 'Texto oficial en LeyChile')}.</p>
</div>`;
  }
  if (week === '04') {
    const blockNote = 'El Bloque 1 incorpora la Ley N° 21.855, que posterga la vigencia de la Ley 21.719 al 15-10-2027.';
    indexItem('chapter', 'Verificación de Copilot, Work IQ y Ley N° 21.855', `${workIqNote} ${blockNote}`, 'actualizacion-w04');
    update = `<div class="update-banner" role="note" id="actualizacion-w04">
  <p><strong>Verificación del ${weekFourDate}</strong></p>
  <p>${escapeHtml(workIqNote)} ${externalLink(workIqUrl, 'Documentación de Microsoft Learn')}.</p>
  <p>${escapeHtml(blockNote)} ${externalLink(lawUrl, 'Texto oficial en LeyChile')}.</p>
</div>`;
  }
  const badges = `<div class="hero-badges">
  <span class="week-badge ${preliminary ? 'badge-prelim' : 'badge-complete'}">${status}</span>
  <span class="hero-badge">${escapeHtml(info.LECTURA ?? 'sin dato')} de lectura</span>
  <span class="hero-badge">${escapeHtml(date)}</span>
</div>`;
  const pageHero = (pilot ? pilotHero : hero)({ week, eyebrow: `Semana ${number} · ${weekTitle}`, title, lead: subtitle, extra: badges });
  const prev = entries[number - 2];
  const next = entries[number];
  const neighbors = [prev, next].filter(Boolean).map(neighbor =>
    `<a href="semana-${neighbor.week}.html"><small>Semana ${neighbor.number}</small>${escapeHtml(neighbor.title)}</a>`);
  for (const extra of extras) {
    const id = /\bid="([^"]+)"/.exec(extra)?.[1];
    const label = /<h2>([^<]+)<\/h2>/.exec(extra)?.[1];
    if (id && label) anchors.set(id, id === 'caso' ? 'Caso ficticio' : unescapeXml(label));
  }
  anchors.set('ciclo', 'Seguimiento semanal');
  const metaDetails = [entry.wordTitle, info.BLOQUE, info.USO].filter(Boolean).join(' · ');

  return pageHtml({ page: 'semana', week, title, description: subtitle, content: `
${pageHero}
${prelim || update ? `<div class="wrap">${prelim}${update}</div>` : ''}
<div class="wrap lesson-layout">
  <aside class="sidebar">
    <h2>En esta lectura</h2>
    <nav aria-label="Secciones de la lectura">
${Array.from(anchors, ([id, label]) => `      <a href="#${id}">${escapeHtml(label)}</a>`).join('\n')}
    </nav>
  </aside>
  <article class="reading" aria-label="Material de estudio">
${pilot ? comfortBar(chapterCount) + '\n' : ''}    <p class="study-meta">${escapeHtml(metaDetails)}</p>
${content.join('\n')}
${extras.join('\n')}
${cycleHtml(entry)}
    <nav class="neighbors" aria-label="Lecturas adyacentes">
      ${neighbors.join('\n      ')}
      <a href="index.html#malla">Volver a la malla</a>
    </nav>
  </article>
</div>` });
}

function markdownTable(lines) {
  return lines.filter(line => /^\s*\|/.test(line)).map(line => line.trim().slice(1, -1).split('|').map(cell => cell.trim()))
    .filter(row => !row.every(cell => /^:?-+:?$/.test(cell)));
}

function syllabus(markdown) {
  const begin = markdown.search(/^## Malla curricular\b/m);
  if (begin < 0) throw new Error('Falta la malla curricular de programa.md');
  const section = markdown.slice(begin).split(/\r?\n## /)[0];
  const rows = markdownTable(section.split(/\r?\n/)).slice(1);
  if (rows.length !== 20 || rows.some(([number], index) => Number(number) !== index + 1)) {
    throw new Error('La malla curricular debe contener las 20 semanas en orden');
  }
  return rows;
}

function indexHtml(entries) {
  const blocks = [
    ['fundamentos', 'Fundamentos y gobierno', 1, 4],
    ['agentes', 'Agentes y evaluación', 5, 9],
    ['automatizacion', 'Automatización', 10, 13],
    ['empresa', 'IA en la empresa', 14, 16],
    ['estrategia', 'Prototipado y estrategia', 17, 18],
    ['proyecto', 'Proyecto final', 19, 20],
  ];
  const title = 'IA aplicada a banca';
  const lead = 'Tu escritorio de estudio: apuntes interactivos, práctica guiada y seguimiento real semana a semana.';
  const desk = `<header class="desk-hero">
  <div class="wrap study-desk">
    <div class="desk-main">
      <span class="eyebrow">PROGRAMA AUTODIDACTA · 20 SEMANAS</span>
      <h1>${title}</h1>
      <p>${lead}</p>
      <div class="active-week-card">
        <h2>Semana 1 en curso · ${escapeHtml(entries[0].weekTitle)}</h2>
        <p id="desk-next-step" data-next-step>Siguiente paso: 1. ${escapeHtml(cycleSteps[0][1])}</p>
        <div class="hero-actions">
          <a class="btn-primary" href="semana-01.html">Continuar Semana 1</a>
          <a class="btn-secondary" href="bitacora.html">Bitácora y brechas</a>
        </div>
      </div>
    </div>
    <section class="desk-progress-card" aria-labelledby="progreso-global-title">
      <h2 id="progreso-global-title">Tu avance real</h2>
      <progress id="global-progress" max="120" value="0" aria-labelledby="progreso-global-title"></progress>
      <p id="global-progress-text" class="progress-meta" role="status" aria-live="polite">0 de 20 semanas logradas · 0 de 120 hitos</p>
      <div class="desk-stats">
        <div><strong data-stat-weeks>0/20</strong><span>Semanas logradas</span></div>
        <div><strong data-stat-steps>0/120</strong><span>Hitos completados</span></div>
        <div><strong data-stat-gaps>0/11</strong><span>Brechas cerradas</span></div>
      </div>
    </section>
  </div>
</header>`;
  return pageHtml({ page: 'index', title: 'Cuaderno de estudio', description: lead, content: `
${desk}
<div class="wrap index-layout" id="malla">
  <aside class="sidebar">
    <h2>Malla curricular</h2>
    <nav aria-label="Bloques de la malla">
${blocks.map(([id, label]) => `      <a href="#${id}">${label}</a>`).join('\n')}
    </nav>
  </aside>
  <div>
${blocks.map(([id, label, first, last]) => `    <section class="block" id="${id}" data-block="${id}">
      <span class="eyebrow">Semanas ${first} a ${last}</span>
      <h2>${label}</h2>
      <ul class="week-list">
${entries.slice(first - 1, last).map(({ week, number, title, date }) => {
    const tag = interactiveWeek(week) ? '<span class="pilot-tag">Edición interactiva</span>'
      : '<span class="draft-tag">Borrador</span>';
    return `        <li data-week-card="${week}" data-study-state="idle">
          <a href="semana-${week}.html" class="week-card-link">
            <span class="week-num">Sem. ${week}</span>
            <span class="week-info">
              <strong class="week-title">${escapeHtml(title)}</strong>
              <span class="week-meta-row">
                <span class="week-date">Apunte ${escapeHtml(date)}</span>${tag ? '\n                ' + tag : ''}
              </span>
            </span>
            <span class="week-study-col">
              <span class="study-state-badge" data-week-state="${week}">Sin iniciar</span>
              <span class="week-progress-pill" data-week-progress="${week}" aria-label="Progreso semana ${number}">0/6</span>
              <span class="mini-bar" aria-hidden="true"><span class="mini-bar-fill" data-week-bar="${week}"></span></span>
            </span>
          </a>
        </li>`;
  }).join('\n')}
      </ul>
    </section>`).join('\n')}
  </div>
</div>` });
}

function markdownInline(text) {
  let result = '';
  let offset = 0;
  for (const match of text.matchAll(/\*\*([^*]+)\*\*|`([^`]+)`/g)) {
    result += linkify(text.slice(offset, match.index));
    result += match[1] ? `<strong>${linkify(match[1])}</strong>` : `<code>${escapeHtml(match[2])}</code>`;
    offset = match.index + match[0].length;
  }
  return result + linkify(text.slice(offset));
}

function markdownBullets(lines) {
  const bullets = lines.map(line => /^(\s*)-\s+(.+)$/.exec(line)).filter(Boolean);
  function list(start, depth) {
    let index = start;
    const items = [];
    while (index < bullets.length && bullets[index][1].length === depth) {
      let text = markdownInline(bullets[index++][2]);
      if (bullets[index]?.[1].length > depth) {
        const nested = list(index, bullets[index][1].length);
        text += nested.html;
        index = nested.end;
      }
      items.push(`<li>${text}</li>`);
    }
    return { html: `<ul>\n${items.join('\n')}\n</ul>`, end: index };
  }
  return bullets.length ? list(0, bullets[0][1].length).html : '';
}

function logSections(markdown) {
  const sections = new Map();
  let active;
  for (const line of markdown.replace(/<!--[^]*?-->/g, '').split(/\r?\n/)) {
    const heading = /^## (.+)$/.exec(line)?.[1];
    if (heading) {
      active = [];
      sections.set(heading, active);
    } else if (active) {
      active.push(line);
    }
  }
  return sections;
}

function logTable(lines, title, id) {
  const [first, ...rows] = markdownTable(lines);
  return responsiveTable({
    id, caption: title, header: first.map(text => ({ text })),
    body: rows.map(row => ({ cells: row.map((text, index) => ({
      html: index === 0 ? escapeHtml(text) : markdownInline(text === '—' ? 'sin dato' : text),
    })) })),
  });
}

const progressControls = `<div class="progress-actions">
  <button id="export-progress" class="btn-secondary" type="button">Exportar avance</button>
  <button id="import-progress" class="btn-secondary" type="button">Importar avance</button>
  <input id="import-progress-file" type="file" accept="application/json,.json" hidden>
  <button id="reset-progress" class="btn-secondary" type="button" command="show-modal" commandfor="reset-progress-dialog">Reiniciar avance</button>
</div>
<p id="progress-status" class="progress-meta" role="status" aria-live="polite"></p>
<dialog id="reset-progress-dialog" class="reset-dialog" closedby="any" aria-labelledby="reset-progress-title">
  <h2 id="reset-progress-title">Reiniciar el avance</h2>
  <p>Se borrará el avance guardado en este navegador, incluidas las listas de seguimiento, las secciones leídas, las flashcards dominadas y las autoevaluaciones.</p>
  <form method="dialog" class="dialog-actions">
    <button type="submit" class="btn-secondary" value="cancel" autofocus>Cancelar</button>
    <button id="confirm-reset-progress" type="submit" class="btn-primary" value="reset">Reiniciar</button>
  </form>
</dialog>`;

function bitacoraHtml(markdown, entry) {
  const sections = logSections(markdown);
  const status = sections.get('Estado actual');
  const gapLine = status.find(line => line.startsWith('- Brechas que arrastro:'));
  const gaps = gapLine.replace(/^- Brechas que arrastro:\s*|\.$/g, '').split(/;\s*/);
  if (gaps.length !== 11) throw new Error(`Bitácora: esperaba 11 brechas, se encontraron ${gaps.length}`);
  const conditions = sections.get('Condiciones previas').flatMap(line => {
    const match = /^- \[([ xX])\] (.+)$/.exec(line);
    return match ? [{ checked: match[1] !== ' ', label: match[2] }] : [];
  });
  const log = [];
  for (const line of sections.get('Registro semanal')) {
    const heading = /^### (.+)$/.exec(line)?.[1];
    if (heading) log.push({ heading, lines: [] });
    else log.at(-1)?.lines.push(line);
  }
  const title = 'Bitácora y progreso';
  const lead = 'Avance del programa, brechas del diagnóstico y registro semanal.';
  return pageHtml({ page: 'bitacora', title, description: lead, content: `
${hero({ eyebrow: 'Cuaderno de estudio', title, lead })}
<div class="wrap lesson-layout log-layout">
  <aside class="sidebar">
    <h2>En esta página</h2>
    <nav aria-label="Secciones de la bitácora">
      <a href="#progreso-global-title">Avance del programa</a>
      <a href="#semana-en-curso">Semana 1 en curso</a>
      <a href="#brechas">Brechas del diagnóstico</a>
      <a href="#condiciones-previas">Condiciones previas</a>
      <a href="#notas-por-bloque">Notas por bloque</a>
      <a href="#errores-del-tutor">Errores del tutor</a>
      <a href="#registro-semanal">Registro semanal</a>
    </nav>
  </aside>
  <article class="reading" aria-label="Bitácora del programa">
${progressPanel(progressControls)}
    <section class="study-chapter focus-card" id="semana-en-curso">
      <h2>Semana 1 en curso</h2>
      ${markdownBullets(status.filter(line => line !== gapLine))}
      <h3>Pasos para cerrar la semana</h3>
      <ol>
        <li>Revisa el apunte y su <a href="semana-01.html#fuentes">ruta mínima</a>. Anota lo que aún te cuesta explicar sobre el mecanismo de un LLM y su calibración.</li>
        <li>Abre el chat de la semana con el <a href="semana-01.html#tutor">prompt del tutor</a> y responde las preguntas de <a href="semana-01.html#autoevaluacion">autoevaluación</a> de a una.</li>
        <li>Haz una práctica guiada en la herramienta con datos públicos o ficticios. Guarda evidencia y registra qué tuviste que verificar.</li>
        <li>Arma tu entregable «${escapeHtml(entry.deliverable)}» y revisa que incluya lo siguiente.
          <ul class="cycle-list">
            <li><label class="self-check"><input type="checkbox" data-check-key="mapa-punto-de-partida"><span>Brechas del diagnóstico y punto de partida.</span></label></li>
            <li><label class="self-check"><input type="checkbox" data-check-key="mapa-resultados"><span>Resultados de aprendizaje esperados por bloque.</span></label></li>
            <li><label class="self-check"><input type="checkbox" data-check-key="mapa-evidencia"><span>Actividades de refuerzo y evidencia para comprobar el avance.</span></label></li>
            <li><label class="self-check"><input type="checkbox" data-check-key="mapa-riesgos"><span>Revisión de riesgos y resguardo de los datos usados en la práctica.</span></label></li>
          </ul>
        </li>
        <li>Responde el quiz de 6 preguntas y registra el cierre. Entrega tu trabajo al evaluador externo en un chat separado y registra la nota.</li>
      </ol>
      <a class="btn-primary" href="semana-01.html#ciclo">Marcar hitos de la semana 1</a>
    </section>
    <section class="study-chapter" id="brechas">
      <h2>Brechas del diagnóstico</h2>
      <p>Marca cada brecha cuando puedas explicarla y demostrar lo aprendido con una evidencia.</p>
      <ul class="gap-list cycle-list">
${gaps.map((gap, index) => `        <li><label class="self-check"><input type="checkbox" data-check-key="gap-${weekId(index + 1)}"><span>${markdownInline(gap)}</span></label></li>`).join('\n')}
      </ul>
    </section>
    <section class="study-chapter" id="condiciones-previas">
      <h2>Condiciones previas</h2>
      <ul class="cycle-list">
${conditions.map(({ label, checked }, index) =>
    checked
      ? `        <li><label class="self-check"><input type="checkbox" checked disabled><span>${markdownInline(label)}</span></label></li>`
      : `        <li><label class="self-check"><input type="checkbox" data-check-key="condicion-${index + 1}"><span>${markdownInline(label)}</span></label></li>`).join('\n')}
      </ul>
    </section>
    <section class="study-chapter" id="notas-por-bloque">
      <h2>Notas por bloque</h2>
      ${logTable(sections.get('Notas por bloque'), 'Evaluación por bloque', 'tbl-bitacora-1')}
    </section>
    <section class="study-chapter" id="errores-del-tutor">
      <h2>Errores del tutor</h2>
      ${logTable(sections.get('Errores del tutor'), 'Registro de errores del tutor', 'tbl-bitacora-2')}
    </section>
    <section class="study-chapter" id="registro-semanal">
      <h2>Registro semanal</h2>
      <div class="update-banner" role="note">
        <h3>03-12-2026 · Verificación de la Ley N° 21.855</h3>
        <p>${escapeHtml(lawNote)} ${externalLink(lawUrl, 'Texto oficial en LeyChile')}.</p>
      </div>
${log.map(({ heading, lines }) => `      <h3>${escapeHtml(heading)}</h3>
      ${markdownBullets(lines)}`).join('\n')}
    </section>
  </article>
</div>` });
}

function build() {
  const [, , ...args] = process.argv;
  if (args.length && (args.length !== 2 || args[0] !== '--source' || !args[1].trim())) {
    throw new Error('Uso: node scripts/build-cuaderno.mjs [--source "<carpeta del programa>"]');
  }
  const course = join(resolve(args[1] ?? defaultSource), '04 Apuntes del Curso');
  const program = syllabus(read(join(root, 'programa.md')));
  const log = read(join(root, 'bitacora.md'));
  const entries = program.map(entry => readWeek(course, entry));
  const originals = sourceVisuals(read(join(course, 'semana-01.html')));
  const items = [];
  const files = entries.map(entry => [`semana-${entry.week}.html`, weekHtml(entry, entries, originals, items)]);
  files.push(['index.html', indexHtml(entries)], ['bitacora.html', bitacoraHtml(log, entries[0])]);
  files.push(['busqueda.json', JSON.stringify({ generatedAt: '2026-12-04', items }, null, 2) + '\n']);
  mkdirSync(output, { recursive: true });
  for (const [name, content] of files) writeFileSync(join(output, name), content, 'utf8');
  console.log(`Generados 20 apuntes, la malla, la bitácora y ${items.length} resultados de búsqueda.`);
}

try {
  build();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
