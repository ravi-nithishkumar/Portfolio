import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');
const indexHtml = fs.readFileSync(path.join(rootDir, 'frontend/index.html'), 'utf8');
const mainJs = fs.readFileSync(path.join(rootDir, 'frontend/js/main.js'), 'utf8');
const terminalJs = fs.readFileSync(path.join(rootDir, 'frontend/js/terminal.js'), 'utf8');
const cmsStore = JSON.parse(fs.readFileSync(path.join(rootDir, 'backend/data/cms_store.json'), 'utf8'));

test('frontend uses semantic HTML5 landmarks and responsive viewport meta', () => {
  for (const tag of ['<header', '<nav', '<main', '<section', '<footer']) {
    assert.ok(indexHtml.includes(tag), `Missing semantic landmark: ${tag}`);
  }
  assert.match(indexHtml, /name="viewport"\s+content="width=device-width,\s*initial-scale=1\.0"/i);
  assert.ok(fs.existsSync(path.join(rootDir, 'frontend/404.html')), 'Missing custom 404.html page');
});

test('portfolio removes arbitrary skill percentages and placeholder employers', () => {
  assert.doesNotMatch(indexHtml, /ApexCloud|Synthetix|Veloce Technologies|Anna University/i);
  assert.doesNotMatch(indexHtml, /skill-bar-fill/);
  assert.doesNotMatch(mainJs, /Years Experience/);
  assert.doesNotMatch(JSON.stringify(cmsStore), /buildai\.ravinithish\.dev/);
});

test('portfolio uses verified contact info, education CGPA, and project case-study fields', () => {
  assert.ok(indexHtml.includes('ravinithishkumar2006@gmail.com'));
  assert.ok(indexHtml.includes('CGPA 8.21'));
  assert.ok(cmsStore.projects.every(p => p.problemStatement && Array.isArray(p.features) && p.contribution));
});

test('interactive terminal, resume download, GitHub username, and GitHub Pages API guards are clean', () => {
  assert.doesNotMatch(terminalJs, /NexStore|ApexCloud|4\+ Years|ravinithishkumar\.dev@gmail\.com/i);
  assert.doesNotMatch(indexHtml, /\/uploads\/1790439641364-780755108\.pdf/);
  assert.doesNotMatch(indexHtml, /ravirio06/);
  assert.doesNotMatch(mainJs, /ravirio06/);
  assert.doesNotMatch(terminalJs, /ravirio06/);
  assert.doesNotMatch(JSON.stringify(cmsStore), /ravirio06/);
  assert.ok(fs.existsSync(path.join(rootDir, 'frontend/assets/resume.pdf')), 'Missing frontend/assets/resume.pdf');
  assert.ok(mainJs.includes('isGitHubPages'), 'Expected GitHub Pages static API guard in main.js');
  assert.ok(cmsStore.projects.every(p => p.architecture), 'Every project should include architecture workflow');
});
