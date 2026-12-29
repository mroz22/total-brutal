import Head from "next/head";
import site from "../site.config";
import { getImage } from "../lib/images";

export type MetaProps = {
  title: string;
  // Cesta stránky od kořene webu, například "/" nebo "/posts/100-veletrzni-puda".
  path: string;
  description?: string;
  // Fotka pro náhled při sdílení, cesta v public/assets.
  image?: string;
  noindex?: boolean;
};

const Meta = ({ title, path, description, image, noindex }: MetaProps) => {
  const url = `${site.url}${path}`;
  const text = description || site.description;
  const og = getImage(image || site.homeImage)?.og;
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={text} />
      {noindex ? (
        <meta name="robots" content="noindex" />
      ) : (
        <link rel="canonical" href={url} />
      )}
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="cs_CZ" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={text} />
      {!noindex && <meta property="og:url" content={url} />}
      {og && <meta property="og:image" content={`${site.url}${og.src}`} />}
      {og && <meta property="og:image:width" content={String(og.width)} />}
      {og && <meta property="og:image:height" content={String(og.height)} />}
      <meta name="twitter:card" content="summary_large_image" />

      <link
        rel="apple-touch-icon"
        sizes="180x180"
        href="/favicon/apple-touch-icon.png"
      />
      <link
        rel="icon"
        type="image/png"
        sizes="32x32"
        href="/favicon/favicon-32x32.png"
      />
      <link
        rel="icon"
        type="image/png"
        sizes="16x16"
        href="/favicon/favicon-16x16.png"
      />
      <link rel="manifest" href="/favicon/site.webmanifest" />
      <link
        rel="mask-icon"
        href="/favicon/safari-pinned-tab.svg"
        color="#000000"
      />
      <link rel="shortcut icon" href="/favicon.ico" />
      <meta name="msapplication-TileColor" content="#000000" />
      <meta name="msapplication-config" content="/favicon/browserconfig.xml" />
      <meta name="theme-color" content="#000" />
    </Head>
  );
};

export default Meta;
