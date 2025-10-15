import { Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";
import miizaLogo from "@/assets/miiza-logo.png";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground pt-16 pb-8">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <img src={miizaLogo} alt="MiiZA Realtors" className="h-16 w-auto mb-4 brightness-0 invert" />
            <p className="text-lg opacity-90 mb-6 max-w-md">
              Your trusted partner in finding the perfect property. Modern spaces, hassle-free experience.
            </p>
            <div className="flex gap-4">
              <a href="#" className="bg-accent text-accent-foreground p-2 rounded-full hover:bg-accent/90 transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="bg-accent text-accent-foreground p-2 rounded-full hover:bg-accent/90 transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="bg-accent text-accent-foreground p-2 rounded-full hover:bg-accent/90 transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="bg-accent text-accent-foreground p-2 rounded-full hover:bg-accent/90 transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <a href="#home" className="opacity-90 hover:opacity-100 hover:text-accent transition-all">
                  Home
                </a>
              </li>
              <li>
                <a href="#properties" className="opacity-90 hover:opacity-100 hover:text-accent transition-all">
                  Properties
                </a>
              </li>
              <li>
                <a href="#about" className="opacity-90 hover:opacity-100 hover:text-accent transition-all">
                  About Us
                </a>
              </li>
              <li>
                <a href="#contact" className="opacity-90 hover:opacity-100 hover:text-accent transition-all">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-bold mb-4">Contact Info</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 mt-1 flex-shrink-0" />
                <span className="opacity-90">Nairobi - Kenya</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 flex-shrink-0" />
                <a href="mailto:info@miizarealtors.com" className="opacity-90 hover:opacity-100 hover:text-accent transition-colors">
                  info@miizarealtors.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 flex-shrink-0" />
                <a href="tel:+254797227734" className="opacity-90 hover:opacity-100 hover:text-accent transition-colors">
                  +254-797-227-734
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 pt-8 text-center">
          <p className="opacity-80">
            © {new Date().getFullYear()} MiiZA Realtors. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
