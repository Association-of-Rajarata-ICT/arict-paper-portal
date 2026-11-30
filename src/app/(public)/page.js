import HomeClient from "./HomeClient";
import { summarizeArchive } from "@/lib/archiveSummary";
import { ARICT_SOCIAL_LINKS } from "@/lib/constants";
import { pageMetadata, PUBLIC_PAGES, serializeJsonLd, SITE_NAME, SITE_URL } from "@/lib/seo";
import { getPublicPapers } from "@/lib/server/publicPapers";

// Rendered once and served from the CDN. Matches PAPERS_CACHE_SECONDS; admin edits clear it at once
// (see papersRepository.js). A function run per visit was what used up the free origin transfer.
export const revalidate = 10800;
export const metadata = pageMetadata("/");

export default async function HomePage() {
  let summary = null;
  try {
    summary = summarizeArchive(await getPublicPapers());
  } catch (error) {
    console.error("The home page could not load the paper archive.");
    // Rethrow so a failed render is never cached; Next keeps serving the last good page.
    throw error;
  }
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description: PUBLIC_PAGES["/"].description,
        inLanguage: "en",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Association of Rajarata Information & Communication Technology",
        alternateName: "ARICT",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/logo.png`,
        sameAs: Object.values(ARICT_SOCIAL_LINKS),
      },
    ],
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
    <HomeClient summary={summary} />
  </>;
}
