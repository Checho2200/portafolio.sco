import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { PROJECTS } from "@/data/cv";

export async function getProjectImages(): Promise<Record<string, string[]>> {
  "use cache";
  const collections = await Promise.all(PROJECTS.map(async ({id}) => {
    const directory = join(process.cwd(), "public", "capturas", id);
    const entries = await readdir(directory, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return [];
      throw error;
    });
    const urls = entries
      .filter(file => file.isFile() && /^[^.].*\.(jpe?g|png|webp|avif)$/i.test(file.name))
      .sort((a,b) => a.name.localeCompare(b.name, "es", { numeric:true }))
      .map(file => "/capturas/" + id + "/" + encodeURIComponent(file.name));
    return [id,urls] as const;
  }));
  return Object.fromEntries(collections);
}
