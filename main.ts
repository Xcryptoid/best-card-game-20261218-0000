// Emberfall Lanterns hand-in program (Node 22, standard library only).
// Copies the playable game/ and the screenshots/ from this repository into
// the output directory, then writes dossier.json with the kit's buildDossier
// under the competition's caps. MAKEFUN_OUTPUT_DIR stands in for /output
// when running outside the grader. Both grader runs write identical bytes:
// the copy is a plain recursive file copy and the dossier is deterministic.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(repoRoot, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Emberfall Lanterns handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${outputDir}`);
