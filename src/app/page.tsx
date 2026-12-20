import { getHighlightedSnippets } from "@/lib/highlight";
import { getCredentialFiles } from "@/lib/credential-files";
import { PortfolioView } from "@/components/PortfolioView";
import { Welcome } from "@/components/Welcome";
import { getProjectImages } from "@/lib/project-images";

export default async function Home() {
  const [highlightedSnippets, credentialFiles, images] = await Promise.all([
    getHighlightedSnippets(),
    getCredentialFiles(),
    getProjectImages(),
  ]);
  return (
    <>
      <Welcome />
      <noscript><style>{".folio-page[hidden]{display:block!important}.pager{display:none!important}"}</style></noscript>
      <PortfolioView highlightedSnippets={highlightedSnippets} credentialFiles={credentialFiles} images={images} />
    </>
  );
}
