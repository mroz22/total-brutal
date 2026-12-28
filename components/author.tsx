import Link from "next/link";

type Props = {
  name: string;
  link?: string;
};

const Author = ({ link, name }: Props) => {
  if (!link) {
    return <span className="text-sm"> {name}</span>;
  }
  return (
    <Link href={link} className="hover:underline text-sm">
      {" "}
      {name}
    </Link>
  );
};

export default Author;
