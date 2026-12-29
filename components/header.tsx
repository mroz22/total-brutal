import Link from "next/link";

const Header = () => {
  return (
    <h2 style={{ textWrap: "nowrap" }}>
      <Link href="/" aria-label="Zpět na úvod">
        {"<--"}
      </Link>
    </h2>
  );
};

export default Header;
