import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

const ProductCard = ({ product }) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  return (
    <Link
      to={`/product/${product._id || product.id}`}
      className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer 
                 transform transition-all duration-300 ease-in-out 
                 hover:-translate-y-2 hover:shadow-2xl group border border-transparent hover:border-blue-50 block"
    >
      {/* 3. IMAGE WRAPPER: Added 'overflow-hidden' so the zoom doesn't spill out */}
      <div className="relative overflow-hidden aspect-[4/5] w-full">
        <img
          src={product.images && product.images.length > 0
            ? (product.images[0].startsWith('http') ? product.images[0] : (product.images[0].startsWith('/') ? product.images[0] : `/${product.images[0]}`))
            : 'https://via.placeholder.com/400x500?text=No+Image'}
          alt={isArabic ? product.nameAr : product.name}
          width="400"
          height="500"
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />

        {/* Stock Badge */}
        {product.stock <= 0 ? (
          <div className="absolute top-3 right-3 bg-red-600 text-white text-[10px] uppercase font-black px-2 py-1 rounded shadow-sm z-10 tracking-wider">
            {t("productDetails.outOfStock")}
          </div>
        ) : product.stock < 5 ? (
          <div className="absolute top-3 right-3 bg-orange-500 text-white text-[10px] uppercase font-black px-2 py-1 rounded shadow-sm z-10 tracking-wider">
            {t("productDetails.lowStock")}
          </div>
        ) : null}
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
          {isArabic ? product.nameAr : product.name}
        </h3>
        <p className="text-sm text-gray-500 mb-3">{isArabic ? product.categoryAr : product.category}</p>

        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-blue-600">
            {product.price} {t("productDetails.price")}
          </span>

          <span
            // Note: Since the parent div now handles the click, this button is visual. 
            // If you prefer the button to be the ONLY click trigger, remove onClick from the top div.
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 flex items-center gap-1 transition-colors"
          >
            {t("productDetails.viewDetails")} <ChevronRight className={`w-4 h-4 ${isArabic ? "rotate-180" : ""}`} />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;