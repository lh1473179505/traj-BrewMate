import { SoftwareManager } from '../SoftwareManager';
import type { Software } from '../../types/software';

/**
 * Helper: build a minimal software record for seeding.
 */
function makeRecord(name: string, category = 'dev'): Omit<Software, 'id' | 'installedAt' | 'updatedAt'> {
  return {
    name,
    version: '1.0.0',
    description: `${name} description`,
    category,
    tags: [],
    license: 'MIT',
    homepage: `https://${name}.example.com`,
    downloadUrl: `https://${name}.example.com/dl`,
    installPath: `/opt/${name}`,
    status: 'installed',
  };
}

describe('SoftwareManager.query – pagination clamp', () => {
  let mgr: SoftwareManager;

  /** Clear the internal map so each test starts from a known state. */
  function clearStore(): void {
    (mgr as any).softwareMap.clear();
  }

  /** Seed N records with deterministic names (a, b, c, …). */
  async function seed(names: string[]): Promise<void> {
    for (const n of names) {
      await mgr.add(makeRecord(n));
    }
  }

  beforeEach(async () => {
    mgr = SoftwareManager.getInstance();
    clearStore();
  });

  // ── Negative offset ───────────────────────────────────────────────────────

  it('treats negative offset as 0 (returns all records)', async () => {
    await seed(['a', 'b', 'c', 'd', 'e']);

    const results = await mgr.query({ offset: -1 });
    expect(results).toHaveLength(5);
  });

  it('treats large negative offset as 0', async () => {
    await seed(['x', 'y']);

    const results = await mgr.query({ offset: -100 });
    expect(results).toHaveLength(2);
  });

  // ── Negative limit ────────────────────────────────────────────────────────

  it('treats negative limit as 0 (returns empty array)', async () => {
    await seed(['a', 'b', 'c']);

    const results = await mgr.query({ limit: -1 });
    expect(results).toHaveLength(0);
  });

  it('treats large negative limit as 0', async () => {
    await seed(['a', 'b', 'c']);

    const results = await mgr.query({ limit: -999 });
    expect(results).toHaveLength(0);
  });

  // ── limit = 0 ─────────────────────────────────────────────────────────────

  it('limit 0 returns empty array', async () => {
    await seed(['a', 'b', 'c']);

    const results = await mgr.query({ limit: 0 });
    expect(results).toHaveLength(0);
  });

  // ── Both negative ─────────────────────────────────────────────────────────

  it('both offset and limit negative → empty array', async () => {
    await seed(['a', 'b', 'c']);

    const results = await mgr.query({ offset: -5, limit: -3 });
    expect(results).toHaveLength(0);
  });

  // ── Normal (non-negative) pagination stays intact ─────────────────────────

  it('normal offset + limit works correctly', async () => {
    await seed(['a', 'b', 'c', 'd', 'e']);

    const page = await mgr.query({
      sortBy: 'name',
      sortOrder: 'asc',
      offset: 1,
      limit: 3,
    });

    expect(page).toHaveLength(3);
    expect(page.map((s) => s.name)).toEqual(['b', 'c', 'd']);
  });

  it('offset beyond data returns empty array', async () => {
    await seed(['a', 'b']);

    const results = await mgr.query({ offset: 10 });
    expect(results).toHaveLength(0);
  });

  it('limit larger than remaining data returns what is available', async () => {
    await seed(['a', 'b', 'c']);

    const results = await mgr.query({ offset: 2, limit: 100 });
    expect(results).toHaveLength(1);
  });

  it('no pagination params returns all records', async () => {
    await seed(['a', 'b', 'c']);

    const results = await mgr.query();
    expect(results).toHaveLength(3);
  });

  // ── Filtering + sorting still work with clamped pagination ────────────────

  it('category filter combined with negative offset still clamps', async () => {
    await seed(['a', 'b']);
    await mgr.add(makeRecord('c', 'design'));

    const results = await mgr.query({ category: 'dev', offset: -1 });
    expect(results).toHaveLength(2);
  });

  it('sort + negative limit returns empty (limit clamped to 0)', async () => {
    await seed(['c', 'a', 'b']);

    const results = await mgr.query({ sortBy: 'name', sortOrder: 'asc', limit: -1 });
    expect(results).toHaveLength(0);
  });
});
