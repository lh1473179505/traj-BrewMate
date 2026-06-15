import * as os from 'os';
import { TerminalPromptInfo } from '../types';

export function getTerminalPromptInfo(): TerminalPromptInfo {
  const username = process.env.USER || 'user';
  const hostname = os.hostname().split('.')[0] || 'localhost';
  const cwd = process.cwd();
  const HOME = process.env.HOME;

  let dir: string;
  if (HOME) {
    if (cwd === HOME) {
      dir = '~';
    } else if (cwd.startsWith(HOME + '/')) {
      dir = '~' + cwd.slice(HOME.length);
    } else {
      dir = cwd;
    }
  } else {
    dir = cwd;
  }

  return { username, hostname, dir };
}
