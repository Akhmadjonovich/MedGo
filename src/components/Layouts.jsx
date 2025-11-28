import { Link, Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import { HiHome } from "react-icons/hi";
import { FaHistory, FaHome, FaUser } from "react-icons/fa";

export default function Layout() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const navItems = [
    { name : "Home" ,icon: <FaHome/>, path: "/" },
    { name : "Kasallik tarixi" ,icon: <FaHistory/> , path: "/history" },
    { name : "Profile" ,icon:  <FaUser/> , path: "/profile" },
  ];

  return (
    <div className="flex h-screen">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <div className="w-64 bg-gray-100 p-4 flex flex-col gap-4">
          {navItems.map((item) => (
            <Link key={item.path} to={item.path} className="px-3 py-2 flex items-center gap-2 rounded hover:bg-gray-200">
              {item.icon}{item.name}
            </Link>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>

      {/* Mobile Bottom Nav */}
      {isMobile && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-100 border-t flex justify-around p-2">
          {navItems.map((item) => (
            <Link key={item.path} to={item.path} className="text-xl">
              {item.icon}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
