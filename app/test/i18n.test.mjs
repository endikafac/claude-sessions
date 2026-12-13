import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { I18N, pickLang } from '../ui/i18n.js';
import { loadPrefs, savePrefs, loadConfig } from '../lib/config.mjs';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const LANGS = ['en', 'es', 'eu', 'fr', 'gl', 'ca', 'it', 'pt', 'pt-BR'];
const shape = (v) => (typeof v === 'function' ? 'fn' : typeof v === 'object' ? JSON.stringify(Object.keys(v).sort()) : typeof v);

test('should_have_the_same_keys_and_types_in_every_language', () => {
  assert.deepEqual(Object.keys(I18N).sort(), [...LANGS].sort());
  for (const l of LANGS) {
    assert.deepEqual(Object.keys(I18N[l]).sort(), Object.keys(I18N.en).sort(), `keys of ${l}`);
    for (const k of Object.keys(I18N.en)) assert.equal(shape(I18N[l][k]), shape(I18N.en[k]), `${l}.${k}`);
  }
});

test('should_render_plural_functions_without_undefined_in_every_language', () => {
  for (const l of LANGS) {
    const t = I18N[l];
    for (const n of [1, 3]) for (const out of [t.open_n(n), t.int_n(n), t.more(n), t.timeline_more(n), t.reopen_all(n), t.reopen_confirm(n), t.ago.m(n), t.ago.h(n), t.ago.d(n)]) {
      assert.match(out, new RegExp(String(n)), `${l}: ${out}`); assert.doesNotMatch(out, /undefined|NaN/);
    }
  }
});

test('should_use_every_data_i18n_key_used_by_the_html', () => {
  const html = readFileSync(new URL('../ui/index.html', import.meta.url), 'utf8');
  for (const m of html.matchAll(/data-i18n(?:-ph|-title)?="([^"]+)"/g)) assert.ok(m[1] in I18N.en, `missing key ${m[1]}`);
});

test('should_pick_the_closest_language', () => {
  assert.equal(pickLang('auto', ['pt-BR', 'en']), 'pt-BR');
  assert.equal(pickLang('auto', ['pt-PT']), 'pt');
  assert.equal(pickLang('auto', ['ca-ES']), 'ca');
  assert.equal(pickLang('auto', ['es-MX']), 'es');
  assert.equal(pickLang('auto', ['ja-JP']), 'en');
  assert.equal(pickLang('eu', ['es']), 'eu');
  assert.equal(pickLang('xx', ['fr-FR']), 'fr');
});

test('should_accept_all_languages_in_prefs_and_scan_no_folder_by_default', () => {
  const d = mkdtempSync(join(tmpdir(), 'cs-cfg-'));
  for (const l of LANGS) assert.equal(savePrefs({ lang: l }, d).lang, l);
  assert.equal(savePrefs({ lang: 'zz' }, d).lang, LANGS.at(-1));   // invalid value is ignored
  assert.equal(loadPrefs(d).openMode, 'resume');
  delete process.env.CLAUDE_SESSIONS_ROOT;
  assert.deepEqual(loadConfig(d).roots, []);
});
