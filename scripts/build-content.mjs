#!/usr/bin/env node
/**
 * FARADID build-time content compiler and validator.
 *
 * Reads:
 *   - content/categories.json
 *   - content/topics.json
 *   - content/articles/*.md
 *
 * Validates schema, uniqueness, cross-references, diagram IDs, and local image files.
 *
 * Writes:
 *   - src/generated/articles.json
 *   - src/generated/content-index.json
 *   - src/generated/content-manifest.json
 *
 * Zero external dependencies so CI and local installs stay fast and predictable.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const CONTENT_DIR = path.join(ROOT, 'content');
const ARTICLES_DIR = path.join(CONTENT_DIR, 'articles');
const CATEGORIES_FILE = path.join(CONTENT_DIR, 'categories.json');
const TOPICS_FILE = path.join(CONTENT_DIR, 'topics.json');
const PUBLIC_DIR = path.join(ROOT, 'public');
const OUT_DIR = path.join(ROOT, 'src', 'generated');

const SCHEMA_VERSION = 1;
const VALID_DIFFICULTIES = new Set(['beginner', 'intermediate', 'advanced']);
const VALID_DIAGRAM_IDS = new Set([
  'e2ee-flow',
  'packet-journey',
  'asymmetric-keys',
  'zero-trust-layers',
  'vpn-tunnel',
  'llm-tokens',
]);
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ALLOWED_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_IMAGE_BYTES = 1536 * 1024; // 1.5 MB hard cap for bundled offline assets
const WARN_IMAGE_BYTES = 500 * 1024; // soft recommendation toward WebP (< 300 KB ideal)
const SAFE_IMAGE_FILENAME_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;

// Security checks: reject raw HTML elements, HTML comments, and dangerous URI schemes
const RAW_HTML_TAG_REGEX = /<!--|<!DOCTYPE|<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s+[^<>]*)?\/?>/;
const DANGEROUS_SCHEME_REGEX = /\b(?:javascript|vbscript|data|file)\s*:/i;
const MARKDOWN_LINK_REGEX = /!?\[[^\]]*\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g;
const EVENT_HANDLER_REGEX = /\bon[a-z]+\s*=/i;

const errors = [];
const warnings = [];

function addWarning(file, field, message) {
  warnings.push(`• [${file}] (${field}): ${message}`);
}

function validateSafeText(text, fileLabel, fieldName, { checkLinks = true } = {}) {
  if (typeof text !== 'string' || !text) return;
  if (RAW_HTML_TAG_REGEX.test(text)) {
    addError(
      fileLabel,
      fieldName,
      'Raw HTML tags and comments are not allowed in article content for security reasons.'
    );
  }
  if (EVENT_HANDLER_REGEX.test(text) && /<|on(?:click|load|error|mouseover|focus)\s*=/i.test(text)) {
    addError(
      fileLabel,
      fieldName,
      'Inline HTML event handlers (e.g. onclick=, onerror=) are not allowed.'
    );
  }
  if (checkLinks) {
    if (DANGEROUS_SCHEME_REGEX.test(text)) {
      addError(
        fileLabel,
        fieldName,
        'Dangerous URI scheme detected (javascript:, data:, vbscript:, or file: is forbidden).'
      );
    }
    let match;
    MARKDOWN_LINK_REGEX.lastIndex = 0;
    while ((match = MARKDOWN_LINK_REGEX.exec(text)) !== null) {
      const target = match[1].trim();
      const lower = target.toLowerCase();
      if (
        lower.startsWith('javascript:') ||
        lower.startsWith('data:') ||
        lower.startsWith('vbscript:') ||
        lower.startsWith('file:')
      ) {
        addError(
          fileLabel,
          fieldName,
          `Disallowed link/image scheme in "${target}". Use https:// or local images/<file>.`
        );
      } else if (lower.startsWith('http://')) {
        addError(
          fileLabel,
          fieldName,
          `Insecure http:// link "${target}" is not allowed. Use https://.`
        );
      }
    }
  }
}

function addError(file, field, message) {
  errors.push(`• [${file}] (${field}): ${message}`);
}

function stripQuotes(raw) {
  const value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
    (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
  ) {
    const inner = value.slice(1, -1);
    return value.startsWith('"')
      ? inner.replace(/\\"/g, '"').replace(/\\\\/g, '\\')
      : inner.replace(/''/g, "'");
  }
  return value;
}

function parseScalar(raw) {
  const trimmed = raw.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (/^-?\d+$/.test(trimmed)) return Number(trimmed);
  if (trimmed === '[]') return [];
  return stripQuotes(trimmed);
}

/**
 * Splits a "key: value" line on the first colon outside quotes.
 */
