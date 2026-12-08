import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const authorDir = fileURLToPath(new URL('.', import.meta.url));
const dataDir = fileURLToPath(new URL('../data/', import.meta.url));
const file = 'semana-11';
const base = JSON.parse(readFileSync(join(dataDir, 'base-sections.json'), 'utf8'))['11'];
const edition = JSON.parse(readFileSync(join(dataDir, 'weeks', file + '.json'), 'utf8'));

const literal = text => text.replace(/[\\*\[\]|]/g, '\\$&').replaceAll('\n', '\\n');
const plain = text => text.replace(/[\\|]/g, '\\$&').replaceAll('\n', '\\n');
const attribute = (key, value) => `${key}=${typeof value === 'string'
  ? JSON.stringify(value).replaceAll('|', '\\u007c') : value}`;
const directive = (name, fields) => [`:::${name}`, ...Object.entries(fields).map(([key, value]) =>
  attribute(key, value))].join(' ');
const chapterNumber = title => /^\d+/.exec(title)[0];
const subsection = text => /^\d+(?:\.\d+)+/.exec(text)[0];
const decodeHtml = text => text.replace(/&(amp|lt|gt|quot|#39);/g, (_, name) =>
  ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[name]);

function markdownRuns({ runs }) {
  return runs.map(({ text, bold, italic, url }) => {
    let content = literal(text);
    if (url) content = `[${content}](${/[\s()]/.test(url) ? `<${url}>` : url})`;
    const markers = '*'.repeat(Number(Boolean(bold)) * 2 + Number(Boolean(italic)));
    return markers + content + markers;
  }).join('');
}

function bodyText(block) {
  return markdownRuns(block).replace(/^(?=[#:]|-\s)/, '\\').replace(/^(\d+)\.(?=\s)/, '$1\\.');
}

function writeFrontmatter() {
  const { title, subtitle, wordTitle, info, date, bibliography } = base;
  const { verifiedDate, heroArt, labScripts, bibliographyIntro, bibliographySourceSuffix } = edition;
  const nested = entries => Object.entries(entries).filter(([, value]) => value !== undefined)
    .map(([key, value]) => `  ${key}: ${JSON.stringify(value)}`);
  return [
    '---', ...nested({ title, subtitle, wordTitle, date, verifiedDate }).map(line => line.slice(2)),
    'info:', ...nested(info), 'heroArt:', ...nested(heroArt),
    'labScripts:', ...labScripts.map(script => `  - ${script}`), 'bibliography:',
    ...nested({ source: bibliography.source, routeTitle: bibliography.routeTitle,
      intro: bibliographyIntro, sourceSuffix: bibliographySourceSuffix }), '---',
  ].join('\n');
}

function writeExtras() {
  return base.extras.map(({ kind, html }) => {
    const heading = decodeHtml(/<h2>([^]*?)<\/h2>/.exec(html)[1]);
    const name = { flow: 'esquema', case: 'caso', takeaway: 'recordar' }[kind];
    const tag = kind === 'flow' ? 'li' : 'p';
    const content = [...html.matchAll(new RegExp(`<${tag}>([^]*?)</${tag}>`, 'g'))].map(([, text]) =>
      (kind === 'flow' ? '- ' : '') + plain(decodeHtml(text)));
    return [`:::${name} ${heading}`, ...content, ':::'].join('\n');
  });
}

function writeSupplements(number) {
  return (edition.supplements[number] ?? []).map(({ type, html, headingId, label, ...fields }) => {
    if (type !== 'lab') return directive(type, fields);
    const id = /^sim-([\w-]+)-title$/.exec(headingId)?.[1];
    if (!id) throw new Error(`No se puede identificar el laboratorio ${headingId}`);
    const dir = join(authorDir, 'labs-html');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, id + '.html'), html, 'utf8');
    return directive(type, { id, label });
  });
}

function writeTable({ rows }, section) {
  if (rows.length === 1 && rows[0].cells.length === 1) {
    const [label, ...blocks] = rows[0].cells[0].blocks;
    if (/^\d+\. Bibliograf[ií]a/i.test(section)) {
      return [`:::ruta-minima ${label.text}`, ...base.bibliography.route.map((links, index) =>
        '- ' + [markdownRuns(blocks[index]), ...links.map(plain)].join(' | ')), ':::'].join('\n');
    }
    return [`:::aviso ${label.text}`, writeBlocks(blocks, section), ':::'].join('\n');
  }
  const tableRows = rows.map(({ cells }) => '| ' + cells.map(({ blocks, span }) =>
    (span > 1 ? `@${span} ` : '') + blocks.map(markdownRuns).join(' \\p ')).join(' | ') + ' |');
  tableRows.splice(1, 0, '| ' + rows[0].cells.map(() => '---').join(' | ') + ' |');
  return tableRows.join('\n');
}

function writeBlocks(blocks, section, includeSupplements = false) {
  const output = [];
  const lists = [];
  let anchor = chapterNumber(section);
  let question = 0;
  for (const [index, block] of blocks.entries()) {
    const previous = blocks[index - 1];
    if (!block.list || !previous?.list) output.push('');
    if (block.style === 'Heading2') {
      if (includeSupplements) output.push(...writeSupplements(anchor), '');
      anchor = subsection(block.text);
      output.push(`## ${markdownRuns(block)}`);
    } else if (block.kind === 'table') {
      output.push(writeTable(block, section));
    } else if (block.style === 'Nota') {
      output.push(':::nota', bodyText(block), ':::');
    } else if (block.list) {
      const { id, depth, tag, start } = block.list;
      lists.length = Math.min(lists.length, depth + 1);
      if (!previous?.list || lists[depth]?.id !== id) lists[depth] = { id, number: start };
      const marker = tag === 'ol' ? `${lists[depth].number++}.` : '-';
      output.push(`${'  '.repeat(depth)}${marker} ${markdownRuns(block)}`);
      if (tag === 'ol' && /^\d+\. Autoevaluaci[oó]n/i.test(section)) {
        const guide = edition.quizGuides[++question];
        if (guide) {
          const { anchor, label, criteria } = guide;
          output.push([directive('guia', { anchor, label }), ...criteria.map(plain)].join(' | '));
        }
      }
    } else {
      output.push(bodyText(block));
    }
  }
  if (includeSupplements) {
    const components = writeSupplements(anchor);
    if (components.length) output.push('', ...components);
  }
  return output.join('\n').trim().replace(/\n{3,}/g, '\n\n');
}

function writeSection({ title, blocks }) {
  const output = [`# ${title}`, writeBlocks(blocks, title, true)];
  const hint = edition.controlHints[chapterNumber(title)];
  if (hint) output.push(`:::pista ${plain(hint)}`);
  if (/^\d+\. Bibliograf[ií]a/i.test(title)) {
    output.push(...base.bibliography.categories.map(({ title, entries }) =>
      [`:::fuentes ${title}`, ...entries.map(entry => '- ' + entry.map(plain).join(' | ')), ':::'].join('\n')));
  }
  return output.join('\n\n');
}

const { paragraphs, ...update } = edition.update;
const banner = [directive('actualizacion', update), ...paragraphs.map(({ text, source }) =>
  '- ' + [text, source.label, source.url].map(plain).join(' | ')), ':::'].join('\n');
const jumps = edition.visualJump.map(([anchor, label]) => directive('salto', { anchor, label })).join('\n');
const markdown = [writeFrontmatter(), ...writeExtras(), banner, jumps, ...base.sections.map(writeSection)]
  .join('\n\n') + '\n';
const weeksDir = join(authorDir, 'semanas');
mkdirSync(weeksDir, { recursive: true });
writeFileSync(join(weeksDir, file + '.md'), markdown, 'utf8');
console.log(`${file}.md y fragmentos de laboratorios exportados.`);
