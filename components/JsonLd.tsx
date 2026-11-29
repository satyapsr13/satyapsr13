import { seoConfig } from "@/src/data/data";

export default function JsonLd() {
  const sameAs = [
    seoConfig.socialProfiles.instagram,
    seoConfig.socialProfiles.github,
    seoConfig.socialProfiles.linkedin,
    seoConfig.socialProfiles.leetcode,
    seoConfig.socialProfiles.googlePlay,
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${seoConfig.siteUrl}/#website`,
        url: seoConfig.siteUrl,
        name: `${seoConfig.fullName} (${seoConfig.handle})`,
        alternateName: [...seoConfig.alternateNames],
        description: seoConfig.description,
        inLanguage: "en",
      },
      {
        "@type": "Person",
        "@id": `${seoConfig.siteUrl}/#person`,
        name: seoConfig.fullName,
        alternateName: [...seoConfig.alternateNames],
        url: seoConfig.siteUrl,
        jobTitle: seoConfig.jobTitle,
        description: seoConfig.description,
        sameAs,
        knowsAbout: [
          "Distributed Systems",
          ".NET Core",
          "Microservices",
          "Meilisearch",
          "Redis RedLock",
          "RabbitMQ",
          "MongoDB",
          "Kubernetes",
          "Flutter",
        ],
      },
      {
        "@type": "ProfilePage",
        "@id": `${seoConfig.siteUrl}/#profilepage`,
        url: seoConfig.siteUrl,
        name: `${seoConfig.fullName} (${seoConfig.handle}) — Portfolio`,
        mainEntity: {
          "@id": `${seoConfig.siteUrl}/#person`,
        },
        isPartOf: {
          "@id": `${seoConfig.siteUrl}/#website`,
        },
      },
    ],
  };

  // Escape "<" to prevent closing </script> injection inside JSON-LD.
  const json = JSON.stringify(schema).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
