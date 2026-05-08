import { Helmet } from "react-helmet-async";

const SITE_URL = "https://jonyschanz.lovable.app";
const SITE_NAME = "Jony Schanz";
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg?v=2`;

type Props = {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: "website" | "article";
  publishedAt?: string;
  tags?: string[];
};

export default function SEO({
  title,
  description = "Blog sobre life coaching, PNL, espiritualidad e inteligencia emocional. Herramientas reales para vivir con más conciencia y autenticidad.",
  image = DEFAULT_IMAGE,
  url,
  type = "website",
  publishedAt,
  tags,
}: Props) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | Coach & Mentor en Inteligencia Emocional y PNL`;
  const canonicalUrl = url ? `${SITE_URL}${url}` : SITE_URL;
  const ogImage = image.startsWith("http") ? image : `${SITE_URL}${image}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content={SITE_NAME} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {type === "article" && publishedAt && (
        <meta property="article:published_time" content={publishedAt} />
      )}
      {type === "article" && tags && tags.map((tag) => (
        <meta key={tag} property="article:tag" content={tag} />
      ))}
    </Helmet>
  );
}
