import { getTerminalPromptInfo } from '../terminal';

describe('getTerminalPromptInfo', () => {
  const originalCwd = process.cwd;
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.cwd = originalCwd;
    process.env = { ...originalEnv };
  });

  it('should return username, hostname, and dir', () => {
    process.env.USER = 'testuser';
    process.env.HOME = '/home/testuser';
    process.cwd = () => '/home/testuser';

    const info = getTerminalPromptInfo();

    expect(info.username).toBe('testuser');
    expect(info.hostname).toBeTruthy();
    expect(info.dir).toBe('~');
  });

  describe('tilde shortening when cwd is under HOME', () => {
    it('should show ~ when cwd equals HOME', () => {
      process.env.HOME = '/home/alice';
      process.cwd = () => '/home/alice';

      const { dir } = getTerminalPromptInfo();
      expect(dir).toBe('~');
    });

    it('should show ~/subpath when cwd is a subdirectory of HOME', () => {
      process.env.HOME = '/home/alice';
      process.cwd = () => '/home/alice/projects/brewmate';

      const { dir } = getTerminalPromptInfo();
      expect(dir).toBe('~/projects/brewmate');
    });

    it('should show ~/deep/nested/path for deeply nested cwd under HOME', () => {
      process.env.HOME = '/Users/bob';
      process.cwd = () => '/Users/bob/dev/foo/bar/baz';

      const { dir } = getTerminalPromptInfo();
      expect(dir).toBe('~/dev/foo/bar/baz');
    });
  });

  describe('no tilde shortening when cwd is outside HOME', () => {
    it('should show full path when cwd is not under HOME', () => {
      process.env.HOME = '/home/alice';
      process.cwd = () => '/opt/projects/brewmate';

      const { dir } = getTerminalPromptInfo();
      expect(dir).toBe('/opt/projects/brewmate');
    });

    it('should not shorten when HOME is a prefix of cwd but not a path ancestor', () => {
      // HOME=/home/bob, cwd=/home/bobby/project — "/home/bob" is a string prefix
      // but NOT a proper path prefix, so no tilde replacement should happen.
      process.env.HOME = '/home/bob';
      process.cwd = () => '/home/bobby/project';

      const { dir } = getTerminalPromptInfo();
      expect(dir).toBe('/home/bobby/project');
    });

    it('should show full path when HOME is unset', () => {
      delete process.env.HOME;
      process.cwd = () => '/tmp/work';

      const { dir } = getTerminalPromptInfo();
      expect(dir).toBe('/tmp/work');
    });
  });
});
