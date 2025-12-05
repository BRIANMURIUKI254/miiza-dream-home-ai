import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { AnnouncementBanner } from "./AnnouncementBanner";

type NavLink = {
  name: string;
  path: string;
};

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu and services dropdown when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsServicesOpen(false);
  }, [location.pathname]);

  const navLinks: NavLink[] = [
    { name: "Home", path: "/" },
    { name: "Properties", path: "/properties" },
    { name: "About Us", path: "/about" },
    { name: "Contact", path: "/contact" },
  ];

  const servicesLinks = [
    { name: "Property Sales & Purchases", path: "/services/sales" },
    { name: "Property Rentals & Leasing", path: "/services/rentals" },
    { name: "Serviced Property Management", path: "/services/management" },
    { name: "Real Estate Marketing", path: "/services/marketing" },
    { name: "Tenant Placement Services", path: "/services/tenant-placement" },
    { name: "Property Advisory & Consultancy", path: "/services/advisory" },
  ];

  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || location.pathname !== "/"
          ? "bg-white/95 dark:bg-gray-900/95 backdrop-blur-md shadow-lg"
          : "bg-white/90 dark:bg-gray-900/90"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 -my-4">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center flex-shrink-0">
            <img
              src="/Miiza-01.png"
              alt="MIIZA REALTORS"
              className={`w-auto transition-all object-contain ${
                location.pathname === "/" 
                  ? "h-4 sm:h-5" 
                  : "h-3.5 sm:h-4.5"
              }`}
              style={{ maxWidth: '115px', height: 'auto' }}
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6 flex-1 justify-center max-w-4xl mx-auto px-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center px-4 py-1 rounded-md text-sm font-medium transition-all whitespace-nowrap ${
                  location.pathname === link.path
                    ? "text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30"
                    : "text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                {link.name}
              </Link>
            ))}
            
            {/* Services Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setIsServicesOpen(true)}
              onMouseLeave={() => setIsServicesOpen(false)}
            >
              <button
                className={`flex items-center px-4 py-1 rounded-md text-sm font-medium transition-all whitespace-nowrap ${
                  isServicesOpen
                    ? "text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30"
                    : "text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                Services
              </button>
              
              <AnimatePresence>
                {isServicesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -15, scale: 0.95 }}
                    transition={{ 
                      duration: 0.2,
                      ease: [0.4, 0, 0.2, 1]
                    }}
                    className="absolute top-full left-0 mt-2 w-80 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 py-3 z-50 overflow-hidden"
                  >
                    <div className="py-1">
                      {servicesLinks.map((service, index) => (
                        <motion.div
                          key={service.path}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.03, duration: 0.2 }}
                        >
                          <Link
                            to={service.path}
                            className="block px-5 py-3 text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-400 transition-all duration-200 border-l-2 border-transparent hover:border-blue-600 dark:hover:border-blue-400"
                            onClick={() => setIsServicesOpen(false)}
                          >
                            {service.name}
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Desktop Contact Button */}
          <div className="hidden lg:block flex-shrink-0">
            <Link to="/contact">
              <Button
                className="relative bg-gradient-to-br from-blue-50/80 to-blue-100/60 dark:from-blue-900/30 dark:to-blue-800/20 backdrop-blur-xl border border-blue-200/50 dark:border-blue-700/30 text-blue-700 dark:text-blue-300 font-semibold text-xs shadow-lg hover:shadow-2xl hover:from-blue-50/90 hover:to-blue-100/70 dark:hover:from-blue-900/40 dark:hover:to-blue-800/30 transition-all duration-300 py-1 px-4 rounded-md overflow-hidden group"
              >
                <span className="relative z-10">Contact Sales</span>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-blue-400/20 to-blue-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-1 rounded-lg text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:hidden mt-2 pb-3 border-t border-gray-200 dark:border-gray-700"
            >
            <div className="pt-3 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center px-4 py-2 rounded-lg text-base font-semibold transition-all ${
                    location.pathname === link.path
                      ? "text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30"
                      : "text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`}
                >
                  <span>{link.name}</span>
                </Link>
              ))}
              
              {/* Services Mobile */}
              <div className="px-4 py-2">
                <button
                  onClick={() => setIsServicesOpen(!isServicesOpen)}
                  className={`w-full text-left text-base font-semibold px-4 py-2 rounded-lg transition-all ${
                    isServicesOpen
                      ? "text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30"
                      : "text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`}
                >
                  Services
                </button>
                <AnimatePresence>
                  {isServicesOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2 pl-4 space-y-1">
                        {servicesLinks.map((service, index) => (
                          <motion.div
                            key={service.path}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05, duration: 0.2 }}
                          >
                            <Link
                              to={service.path}
                              className="block px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-400 rounded-lg transition-all duration-200 border-l-2 border-transparent hover:border-blue-600 dark:hover:border-blue-400"
                              onClick={() => setIsServicesOpen(false)}
                            >
                              {service.name}
                            </Link>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="pt-2">
                <Link to="/contact">
                  <Button
                    className="relative w-full bg-gradient-to-br from-blue-50/80 to-blue-100/60 dark:from-blue-900/30 dark:to-blue-800/20 backdrop-blur-xl border border-blue-200/50 dark:border-blue-700/30 text-blue-700 dark:text-blue-300 font-semibold text-base shadow-lg hover:shadow-2xl hover:from-blue-50/90 hover:to-blue-100/70 dark:hover:from-blue-900/40 dark:hover:to-blue-800/30 transition-all duration-300 py-2 px-6 rounded-xl overflow-hidden group"
                  >
                    <span className="relative z-10">Contact Sales</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-blue-400/20 to-blue-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
    {!isAdminRoute && <AnnouncementBanner />}
    </>
  );
};

export default Navigation;