#!/usr/bin/env node
// Trigger eval: does Claude Code load the right exact-* skill for each query in trigger-queries.json?
// Needs the plugin installed (claude plugin install exact@exact-skills) and `claude` on PATH.
//   node evals/run-trigger.mjs [--runs 1] [--jobs 4] [--cwd <dir>] [--model <id>] [--out results.json]
// Each run is `claude -p` (prompt on stdin) in stream-json mode, watched for up to 6 tool calls. A run "triggers"
// a skill when one of them is the Skill tool naming an exact-* skill (or a Read of an exact-* SKILL.md).
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : def;
};
const runs = Number(arg('runs', 1));
const jobs = Number(arg('jobs', 4));
const model = arg('model', '');
const cwd = arg('cwd', join(tmpdir(), 'exact-trigger-cwd'));
const out = arg('out', join(here, 'trigger-results.json'));
mkdirSync(cwd, { recursive: true });
const queries = JSON.parse(readFileSync(join(here, 'trigger-queries.json'), 'utf8'));

function once(query) {
  return new Promise((resolve) => {
    const args = ['-p', '--output-format', 'stream-json', '--verbose', '--max-turns', '6'];
    if (model) args.push('--model', model);
    const env = { ...process.env };
    delete env.CLAUDECODE;
    const child = spawn('claude', args, { cwd, env, shell: process.platform === 'win32' });
    child.stdin.end(query); // the prompt goes in on stdin, so no shell ever splits it
    const tools = [];
    let buf = '';
    let done = false;
    const finish = (result) => {
      if (done) return;
      done = true;
      try { child.kill(); } catch {}
      resolve(result);
    };
    const timer = setTimeout(() => finish({ skill: null, firstTool: null, timeout: true }), 180000);
    child.stdout.on('data', (d) => {
      buf += d;
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl);
        buf = buf.slice(nl + 1);
        let ev;
        try { ev = JSON.parse(line); } catch { continue; }
        if (ev.type === 'assistant') {
          for (const c of ev.message?.content || []) {
            if (c.type !== 'tool_use') continue;
            const input = c.input || {};
            let skill = null;
            if (c.name === 'Skill') skill = String(input.skill || input.command || input.name || '');
            if (c.name === 'Read' && /exact-[a-z-]+[\\/]SKILL\.md$/i.test(String(input.file_path || ''))) {
              skill = String(input.file_path).match(/(exact-[a-z-]+)[\\/]SKILL\.md$/i)[1];
            }
            tools.push(c.name);
            if (skill && /exact-/.test(skill)) { clearTimeout(timer); return finish({ skill, firstTool: tools[0], tools, timeout: false }); }
            if (skill) tools[tools.length - 1] = `Skill(${skill})`;
            if (tools.length >= 6) { clearTimeout(timer); return finish({ skill: null, firstTool: tools[0], tools, timeout: false }); }
          }
        }
        if (ev.type === 'result') {
          clearTimeout(timer);
          return finish({ skill: null, firstTool: tools[0] || null, tools, timeout: false });
        }
      }
    });
    child.on('exit', () => { clearTimeout(timer); finish({ skill: null, firstTool: null, timeout: false }); });
  });
}

const tasks = [];
for (const q of queries) for (let r = 0; r < runs; r++) tasks.push(q);
const results = [];
let next = 0;
async function worker() {
  while (next < tasks.length) {
    const q = tasks[next++];
    const r = await once(q.query);
    const name = (r.skill || '').replace(/^exact:/, '');
    const exactLoaded = /^exact-/.test(name);
    const pass = q.should_trigger ? name === q.skill || (exactLoaded && name === 'exact-overview') : !exactLoaded;
    results.push({ ...q, loaded: r.skill, tools: r.tools, timeout: r.timeout, exactLoaded, pass });
    console.log(`${pass ? 'PASS' : 'FAIL'}  want=${q.should_trigger ? q.skill : 'none'}  got=${r.skill || '-'}  ${q.query.slice(0, 70)}`);
  }
}
await Promise.all(Array.from({ length: jobs }, worker));
const pos = results.filter((r) => r.should_trigger);
const neg = results.filter((r) => !r.should_trigger);
const summary = {
  runs: results.length,
  pass: results.filter((r) => r.pass).length,
  positives: { n: pos.length, expectedSkill: pos.filter((r) => r.loaded && r.loaded.replace(/^exact:/, '') === r.skill).length, anyExact: pos.filter((r) => r.exactLoaded).length },
  negatives: { n: neg.length, correctlyNone: neg.filter((r) => !r.exactLoaded).length },
};
writeFileSync(out, JSON.stringify({ summary, results }, null, 2) + '\n');
console.log(JSON.stringify(summary));
