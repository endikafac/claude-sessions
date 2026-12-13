// Where things live, per platform. Windows keeps %LOCALAPPDATA%\claude-sessions so an
// existing install (config.json) is picked up unchanged.
import { homedir, platform } from 'node:os';
import { join } from 'node:path';

export const IS_WIN = platform() === 'win32';
export const IS_MAC = platform() === 'darwin';

export function claudeDir(env = process.env) {
  return env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');
}

export function dataDir(env = process.env) {
  if (env.CLAUDE_SESSIONS_HOME) return env.CLAUDE_SESSIONS_HOME;
  if (IS_WIN) return join(env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'claude-sessions');
  if (IS_MAC) return join(homedir(), 'Library', 'Application Support', 'claude-sessions');
  return join(env.XDG_DATA_HOME || join(homedir(), '.local', 'share'), 'claude-sessions');
}
