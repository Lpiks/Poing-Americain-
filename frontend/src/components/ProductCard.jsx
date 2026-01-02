import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ShieldAlert } from "lucide-react";
import { useTranslation } from "react-i18next";

const ProductCard = ({ product }) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  // Quick fix for image paths if they are relative
  const getImageUrl = (img) => {
    if (!img) return 'https://via.placeholder.com/400x500?text=Poing+Amerique';
    if (img.startsWith('http')) return img;
    if (img.startsWith('/')) return img;
    return `/${img}`;
  };

  const imageSrc = product.images && product.images.length > 0 ? getImageUrl(product.images[0]) : 'https://via.placeholder.com/400x500?text=Poing+Amerique';

  return (
    <Link
      to={`/product/${product._id || product.id}`}
      className="bg-[var(--bg-card)] rounded-sm overflow-hidden cursor-pointer 
                 transform transition-all duration-300 ease-in-out card-hover group block border border-[var(--border-color)] hover:border-[var(--accent-gold)]"
    >
      {/* 3. IMAGE WRAPPER */}
      <div className="relative overflow-hidden aspect-[4/5] w-full bg-neutral-900">
        <img
          src={imageSrc}
          alt={isArabic ? product.nameAr : product.name}
          width="400"
          height="500"
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
        />

        {/* Stock Badge */}
        {product.stock <= 0 ? (
          <div className="absolute top-3 right-3 bg-[var(--accent-red)] text-white text-[10px] uppercase font-black px-2 py-1 rounded-sm shadow-sm z-10 tracking-wider flex items-center gap-1">
            {t("productDetails.outOfStock")}
          </div>
        ) : product.stock < 5 ? (
          <div className="absolute top-3 right-3 bg-orange-600 text-white text-[10px] uppercase font-black px-2 py-1 rounded-sm shadow-sm z-10 tracking-wider">
            {t("productDetails.lowStock")}
          </div>
        ) : null}

        {/* Overlay gradient on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>

      <div className="p-5 relative">
        <h3 className="text-xl font-bold text-white mb-1 group-hover:text-[var(--accent-gold)] transition-colors font-['Oswald'] uppercase tracking-wide">
          {isArabic ? product.nameAr : product.name}
        </h3>
        <p className="text-xs text-gray-500 mb-4 uppercase tracking-widest">{isArabic ? product.categoryAr : product.category}</p>

        <div className="flex items-center justify-between mt-4">
          <span className="text-2xl font-bold text-[var(--accent-gold)] font-['Oswald']">
            {product.price} {t("productDetails.price")}
          </span>

          <span
            className="w-10 h-10 bg-[var(--accent-gold)] text-black rounded-sm flex items-center justify-center hover:bg-yellow-500 transition-colors shadow-[0_0_10px_rgba(212,175,55,0.2)]"
          >
            <ChevronRight className={`w-6 h-6 stroke-[3px] ${isArabic ? "rotate-180" : ""}`} />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;