import { fetchFromApi } from "../../lib/api";

type Post = {
  _id: string;
  title: string;
  excerpt: string;
};

export default async function DashboardPage() {
  const response = await fetchFromApi<Post[]>("/posts");
  const posts = response.data;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">
          Backend API is connected. The latest posts are shown below.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-gray-600">No posts available.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {posts.slice(0, 3).map((post) => (
            <article key={post._id} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-semibold mb-2">{post.title}</h2>
              <p className="text-sm text-gray-600">{post.excerpt}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}