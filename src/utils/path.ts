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

  // Split current PATH and filter out empty segments (handles '', '::', leading/trailing ':')
  const pathArray = currentPath.split(':').filter((p) => p !== '');

  // Normalize brew paths already present in PATH by stripping trailing slashes,
  // so '/opt/homebrew/bin/' and '/opt/homebrew/bin' are treated as duplicates.
  const normalizedExisting = new Set(
    pathArray.map((p) => p.replace(/\/+$/, ''))
  );

  // Build the list of brew paths that still need to be prepended
  const missingBrewPaths = brewPaths.filter(
    (bp) => !normalizedExisting.has(bp)
  );

  // Prepend missing brew paths (iterate in reverse + unshift keeps array order)
  const newPathArray = [...pathArray];
  for (let i = missingBrewPaths.length - 1; i >= 0; i--) {
    newPathArray.unshift(missingBrewPaths[i]);
  }

  env.PATH = newPathArray.join(':');
  return env;
}
