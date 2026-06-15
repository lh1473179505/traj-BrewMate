import { SoftwareManager } from '../SoftwareManager';

// Helper: seed N records and return the manager instance
async function seedManager(count: number) {
  const mgr = SoftwareManager.getInstance();
  for (let i = 1; i <= count; i++) {
    await mgr.add({
      name: `pkg-${i}`,
      version: `${i}.0.0`,
      description: `Package ${i}`,
      category: 'cli',
      tags: [],
      license: 'MIT',
      homepage: '',
      downloadUrl: '',
      installPath: `/usr/local/bin/pkg-${i}`,
      status: 'installed',
    });
  }
  return mgr;
}

describe('SoftwareManager.query – pagination clamp', () => {
  let mgr: SoftwareManager;

  beforeEach(() => {
    // Reset the singleton so each test starts with a clean map
    (SoftwareManager as any).instance = undefined;
  });

  // ── negative offset ────────────────────────────────────────────────

  it('clamps negative offset to 0, returning all records', async () => {
    mgr = await seedManager(5);

    const all = await mgr.query();
    const result = await mgr.query({ offset: -1 });

    expect(result).toHaveLength(all.length);
    expect(result).toEqual(all);
  });

  it('clamps a large negative offset to 0', async () => {
    mgr = await seedManager(3);

    const all = await mgr.query();
    const result = await mgr.query({ offset: -100 });

    expect(result).toHaveLength(all.length);
    expect(result).toEqual(all);
  });

  // ── negative limit ─────────────────────────────────────────────────

  it('clamps negative limit to 0, returning an empty array', async () => {
    mgr = await seedManager(5);

    const result = await mgr.query({ limit: -1 });
    expect(result).toEqual([]);
  });

  it('clamps a large negative limit to 0', async () => {
    mgr = await seedManager(3);

    const result = await mgr.query({ limit: -100 });
    expect(result).toEqual([]);
  });

  // ── limit 0 ────────────────────────────────────────────────────────

  it('returns an empty array when limit is 0', async () => {
    mgr = await seedManager(5);

    const result = await mgr.query({ limit: 0 });
    expect(result).toEqual([]);
  });

  // ── combined negative offset + limit ───────────────────────────────

  it('clamps both negative offset and negative limit', async () => {
    mgr = await seedManager(4);

    const result = await mgr.query({ offset: -3, limit: -2 });
    expect(result).toEqual([]);
  });

  // ── positive values still work ─────────────────────────────────────

  it('positive offset and limit paginate correctly', async () => {
    mgr = await seedManager(5);

    const all = await mgr.query();
    const page = await mgr.query({ offset: 1, limit: 2 });

    expect(page).toHaveLength(2);
    expect(page).toEqual(all.slice(1, 3));
  });
});
