import React, { useState } from "react";
import { ShoppingBag, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";

const Hero = () => {
  const { t } = useTranslation();
  const [isHovered, setIsHovered] = useState(false);

  const scrollToProducts = () => {
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="relative min-h-[85vh] flex items-center justify-center text-white overflow-hidden bg-[#050505]">

      {/* Background with Gradient/texture */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-[var(--bg-primary)] z-10"></div>

      {/* Abstract dark shapes/effects in background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--accent-gold)] rounded-full blur-[150px] mix-blend-overlay"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gray-800 rounded-full blur-[120px] mix-blend-screen"></div>
      </div>

      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}>

        <div className="mb-4 inline-block">
          <span className="px-4 py-1 border border-[var(--accent-gold)] text-[var(--accent-gold)] text-xs font-bold tracking-[0.3em] uppercase rounded-sm">
            Premium Self Defense
          </span>
        </div>

        <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter uppercase font-['Oswald'] drop-shadow-2xl">
          Poing <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-gold)] to-yellow-600">Amerique</span>
        </h1>

        <p className="text-xl md:text-2xl mb-10 text-gray-400 max-w-2xl mx-auto font-light tracking-wide leading-relaxed">
          Top-tier craftsmanship. Uncompromising quality. <br />
          <span className="text-white font-medium">Define your strength.</span>
        </p>

        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
          <button
            onClick={scrollToProducts}
            className="btn-primary flex items-center gap-3 text-lg"
          >
            <ShoppingBag className="w-5 h-5" /> {t('hero.cta', 'SHOP NOW')}
          </button>

          <button
            className="btn-secondary text-lg"
            onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}
          >
            Learn More
          </button>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-20 animate-bounce text-gray-500">
        <ChevronDown className="w-8 h-8 opacity-70" />
      </div>
    </div>
  );
};

export default Hero;