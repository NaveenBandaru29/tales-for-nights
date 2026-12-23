/** Structured data (Schema.org) for search engines. It shows nothing on the page. */
export default function JsonLd({ graph }: { graph: object[] }) {
  const text = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });

  return (
    <script
      type="application/ld+json"
      // Titles and names come from writers. Without `<`, none of them can end the script.
      dangerouslySetInnerHTML={{ __html: text.replace(/</g, '\\u003c') }}
    />
  );
}
