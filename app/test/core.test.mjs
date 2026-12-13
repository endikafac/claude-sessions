import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { summarize, handoffOwner, scan } from '../lib/scan.mjs';
import { listLive } from '../lib/live.mjs';
import { readHead, listRecent } from '../lib/recent.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'cs-'));
const ID = '11111111-2222-3333-4444-555555555555';

test('should_skip_metadata_and_use_first_real_line_when_summarizing', () => {
  assert.equal(summarize('# Last Session Context\n**Date**: 2026-12-11\n**Branch**: main\n\nFixed the login bug'), 'Fixed the login bug');
  assert.equal(summarize('# Only a title'), 'Only a title');
  assert.equal(summarize('x'.repeat(200)).length, 110);
});

test('should_read_owner_from_handoff_header', () => {
  assert.equal(handoffOwner('<!-- dir: C:\\a\\b -->\nbody'), 'C:\\a\\b');
  assert.equal(handoffOwner('no header'), null);
});

test('should_merge_last_session_and_handoff_keeping_the_newest_per_folder', () => {
  const home = tmp(), proj = join(home, 'proj'), cfg = join(home, 'claude');
  mkdirSync(proj, { recursive: true }); mkdirSync(join(cfg, 'handoffs'), { recursive: true });
  writeFileSync(join(proj, 'LAST_SESSION.md'), 'old note');
  utimesSync(join(proj, 'LAST_SESSION.md'), new Date(Date.now() - 86400000), new Date(Date.now() - 86400000));
  writeFileSync(join(cfg, 'handoffs', 'p.md'), `<!-- dir: ${proj} -->\n## Done\n- new handoff`);
  writeFileSync(join(cfg, 'handoffs', 'gone.md'), '<!-- dir: /does/not/exist -->\nx');
  const { sessions } = scan({ roots: [home, join(home, 'missing')] }, { CLAUDE_CONFIG_DIR: cfg });
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].source, 'handoff');
  assert.equal(sessions[0].resumen, 'new handoff');
});

test('should_skip_excluded_and_hidden_folders', () => {
  const home = tmp(), cfg = join(home, 'c');
  for (const d of ['keep', '.stryker-tmp/x', 'backup/y']) { mkdirSync(join(home, d), { recursive: true }); writeFileSync(join(home, d, 'LAST_SESSION.md'), 'n'); }
  const { sessions } = scan({ roots: [home], exclude: ['backup'] }, { CLAUDE_CONFIG_DIR: cfg });
  assert.deepEqual(sessions.map((s) => s.proj), ['keep']);
});

test('should_list_only_live_processes_when_session_files_are_stale', () => {
  const cfg = tmp(); mkdirSync(join(cfg, 'sessions'));
  writeFileSync(join(cfg, 'sessions', '1.json'), JSON.stringify({ pid: 111, sessionId: ID, cwd: '/w/a', startedAt: 1, status: 'busy' }));
  writeFileSync(join(cfg, 'sessions', '2.json'), JSON.stringify({ pid: 222, sessionId: 'x', cwd: '/w/b' }));
  writeFileSync(join(cfg, 'sessions', '3.json'), JSON.stringify({ pid: 333, sessionId: 'y', cwd: '/w/c' }));
  writeFileSync(join(cfg, 'sessions', '4.json'), '{broken');
  const nameOf = (pid) => ({ 111: 'node.exe', 222: null, 333: 'chrome.exe' }[pid] ?? null);   // 222 dead, 333 reused pid
  const live = listLive({ CLAUDE_CONFIG_DIR: cfg }, nameOf);
  assert.deepEqual(live.map((l) => l.pid), [111]);
  assert.equal(live[0].status, 'busy');
});

test('should_extract_last_prompt_and_skip_system_noise_when_reading_transcript', () => {
  const t = [
    JSON.stringify({ type: 'user', message: { content: 'fix the build' }, cwd: '/w/a' }),
    JSON.stringify({ type: 'user', message: { content: 'Caveat: ignore me' } }),
    JSON.stringify({ type: 'user', message: { content: [{ type: 'text', text: 'now add tests' }] } }),
    '{"cut":',
  ].join('\n');
  assert.deepEqual(readHead(t), { cwd: '/w/a', title: 'fix the build' });
  assert.equal(readHead(t, true).title, 'now add tests');
});

test('should_mark_conversations_interrupted_when_a_session_file_is_left_behind', () => {
  const cfg = tmp(), w = tmp();
  mkdirSync(join(cfg, 'sessions')); mkdirSync(join(cfg, 'projects', 'p'), { recursive: true });
  writeFileSync(join(cfg, 'projects', 'p', `${ID}.jsonl`), JSON.stringify({ type: 'user', message: { content: 'hello there' }, cwd: w }) + '\n');
  writeFileSync(join(cfg, 'sessions', '9.json'), JSON.stringify({ pid: 9, sessionId: ID, cwd: w, name: 'My task' }));
  const r = listRecent({ env: { CLAUDE_CONFIG_DIR: cfg } });
  assert.equal(r.length, 1); assert.equal(r[0].interrupted, true); assert.equal(r[0].sessionId, ID);
  assert.equal(listRecent({ env: { CLAUDE_CONFIG_DIR: cfg }, liveIds: new Set([ID]) }).length, 0);
});
