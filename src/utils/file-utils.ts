import { readdir, readFile, writeFile, mkdir, stat, copyFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";

const BINARY_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".ico", ".webp", ".svg",
  ".woff", ".woff2", ".ttf", ".eot",
  ".zip", ".tar", ".gz",
]);

function isBinary(filePath: string): boolean {
  const ext = filePath.slice(filePath.lastIndexOf(".")).toLowerCase();
  return BINARY_EXTENSIONS.has(ext);
}

export function substitute(
  content: string,
  variables: Record<string, string>
): string {
  let result = content;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replaceAll(`{{${key}}}`, value);
  }
  return result;
}

export async function ensureDir(dirPath: string): Promise<void> {
  await mkdir(dirPath, { recursive: true });
}

export async function writeFileSafe(
  filePath: string,
  content: string
): Promise<void> {
  const dir = dirname(filePath);
  await ensureDir(dir);
  await writeFile(filePath, content, "utf-8");
}

export async function copyTemplate(
  srcDir: string,
  destDir: string,
  variables: Record<string, string>
): Promise<string[]> {
  const copiedFiles: string[] = [];

  async function walk(currentSrc: string, currentDest: string) {
    const entries = await readdir(currentSrc, { withFileTypes: true });

    for (const entry of entries) {
      const srcPath = join(currentSrc, entry.name);
      // Substitute variables in file/dir names too
      const destName = substitute(entry.name, variables);
      const destPath = join(currentDest, destName);

      if (entry.isDirectory()) {
        await ensureDir(destPath);
        await walk(srcPath, destPath);
      } else if (isBinary(srcPath)) {
        await ensureDir(currentDest);
        await copyFile(srcPath, destPath);
        copiedFiles.push(relative(destDir, destPath));
      } else {
        const content = await readFile(srcPath, "utf-8");
        const substituted = substitute(content, variables);
        await ensureDir(currentDest);
        await writeFile(destPath, substituted, "utf-8");
        copiedFiles.push(relative(destDir, destPath));
      }
    }
  }

  await walk(srcDir, destDir);
  return copiedFiles;
}
