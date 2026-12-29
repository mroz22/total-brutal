type Props = {
  name: string;
  link?: string;
};

const Author = ({ link, name }: Props) => {
  if (!link) {
    return <span> {name}</span>;
  }
  return (
    <a href={link}> {name}</a>
  );
};

export default Author;