function splitKeyValue(line) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '\\' && inDouble) {
      i++;
      continue;
    }
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === ':' && !inSingle && !inDouble) {
      const next = line[i + 1];
      if (next === undefined || next === ' ' || next === '\t') {
        return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
      }
    }
  }
  return null;
}

function parseFrontmatter(fmText, fileLabel) {
  const lines = fmText.split('\n');
  const data = {};
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const lineNum = i + 2; // account for opening ---
    if (!rawLine.trim() || rawLine.trim().startsWith('#')) {
      i++;
      continue;
    }

    if (/^\s/.test(rawLine)) {
      addError(fileLabel, `line ${lineNum}`, `Unexpected indentation in frontmatter: "${rawLine.trim()}"`);
      i++;
      continue;
    }

    const kv = splitKeyValue(rawLine);
    if (!kv) {
      addError(fileLabel, `line ${lineNum}`, `Invalid frontmatter entry (expected "key: value"): "${rawLine}"`);
      i++;
      continue;
    }

    const [key, value] = kv;
    if (!key) {
      addError(fileLabel, `line ${lineNum}`, 'Frontmatter key cannot be empty.');
      i++;
      continue;
    }

    if (value !== '') {
      data[key] = parseScalar(value);
      i++;
      continue;
    }

    // Parse YAML sequence (strings or objects) following an empty "key:"
    const items = [];
    i++;
    while (i < lines.length) {
      const nextRaw = lines[i];
      if (!nextRaw.trim() || nextRaw.trim().startsWith('#')) {
        i++;
        continue;
      }
      if (!/^\s+/.test(nextRaw)) {
        break;
      }

      const indent = nextRaw.match(/^\s*/)[0].length;
      const trimmed = nextRaw.trim();
      if (!trimmed.startsWith('- ')) {
        addError(
          fileLabel,
          `line ${i + 2}`,
          `Expected list item starting with "- " under "${key}", found "${trimmed}"`
        );
        i++;
        continue;
      }

      const itemBody = trimmed.slice(2).trim();
      const itemKv = splitKeyValue(itemBody);

      // Look ahead to see if this list item is an object (e.g. references)
      let isObjectItem = false;
      if (itemKv) {
        const j = i + 1;
        if (
          j < lines.length &&
          lines[j].trim() &&
          lines[j].match(/^\s*/)[0].length > indent &&
          !lines[j].trim().startsWith('- ')
        ) {
          isObjectItem = true;
        } else if (key === 'references') {
          isObjectItem = true;
        }
      }

      if (!isObjectItem) {
        items.push(parseScalar(itemBody));
        i++;
        continue;
      }

      const obj = {};
      if (itemKv) {
        obj[itemKv[0]] = parseScalar(itemKv[1]);
      }
      i++;
      while (i < lines.length) {
        const subRaw = lines[i];
        if (!subRaw.trim() || subRaw.trim().startsWith('#')) {
          i++;
          continue;
        }
        const subIndent = subRaw.match(/^\s*/)[0].length;
        if (subIndent <= indent || subRaw.trim().startsWith('- ')) {
          break;
        }
        const subKv = splitKeyValue(subRaw.trim());
        if (!subKv) {
          addError(
            fileLabel,
            `line ${i + 2}`,
            `Invalid object property inside "${key}": "${subRaw.trim()}"`
          );
        } else {
          obj[subKv[0]] = parseScalar(subKv[1]);
        }
        i++;
      }
      items.push(obj);
    }

    data[key] = items;
  }

  return data;
}

