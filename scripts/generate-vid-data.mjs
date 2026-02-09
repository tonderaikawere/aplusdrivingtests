import fs from 'fs';
import path from 'path';

const projectRoot = path.resolve(process.cwd());
const inputPath = process.argv[2] ? path.resolve(process.argv[2]) : path.join(projectRoot, 'VID_extracted_lines.txt');
const outPath = process.argv[3]
  ? path.resolve(process.argv[3])
  : path.join(projectRoot, 'services', 'vidData.ts');

const lines = fs
  .readFileSync(inputPath, 'utf8')
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l.length > 0)
  .map((l) => l.replace(/&apos;/g, "'"));

const testsImagesDir = path.join(projectRoot, 'assets', 'images', 'tests');
const availableTestImages = new Set(
  fs.existsSync(testsImagesDir) ? fs.readdirSync(testsImagesDir).filter((f) => /\.(png|jpe?g)$/i.test(f)) : []
);

const isHeader = (l) =>
  ['TEST NUMBER', 'QUESTION', 'IMAGE', 'POSSIBLE ANSWERS', 'CORRECT ANSWER'].includes(l.toUpperCase());

const cleanLines = lines.filter((l) => !isHeader(l));

const isTestNumber = (l) => /^\d{1,2}$/.test(l); // doc seems to be 1..16
const isQuestionStart = (l) => l.includes('?') || /:$/.test(l);

const shouldAppendToPreviousOption = (line) => {
  if (!line) return false;
  const first = line[0];
  if (!first) return false;
  if (first === ',' || first === ')' || first === ';') return true;
  if (first === first.toLowerCase()) return true;
  // short continuation fragments (e.g. "on both sides")
  const wordCount = line.split(/\s+/).filter(Boolean).length;
  if (wordCount <= 4) return true;
  return false;
};

const vidQuestions = [];
const vidTests = [];

let i = 0;
let currentTest = null;
let questionIndexInTest = 0;

while (i < cleanLines.length) {
  const l = cleanLines[i];

  if (isTestNumber(l)) {
    const testNum = Number(l);
    currentTest = { testNum, questions: [] };
    vidTests.push(currentTest);
    questionIndexInTest = 0;
    i += 1;
    continue;
  }

  if (!currentTest) {
    // Skip until first test number
    i += 1;
    continue;
  }

  // Parse question text (can wrap across multiple lines). Stop once it looks complete.
  let qText = l;
  i += 1;
  while (i < cleanLines.length) {
    const nl = cleanLines[i];
    if (nl === 'Y' || isTestNumber(nl)) break;
    // Question is usually complete once we have a ? or a trailing :
    if ((qText.includes('?') || /:$/.test(qText)) && !shouldAppendToPreviousOption(nl) && !isQuestionStart(nl)) {
      break;
    }
    // Avoid consuming the next question
    if ((qText.includes('?') || /:$/.test(qText)) && isQuestionStart(nl)) {
      break;
    }
    // If we already have a '?' in qText, likely next is an option
    if (qText.includes('?') && !nl.includes('?') && !/:$/.test(nl)) {
      break;
    }
    qText += ' ' + nl;
    i += 1;
    if (qText.includes('?') || /:$/.test(qText)) {
      // One more line can still be part of the question if it's a wrap
      continue;
    }
  }
  qText = qText.replace(/\s+/g, ' ').trim();

  const options = [];
  let correct = -1;

  for (let optIndex = 0; optIndex < 3; optIndex++) {
    // Skip stray markers
    while (i < cleanLines.length && cleanLines[i] === 'Y') {
      i += 1;
    }
    if (i >= cleanLines.length) break;
    if (isTestNumber(cleanLines[i])) break;
    if (isQuestionStart(cleanLines[i]) && options.length > 0) break;

    let opt = cleanLines[i];
    i += 1;

    while (i < cleanLines.length) {
      const nl = cleanLines[i];
      if (nl === 'Y' || isTestNumber(nl)) break;
      if (isQuestionStart(nl) && options.length >= 2) break;
      if (!shouldAppendToPreviousOption(nl)) break;
      opt += ' ' + nl;
      i += 1;
    }

    options.push(opt.replace(/\s+/g, ' ').trim());

    if (cleanLines[i] === 'Y') {
      correct = optIndex;
      i += 1;
    }
  }

  if (options.length >= 2) {
    if (correct < 0) correct = 0;
    questionIndexInTest += 1;

    const baseNameJpg = `test${currentTest.testNum}-q${questionIndexInTest}.jpg`;
    const baseNamePng = `test${currentTest.testNum}-q${questionIndexInTest}.png`;
    const imageFile = availableTestImages.has(baseNameJpg)
      ? baseNameJpg
      : availableTestImages.has(baseNamePng)
        ? baseNamePng
        : null;

    const q = {
      id: `vid-${currentTest.testNum}-${questionIndexInTest}`,
      question_text: qText,
      options,
      correct_answer: correct,
      category: 'vid_questions',
      difficulty: 'medium',
      image_url: imageFile ? `asset://tests/${imageFile}` : undefined,
    };

    vidQuestions.push(q);
    currentTest.questions.push(q.id);
  }
}

const testsOut = vidTests.map((t) => ({
  id: `vid-test-${t.testNum}`,
  title: `VID Test ${t.testNum}`,
  description: 'Imported from VID.docx',
  category: 'vid_questions',
  questionIds: t.questions,
  time_limit: 15,
  passing_score: 88,
}));

const ts = `import { Question, Test } from '@/types';\n\nexport const vidQuestions: Question[] = ${JSON.stringify(vidQuestions, null, 2)} as any;\n\nexport const vidTests: (Omit<Test, 'questions'> & { questionIds: string[] })[] = ${JSON.stringify(testsOut, null, 2)} as any;\n`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, ts, 'utf8');
console.log(`Wrote ${vidQuestions.length} questions and ${testsOut.length} tests to ${outPath}`);
