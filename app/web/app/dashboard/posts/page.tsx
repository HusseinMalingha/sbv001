import { fetchFromApi } from "../../../lib/api";

type Post = {
  _id: string;
  title: string;
  excerpt: string;
  author?: {
    id: number;
    email: string;
    role: string;
    createdAt: string;
  };
  category?: {
    _id: string;
    name: string;
  };
};

export default async function PostsPage() {
  const response = await fetchFromApi<Post[]>("/posts");
  const posts = response.data;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Posts</h1>
          <p className="text-sm text-gray-500">Manage published sports content.</p>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-gray-600">No posts available yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {posts.map((post) => (
            <article key={post._id} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-2">{post.title}</h2>
              <p className="mb-3 text-sm text-gray-600">{post.excerpt}</p>
              <div className="text-xs text-gray-500">
                {post.category?.name ? `${post.category.name} • ` : ""}
                {post.author?.email ?? "Unknown author"}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}