function parseAttributes(attrString, fileLabel, lineNum, blockType) {
  const attrs = {};
  const regex = /([A-Za-z][A-Za-z0-9]*)="((?:\\"|[^"])*)"/g;
  let consumed = '';
  let match;
  while ((match = regex.exec(attrString)) !== null) {
    attrs[match[1]] = match[2].replace(/\\"/g, '"');
    consumed += match[0];
  }
  const leftover = attrString.replace(regex, '').trim();
  if (leftover.length > 0) {
    addError(
      fileLabel,
      `line ${lineNum}`,
      `Invalid attribute syntax on :::${blockType} block: "${leftover}". Use key="value".`
    );
  }
  return attrs;
}

function parseBody(bodyText, fileLabel, lineOffset) {
  const lines = bodyText.split('\n');
  const blocks = [];
  const usedHeadingIds = new Set();
  let autoHeadingCounter = 1;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    const absLine = lineOffset + i;

    if (!trimmed) {
      i++;
      continue;
    }

    // Heading: ## Text {#optional-id}
    if (trimmed.startsWith('## ')) {
      let content = trimmed.slice(3).trim();
      let id;
      const idMatch = content.match(/\s*\{#([a-z0-9-]+)\}\s*$/);
      if (idMatch) {
        id = idMatch[1];
        content = content.slice(0, idMatch.index).trim();
      } else {
        id = `sec-${autoHeadingCounter++}`;
        while (usedHeadingIds.has(id)) {
          id = `sec-${autoHeadingCounter++}`;
        }
      }

      if (!content) {
        addError(fileLabel, `line ${absLine}`, 'Heading text cannot be empty.');
      }
      if (usedHeadingIds.has(id)) {
        addError(fileLabel, `line ${absLine}`, `Duplicate heading anchor id "#${id}".`);
      }
      usedHeadingIds.add(id);
      blocks.push({ type: 'heading', id, text: content });
      i++;
      continue;
    }

    // Custom container block: :::type key="value" ... :::
    if (trimmed.startsWith(':::')) {
      const header = trimmed.slice(3).trim();
      if (!header) {
        addError(fileLabel, `line ${absLine}`, 'Unexpected closing ":::" without an opening block.');
        i++;
        continue;
      }

      const spaceIdx = header.indexOf(' ');
      const blockType = spaceIdx === -1 ? header : header.slice(0, spaceIdx);
      const attrRaw = spaceIdx === -1 ? '' : header.slice(spaceIdx + 1).trim();
      const attrs = parseAttributes(attrRaw, fileLabel, absLine, blockType);

      const contentLines = [];
      let closed = false;
      i++;
      while (i < lines.length) {
        if (lines[i].trim() === ':::') {
          closed = true;
          i++;
          break;
        }
        contentLines.push(lines[i].trim());
        i++;
      }

      if (!closed) {
        addError(fileLabel, `line ${absLine}`, `Unclosed :::${blockType} block (missing closing ":::").`);
        continue;
      }

      const innerText = contentLines.filter(Boolean).join(' ').trim();
      if (!innerText) {
        addError(fileLabel, `line ${absLine}`, `:::${blockType} block body cannot be empty.`);
        continue;
      }

      switch (blockType) {
        case 'definition': {
          if (!attrs.term) addError(fileLabel, `line ${absLine}`, ':::definition requires term="..."');
          if (!attrs.termEn) addError(fileLabel, `line ${absLine}`, ':::definition requires termEn="..."');
          blocks.push({
            type: 'definition',
            term: attrs.term ?? '',
            termEn: attrs.termEn ?? '',
            body: innerText,
          });
          break;
        }
        case 'note': {
          if (!attrs.label) addError(fileLabel, `line ${absLine}`, ':::note requires label="..."');
          blocks.push({
            type: 'note',
            label: attrs.label ?? '',
            body: innerText,
          });
          break;
        }
        case 'quote': {
          if (!attrs.attribution) {
            addError(fileLabel, `line ${absLine}`, ':::quote requires attribution="..."');
          }
          blocks.push({
            type: 'quote',
            text: innerText,
            attribution: attrs.attribution ?? '',
          });
          break;
        }
        case 'diagram': {
          if (!attrs.id) {
            addError(fileLabel, `line ${absLine}`, ':::diagram requires id="..."');
          } else if (!VALID_DIAGRAM_IDS.has(attrs.id)) {
            addError(
              fileLabel,
              `line ${absLine}`,
              `Unknown diagram id "${attrs.id}". Allowed: ${[...VALID_DIAGRAM_IDS].join(', ')}`
            );
          }
          blocks.push({
            type: 'diagram',
            diagramId: attrs.id ?? '',
            caption: innerText,
          });
          break;
        }
        default:
          addError(
            fileLabel,
            `line ${absLine}`,
            `Unknown block type ":::${blockType}". Allowed: definition, note, quote, diagram.`
          );
      }
      continue;
    }

    // Bullet list: lines starting with "- "
    if (trimmed.startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        const itemText = lines[i].trim().slice(2).trim();
        if (!itemText) {
          addError(fileLabel, `line ${lineOffset + i}`, 'List item cannot be empty.');
        } else {
          items.push(itemText);
        }
        i++;
      }
      if (items.length > 0) {
        blocks.push({ type: 'list', items });
      }
      continue;
    }

    // Default: paragraph
    const paraLines = [];
    while (i < lines.length) {
      const nextTrimmed = lines[i].trim();
      if (
        !nextTrimmed ||
        nextTrimmed.startsWith('## ') ||
        nextTrimmed.startsWith(':::') ||
        nextTrimmed.startsWith('- ')
      ) {
        break;
      }
      paraLines.push(nextTrimmed);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
  }

  return blocks;
}

function validateAndResolveLocalImage(imagePath, fileLabel, fieldName) {
  if (!imagePath) return { url: undefined, bytes: 0 };
  if (typeof imagePath !== 'string') {
    addError(fileLabel, fieldName, 'Image path must be a string.');
    return { url: undefined, bytes: 0 };
  }

  const trimmed = imagePath.trim();
  if (DANGEROUS_SCHEME_REGEX.test(trimmed)) {
    addError(
      fileLabel,
      fieldName,
      `Dangerous URI scheme in image path "${trimmed}".`
    );
    return { url: undefined, bytes: 0 };
  }

  if (trimmed.startsWith('http://')) {
    addError(
      fileLabel,
      fieldName,
      `Insecure http:// image URL "${trimmed}" is not allowed. Use https:// or local images/<filename>.`
    );
    return { url: undefined, bytes: 0 };
  }

  // Allow HTTPS URLs for future Phase 2 remote assets (still block .svg remote images)
  if (trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      if (path.extname(parsed.pathname).toLowerCase() === '.svg') {
        addError(fileLabel, fieldName, 'SVG images are not allowed for security reasons. Use WebP, JPEG, or PNG.');
        return { url: undefined, bytes: 0 };
      }
    } catch {
      addError(fileLabel, fieldName, `Invalid image URL "${trimmed}".`);
      return { url: undefined, bytes: 0 };
    }
    return { url: trimmed, bytes: 0 };
  }

  if (trimmed.startsWith('/src/') || trimmed.startsWith('src/')) {
    addError(
      fileLabel,
      fieldName,
      `Do not reference "${trimmed}" inside src/. Place images under public/images/ and use "images/<name>.webp".`
    );
    return { url: undefined, bytes: 0 };
  }

  const normalized = trimmed.replace(/^\.?\//, '');
  if (
    normalized.includes('..') ||
    normalized.includes('\\') ||
    !normalized.startsWith('images/')
  ) {
    addError(
      fileLabel,
      fieldName,
      `Invalid image path "${trimmed}". Expected "images/<filename>" inside public/images/.`
    );
    return { url: undefined, bytes: 0 };
  }

  const relName = normalized.slice('images/'.length);
  if (!relName || relName.includes('/') || !SAFE_IMAGE_FILENAME_REGEX.test(relName)) {
    addError(
      fileLabel,
      fieldName,
      `Invalid image filename "${relName}". Use a simple filename directly inside public/images/ (letters, digits, dot, hyphen, underscore).`
    );
    return { url: undefined, bytes: 0 };
  }

  const ext = path.extname(relName).toLowerCase();
  if (ext === '.svg') {
    addError(
      fileLabel,
      fieldName,
      `SVG file "${normalized}" is rejected for security reasons (unsanitized SVG can contain scripts). Use WebP, JPG, or PNG.`
    );
    return { url: undefined, bytes: 0 };
  }
  if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
    addError(
      fileLabel,
      fieldName,
      `Unsupported image format "${ext}" for "${normalized}". Allowed: ${[...ALLOWED_IMAGE_EXTENSIONS].join(', ')}.`
    );
    return { url: undefined, bytes: 0 };
  }

  const fullPath = path.join(PUBLIC_DIR, normalized);
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    addError(
      fileLabel,
      fieldName,
      `Image file not found: "public/${normalized}". Make sure the file exists.`
    );
    return { url: undefined, bytes: 0 };
  }

  const size = fs.statSync(fullPath).size;
  if (size > MAX_IMAGE_BYTES) {
    addError(
      fileLabel,
      fieldName,
      `Image "public/${normalized}" is ${Math.ceil(size / 1024)} KB, exceeding the ${Math.ceil(MAX_IMAGE_BYTES / 1024)} KB limit. Compress or convert to WebP.`
    );
    return { url: undefined, bytes: 0 };
  }
  if (size > WARN_IMAGE_BYTES) {
    addWarning(
      fileLabel,
      fieldName,
      `Image "public/${normalized}" is ${Math.ceil(size / 1024)} KB; WebP under 300 KB is recommended for APK size.`
    );
  }

  return { url: normalized, bytes: size };
}

function validatePublicImagesDirectory() {
  const imagesDir = path.join(PUBLIC_DIR, 'images');
  if (!fs.existsSync(imagesDir)) return;
  const entries = fs.readdirSync(imagesDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '.gitkeep') continue;
    const fileLabel = `public/images/${entry.name}`;
    if (entry.isDirectory()) {
      addWarning(fileLabel, 'media', 'Unexpected subdirectory inside public/images/. Keep uploaded images flat.');
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (ext === '.svg') {
      addError(fileLabel, 'media', 'SVG files are not allowed in public/images/ unless sanitized and approved outside this pipeline.');
      continue;
    }
    if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
      addError(
        fileLabel,
        'media',
        `Disallowed file format "${ext}" in public/images/. Allowed: ${[...ALLOWED_IMAGE_EXTENSIONS].join(', ')}.`
      );
      continue;
    }
    const size = fs.statSync(path.join(imagesDir, entry.name)).size;
    if (size > MAX_IMAGE_BYTES) {
      addError(
        fileLabel,
        'media',
        `File is ${Math.ceil(size / 1024)} KB, exceeding the ${Math.ceil(MAX_IMAGE_BYTES / 1024)} KB cap.`
      );
    }
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function main() {
  if (!fs.existsSync(CATEGORIES_FILE)) {
    throw new Error(`Missing ${CATEGORIES_FILE}`);
  }
  if (!fs.existsSync(TOPICS_FILE)) {
    throw new Error(`Missing ${TOPICS_FILE}`);
  }
  if (!fs.existsSync(ARTICLES_DIR)) {
    throw new Error(`Missing ${ARTICLES_DIR}`);
  }

  const rawCategories = readJson(CATEGORIES_FILE);
  const topicsData = readJson(TOPICS_FILE);

  const categoryIds = new Set();
  for (const cat of rawCategories) {
    if (!cat.id || !SLUG_REGEX.test(cat.id)) {
      addError('content/categories.json', 'id', `Invalid category id: "${cat.id}"`);
    } else if (categoryIds.has(cat.id)) {
      addError('content/categories.json', 'id', `Duplicate category id: "${cat.id}"`);
    } else {
      categoryIds.add(cat.id);
    }
    if ('articleCount' in cat) {
      addError(
        'content/categories.json',
        `category "${cat.id}"`,
        'Do not hardcode "articleCount" in categories.json; it is computed automatically.'
      );
    }
  }

  validateAndResolveLocalImage(
    topicsData.discoveryAtlasImage,
    'content/topics.json',
    'discoveryAtlasImage'
  );

  validatePublicImagesDirectory();

  const mdFiles = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .sort();

  if (mdFiles.length === 0) {
    addWarning(
      'content/articles/',
      'files',
      'No Markdown article files found; emitting a valid empty encyclopedia index.'
    );
  }

  const parsedArticles = [];
  const idToFile = new Map();

  for (const fileName of mdFiles) {
    const fileLabel = `content/articles/${fileName}`;
    const fullPath = path.join(ARTICLES_DIR, fileName);
    const raw = fs.readFileSync(fullPath, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

    if (!raw.startsWith('---\n')) {
      addError(fileLabel, 'frontmatter', 'File must begin with "---" YAML frontmatter.');
      continue;
    }

    const closingIndex = raw.indexOf('\n---\n', 4);
    if (closingIndex === -1) {
      addError(fileLabel, 'frontmatter', 'Missing closing "---" delimiter for frontmatter.');
      continue;
    }

    const fmText = raw.slice(4, closingIndex);
    const bodyText = raw.slice(closingIndex + 5);
    const bodyStartLine = fmText.split('\n').length + 3;

    const fm = parseFrontmatter(fmText, fileLabel);
    const blocks = parseBody(bodyText, fileLabel, bodyStartLine);

    // Security scan across body and frontmatter text fields
    validateSafeText(bodyText, fileLabel, 'body');
    for (const [k, v] of Object.entries(fm)) {
      if (k === 'image') continue; // validated strictly by validateAndResolveLocalImage
      if (typeof v === 'string') {
        validateSafeText(v, fileLabel, k);
      } else if (Array.isArray(v)) {
        v.forEach((item, idx) => {
          if (typeof item === 'string') {
            validateSafeText(item, fileLabel, `${k}[${idx}]`);
          } else if (item && typeof item === 'object') {
            for (const [subK, subV] of Object.entries(item)) {
              if (typeof subV === 'string') {
                validateSafeText(subV, fileLabel, `${k}[${idx}].${subK}`);
              }
            }
          }
        });
      }
    }

    const requiredStrings = [
      'id',
      'title',
      'subtitle',
      'categoryId',
      'author',
      'authorRole',
      'difficulty',
      'publishedDate',
      'updatedDate',
      'imageAlt',
    ];
    for (const field of requiredStrings) {
      if (typeof fm[field] !== 'string' || !fm[field].trim()) {
        addError(fileLabel, field, `Required string field "${field}" is missing or empty.`);
      }
    }

    if (typeof fm.id === 'string' && fm.id.trim()) {
      const expectedFile = `${fm.id}.md`;
      if (!SLUG_REGEX.test(fm.id)) {
        addError(
          fileLabel,
          'id',
          `Invalid id "${fm.id}". Use lowercase English letters, digits, and hyphens only.`
        );
      }
      if (fileName !== expectedFile) {
        addError(
          fileLabel,
          'filename',
          `Filename "${fileName}" must match article id ("${expectedFile}").`
        );
      }
      if (idToFile.has(fm.id)) {
        addError(
          fileLabel,
          'id',
          `Duplicate article id "${fm.id}" (already defined in ${idToFile.get(fm.id)}).`
        );
      } else {
        idToFile.set(fm.id, fileLabel);
      }
    }

    if (typeof fm.categoryId === 'string' && !categoryIds.has(fm.categoryId)) {
      addError(
        fileLabel,
        'categoryId',
        `Unknown categoryId "${fm.categoryId}". Allowed: ${[...categoryIds].join(', ')}`
      );
    }

    if (typeof fm.difficulty === 'string' && !VALID_DIFFICULTIES.has(fm.difficulty)) {
      addError(
        fileLabel,
        'difficulty',
        `Invalid difficulty "${fm.difficulty}". Allowed: beginner, intermediate, advanced.`
      );
    }

    if (
      typeof fm.readTimeMin !== 'number' ||
      !Number.isInteger(fm.readTimeMin) ||
      fm.readTimeMin <= 0
    ) {
      addError(fileLabel, 'readTimeMin', 'Field "readTimeMin" must be a positive integer.');
    }

    if (!Array.isArray(fm.tags) || fm.tags.length === 0) {
      addError(fileLabel, 'tags', 'Field "tags" must be a non-empty list.');
    }

    if (!Array.isArray(fm.references) || fm.references.length === 0) {
      addError(fileLabel, 'references', 'Field "references" must be a non-empty list.');
    } else {
      fm.references.forEach((ref, idx) => {
        if (!ref || typeof ref !== 'object') {
          addError(fileLabel, `references[${idx}]`, 'Reference must be an object with title, author, year, source.');
          return;
        }
        for (const rf of ['title', 'author', 'year', 'source']) {
          if (ref[rf] === undefined || String(ref[rf]).trim() === '') {
            addError(fileLabel, `references[${idx}].${rf}`, `Missing required reference field "${rf}".`);
          }
        }
      });
    }

    if (fm.relatedIds !== undefined && !Array.isArray(fm.relatedIds)) {
      addError(fileLabel, 'relatedIds', 'Field "relatedIds" must be a list of article IDs.');
    }

    if (blocks.length === 0) {
      addError(fileLabel, 'body', 'Article body must contain at least one content block.');
    }

    const imageInfo = validateAndResolveLocalImage(fm.image, fileLabel, 'image');

    const articlePayload = {
      id: fm.id,
      title: fm.title,
      subtitle: fm.subtitle,
      categoryId: fm.categoryId,
      author: fm.author,
      authorRole: fm.authorRole,
      difficulty: fm.difficulty,
      readTimeMin: fm.readTimeMin,
      publishedDate: fm.publishedDate,
      updatedDate: fm.updatedDate,
      imageUrl: imageInfo.url,
      imageAlt: fm.imageAlt,
      ...(fm.imageScale === true ? { imageScale: true } : {}),
      ...(fm.isFeatured === true ? { isFeatured: true } : {}),
      ...(fm.isEditorPick === true ? { isEditorPick: true } : {}),
      ...(fm.isRecent === true ? { isRecent: true } : {}),
      tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
      blocks,
      references: Array.isArray(fm.references)
        ? fm.references.map((r) => ({
            title: String(r.title ?? ''),
            author: String(r.author ?? ''),
            year: String(r.year ?? ''),
            source: String(r.source ?? ''),
          }))
        : [],
      relatedIds: Array.isArray(fm.relatedIds) ? fm.relatedIds.map(String) : [],
    };

    // Real estimated offline size in KB (JSON text payload + local image asset bytes)
    const textBytes = Buffer.byteLength(JSON.stringify(articlePayload), 'utf8');
    articlePayload.sizeKb = Math.max(1, Math.ceil((textBytes + imageInfo.bytes) / 1024));

    parsedArticles.push({ article: articlePayload, fileLabel });
  }

  // Cross-article validation: relatedIds & initialCollections
  const validArticleIds = new Set(parsedArticles.map((p) => p.article.id).filter(Boolean));
  for (const { article, fileLabel } of parsedArticles) {
    const seenRelated = new Set();
    for (const relId of article.relatedIds) {
      if (relId === article.id) {
        addError(fileLabel, 'relatedIds', `Article cannot reference itself ("${relId}").`);
      } else if (!validArticleIds.has(relId)) {
        addError(fileLabel, 'relatedIds', `Referenced article "${relId}" does not exist.`);
      } else if (seenRelated.has(relId)) {
        addError(fileLabel, 'relatedIds', `Duplicate relatedId "${relId}".`);
      }
      seenRelated.add(relId);
    }
  }

  for (const col of topicsData.initialCollections ?? []) {
    for (const aid of col.articleIds ?? []) {
      if (!validArticleIds.has(aid)) {
        addError(
          'content/topics.json',
          `initialCollections.${col.id}`,
          `Referenced article "${aid}" does not exist.`
        );
      }
    }
  }

  if (warnings.length > 0) {
    console.warn('\nFARADID content warnings:\n');
    for (const warn of warnings) {
      console.warn(warn);
    }
    console.warn('');
  }

  if (errors.length > 0) {
    console.error('\nFARADID content validation failed:\n');
    for (const err of errors) {
      console.error(err);
    }
    console.error(`\nFound ${errors.length} error(s). Fix the files above and try again.\n`);
    process.exit(1);
  }

  // Deterministic editorial sort: featured first, then editor picks, then recent, then id
  const articles = parsedArticles
    .map((p) => p.article)
    .sort((a, b) => {
      const rank = (x) =>
        (x.isFeatured ? 0 : 4) + (x.isEditorPick ? 0 : 2) + (x.isRecent ? 0 : 1);
      const diff = rank(a) - rank(b);
      if (diff !== 0) return diff;
      return a.id.localeCompare(b.id);
    });

  // Compute real category article counts
  const counts = new Map();
  for (const art of articles) {
    counts.set(art.categoryId, (counts.get(art.categoryId) ?? 0) + 1);
  }
  const categories = rawCategories.map((cat) => ({
    ...cat,
    articleCount: counts.get(cat.id) ?? 0,
  }));

  const articlesMeta = articles.map(({ blocks: _blocks, references: _refs, ...meta }) => meta);

  const canonicalPayload = JSON.stringify({
    schemaVersion: SCHEMA_VERSION,
    categories,
    articles,
    suggestedTopics: topicsData.suggestedTopics,
    initialCollections: topicsData.initialCollections,
    discoveryAtlasImage: topicsData.discoveryAtlasImage,
  });
  const sha256 = crypto.createHash('sha256').update(canonicalPayload).digest('hex');
  const version = `1.${articles.length}.${sha256.slice(0, 8)}`;

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const manifestPath = path.join(OUT_DIR, 'content-manifest.json');
  let generatedAt = new Date().toISOString();
  if (fs.existsSync(manifestPath)) {
    try {
      const prev = readJson(manifestPath);
      if (prev.sha256 === sha256 && typeof prev.generatedAt === 'string') {
        generatedAt = prev.generatedAt;
      }
    } catch {
      // regenerate timestamp if previous manifest is unreadable
    }
  }

  const totalSizeKb = articles.reduce((sum, a) => sum + a.sizeKb, 0);
  const manifest = {
    schemaVersion: SCHEMA_VERSION,
    version,
    sha256,
    generatedAt,
    articleCount: articles.length,
    categoryCount: categories.length,
    totalSizeKb,
  };

  const contentIndex = {
    manifest,
    discoveryAtlasImage: topicsData.discoveryAtlasImage,
    categories,
    suggestedTopics: topicsData.suggestedTopics,
    initialCollections: topicsData.initialCollections,
    articlesMeta,
  };

  fs.writeFileSync(path.join(OUT_DIR, 'articles.json'), JSON.stringify(articles, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'content-index.json'), JSON.stringify(contentIndex, null, 2) + '\n', 'utf8');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(
    `FARADID content built: ${articles.length} articles across ${categories.length} categories (${totalSizeKb} KB total, sha256:${sha256.slice(0, 12)})`
  );
}

main();
