import CoverImage from "./cover-image";
import Link from "next/link";

type Props = {
  title: string;
  coverImage: string;
  date?: string;
  slug: string;
  priority?: boolean;
};

const PostPreview = ({ title, coverImage, date, slug, priority }: Props) => {
  return (
    <div>
      <div></div>

      <div>
        <h3
          style={{
            fontSize: "0.8em",
            position: "relative",

            top: "6.5em",
            left: "5.5em",

            backgroundColor: "white",
            display: "inline-block",
            padding: "0 0.1rem",
            textDecoration: "none",
          }}
        >
          <Link as={`/posts/${slug}`} href="/posts/[slug]">
            {date && (
              <>
                {date}
                {"\n"}
              </>
            )}
            {title}
          </Link>
        </h3>
        <CoverImage
          slug={slug}
          title={title}
          src={coverImage}
          priority={priority}
        />
      </div>
    </div>
  );
};

export default PostPreview;
