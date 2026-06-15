import * as os from 'os';
import { TerminalPromptInfo } from '../types';

export function getTerminalPromptInfo(): TerminalPromptInfo {
  const username = process.env.USER || 'user';
  const hostname = os.hostname().split('.')[0] || 'localhost';
  const cwd = process.cwd();
  const home = process.env.HOME;
  let dir: string;
  if (home && cwd === home) {
    dir = '~';
  } else if (home && cwd.startsWith(home + '/')) {
    dir = '~' + cwd.slice(home.length);
  } else {
    dir = cwd;
  }

  return { username, hostname, dir };
}
