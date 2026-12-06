import { chmodSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTreeReadable(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true, mode: 0o755 });
  chmodSync(dst, 0o755);
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const srcPath = join(src, entry.name);
    const dstPath = join(dst, entry.name);
    if (entry.isDirectory()) {
      copyTreeReadable(srcPath, dstPath);
    } else if (entry.isFile()) {
      const data = readFileSync(srcPath);
      writeFileSync(dstPath, data, { mode: 0o644 });
      chmodSync(dstPath, 0o644);
    }
  }
}

function main(): void {
  const root = resolve(import.meta.dirname ?? '.');
  const out = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

  mkdirSync(out, { recursive: true, mode: 0o755 });

  const srcGame = join(root, 'game');
  const srcShots = join(root, 'screenshots');

  if (!statSync(srcGame).isDirectory()) {
    throw new Error('Missing game/ directory');
  }
  copyTreeReadable(srcGame, join(out, 'game'));
  if (statSync(srcShots, { throwIfNoEntry: false })?.isDirectory()) {
    copyTreeReadable(srcShots, join(out, 'screenshots'));
  }

  const dossier = buildDossier(out, CAPS);
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, dossier, { mode: 0o644 });
  chmodSync(dossierPath, 0o644);
}

main();
