#!/usr/bin/env node
/**
 * Lightweight zero-dependency minifier for SK Group Cargo Logistics CSS & JS assets.
 * Generates .min.css and .min.js alongside readable source files.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>+~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function minifyJs(code) {
  // Tokenizer-based JS comment & whitespace minifier preserving strings and regex literals
  let out = '';
  let i = 0;
  const n = code.length;
  let lastSignificant = '';

  const isIdentChar = (ch) => /[a-zA-Z0-9_$]/.test(ch);

  while (i < n) {
    const ch = code[i];
    const next = code[i + 1];

    // String literals
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      out += ch;
      i++;
      while (i < n) {
        const c = code[i];
        out += c;
        if (c === '\\' && i + 1 < n) {
          out += code[i + 1];
          i += 2;
          continue;
        }
        i++;
        if (c === quote) break;
      }
      lastSignificant = quote;
      continue;
    }

    // Line comment
    if (ch === '/' && next === '/') {
      while (i < n && code[i] !== '\n') i++;
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < n && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i += 2;
      continue;
    }

    // Regex literal heuristic
    if (ch === '/' && '=(:,!&|?{};\n'.includes(lastSignificant || '=')) {
      out += ch;
      i++;
      let inClass = false;
      while (i < n) {
        const c = code[i];
        out += c;
        if (c === '\\' && i + 1 < n) {
          out += code[i + 1];
          i += 2;
          continue;
        }
        if (c === '[') inClass = true;
        else if (c === ']') inClass = false;
        i++;
        if (c === '/' && !inClass) break;
      }
      while (i < n && /[gimsuy]/.test(code[i])) {
        out += code[i++];
      }
      lastSignificant = '/';
      continue;
    }

    // Whitespace
    if (/\s/.test(ch)) {
      let hasNewline = ch === '\n';
      while (i + 1 < n && /\s/.test(code[i + 1])) {
        if (code[i + 1] === '\n') hasNewline = true;
        i++;
      }
      const after = code[i + 1] || '';
      if (isIdentChar(lastSignificant) && isIdentChar(after)) {
        out += ' ';
      } else if (hasNewline && (lastSignificant === ')' || lastSignificant === '}' || isIdentChar(lastSignificant)) && (isIdentChar(after) || after === '(')) {
        // Keep safe newline where ASI could apply
        if (![';', '{', '(', ',', ':', '='].includes(lastSignificant)) {
          out += '\n';
        }
      }
      i++;
      continue;
    }

    out += ch;
    lastSignificant = ch;
    i++;
  }
  return out.trim() + '\n';
}

const cssSrc = path.join(ROOT, 'assets/css/styles.css');
const cssMin = path.join(ROOT, 'assets/css/styles.min.css');
const cssRaw = fs.readFileSync(cssSrc, 'utf8');
const cssOut = minifyCss(cssRaw);
fs.writeFileSync(cssMin, cssOut, 'utf8');
console.log(`Minified styles.css: ${cssRaw.length} -> ${cssOut.length} bytes`);

for (const jsName of ['analytics.js', 'quotation.js', 'main.js']) {
  const src = path.join(ROOT, 'assets/js', jsName);
  const dst = path.join(ROOT, 'assets/js', jsName.replace('.js', '.min.js'));
  const raw = fs.readFileSync(src, 'utf8');
  const min = minifyJs(raw);
  fs.writeFileSync(dst, min, 'utf8');
  console.log(`Minified ${jsName}: ${raw.length} -> ${min.length} bytes`);
}
