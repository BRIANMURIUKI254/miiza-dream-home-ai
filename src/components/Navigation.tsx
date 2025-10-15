import { useState, useEffect } from "react";
import { MessageSquare, Home, Building, Info, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import logo from "@/assets/logo.png";

type NavLink = {
  name: string;
  path: string;
  icon: React.ReactNode;
};

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks: NavLink[] = [
    { name: "Home", path: "/", icon: <Home className="h-5 w-5 mr-2" /> },
    { name: "Properties", path: "/properties", icon: <Building className="h-5 w-5 mr-2" /> },
    { name: "About Us", path: "/about", icon: <Info className="h-5 w-5 mr-2" /> },
    { name: "Contact", path: "/contact", icon: <Mail className="h-5 w-5 mr-2" /> },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || location.pathname !== "/"
          ? "bg-white/95 dark:bg-gray-900/95 backdrop-blur-md shadow-lg"
          : "bg-white/90 dark:bg-gray-900/90"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center">
            <img
              src={logo}
              alt="MiiZA Realtors"
              className="h-12 w-auto"
            />
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center px-4 py-3 rounded-lg text-base font-semibold transition-all ${
                  location.pathname === link.path
                    ? "text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30"
                    : "text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                {link.icon}
                <span className="whitespace-nowrap">{link.name}</span>
              </Link>
            ))}
          </div>

          <Link to="/contact">
            <Button
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base shadow-md hover:shadow-lg transition-all duration-200 py-2 px-6 rounded-lg flex items-center"
            >
              <MessageSquare className="mr-2 h-5 w-5" />
              Contact Sales
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;