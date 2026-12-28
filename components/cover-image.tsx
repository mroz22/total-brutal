import Link from "next/link";
import Image from "next/image";
import { getImage } from "../lib/images";

type Props = {
  title: string;
  src: string;
  slug?: string;
  priority?: boolean;
};

const CoverImage = ({ title, src, slug, priority }: Props) => {
  const info = getImage(src);
  const image = (
    <Image
      src={src}
      alt={title}
      width={info ? info.width : 1300}
      height={info ? info.height : 630}
      sizes="(max-width: 768px) 100vw, 60vw"
      priority={priority}
    />
  );
  return (
    <div>
      {slug ? (
        <Link as={`/posts/${slug}`} href="/posts/[slug]" aria-label={title}>
          {image}
        </Link>
      ) : (
        image
      )}
    </div>
  );
};

export default CoverImage;
