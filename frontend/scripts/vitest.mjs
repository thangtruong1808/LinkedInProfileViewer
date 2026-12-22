import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const cwd =
  process.platform === 'win32'
    ? appRoot.replace(/^([a-z]):/, (_, drive) => `${drive.toUpperCase()}:`)
    : appRoot;

const vitestCli = path.join(cwd, 'node_modules', 'vitest', 'vitest.mjs');
const result = spawnSync(
  process.execPath,
  [vitestCli, ...process.argv.slice(2)],
  {
    cwd,
    stdio: 'inherit',
  },
);

process.exit(result.status ?? 1);
