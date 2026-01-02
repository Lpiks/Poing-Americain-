import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, MessageCircle, Globe, Shield, X, ChevronRight } from "lucide-react";
import { WHATSAPP_NUMBER } from "../constants";
import { useTranslation } from "react-i18next";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { t, i18n } = useTranslation();
  const location = useLocation();

  // Scroll Effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleLanguage = () => {
    const newLang = i18n.language === "en" ? "ar" : "en";
    i18n.changeLanguage(newLang);
  };

  const navLinks = [
    { name: t('nav.home'), path: "/" },
    { name: t('nav.products'), path: "/#products" },
    { name: t('nav.about'), path: "/#about" },
  ];

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-500 border-b ${scrolled
        ? "bg-[var(--bg-secondary)]/95 backdrop-blur-xl border-[var(--border-color)] py-2 shadow-2xl"
        : "bg-transparent border-transparent py-4"
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" aria-label="Home" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-[var(--accent-gold)] blur-lg opacity-20 group-hover:opacity-60 transition-opacity duration-500"></div>
              <div className="relative bg-[var(--accent-gold)] p-2 rounded-sm transform group-hover:rotate-180 transition-transform duration-700 ease-out">
                <Shield className="w-6 h-6 text-black" fill="currentColor" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tighter uppercase font-['Oswald'] text-white leading-none">
                Poing <span className="text-[var(--accent-gold)]">Amerique</span>
              </span>
              <span className="text-[0.6rem] tracking-[0.3em] text-gray-400 uppercase font-medium">Tactical Gear</span>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <div key={link.name} className="relative group">
                <a
                  href={link.path}
                  className="text-sm font-bold uppercase tracking-widest text-gray-300 group-hover:text-white transition-colors py-2"
                >
                  {link.name}
                </a>
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[var(--accent-gold)] transition-all duration-300 group-hover:w-full box-shadow-[0_0_10px_var(--accent-gold)]"></span>
              </div>
            ))}

            <div className="h-6 w-px bg-gray-700 mx-2"></div>

            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
            >
              <Globe className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
              <span className="text-xs font-black uppercase tracking-wider">{i18n.language === "en" ? "AR" : "EN"}</span>
            </button>

            {/* WhatsApp CTA */}
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="relative overflow-hidden group bg-transparent border border-[var(--accent-gold)] text-[var(--accent-gold)] px-6 py-2.5 rounded-sm font-bold text-xs uppercase tracking-widest hover:text-black transition-colors duration-300"
            >
              <span className="absolute inset-0 w-0 bg-[var(--accent-gold)] transition-all duration-[250ms] ease-out group-hover:w-full"></span>
              <span className="relative flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </span>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-white hover:text-[var(--accent-gold)] transition-colors p-2"
          >
            {isMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div
        className={`md:hidden absolute top-full left-0 w-full bg-[var(--bg-secondary)] border-b border-[var(--active-gold)] overflow-hidden transition-all duration-300 ease-in-out ${isMenuOpen ? "max-h-96 opacity-100 shadow-2xl" : "max-h-0 opacity-0"
          }`}
      >
        <div className="p-6 space-y-4 flex flex-col">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.path}
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center justify-between group p-3 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-white/10"
            >
              <span className="text-lg font-bold uppercase tracking-wider text-white group-hover:text-[var(--accent-gold)]">
                {link.name}
              </span>
              <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-[var(--accent-gold)] group-hover:translate-x-1 transition-all" />
            </a>
          ))}

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center justify-center gap-2 w-full bg-[var(--accent-gold)] text-black font-black uppercase py-4 rounded-sm hover:bg-yellow-500 transition-colors tracking-widest shadow-[0_0_20px_rgba(212,175,55,0.2)]"
            onClick={() => setIsMenuOpen(false)}
          >
            <MessageCircle className="w-5 h-5" />
            Contact Support
          </a>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;