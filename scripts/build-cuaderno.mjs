import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'cuaderno');
const dataDirectory = join(root, 'scripts', 'data');
const UNIT_WEEKS = ['01','02','03','04','05','06','07','08','09','10','11','12'];
const weekId = number => String(number).padStart(2, '0');
const read = file => readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const readJson = file => JSON.parse(read(file));
const scriptJson = value => JSON.stringify(value).replaceAll('<', '\\u003c');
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
const makeCreditsUrl = 'https://help.make.com/credits-and-operations';
const canonicalUrl = url => url === makeCreditsUrl + '.md' ? makeCreditsUrl : url;

function externalLink(url, label = canonicalUrl(url)) {
  if (!/^https?:\/\//i.test(url)) return escapeHtml(label);
  return `<a href="${escapeHtml(canonicalUrl(url))}">${escapeHtml(label)}</a>`;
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
  if (block.style === 'Code') return `<pre class="prompt-pre" tabindex="0"><code>${escapeHtml(block.text)}</code></pre>`;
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
  const labels = header.slice(1).map(({ text }, index) => `--label-${index + 2}:${cssLabel(text)};`).join('');
  const head = header.map(({ text, span }) => `<th scope="col"${span > 1 ? ` colspan="${span}"` : ''}>${escapeHtml(text)}</th>`).join('');
  return `<div class="study-table table-wrapper" role="region" tabindex="0" aria-labelledby="${id}"${glossaryTable ? ' data-glossary-table' : ''}>
  <table${labels ? ` style="${escapeHtml(labels)}"` : ''}>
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
      const workIq = context.edition.update.paragraphs[0];
      return `<div class="study-note"><p><strong>Work IQ y Copilot Credits</strong></p>
<p>Microsoft usa Work IQ junto con Microsoft Graph para incorporar contexto de trabajo. ${updateParagraph(workIq)}</p></div>`;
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
    glossaryTable: Boolean(context.glossary),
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
        let html = paragraphHtml(block);
        for (const [from, to] of context.edition?.textReplacements ?? []) {
          html = html.replace(escapeHtml(from), escapeHtml(to));
        }
        output.push(html);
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
  const url = new URL(canonicalUrl(value));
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
  const { edition, week, bibliographyVideos } = context;
  const law = week === '03' ? edition.update.paragraphs[0] : null;
  const routeBox = blocks.find(block => block.kind === 'table' && noteTable(block));
  const reading = routeBox?.rows[0].cells[0].blocks.slice(1) ?? [];
  const wordGroups = wordBibliography(blocks);
  const historicalNote = 'Antecedente previo a la promulgación de la Ley 21.855.';
  const categories = bibliography.categories.map(({ title, entries }) => {
    const label = wordGroups.find(group => fold(group.title) === fold(title))?.title ?? title;
    if (week === '17') return { title: label, entries: entries.map(([name, ...notes]) => [name, ...notes.map(line =>
      line.replace('Versión navegable; revisar si ya se publicó la ley que posterga su vigencia.',
        'Versión navegable actualizada por la Ley N° 21.855, que fija la vigencia al 15-10-2027.'))]) };
    if (!law) return { title: label, entries };
    if (fold(title) === 'normativa chilena') {
      return {
        title: label,
        entries: [
          ['Ley N° 21.855 · LeyChile', law.text, law.source.url],
          ...entries.map(([name, ...notes]) => [name, ...notes.map(line =>
            line.replace('Versión navegable y, cuando se publique la postergación, versión actualizada.',
              'Versión navegable con la modificación de la Ley 21.855.'))]),
        ],
      };
    }
    return { title: label, entries: entries.map(entry =>
      /^(Tus Datos Protegidos|The Next Security)\b/.test(entry[0]) ? [...entry, historicalNote] : entry) };
  });
  if (bibliographyVideos.length) {
    const extraVideoEntries = bibliographyVideos.map(({ id, title, description }) =>
      [title, description, `https://www.youtube.com/watch?v=${id}`]);
    const existingVideos = categories.find(({ title }) => fold(title) === 'videos');
    if (existingVideos) {
      existingVideos.entries = [...extraVideoEntries, ...existingVideos.entries];
    } else {
      categories.unshift({ title: 'Videos', entries: extraVideoEntries });
    }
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
    const override = edition?.routeOverrides?.[index];
    if (override) {
      for (const [url] of override.links) routeUrls.add(referenceUrl(url));
      const links = override.links.map(([url, label]) => externalLink(url, label));
      return `<li><p>${escapeHtml(override.text)}</p><ul>${links.map(link => `<li>${link}</li>`).join('')}</ul></li>`;
    }
    const links = lines.map(line => {
      const match = /^(https?:\/\/\S+)(?:\s+(?:·\s+)?(.*))?$/.exec(line);
      if (!match) return linkify(line);
      const [, url, label] = match;
      const key = referenceUrl(url);
      routeUrls.add(key);
      const linkLabel = law && label === '(artículos 3 y 8 bis)'
        ? 'Ley 21.719 (Diario Oficial, artículos 3 y 8 bis)' : label;
      const link = externalLink(url, linkLabel || titlesByUrl.get(key));
      return law && key.startsWith('tusdatosprotegidos.cl/')
        ? `${link} · ${historicalNote}` : link;
    });
    const instructions = reading[index] ? `<p>${renderRuns(reading[index])}</p>` : '';
    if (law && index === 2) {
      const lawUrl = law.source.url;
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
  const sourceNote = bibliography.source && edition?.bibliographySourceSuffix
    ? bibliography.source.replace(/ \(versión preliminar\)$/, '') + ' · ' + edition.bibliographySourceSuffix
    : bibliography.source;
  return `<div class="study-note reading-route">
  <h3>${escapeHtml(bibliography.routeTitle)}</h3>
  <ol>${route.join('\n')}</ol>
</div>
${sourceNote ? `<p class="study-source">${escapeHtml(sourceNote)}</p>` : ''}
${edition?.bibliographyIntro
    ? `<p>${escapeHtml(edition.bibliographyIntro)}</p>`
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

function pageHtml({ page, week, title, description, content, edition }) {
  const current = active => active ? ' aria-current="page"' : '';
  const publicPortfolio = page === 'portafolio';
  const scripts = publicPortfolio ? ['portafolio.js'] : ['cuaderno.js', 'temporizador.js', ...(edition?.labScripts ?? [])];
  if (page === 'semana' && UNIT_WEEKS.includes(week)) scripts.push('unidades.js');
  return `<!doctype html>
<html lang="es-CL">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#142236" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0d1117" media="(prefers-color-scheme: dark)">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="Magíster IA">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" type="image/png" sizes="192x192" href="assets/icons/icon-192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="assets/icons/apple-touch-icon.png">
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
${scripts.map(script => `  <script src="${escapeHtml(script)}" defer></script>\n`).join('')}</head>
<body data-page="${page}"${week ? ` data-week="${week}"` : ''}${edition ? ' data-pilot="true"' : ''}>
${publicPortfolio ? '' : '  <div id="reading-progress" class="reading-progress" aria-hidden="true"></div>\n'}  <a class="skip" href="#contenido">Saltar al contenido</a>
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
          ${publicPortfolio ? '<li><a href="#programa">Apuntes</a></li>' : `<li><a href="semana-01.html" data-active-week-link${current(week === '01')}>Semana actual</a></li>`}
          <li><a href="bitacora.html"${current(page === 'bitacora')}>Bitácora y progreso</a></li>
          <li><a href="portafolio.html"${current(publicPortfolio)}>Portafolio</a></li>
${publicPortfolio ? '' : `          <li>
            <button type="button" class="nav-action" id="open-search" command="show-modal" commandfor="buscar-dialog">
              <span class="icon-search" aria-hidden="true"></span>
              <span>Buscar</span>
              <kbd class="kbd-hint" aria-hidden="true">Ctrl K</kbd>
            </button>
          </li>
`}          <li>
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
  <main id="contenido"${publicPortfolio ? ' tabindex="-1"' : ''}>
${content}
  </main>
  <footer class="site-footer">
    <div class="wrap">Cuaderno de estudio · IA aplicada a banca</div>
  </footer>
${publicPortfolio ? '' : searchDialog + '\n'}</body>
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

function cycleHtml({ week, number }, immersive = false) {
  const skip = immersive ? ' data-nosnippet data-tts-skip="true"' : '';
  return `<section class="study-chapter cycle-panel" id="ciclo" aria-labelledby="ciclo-heading" data-week-checklist="${week}"${skip}>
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
  if (questions.length < 10) throw new Error(`Semana ${context.week}: ${questions.length} preguntas de autoevaluación`);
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
    const { quiz, update: banner, verifiedDate, quizGuides } = context.edition ?? {};
    const revised = quiz?.[index + 1];
    const guide = quizGuides?.[index + 1];
    const update = revised && banner
      ? `      <p>Considera la <a href="#${escapeHtml(banner.id)}">verificación del ${escapeHtml(verifiedDate)}</a> al responder.</p>\n`
      : '';
    const reviewLink = guide
      ? `\n        <a class="quiz-review-link" href="#${escapeHtml(guide.anchor)}" data-quiz-review="${key}" data-quiz-num="${index + 1}">Ir a repasar (${escapeHtml(guide.label)})</a>`
      : '';
    const criteriaBlock = guide?.criteria?.length
      ? `\n      <details class="quiz-criteria" data-tts-skip="true">\n        <summary>Ver criterios clave</summary>\n        <div class="details-body"><ul>${guide.criteria.map(c => `<li>${escapeHtml(c)}</li>`).join('')}</ul></div>\n      </details>`
      : '';
    return `  <details class="quiz-item" data-quiz-id="${key}">
    <summary>Pregunta ${index + 1}: ${revised ? escapeHtml(revised) : renderRuns(question)}</summary>
    <div class="details-body">
${update}      <div class="quiz-actions">
        <label class="self-check">
          <input type="checkbox" data-check-key="${key}">
          <span>La respondí con precisión sin mirar el apunte</span>
        </label>${reviewLink}
      </div>${criteriaBlock}
    </div>
  </details>`;
  }).join('\n')}
</section>`;
}

function tutorHtml(blocks, context) {
  const index = blocks.findIndex(block => block.kind === 'table' && noteTable(block)
    && /^PROMPT PARA LA SESI[OÓ]N/i.test(cellText(block.rows[0].cells[0])));
  if (index < 0) throw new Error(`Semana ${context.week}: falta el prompt del tutor`);
  let prompt = blocks[index].rows[0].cells[0].blocks.slice(1).map(block => block.text).join('\n\n');
  for (const [oldText, newText] of context.edition?.tutorReplacements ?? []) prompt = prompt.replace(oldText, newText);
  if (!prompt) throw new Error(`Semana ${context.week}: prompt vacío`);
  const id = `prompt-w${context.week}`;
  const skip = context.immersive ? ' data-nosnippet data-tts-skip="true"' : '';
  return `<section class="study-chapter tutor-box" id="tutor" aria-labelledby="tutor-heading"${skip}>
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

function visual({ html, id, title, caption, cards, lanes = false, heading = 'h4' }) {
  if (html) return html;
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

function importWeek(course, week) {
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
  const wordTitle = front.find(block => block.style === 'Title')?.text;
  return {
    subtitle: front.find(block => block.style === 'Subtitle')?.text,
    wordTitle, info, date: info.FECHA?.match(/\d{1,2}-\d{2}-\d{4}/)?.[0] ?? 'sin dato',
    bibliography: readBibliography(read(join(folder, `Enlaces_Semana${week}.txt`))),
    sections: sectionsByHeading(blocks),
  };
}

function sectionId(title) {
  const plain = fold(title.replace(/^\d+\.\s*/, ''));
  if (plain.startsWith('autoevaluacion')) return 'autoevaluacion';
  if (plain.startsWith('como usar este apunte con el tutor')) return 'tutor';
  if (plain.startsWith('bibliografia')) return 'fuentes';
  return `capitulo-${/^\d+/.exec(title)?.[0] ?? slug(title)}`;
}

function editorialHero({ week, eyebrow, title, lead, extra, artwork }) {
  const { file, width, height, alt } = artwork;
  return `<header class="lesson-hero-editorial">
  <div class="wrap lesson-hero-grid">
    <div class="lesson-hero-copy">
      <span class="eyebrow">${escapeHtml(eyebrow)}</span>
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(lead)}</p>
      ${extra.replaceAll('\n', '\n      ')}
    </div>
    <figure class="hero-art"><img src="assets/semana-${week}/${escapeHtml(file)}" alt="${escapeHtml(alt)}" width="${width}" height="${height}" fetchpriority="high" decoding="async"></figure>
  </div>
</header>`;
}

const chapterTotals = new Map();
const comfortBar = (chapterCount, immersive = false) => {
  const ttsControls = immersive ? `
      <div class="comfort-group tts-group" data-tts-bar role="group" aria-label="Lectura en voz alta">
        <button type="button" class="comfort-btn tts-play-btn" data-tts-toggle data-tts-state="idle" aria-label="Escuchar lectura en voz alta">
          <span class="tts-icon" aria-hidden="true"></span>
          <span data-tts-label>Escuchar</span>
        </button>
        <button type="button" class="comfort-btn tts-stop-btn" data-tts-stop hidden aria-label="Detener lectura">Detener</button>
        <button type="button" class="comfort-btn tts-rate-btn" data-tts-rate aria-label="Velocidad de lectura: 1x">1×</button>
      </div>` : '';
  const statusBar = immersive ? `
    <div class="tts-status-bar" data-tts-status-bar hidden data-nosnippet>
      <span class="tts-status-text" data-tts-status>Listo para leer en voz alta.</span>
      <span class="sr-only" data-tts-announce role="status" aria-live="polite"></span>
      <div class="tts-nav-group" role="group" aria-label="Controles de lectura en voz alta">
        <button type="button" class="comfort-btn tts-play-btn tts-step-btn" data-tts-toggle data-tts-state="idle" aria-label="Pausar lectura en voz alta">
          <span class="tts-icon" aria-hidden="true"></span>
          <span data-tts-label>Pausar</span>
        </button>
        <button type="button" class="comfort-btn tts-step-btn" data-tts-prev aria-label="Párrafo anterior">Anterior</button>
        <button type="button" class="comfort-btn tts-step-btn" data-tts-next aria-label="Párrafo siguiente">Siguiente</button>
        <button type="button" class="comfort-btn tts-rate-btn tts-step-btn" data-tts-rate aria-label="Velocidad de lectura: 1x">1×</button>
        <button type="button" class="comfort-btn tts-stop-btn tts-step-btn" data-tts-stop hidden aria-label="Detener lectura">Detener</button>
      </div>
    </div>` : '';
  const barAttrs = immersive ? ' data-nosnippet' : '';
  return `    <div class="comfort-bar" role="region" aria-label="Preferencias de lectura"${barAttrs}>
      <div class="comfort-group" role="group" aria-label="Tamaño de letra">
        <span class="comfort-label">Texto</span>
        <button type="button" class="comfort-btn" data-font-scale-btn="sm" aria-pressed="false" aria-label="Texto compacto">A−</button>
        <button type="button" class="comfort-btn" data-font-scale-btn="md" aria-pressed="true" aria-label="Texto estándar">A</button>
        <button type="button" class="comfort-btn" data-font-scale-btn="lg" aria-pressed="false" aria-label="Texto grande">A+</button>
      </div>
      <button type="button" class="comfort-btn" id="focus-mode-toggle" aria-pressed="false">Modo foco</button>${ttsControls}
      <span class="comfort-progress" id="chapter-read-summary" role="status" aria-live="polite">0 de ${chapterCount} secciones leídas</span>
    </div>${statusBar}`;
};

function editorialFigure(week, { file, alt, caption }) {
  return `<figure class="editorial-figure" role="region" tabindex="0" aria-label="${escapeHtml(alt)}">
  <img src="assets/semana-${week}/${file}.svg" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">
  <figcaption>${escapeHtml(caption)}</figcaption>
</figure>`;
}

function youtubeFacade({ id, title, duration, description }, immersive = false) {
  const label = escapeHtml(title);
  const skip = immersive ? ' data-nosnippet data-tts-skip="true"' : '';
  return `<div class="yt-facade" data-yt-id="${id}" data-yt-title="${label}"${skip}>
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

function renderSupplements(components, context) {
  return (components ?? []).map(component => {
    switch (component.type) {
      case 'figure':
        return editorialFigure(context.week, component);
      case 'lab':
        return context.immersive
          ? component.html.replace('<section class="interactive-lab"', '<section class="interactive-lab" data-nosnippet data-tts-skip="true"')
          : component.html;
      case 'video':
        context.videoIds.add('youtube:' + component.id);
        if (component.inBibliography) context.bibliographyVideos.push(component);
        return youtubeFacade(component, context.immersive);
      case 'video-grid': {
        const skip = context.immersive ? ' data-nosnippet data-tts-skip="true"' : '';
        return `<div class="yt-grid"${skip}>\n${renderSupplements(component.videos, context)}\n</div>`;
      }
      default:
        throw new Error(`Suplemento no reconocido: ${component.type}`);
    }
  }).join('\n');
}

function visualJump(jump, immersive = false) {
  if (typeof jump === 'string') {
    return immersive
      ? jump.replace('<nav ', '<nav data-tts-skip="true" ')
      : jump;
  }
  const skip = immersive ? ' data-tts-skip="true"' : '';
  return `<nav aria-label="Esquemas y laboratorios de la semana"${skip}>
  <ul class="viz-jump" role="list">
${jump.map(([id, label]) => `    <li><a href="#${escapeHtml(id)}">${escapeHtml(label)}</a></li>`).join('\n')}
  </ul>
</nav>`;
}

function updateParagraph({ text, source }) {
  return `${escapeHtml(text)} ${externalLink(source.url, source.label)}.`;
}

function updateNotes({ id, dateLabel, paragraphs }) {
  const groups = new Map();
  for (const paragraph of paragraphs) {
    const topic = paragraph.topic || 'Otras notas';
    if (!groups.has(topic)) groups.set(topic, []);
    groups.get(topic).push(updateParagraph(paragraph));
  }
  const notes = Array.from(groups, ([topic, lines]) =>
    `    <h3>${escapeHtml(topic)}</h3>\n${lines.map(line => `    <p>${line}</p>`).join('\n')}`);
  return `<details class="bib-group week-notes" id="${escapeHtml(id)}" data-nosnippet data-tts-skip="true">
  <summary>Notas complementarias y actualizaciones <span class="bib-count">${escapeHtml(dateLabel)}</span></summary>
  <div class="details-body">
${notes.join('\n')}
  </div>
</details>`;
}

function glossaryHtml(week, table, cards, immersive = false) {
  const [first] = cards;
  const skip = immersive ? ' data-nosnippet data-tts-skip="true"' : '';
  return `<div class="view-switch" role="group" aria-label="Vista del glosario"${skip}>
  <button type="button" class="switch-btn" data-glossary-mode="table" aria-pressed="true">Tabla</button>
  <button type="button" class="switch-btn" data-glossary-mode="cards" aria-pressed="false">Flashcards (${cards.length})</button>
</div>
${table}
<div class="flashcard-deck" data-flashcards data-fc-prefix="fc-w${week}-" hidden${skip}>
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
  <script type="application/json" data-flashcards-data>${scriptJson(cards)}</script>
</div>`;
}

function chapterFooter(week, id, immersive = false) {
  const attrs = immersive ? ' data-nosnippet data-tts-skip="true"' : '';
  const listenBtn = immersive ? `
  <button type="button" class="chapter-listen-btn" data-tts-section="${id}" data-tts-state="idle">
    <span class="tts-icon" aria-hidden="true"></span>
    <span>Escuchar sección</span>
  </button>` : '';
  return `<div class="chapter-footer"${attrs}>${listenBtn}
  <button type="button" class="chapter-read-btn" data-chapter-read="w${week}-${id}" data-chapter-anchor="${id}" aria-pressed="false">
    <span class="chapter-check" aria-hidden="true"></span>
    <span>Marcar sección leída</span>
  </button>
</div>`;
}

function readUnits(week, sections) {
  const { semana, unidades } = readJson(join(root, 'scripts', 'author', 'unidades', `semana-${week}.json`));
  const count = sections.findIndex(({ title }) => /^(?:\d+\.\s*)?Glosario/i.test(title));
  const hasText = value => typeof value === 'string' && value.trim().length > 0;
  if (semana !== week || count < 1 || !Array.isArray(unidades) || unidades.length !== count) {
    throw new Error(`Semana ${week}: falta la comprobación de alguna unidad`);
  }
  return new Map(unidades.map(({ capitulo, preguntas }, index) => {
    if (capitulo !== `capitulo-${index + 1}` || capitulo !== sectionId(sections[index].title)
        || !Array.isArray(preguntas) || preguntas.length !== 3
        || preguntas.some(({ enunciado, opciones, correcta, explicacion }) =>
          !hasText(enunciado) || !hasText(explicacion) || !Array.isArray(opciones)
          || opciones.length < 3 || opciones.length > 4 || !opciones.every(hasText)
          || new Set(opciones).size !== opciones.length
          || !Number.isInteger(correcta) || correcta < 0 || correcta >= opciones.length)) {
      throw new Error(`Semana ${week}: comprobación inválida en ${capitulo}`);
    }
    return [capitulo, preguntas];
  }));
}

function unitCheckHtml(id, questions, nextChapter) {
  const heading = `unidad-chequeo-${id}`;
  const fields = questions.map(({ enunciado, opciones, correcta, explicacion }, index) => {
    const name = `unidad-${id}-p${index + 1}`;
    const answers = opciones.map((option, value) => `          <label class="unidad-opcion">
            <input type="radio" name="${name}" value="${value}"${value === 0 ? ' required' : ''}>
            <span>${escapeHtml(option)}</span>
          </label>`);
    return `        <fieldset class="unidad-pregunta" data-correcta="${correcta}">
          <legend>${index + 1}. ${escapeHtml(enunciado)}</legend>
${answers.join('\n')}
          <p class="unidad-explicacion" id="${name}-explicacion" hidden><strong data-unidad-veredicto></strong> ${escapeHtml(explicacion)}</p>
        </fieldset>`;
  });
  return `  <section class="unidad-chequeo" data-unidad-chequeo data-nosnippet data-tts-skip="true" aria-labelledby="${heading}">
    <h3 id="${heading}">Comprueba lo aprendido</h3>
    <form>
${fields.join('\n')}
      <p class="unidad-resultado" role="status" aria-live="polite" aria-atomic="true"></p>
      <div class="unidad-acciones">
        <button type="submit" class="btn-primary" hidden>Comprobar respuestas</button>
        <button type="reset" class="btn-secondary" hidden>Reintentar</button>
        <a class="btn-primary unidad-continuar" href="#${nextChapter ?? 'cierre-semana'}" hidden>${nextChapter
          ? `Continuar a la unidad ${nextChapter.slice('capitulo-'.length)}`
          : 'Continuar al cierre de la semana'}</a>
      </div>
    </form>
  </section>`;
}

function unitNeighborsHtml(indent) {
  return `${indent}<a class="btn-secondary unidad-anterior" hidden>Anterior</a>
${indent}<a class="btn-secondary unidad-siguiente" hidden>Siguiente</a>`;
}

function unitRailHtml(units, anchors, glossaryId) {
  const links = [...units.keys()].map((id, index) => `        <li><a class="unidad-enlace" href="#${id}">
          <span>${index + 1}. ${escapeHtml(anchors.get(id))}</span><small class="unidad-estado">Pendiente</small>
        </a></li>`);
  return `
    <template data-unidad-riel>
      <nav class="unidad-riel" aria-label="Unidades de la semana">
        <ol class="unidad-lista" role="list">
${links.join('\n')}
        </ol>
        <a class="unidad-enlace" href="#cierre-semana">Cierre de la semana</a>
        <a class="unidad-enlace unidad-referencia" href="#${glossaryId}">
          <span>${escapeHtml(anchors.get(glossaryId))}</span><small class="unidad-estado">Referencia</small>
        </a>
        <div class="unidad-navegacion">
${unitNeighborsHtml('          ')}
        </div>
      </nav>
    </template>`;
}

function weekHtml(entry, entries, items) {
  const { week, number, title, weekTitle, subtitle, info, date, sections, extras, edition } = entry;
  const { update, history } = edition ?? {};
  const immersive = number <= 11;
  const file = `semana-${week}.html`;
  const units = UNIT_WEEKS.includes(week) ? readUnits(week, sections) : null;
  const context = { week, title, edition, immersive, tables: 0, glossary: null, videoIds: new Set(), bibliographyVideos: [] };
  const anchors = new Map();
  let chapterCount = 0;
  const indexItem = (type, title, snippet, id = '') => items.push({
    type, week, weekTitle, title, snippet: compact(snippet), url: file + (id ? '#' + id : ''),
  });
  indexItem('week', title, `${subtitle} · ${entry.planContent}`);
  const preliminary = !edition;
  let prelim = '';
  const content = sections.map((section, index) => {
    let blocks = section.blocks;
    const id = sectionId(section.title);
    const textTitle = id === 'fuentes' ? 'Bibliografía y ruta de lectura' : section.title;
    if (id === 'fuentes' && update) anchors.set(update.id, 'Notas complementarias');
    anchors.set(id, textTitle.replace(/^\d+\.\s*/, ''));
    const introduction = (week === '03' && id === 'capitulo-3')
      ? update.paragraphs[0].text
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
    context.controlHint = edition?.controlHints?.[chapterNumber];
    const glossary = /^(?:\d+\.\s*)?Glosario/i.test(section.title);
    const cards = [];
    context.glossary = glossary ? cells => {
      const term = cellText(cells[0]);
      if (!term) throw new Error(`Semana ${week}: término de glosario sin texto`);
      const anchor = `glosario-${cards.length + 1}-${slug(term)}`;
      const definition = cells.slice(1).map(cellText).join(' ');
      indexItem('glossary', term, definition, anchor);
      cards.push({ term: compact(term), definition: compact(definition) });
      return anchor;
    } : null;

    if (id === 'autoevaluacion') return quizHtml(blocks, context);
    if (id === 'tutor') return tutorHtml(blocks, context);
    if (id === 'fuentes') {
      const skip = immersive ? ' data-nosnippet data-tts-skip="true"' : '';
      return `${update ? updateNotes(update) + '\n' : ''}<section class="study-chapter refs" id="fuentes"${skip}><h2>Bibliografía y ruta de lectura</h2>
${bibliographyHtml(entry.bibliography, blocks, context)}
</section>`;
    }

    const parts = [{ number: chapterNumber, blocks: [] }];
    for (const [index, block] of blocks.entries()) {
      if (/^Heading[2-6]$/.test(block.style)) {
        const number = /^\d+(?:\.\d+)+/.exec(block.text)?.[0];
        const headingId = number ? `capitulo-${number.replaceAll('.', '-')}` : `tema-${slug(block.text)}`;
        const after = blocks[index + 1];
        const subSnippet = (history && number === history.subsection)
          ? update.paragraphs[0].text
          : (after?.kind === 'p' ? after.text : section.title);
        indexItem('chapter', block.text, subSnippet, headingId);
        parts.push({ number, blocks: [{ ...block, id: headingId }] });
      } else {
        parts.at(-1).blocks.push(block);
      }
    }
    const body = parts.map(part => {
      let html;
      if (history && part.number === history.subsection) {
        const contextParagraph = history.context ? `<p>${escapeHtml(history.context)}</p>\n` : '';
        html = `${paragraphHtml(part.blocks[0])}
${contextParagraph}<p>${updateParagraph(update.paragraphs[0])}</p>
<details class="source-notes"><summary>${escapeHtml(history.summary)}</summary>
  <div class="details-body"><p>${escapeHtml(history.text)}</p></div>
</details>`;
      } else {
        html = renderBlocks(part.blocks, context);
      }
      const visuals = (edition?.visuals?.[part.number] ?? []).map(visual);
      const supplements = renderSupplements(edition?.supplements?.[part.number], context);
      return [html, ...visuals, supplements].filter(Boolean).join('\n');
    });
    if (glossary && cards.length === 0) throw new Error(`Semana ${week}: glosario vacío`);
    const intro = edition?.visualJump && chapterNumber === '1' ? visualJump(edition.visualJump, immersive)
      : renderSupplements(edition?.chapterIntros?.[chapterNumber], context);
    const chapterBody = body.join('\n');
    const questions = units?.get(id);
    const check = questions ? '\n' + unitCheckHtml(id, questions,
      index + 1 < units.size ? sectionId(sections[index + 1].title) : null) : '';
    chapterTotals.set(week, ++chapterCount);
    return `<section class="study-chapter concept" id="${id}">
  <h2>${escapeHtml(section.title)}</h2>
${intro}
${glossary ? glossaryHtml(week, chapterBody, cards, immersive) : chapterBody}
${chapterFooter(week, id, immersive)}${check}
</section>`;
  });

  const status = preliminary ? 'Versión preliminar' : 'Apunte completo';
  if (update) indexItem('chapter', update.title, update.paragraphs.map(({ text }) => text).join(' '), update.id);
  const badges = `<div class="hero-badges">
  <span class="week-badge ${preliminary ? 'badge-prelim' : 'badge-complete'}">${status}</span>
  <span class="hero-badge">${escapeHtml(info.LECTURA ?? 'sin dato')} de lectura</span>
  <span class="hero-badge">${escapeHtml(date)}</span>
</div>`;
  const artwork = edition?.heroArt;
  const pageHero = (artwork ? editorialHero : hero)({ week, eyebrow: `Semana ${number} · ${weekTitle}`, title, lead: subtitle, extra: badges, artwork });
  const prev = entries[number - 2];
  const next = entries[number];
  const neighbors = [prev, next].filter(Boolean).map(neighbor =>
    `<a href="semana-${neighbor.week}.html"><small>Semana ${neighbor.number}</small>${escapeHtml(neighbor.title)}</a>`);
  const visibleExtras = number <= 4
    ? extras.filter(({ id }) => id !== 'esquema' && id !== 'caso')
    : extras;
  for (const { id, title, snippet } of visibleExtras) {
    if (id) anchors.set(id, title);
    if (id && snippet) indexItem('chapter', title, snippet, id);
  }
  anchors.set('ciclo', 'Seguimiento semanal');
  const metaDetails = [entry.wordTitle, info.BLOQUE, info.USO].filter(Boolean).join(' · ');

  const neighborsNav = `    <nav class="neighbors" aria-label="Lecturas adyacentes">
      ${neighbors.join('\n      ')}
      <a href="index.html#malla">Volver a la malla</a>
    </nav>`;
  const extrasHtml = visibleExtras.map(({ html }) => html).join('\n');
  const readingContent = units ? `${content.slice(0, units.size).join('\n')}
<section class="unidad-cierre" id="cierre-semana" aria-labelledby="unidad-cierre-titulo">
  <h2 id="unidad-cierre-titulo" hidden>Cierre de la semana</h2>
${content.slice(units.size).join('\n')}
${extrasHtml}
${cycleHtml(entry, immersive)}
</section>` : `${content.join('\n')}
${extrasHtml}
${cycleHtml(entry, immersive)}`;
  const unitNavigation = units ? `    <nav class="unidad-navegacion" aria-label="Navegación entre unidades" hidden>
${unitNeighborsHtml('      ')}
    </nav>
` : '';
  const readingRegion = immersive ? `  <div class="lesson-column">
${comfortBar(chapterCount, true)}
    <article class="reading" aria-label="Material de estudio" lang="es-CL">
      <p class="study-meta">${escapeHtml(metaDetails)}</p>
${readingContent}
    </article>
${unitNavigation}${neighborsNav}
  </div>` : `  <article class="reading" aria-label="Material de estudio">
${comfortBar(chapterCount, false)}
    <p class="study-meta">${escapeHtml(metaDetails)}</p>
${readingContent}
${unitNavigation ? unitNavigation.trimEnd() + '\n' : ''}${neighborsNav}
  </article>`;

  return pageHtml({ page: 'semana', week, title, description: subtitle, edition, content: `
${pageHero}
${prelim ? `<div class="wrap">${prelim}</div>` : ''}
<div class="wrap lesson-layout">
  <aside class="sidebar">
    <h2>En esta lectura</h2>
    <nav aria-label="Secciones de la lectura">
${Array.from(anchors, ([id, label]) => `      <a href="#${id}">${escapeHtml(label)}</a>`).join('\n')}
    </nav>${units ? unitRailHtml(units, anchors, sectionId(sections[units.size].title)) : ''}
  </aside>
${readingRegion}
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

const coreBlocks = [
  ['fundamentos', 'Fundamentos y gobierno', 1, 4],
  ['agentes', 'Agentes y evaluación', 5, 9],
  ['automatizacion', 'Automatización', 10, 13],
  ['empresa', 'IA en la empresa', 14, 16],
];

function indexHtml(entries) {
  const blocks = [
    ...coreBlocks,
    ['estrategia', 'Prototipado y estrategia', 17, 18],
    ['proyecto', 'Proyecto final', 19, 20],
  ];
  const weeksMeta = entries.map(({ week, number: num, title, weekTitle: block }) => ({ week, num, title, block }));
  const title = 'IA aplicada a banca';
  const lead = 'Tu escritorio de estudio: apuntes interactivos, práctica guiada y seguimiento real semana a semana.';
  const desk = `<header class="desk-hero">
  <div class="wrap study-desk">
    <div class="desk-main">
      <span class="eyebrow">PROGRAMA AUTODIDACTA · 20 SEMANAS</span>
      <h1>${title}</h1>
      <p>${lead}</p>
      <div class="active-week-card">
        <h2 data-desk-week-kicker>Semana 1 en curso · ${escapeHtml(entries[0].weekTitle)}</h2>
        <p id="desk-next-step" data-next-step>Siguiente paso: 1. ${escapeHtml(cycleSteps[0][1])}</p>
        <div class="hero-actions">
          <a class="btn-primary" href="semana-01.html" data-desk-week-cta>Continuar Semana 1</a>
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
<script type="application/json" id="weeks-meta">${scriptJson(weeksMeta)}</script>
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
${entries.slice(first - 1, last).map(({ week, number, title, date, edition }) => {
    const tag = edition ? '' : '<span class="draft-tag">Borrador</span>';
    return `        <li data-week-card="${week}" data-chapter-total="${chapterTotals.get(week) ?? ""}" data-study-state="idle">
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

function portfolioHtml(entries, items) {
  const title = 'Portafolio público';
  const description = 'Explora el programa autodidacta de IA aplicada a banca, las fichas de Banco Austral y las evidencias publicadas.';
  const lead = 'El Magíster IA autodidacta es un programa de 20 semanas sobre inteligencia artificial aplicada a banca, con Claude como tutor. Combina apuntes, práctica guiada y entregables que se revisan con rúbrica.';
  const blocks = [...coreBlocks, ['proyecto', 'Prototipado, estrategia y proyecto final', 17, entries.length]];
  const handoff = read(join(root, 'scripts', 'author', 'banco-austral-handoff.md'));
  const missions = markdownTable(handoff.split(/\r?\n/)).slice(1);
  if (missions.length !== blocks.length) throw new Error('Banco Austral: falta una ficha de cierre por bloque');

  const challenges = missions.map(([, week, name, mission, file], index) => {
    if (week !== weekId(blocks[index][3]) || !name || !mission || !/^assets\/banco-austral\/[a-z0-9-]+\.md$/.test(file)) {
      throw new Error(`Banco Austral: ficha de cierre inválida en la semana ${week}`);
    }
    read(join(output, file));
    return `      <h3>${escapeHtml(name)} · Semana ${Number(week)}</h3>
      <p>${escapeHtml(mission)}</p>
      <p><a href="${file}" download>Descargar ficha de ${escapeHtml(name)} (Markdown)</a></p>`;
  }).join('\n');

  items.push({ type: 'chapter', title, snippet: description, url: 'portafolio.html' });
  return pageHtml({ page: 'portafolio', title, description, content: `
${hero({ eyebrow: 'IA aplicada a banca', title, lead })}
<div class="wrap log-layout">
  <div class="reading">
    <div class="study-note"><p><strong>Vista de visitante: no muestra el avance personal</strong></p></div>
    <section id="programa" class="study-chapter concept" aria-labelledby="programa-titulo" tabindex="-1">
      <h2 id="programa-titulo">Programa</h2>
${blocks.map(([, label, first, last], index) => `      <h3>Bloque ${index + 1} · ${escapeHtml(label)}</h3>
      <ul>
${entries.slice(first - 1, last).map(({ week, number, title: noteTitle }) => `        <li><a href="semana-${week}.html">Semana ${number} · ${escapeHtml(noteTitle)}</a></li>`).join('\n')}
      </ul>`).join('\n')}
    </section>
    <section class="study-chapter concept" aria-labelledby="desafios-titulo">
      <h2 id="desafios-titulo">Desafíos Banco Austral</h2>
      <p>Banco Austral es ficticio. Para los desafíos y las evidencias, usa solo datos ficticios y omite datos personales, de clientes e información interna.</p>
${challenges}
    </section>
    <section class="study-chapter concept" aria-labelledby="evidencias-titulo">
      <h2 id="evidencias-titulo">Evidencias publicadas</h2>
      <p id="estado-evidencias" role="status" aria-live="polite">Se publican al cerrar cada entregable</p>
      <ul id="lista-evidencias" hidden></ul>
    </section>
    <section class="study-chapter" aria-labelledby="evaluacion-titulo">
      <h2 id="evaluacion-titulo">Cómo se evalúa</h2>
      <p>Un evaluador externo corrige los entregables y exámenes en un chat separado, con otro modelo y sin el contexto de estudio.</p>
      <p>Para aprobar cada bloque se exige un 5,0. La nota combina el promedio de los entregables (50%) y el examen (50%). Ambos componentes deben alcanzar al menos un 5,0.</p>
      <p>En la semana 20, el examen y el proyecto final se califican por separado. Ambos se aprueban con un 5,0 y el cierre incluye la defensa del proyecto.</p>
    </section>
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
<div class="sync-panel" id="cloud-sync-panel">
  <h3>Sincronización entre dispositivos (PC ↔ celular)</h3>
  <p class="sync-hint">Ingresa tu clave personal en cada dispositivo para mantener tu avance sincronizado en la nube.</p>
  <form id="cloud-sync-form" class="sync-form">
    <label class="sr-only" for="sync-key-input">Clave personal de sincronización</label>
    <input id="sync-key-input" type="password" autocomplete="current-password" placeholder="Clave personal de sincronización">
    <button type="submit" id="sync-connect-btn" class="btn-primary">Conectar</button>
    <button type="button" id="sync-now-btn" class="btn-secondary" hidden>Sincronizar ahora</button>
    <button type="button" id="sync-disconnect-btn" class="btn-secondary" hidden>Desconectar</button>
  </form>
  <p id="sync-status" class="progress-meta" role="status" aria-live="polite">Solo local (este navegador).</p>
</div>
<dialog id="reset-progress-dialog" class="reset-dialog" closedby="any" aria-labelledby="reset-progress-title">
  <h2 id="reset-progress-title">Reiniciar el avance</h2>
  <p>Se borrará el avance guardado en este navegador, incluidas las listas de seguimiento, las secciones leídas, las flashcards dominadas y las autoevaluaciones.</p>
  <form method="dialog" class="dialog-actions">
    <button type="submit" class="btn-secondary" value="cancel" autofocus>Cancelar</button>
    <button id="confirm-reset-progress" type="submit" class="btn-primary" value="reset">Reiniciar</button>
  </form>
</dialog>`;

function bitacoraHtml(markdown, entry, lawEdition) {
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
        <h3>${escapeHtml(lawEdition.verifiedDate)} · Verificación de la Ley N° 21.855</h3>
        <p>${updateParagraph(lawEdition.update.paragraphs[0])}</p>
      </div>
${log.map(({ heading, lines }) => `      <h3>${escapeHtml(heading)}</h3>
      ${markdownBullets(lines.map(line => line.replace('Ley 21.719 entra en vigencia el 1-12-2026:',
        'Fecha de vigencia original de la Ley 21.719 al 13-11-2026 (1-12-2026):')))}`).join('\n')}
    </section>
  </article>
</div>` });
}

function build() {
  const [, , ...args] = process.argv;
  if (args.length && (args.length !== 2 || args[0] !== '--source' || !args[1].trim())) {
    throw new Error('Uso: node scripts/build-cuaderno.mjs [--source "<carpeta del programa>"]');
  }
  // The checked-in snapshot is enough to build. --source explicitly imports fresh notes.
  const course = args.length ? join(resolve(args[1]), '04 Apuntes del Curso') : null;
  const base = readJson(join(dataDirectory, 'base-sections.json'));
  const editionsDirectory = join(dataDirectory, 'weeks');
  const editions = new Map(readdirSync(editionsDirectory).flatMap(file => {
    const week = /^semana-(\d{2})\.json$/.exec(file)?.[1];
    return week ? [[week, readJson(join(editionsDirectory, file))]] : [];
  }));
  const program = syllabus(read(join(root, 'programa.md')));
  const log = read(join(root, 'bitacora.md'));
  const updatedBase = course ? {} : null;
  const entries = program.map(([weekNumber, weekTitle, planContent, deliverable]) => {
    const number = Number(weekNumber);
    const week = weekId(number);
    const snapshot = base[week];
    if (!snapshot) throw new Error(`Semana ${week}: faltan los datos base`);
    const edition = editions.get(week);
    const study = course ? { ...snapshot, ...importWeek(course, week) } : snapshot;
    if (updatedBase) updatedBase[week] = study;
    return {
      ...study, week, number, weekTitle, planContent, deliverable, edition,
      subtitle: study.subtitle ?? planContent, date: edition?.verifiedDate ?? study.date,
    };
  });
  if (updatedBase) {
    writeFileSync(join(dataDirectory, 'base-sections.json'), JSON.stringify(updatedBase, null, 2) + '\n', 'utf8');
  }
  const items = [];
  const files = entries.map(entry => [`semana-${entry.week}.html`, weekHtml(entry, entries, items)]);
  files.push(['index.html', indexHtml(entries)], ['bitacora.html', bitacoraHtml(log, entries[0], editions.get('03'))]);
  files.push(['portafolio.html', portfolioHtml(entries, items)]);
  files.push(['busqueda.json', JSON.stringify({ generatedAt: new Date().toISOString().slice(0, 10), items }, null, 2) + '\n']);
  mkdirSync(output, { recursive: true });
  for (const [name, content] of files) writeFileSync(join(output, name), content.replace(/\r?\n/g, '\r\n'), 'utf8');
  console.log(`Generados 20 apuntes, la malla, la bitácora, el portafolio y ${items.length} resultados de búsqueda.`);
}

try {
  build();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
