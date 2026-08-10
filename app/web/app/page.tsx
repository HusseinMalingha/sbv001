import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function Page() {
  // access incoming headers/cookies from the user's browser
  const requestHeaders = await headers();
  const cookieHeader = requestHeaders.get("cookie");

  // explicitly forward the cookie string server
  const res = await fetch("https://sbv001.onrender.com/api/v1/posts", {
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
      <h1>{data.message}</h1>
    </main>
  );
}
