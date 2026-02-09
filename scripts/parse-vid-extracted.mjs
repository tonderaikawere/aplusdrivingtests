import fs from 'fs';

const inputPath = process.argv[2] || 'VID_extracted.txt';
const outPath = process.argv[3] || 'VID_parsed.json';

const raw = fs.readFileSync(inputPath, 'utf8')
  .replace(/&apos;/g, "'")
  .replace(/\s+/g, ' ')
  .trim();

// Drop header if present
let text = raw;
const headerIdx = text.toUpperCase().indexOf('CORRECT ANSWER');
if (headerIdx >= 0) {
  text = text.slice(headerIdx + 'CORRECT ANSWER'.length).trim();
}

// Split into question blocks by detecting " <number> " boundaries.
// Heuristic: question numbers are 1..300 and preceded by a space or start.
const blocks = text.split(/(?=\s|^)(?:(?<=^)|(?<=\s))(\d{1,3})\s+/).filter(Boolean);
// blocks becomes [num, rest, num, rest, ...] if split captured groups

const questions = [];
for (let i = 0; i < blocks.length - 1; i += 2) {
  const qNum = blocks[i];
  let body = blocks[i + 1];
  if (!qNum || !body) continue;

  // End at next block boundary is handled by split.
  body = body.trim();

  // Determine question end marker
  const qEnd = Math.max(body.indexOf('?'), body.indexOf(':'));
  if (qEnd < 0) continue;

  const questionText = body.slice(0, qEnd + 1).trim();
  let rest = body.slice(qEnd + 1).trim();

  // Expect 3 options with a single 'Y' token after the correct option.
  // Some questions may have more; we only keep first 3 options reliably.
  const tokens = rest.split(' ').filter(Boolean);

  const options = [];
  let correctIndex = -1;
  let cur = [];
  const flush = () => {
    const s = cur.join(' ').trim();
    if (s) options.push(s);
    cur = [];
  };

  for (let t = 0; t < tokens.length; t++) {
    const tok = tokens[t];

    // Stop if we already got 3 options and have seen Y (best-effort)
    if (options.length >= 3) break;

    if (tok === 'Y') {
      flush();
      if (correctIndex === -1) correctIndex = options.length - 1;
      continue;
    }

    cur.push(tok);
  }
  flush();

  if (options.length < 2) continue;
  if (correctIndex < 0) correctIndex = 0;

  questions.push({
    source_number: Number(qNum),
    question_text: questionText,
    options: options.slice(0, 4),
    correct_answer: correctIndex,
  });
}

fs.writeFileSync(outPath, JSON.stringify({ count: questions.length, questions }, null, 2));
console.log(`Parsed ${questions.length} questions -> ${outPath}`);
