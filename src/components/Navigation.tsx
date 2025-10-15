import { useState, useEffect } from "react";
import { MessageSquare, Home, Building, Info, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import miizaLogo from "@/assets/miiza-logo.png";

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
    { name: "Home", path: "/", icon: <Home className="h-4 w-4 mr-1" /> },
    { name: "Properties", path: "/properties", icon: <Building className="h-4 w-4 mr-1" /> },
    { name: "About Us", path: "/about", icon: <Info className="h-4 w-4 mr-1" /> },
    { name: "Contact", path: "/contact", icon: <Mail className="h-4 w-4 mr-1" /> },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || location.pathname !== "/"
          ? "bg-background/95 backdrop-blur-md shadow-lg"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-6 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center">
            <img
              src={miizaLogo}
              alt="MiiZA Realtors"
              className="h-10 w-auto"
            />
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === link.path
                    ? "text-accent"
                    : "text-foreground hover:text-accent"
                }`}
              >
                {link.icon}
                {link.name}
              </Link>
            ))}
          </div>

          <Link to="/contact">
            <Button
              className="bg-accent text-accent-foreground hover:bg-accent/90 font-medium text-sm shadow-accent py-1.5 px-4"
            >
              <MessageSquare className="mr-1.5 h-3.5 w-3.5" />
              Contact Sales
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
