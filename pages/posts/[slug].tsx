import PostBody from "../../components/post-body";
import Header from "../../components/header";
import PostHeader from "../../components/post-header";
import Layout from "../../components/layout";
import { getPostBySlug, getAllPosts } from "../../lib/api";
import markdownToHtml from "../../lib/markdownToHtml";
import type PostType from "../../interfaces/post";

type Props = {
  post: PostType;
};

export default function Post({ post }: Props) {
  return (
    <Layout
      title={`${post.title} | T0tal brutal`}
      path={`/posts/${post.slug}`}
      description={post.excerpt}
      image={post.ogImage?.url || post.coverImage}
    >
      <main style={{ margin: "1em" }}>
        <Header />
        <article style={{ margin: "0 1em" }}>
          <PostHeader {...post} />
          <div style={{ margin: "2em 0" }}>
            <PostBody content={post.content} />
          </div>
        </article>
      </main>
    </Layout>
  );
}

type Params = {
  params: {
    slug: string;
  };
};

export async function getStaticProps({ params }: Params) {
  const post = getPostBySlug(params.slug, [
    "title",
    "date",
    "slug",
    "author",
    "content",
    "ogImage",
    "coverImage",
    "excerpt",
    "price",
    "address",
    "size",
  ]);
  const content = await markdownToHtml(post.content || "");

  return {
    props: {
      post: {
        ...post,
        content,
      },
    },
  };
}

export async function getStaticPaths() {
  const posts = getAllPosts(["slug"]);

  return {
    paths: posts.map((post) => {
      return {
        params: {
          slug: post.slug,
        },
      };
    }),
    fallback: false,
  };
}
