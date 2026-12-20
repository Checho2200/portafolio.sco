import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import csharp from "shiki/langs/csharp.mjs";
import python from "shiki/langs/python.mjs";
import typescript from "shiki/langs/typescript.mjs";
import dark from "shiki/themes/github-dark-default.mjs";
import light from "shiki/themes/github-light.mjs";
import { PROJECTS } from "@/data/cv";

export type HighlightedSnippetsMap = Record<string, string>;

export async function getHighlightedSnippets(): Promise<HighlightedSnippetsMap> {
  "use cache";

  const highlighter = await createHighlighterCore({
    themes: [light, dark],
    langs: [python, csharp, typescript],
    engine: createJavaScriptRegexEngine(),
  });

  const entries = PROJECTS.map((project) => {
    const html = highlighter.codeToHtml(project.codeSnippet.code, {
      lang: project.codeSnippet.lang,
      themes: {
        light: "github-light",
        dark: "github-dark-default",
      },
      defaultColor: "light",
    });
    return [project.id, html] as const;
  });

  highlighter.dispose();
  return Object.fromEntries(entries);
}
