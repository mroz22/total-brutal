import type AuthorType from "./author";

type PostType = {
  slug: string;
  title: string;
  // Datum, adresa, velikost a cena se zobrazí, jen když jsou vyplněné.
  date?: string;
  coverImage: string;
  author: AuthorType[];
  excerpt?: string;
  ogImage?: {
    url: string;
  };
  content: string;

  address?: string;
  price?: string;
  size?: number | string;
};

export default PostType;
