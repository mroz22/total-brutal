import Meta, { MetaProps } from "./meta";

type Props = MetaProps & {
  children: React.ReactNode;
};

const Layout = ({ children, ...meta }: Props) => {
  return (
    <>
      <Meta {...meta} />
      {children}
    </>
  );
};

export default Layout;
