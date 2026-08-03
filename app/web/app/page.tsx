import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function Page() {
  // 1. Read the incoming headers/cookies from the user's browser
  const requestHeaders = await headers();
  const cookieHeader = requestHeaders.get("cookie");

  // 2. Explicitly forward the cookie string to your Express backend
  const res = await fetch("https://sbv001.onrender.com/api/v1/dashboard", {
    headers: {
      cookie: cookieHeader || "", // Forwards the 'connect.sid' session cookie
    },
    cache: "no-store", // Prevents Next.js from caching old user sessions
  });

  const data = await res.json();

  // 3. Handle route protection directly on the server
  if (!data.authenticated) {
    redirect("/login");
  }

  return (
    <main>
      <h1>{data.message}</h1>
      <p>Logged in as: {data.user.email}</p>
    </main>
  );
}
