import Header from "../components/header";
import Layout from "../components/layout";

export default function NotFound() {
  return (
    <Layout title="404 | T0tal brutal" path="/404" noindex>
      <main style={{ padding: "1em" }}>
        <Header />
        <div style={{ margin: "0 1em" }}>
          <h1 style={{ marginTop: "1em" }}>404</h1>
          <p style={{ margin: "2em 0", fontSize: "0.8em" }}>
            Stránka nenalezena.
          </p>
        </div>
      </main>
    </Layout>
  );
}
