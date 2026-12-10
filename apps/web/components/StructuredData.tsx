type StructuredDataProps = {
  data: Record<string, unknown> | unknown[];
};

/** Safely serialize JSON-LD for a server-rendered script tag. */
export default function StructuredData({ data }: StructuredDataProps) {
  const json = JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
