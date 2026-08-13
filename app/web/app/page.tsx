import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function Page() {
  // access incoming headers/cookies from the user's browser
  const requestHeaders = await headers();
  const cookieHeader = requestHeaders.get("cookie");

  // explicitly forward the cookie string server
  const res = await fetch("https://sbv001.onrender.com/api/v1/posts" || "localhost:3000/api/v1/posts", {
    headers: {
      cookie: cookieHeader || "",
    },
    cache: "no-store", // Prevents Next.js from caching old user sessions
  });

  const data = await res.json();

  // protect route directly on the server
  // if (!data.authenticated) {
  //   redirect("/login");
  // }

  return (
    <main>
      <header className="w-full border-b border-slate-200 bg-white py-4 shadow-sm">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Est 1886</p>
            <h1 className="text-2xl font-black tracking-tight">The Sporting News</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <span className="px-3 py-2">Fantasy</span>
            <span className="px-3 py-2">Betting</span>
            <span className="px-3 py-2">US (EN)</span>
          </div>
        </div>
      </header>
      <main className="px-4 py-6">
        <h1>{data.message}</h1>
      </main>
    </main>
  );
}
