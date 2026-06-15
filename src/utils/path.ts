/**
 * Utility functions for PATH environment variable management
 * Specifically handles brew installation paths on macOS
 */

/**
 * Gets environment variables with brew installation paths added to PATH
 * Common brew installation locations on macOS:
 * - /opt/homebrew/bin (Apple Silicon/M1/M2)
 * - /usr/local/bin (Intel Mac)
 * - /opt/homebrew/sbin (Apple Silicon sbin)
 * - /usr/local/sbin (Intel Mac sbin)
 * - /home/linuxbrew/.linuxbrew/bin (Linux)
 *
 * @returns Process environment with brew paths prepended to PATH
 */
export function getEnvWithBrewPath(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  const currentPath = env.PATH || '';

  // Common brew installation locations on macOS
  const brewPaths = [
    '/opt/homebrew/bin', // Apple Silicon (M1/M2)
    '/usr/local/bin', // Intel Mac
    '/opt/homebrew/sbin', // Apple Silicon sbin
    '/usr/local/sbin', // Intel Mac sbin
    '/home/linuxbrew/.linuxbrew/bin', // Linux (if applicable)
  ];

  // Normalize a path segment: strip trailing slashes (keep bare '/' intact)
  const normalize = (p: string): string =>
    p.length > 1 ? p.replace(/\/+$/, '') : p;

  // Split current PATH, drop empty segments, normalize, and deduplicate
  const seen = new Set<string>();
  const pathArray: string[] = [];
  for (const raw of currentPath.split(':')) {
    if (raw === '') continue;
    const seg = normalize(raw);
    if (seg === '' || seen.has(seg)) continue;
    seen.add(seg);
    pathArray.push(seg);
  }

  // Prepend brew paths in order, skipping those already present
  // Iterate in reverse to maintain priority order (first in array should be first in PATH)
  const newPathArray = [...pathArray];
  for (let i = brewPaths.length - 1; i >= 0; i--) {
    const brewPath = brewPaths[i];
    if (!seen.has(brewPath)) {
      newPathArray.unshift(brewPath);
      seen.add(brewPath);
    }
  }

  env.PATH = newPathArray.join(':');
  return env;
}
