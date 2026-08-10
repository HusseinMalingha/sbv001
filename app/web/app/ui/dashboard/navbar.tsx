import Link from "next/link";
import {
    HomeIcon, 
    UserCircleIcon
} from "@heroicons/react/24/outline";

export default function Navbar() {
  return (
    <div className="w-full pl-4 flex justify-between items-center bg-gray-900 text-white border-b border-gray-800 sticky top-0 z-50">
    <nav className="flex items-center space-x-4">
        <div className="flex space-x-4 mt-2">
            <Link href="/" className="flex items-center space-x-1 hover:text-gray-400">
                <HomeIcon className="h-5 w-5" />
                <span>Home</span>
            </Link>
            <Link href="/profile" className="flex items-center space-x-1 hover:text-gray-400">
                <UserCircleIcon className="h-5 w-5" />
                <span>Profile</span>
            </Link>
        </div>
    </nav>
    </div>
  );
}