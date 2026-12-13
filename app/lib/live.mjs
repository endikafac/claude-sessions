// Open sessions: ~/.claude/sessions/<pid>.json (written by Claude Code), keeping only entries whose
// process is still alive. A reused PID is filtered by checking the process name.
import { readdirSync, readFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { execFileSync } from 'node:child_process';
import { claudeDir, IS_WIN } from './paths.mjs';

const fmt = (ms) => {
  const d = new Date(ms), z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`;
};

/** Name of the process with this pid, or null if it does not exist. */
export function processName(pid) {
  try {
    if (IS_WIN) {
      const out = execFileSync('tasklist', ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'], { encoding: 'utf8', windowsHide: true, timeout: 5000 });
      const m = out.match(/^"([^"]+)"/);
      return m ? m[1].toLowerCase() : null;
    }
    return execFileSync('ps', ['-p', String(pid), '-o', 'comm='], { encoding: 'utf8', timeout: 5000 }).trim().toLowerCase() || null;
  } catch { return null; }
}

const LOOKS_LIKE_CLAUDE = /(claude|node|bun|deno)/;

export function listLive(env = process.env, nameOf = processName) {
  const dir = join(claudeDir(env), 'sessions');
  let files = [];
  try { files = readdirSync(dir).filter((f) => f.endsWith('.json')); } catch { return []; }
  const out = [];
  for (const f of files) {
    let s;
    try { s = JSON.parse(readFileSync(join(dir, f), 'utf8').replace(/^﻿/, '')); } catch { continue; }
    const pid = Number(s.pid);
    if (!Number.isInteger(pid) || pid <= 0 || !s.cwd) continue;
    const name = nameOf(pid);
    if (!name || !LOOKS_LIKE_CLAUDE.test(name)) continue;
    out.push({
      pid, sessionId: s.sessionId || '', dir: String(s.cwd), proj: basename(String(s.cwd)) || String(s.cwd),
      name: s.name || '', status: s.status || 'idle', kind: s.kind || '',
      started: s.startedAt ? fmt(Number(s.startedAt)) : '', updatedTs: Number(s.updatedAt) || Number(s.startedAt) || 0,
    });
  }
  return out.sort((a, b) => b.updatedTs - a.updatedTs);
}
