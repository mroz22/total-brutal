import Authors from "./authors";
import PostTitle from "./post-title";
import type AuthorType from "../interfaces/author";

type Props = {
  title: string;
  date?: string;
  author: AuthorType[];
  price?: string;
  address?: string;
  size?: number | string;
};

// Údaje projektu (datum, adresa, velikost, cena) se vypíšou, jen když jsou
// vyplněné v hlavičce souboru v _posts. Prázdné se vynechají.
export function projectDetails({ date, address, size, price }: Props) {
  return [date, address, size ? `${size} m2` : "", price]
    .map((part) => (part === undefined || part === null ? "" : String(part).trim()))
    .filter(Boolean);
}

const PostHeader = (props: Props) => {
  const details = projectDetails(props);
  return (
    <div style={{ marginTop: "2em" }}>
      <PostTitle>{props.title}</PostTitle>
      <Authors authors={props.author} />
      {details.length > 0 && (
        <div style={{ margin: "2em 0", fontSize: "0.8em" }}>
          <div>{details.join(", ")}</div>
        </div>
      )}
    </div>
  );
};

export default PostHeader;
