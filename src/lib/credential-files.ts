import { readdir } from "node:fs/promises";
import { join } from "node:path";

export interface CredentialFile {
  url: string;
  kind: "pdf" | "image";
}

export type CredentialFiles = Record<string, CredentialFile[]>;

const credentialFilename =
  /^([a-z0-9]+(?:-[a-z0-9]+)*)(?:_([a-z0-9-]+))?\.(pdf|jpg|jpeg|png|webp|avif)$/i;

export async function getCredentialFiles(): Promise<CredentialFiles> {
  "use cache";
  const folder = join(process.cwd(), "public", "documentos");
  const entries = await readdir(folder, { withFileTypes: true }).catch(
    (error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return [];
      throw error;
    }
  );

  const files: CredentialFiles = {};
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const match = credentialFilename.exec(entry.name);
    if (!entry.isFile() || !match) continue;
    const [, id, , extension] = match;
    (files[id.toLowerCase()] ??= []).push({
      url: `/documentos/${encodeURIComponent(entry.name)}`,
      kind: extension.toLowerCase() === "pdf" ? "pdf" : "image",
    });
  }
  return files;
}
