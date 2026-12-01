// Emberfall's hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/ — plain files a desktop
// browser opens offline. This program delivers it the way the contest
// asks: it copies game/ and screenshots/ into the output directory
// (MAKEFUN_OUTPUT_DIR, or /output where the grader runs it) and writes
// dossier.json there with the vendored make.fun library, so the judge
// reads exactly the files that were handed in.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// If the dossier library refuses the entry, the program prints every
// refusal it can find itself (each with the cap it broke) and exits 1,
// because the grader keeps a run's output from the entrant — a local
// run is the only place the reasons can be read before submitting.

import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

// The scorer's own caps, from the kit's gate: at most 4 screenshots of
// at most 256 KiB each, at most 993 files and 48 MiB under game/, and
// no path under game/ longer than 1000 bytes.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), {
    recursive: true,
  });
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, CAPS));
  // Read the dossier back and parse it before calling this a success:
  // the judge reads this file, so a write that landed truncated or
  // malformed should fail here, where the reason can still be read,
  // and not silently at grading time.
  const written = readFileSync(join(out, "dossier.json"), "utf8");
  JSON.parse(written);
  console.log(`main.ts: handed in game/ and screenshots/; dossier.json is ${written.length} bytes`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(reportRefusals(out, err));
  process.exitCode = 1;
}

// Walk the same ground buildDossier walks and name every refusal, so a
// failed local run says all of what is wrong at once instead of the
// first thing the library happened to stop at.
function reportRefusals(dir: string, err: Error): string {
  const found: string[] = [];
  const gameDir = join(dir, "game");
  let files = 0;
  let bytes = 0;
  let hasIndex = false;
  const walk = (path: string, rel: string): void => {
    for (const e of readdirSync(path, { withFileTypes: true })) {
      const childRel = rel === "" ? e.name : `${rel}/${e.name}`;
      if (Buffer.byteLength(childRel) > (CAPS.game_path_max_bytes ?? 1000)) {
        found.push(`game/${childRel}: path over 1000 bytes`);
      }
      const child = join(path, e.name);
      if (e.isDirectory()) {
        files++;
        walk(child, childRel);
      } else if (e.isFile()) {
        files++;
        bytes += lstatSync(child).size;
        if (childRel === "index.html") hasIndex = true;
      } else {
        found.push(`game/${childRel}: not a plain file or directory`);
      }
    }
  };
  if (existsSync(gameDir)) walk(gameDir, "");
  else found.push("game/ is missing");
  if (!hasIndex) found.push("game/index.html is missing");
  if (files > (CAPS.game_max_files ?? 993)) {
    found.push(`game/ holds ${files} entries (max 993)`);
  }
  if (bytes > (CAPS.game_max_bytes ?? 50331648)) {
    found.push(`game/ totals ${bytes} bytes (max 50331648)`);
  }

  const shotsDir = join(dir, "screenshots");
  if (!existsSync(shotsDir)) {
    found.push("screenshots/ is missing");
  } else {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith("."));
    if (shots.length === 0) found.push("screenshots/ holds no image");
    if (shots.length > 4) found.push(`screenshots/ holds ${shots.length} files (max 4)`);
    for (const name of shots) {
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > 262144) found.push(`screenshots/${name} is ${size} bytes (max 262144)`);
    }
  }

  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: ${found.length} refusal(s):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join("\n");
}
