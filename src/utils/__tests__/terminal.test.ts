import { getTerminalPromptInfo } from '../terminal';

describe('getTerminalPromptInfo', () => {
  const originalEnv = process.env;
  const originalCwd = process.cwd;

  afterEach(() => {
    process.env = originalEnv;
    process.cwd = originalCwd;
  });

  describe('when cwd is under HOME', () => {
    it('should shorten to ~/subpath when cwd is a subdirectory of HOME', () => {
      process.env = { ...originalEnv, HOME: '/home/user', USER: 'testuser' };
      process.cwd = () => '/home/user/projects/brewmate';

      const info = getTerminalPromptInfo();
      expect(info.dir).toBe('~/projects/brewmate');
    });

    it('should return ~ when cwd equals HOME', () => {
      process.env = { ...originalEnv, HOME: '/home/user', USER: 'testuser' };
      process.cwd = () => '/home/user';

      const info = getTerminalPromptInfo();
      expect(info.dir).toBe('~');
    });
  });

  describe('when cwd is outside HOME', () => {
    it('should return full path when cwd is not under HOME', () => {
      process.env = { ...originalEnv, HOME: '/home/user', USER: 'testuser' };
      process.cwd = () => '/var/log';

      const info = getTerminalPromptInfo();
      expect(info.dir).toBe('/var/log');
    });

    it('should not mis-shorten paths where HOME is a prefix of a longer directory name', () => {
      process.env = { ...originalEnv, HOME: '/home/user', USER: 'testuser' };
      process.cwd = () => '/home/username/projects';

      const info = getTerminalPromptInfo();
      expect(info.dir).toBe('/home/username/projects');
    });
  });
});
