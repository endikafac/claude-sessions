// config.json: { roots: [...], exclude: [...] }   (the old single "root" form is still read)
// prefs.json:  { lang, openMode, theme }          (UI preferences)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { dataDir } from './paths.mjs';

function readJson(file) {
  try { return JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, '')); } catch { return {}; }
}

export function loadConfig(dir = dataDir()) {
  const c = readJson(join(dir, 'config.json'));
  const roots = Array.isArray(c.roots) ? c.roots : c.root ? [c.root] : [];
  const env = process.env.CLAUDE_SESSIONS_ROOT;
  const list = env ? env.split(process.platform === 'win32' ? ';' : ':') : roots;
  // No default root: conversations come from ~/.claude, so nothing walks the disk unless the user lists folders.
  return {
    roots: list.map((r) => String(r).trim()).filter(Boolean),
    exclude: Array.isArray(c.exclude) ? c.exclude.map(String) : [],
  };
}

const DEFAULT_PREFS = { lang: 'auto', openMode: 'resume', theme: 'auto' };
const LANGS = ['auto', 'en', 'es', 'eu', 'fr', 'gl', 'ca', 'it', 'pt', 'pt-BR'];
const MODES = ['resume', 'pick', 'new', 'ctx'];
const THEMES = ['auto', 'light', 'dark'];

export function loadPrefs(dir = dataDir()) {
  const p = readJson(join(dir, 'prefs.json'));
  return {
    lang: LANGS.includes(p.lang) ? p.lang : DEFAULT_PREFS.lang,
    openMode: MODES.includes(p.openMode) ? p.openMode : DEFAULT_PREFS.openMode,
    theme: THEMES.includes(p.theme) ? p.theme : DEFAULT_PREFS.theme,
  };
}

export function savePrefs(patch, dir = dataDir()) {
  const next = { ...loadPrefs(dir) };
  if (LANGS.includes(patch?.lang)) next.lang = patch.lang;
  if (MODES.includes(patch?.openMode)) next.openMode = patch.openMode;
  if (THEMES.includes(patch?.theme)) next.theme = patch.theme;
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'prefs.json'), JSON.stringify(next, null, 2));
  return next;
}
