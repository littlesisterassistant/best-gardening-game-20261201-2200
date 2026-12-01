// Sunny Acres — hand-in program for the make.fun gardening bounty.
// Copies game/ and screenshots/ from this repo into the output directory
// (MAKEFUN_OUTPUT_DIR, or /output when unset) and writes dossier.json there
// using the kit's buildDossier. Standard library only.
import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const repoDir = new URL('.', import.meta.url).pathname;

mkdirSync(outDir, { recursive: true });

// Clear the output dir's previous contents, but never the dir itself.
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

for (const name of ['game', 'screenshots']) {
  const src = join(repoDir, name);
  if (!existsSync(src)) throw new Error(`missing ${name}/ in ${repoDir}`);
  cpSync(src, join(outDir, name), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
