'use client';
import {
  UsersIcon,
  ChartBarSquareIcon,
  NewspaperIcon,
  UserGroupIcon,
  ArrowRightStartOnRectangleIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { name: "Dashboard", href: "/dashboard" },
  { name: "Posts", href: "/dashboard/posts" },
  { name: "Teams", href: "/dashboard/teams" },
  { name: "Users", href: "/dashboard/users" },
];

export default function Sidebar() {
  const isActive = (href: string) => usePathname() === href;
  const iconMap: Record<
    string,
    React.ComponentType<React.SVGProps<SVGSVGElement>>
  > = {
    "/dashboard": ChartBarSquareIcon,
    "/dashboard/posts": NewspaperIcon,
    "/dashboard/teams": UserGroupIcon,
    "/dashboard/users": UsersIcon,
  };

  const navLinksWithIcons = navLinks.map((link) => ({
    ...link,
    icon: iconMap[link.href],
  }));
  return (
    <aside className="w-36 h-screen bg-gray-900 text-white p-4">
      <nav>
        <ul>
          {navLinksWithIcons.map((link) => (
            <li className="mb-4" key={link.href}>
              <Link
                href={link.href}
                className={`flex items-center space-x-2 ${isActive(link.href) ? "text-blue-400" : "hover:text-blue-400"}`}
              >
                {link.icon && <link.icon className="h-6 w-6" />}
                <span>{link.name}</span>
              </Link>
            </li>
          ))}

          <form action="/logout" method="POST">
            <button
              type="submit"
              className="flex items-center space-x-2 hover:text-gray-400 bottom-10 absolute"
            >
              <ArrowRightStartOnRectangleIcon className="h-6 w-6" />
              <span>Sign Out</span>
            </button>
          </form>
        </ul>
      </nav>
    </aside>
  );
}
