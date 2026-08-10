import Navbar from "../ui/dashboard/navbar";
import Sidebar from "../ui/dashboard/sidebar";

export const metadata = {
  title: "Sports Blaze | Dashboard",
  description: "Dashboard for managing sports content and analytics.",
  og: {
    title: "Sports Blaze | Dashboard",
    description: "Dashboard for managing sports content and analytics.",
  },
  twitter: {
    title: "Sports Blaze | Dashboard",
    description: "Dashboard for managing sports content and analytics.",
  },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen min-w-full">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-4">
          {children}
        </main>
      </div>
    </div>
  );
}