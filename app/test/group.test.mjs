import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupProjects } from '../lib/group.mjs';

const conv = (dir, ts, extra = {}) => ({ sessionId: 's' + ts, dir, title: 't' + ts, ts, interrupted: false, ...extra });

test('should_merge_live_conversations_and_handoff_of_the_same_path_into_one_project', () => {
  const g = groupProjects({
    sessions: [{ dir: 'C:\\Work\\App', last: 'x', source: 'handoff', resumen: 'r', ts: 5 }],
    live: [{ dir: 'c:/work/app/', pid: 1, updatedTs: 9, status: 'busy' }],
    recent: [conv('C:\\work\\app', 3), conv('C:\\work\\app', 7, { interrupted: true })],
  });
  assert.equal(g.length, 1);
  assert.equal(g[0].live.length, 1); assert.equal(g[0].interrupted, 1);
  assert.deepEqual(g[0].conversations.map((c) => c.ts), [7, 3]);   // newest first
  assert.equal(g[0].ts, 9); assert.equal(g[0].handoff.resumen, 'r');
});

test('should_put_projects_with_an_open_session_first_then_newest', () => {
  const g = groupProjects({
    sessions: [], live: [{ dir: '/a', pid: 1, updatedTs: 1 }],
    recent: [conv('/b', 100), conv('/c', 50)],
  });
  assert.deepEqual(g.map((p) => p.proj), ['a', 'b', 'c']);
});

test('should_handle_empty_input', () => { assert.deepEqual(groupProjects({}), []); });
