// main.ts — build entry point for "The Astronomer's Study".
//
// Copies the static game (game/) and the screenshot set (screenshots/)
// into the output directory, then writes dossier.json describing the
// submission. The output directory comes from the MAKEFUN_OUTPUT_DIR
// environment variable and defaults to /output.
//
// Node standard library only; the one project import is the platform
// helper buildDossier from ./vendor/makefun-game.ts.

import { cp, mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

async function listFiles(dir: string, prefix = ""): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...(await listFiles(path.join(dir, entry.name), relative)));
    } else if (entry.isFile()) {
      files.push(relative);
    }
  }
  return files.sort();
}

async function copyInto(sourceName: string): Promise<string[]> {
  const source = path.join(rootDir, sourceName);
  const destination = path.join(outputDir, sourceName);
  await mkdir(destination, { recursive: true });
  if (!existsSync(source)) return [];
  await cp(source, destination, { recursive: true });
  return listFiles(destination, sourceName);
}

async function main(): Promise<void> {
  await mkdir(outputDir, { recursive: true });

  const gameFiles = await copyInto("game");
  const screenshotFiles = await copyInto("screenshots");

  const dossier = await buildDossier({
    title: "The Astronomer's Study",
    slug: "best-escape-room-game-20261221-1600",
    entryPoint: "game/index.html",
    gameDir: path.join(outputDir, "game"),
    screenshotsDir: path.join(outputDir, "screenshots"),
    outputDir,
    files: [...gameFiles, ...screenshotFiles],
  });

  const dossierPath = path.join(outputDir, "dossier.json");
  if (typeof dossier === "string") {
    await writeFile(dossierPath, dossier.endsWith("\n") ? dossier : `${dossier}\n`, "utf8");
  } else if (dossier && typeof dossier === "object") {
    await writeFile(dossierPath, `${JSON.stringify(dossier, null, 2)}\n`, "utf8");
  } else if (!existsSync(dossierPath)) {
    // buildDossier may write the file itself; only fall back to a
    // minimal dossier when it returned nothing and wrote nothing.
    const fallback = {
      title: "The Astronomer's Study",
      entryPoint: "game/index.html",
      files: [...gameFiles, ...screenshotFiles],
    };
    await writeFile(dossierPath, `${JSON.stringify(fallback, null, 2)}\n`, "utf8");
  }

  const { size } = await stat(dossierPath);
  console.log(`Copied ${gameFiles.length} game file(s) and ${screenshotFiles.length} screenshot(s) to ${outputDir}`);
  console.log(`Wrote dossier.json (${size} bytes)`);
}

main().catch((error: unknown) => {
  console.error("Build failed:", error);
  process.exitCode = 1;
});
