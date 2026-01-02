
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CheckCircle, ShoppingBag, ChevronRight, MessageCircle, X, ChevronLeft, Loader2, ShieldCheck, Star } from "lucide-react";
import { products, WHATSAPP_NUMBER } from "../constants";
import CheckoutModal from "./CheckoutModal";
import Footer from "../components/Footer";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImageOpen, setIsImageOpen] = useState(false);
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const res = await fetch(`${API_URL}/products/${id}`);
      if (res.ok) {
        const data = await res.json();
        setProduct(data);
      } else {
        setProduct(null);
      }
    } catch (error) {
      console.error("Error fetching product:", error);
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] text-[var(--accent-gold)]">
      <Loader2 className="w-10 h-10 animate-spin" />
    </div>
  );

  if (!product)
    return <div className="text-center py-20 bg-[var(--bg-primary)] min-h-screen text-white text-2xl font-['Oswald'] uppercase">Product Not Found</div>;

  // WhatsApp Message Logic
  const whatsappMessage = encodeURIComponent(
    `Salam! I am interested in the ${isArabic ? product.nameAr : product.name} (Price: ${product.price} DZD). Is it available?`
  );

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col">
      {/* Breadcrumb / Back Button Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-28 pb-6">
        <button
          onClick={() => navigate("/")}
          className="group flex items-center gap-2 text-gray-400 hover:text-[var(--accent-gold)] transition-colors text-sm uppercase tracking-widest font-bold"
        >
          <ChevronRight className={`w-4 h-4 group-hover:-translate-x-1 transition-transform ${isArabic ? "" : "rotate-180"}`} />
          {t("productDetails.backToProducts")}
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-grow w-full pb-20">
        <div className="bg-[var(--bg-secondary)] rounded-sm border border-[var(--border-color)] overflow-hidden shadow-2xl relative">

          {/* Decorative Corner Accent */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[var(--accent-gold)]/20 to-transparent pointer-events-none"></div>

          <div className="grid md:grid-cols-2 gap-0">
            {/* Image Gallery Side */}
            <div className="p-8 md:p-12 bg-black/20 border-b md:border-b-0 md:border-r border-[var(--border-color)] h-full flex flex-col">
              <div
                className="relative flex-grow overflow-hidden rounded-sm bg-[var(--bg-card)] cursor-zoom-in group aspect-square flex items-center justify-center border border-[var(--border-color)] shadow-inner"
                onClick={() => setIsImageOpen(true)}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
                <img
                  src={product.images && product.images[selectedImage]}
                  alt={isArabic ? product.nameAr : product.name}
                  className="max-w-full max-h-full object-contain transition-transform duration-700 group-hover:scale-110 relative z-10"
                />
                <div className="absolute bottom-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="bg-black/80 text-white text-xs px-2 py-1 rounded uppercase tracking-wider">Click to Zoom</span>
                </div>
              </div>

              {product.images && product.images.length > 1 && (
                <div className="flex gap-4 overflow-x-auto pt-6 pb-2 scrollbar-hide justify-center">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`flex-shrink-0 w-20 h-20 rounded-sm overflow-hidden border-2 transition-all relative ${selectedImage === idx
                        ? "border-[var(--accent-gold)] opacity-100"
                        : "border-gray-800 opacity-60 hover:opacity-100 hover:border-gray-600"
                        }`}
                    >
                      <img
                        src={img}
                        alt="thumbnail"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info Side */}
            <div className="flex flex-col p-8 md:p-12 relative">
              {/* Product Status Tags */}
              <div className="flex items-center gap-3 mb-6">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-sm text-xs font-black uppercase tracking-widest border ${product.stock > 0 ? 'border-green-500/50 text-green-400 bg-green-500/10' : 'border-red-500/50 text-red-400 bg-red-500/10'}`}>
                  {product.stock > 0 ? <CheckCircle className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  {product.stock > 0 ? t("productDetails.inStock") : t("productDetails.outOfStock")}
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-sm text-xs font-black uppercase tracking-widest border border-[var(--accent-gold)]/30 text-[var(--accent-gold)] bg-[var(--accent-gold)]/5">
                  <ShieldCheck className="w-3 h-3" /> Premium Grade
                </span>
              </div>

              <div className="mb-6">
                <span className="text-[var(--accent-gold)] text-xs font-bold uppercase tracking-[0.2em] mb-2 block">
                  {isArabic ? product.categoryAr : product.category}
                </span>
                <h1 className="text-4xl md:text-5xl font-black text-white leading-none tracking-tight font-['Oswald'] uppercase">
                  {isArabic ? product.nameAr : product.name}
                </h1>
              </div>

              <div className="mb-8 flex items-end gap-4 border-b border-[var(--border-color)] pb-8">
                <p className="text-4xl font-black text-[var(--accent-gold)] font-['Oswald']">
                  {product.price.toLocaleString()} <span className="text-lg text-gray-400 font-sans font-normal">DZD</span>
                </p>
                {product.oldPrice && (
                  <p className="text-xl text-gray-600 line-through mb-1 font-['Oswald']">
                    {product.oldPrice.toLocaleString()} DZD
                  </p>
                )}
              </div>

              <div className="prose prose-invert text-gray-400 mb-8 max-w-none text-lg leading-relaxed font-light">
                <p className="whitespace-pre-line">
                  {isArabic ? product.descriptionAr : product.description}
                </p>
              </div>

              <div className="mt-auto space-y-4 pt-4">
                <div className="grid grid-cols-1 gap-4">
                  <button
                    onClick={() => setIsModalOpen(true)}
                    disabled={product.stock <= 0}
                    className={`nav-btn btn-primary w-full py-5 text-base font-black uppercase tracking-widest flex items-center justify-center gap-3 ${product.stock <= 0 ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
                  >
                    <ShoppingBag className="w-5 h-5" /> {t("productDetails.buyNow")}
                  </button>

                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nav-btn btn-secondary w-full py-5 text-base font-black uppercase tracking-widest flex items-center justify-center gap-3 border-gray-700 hover:border-[var(--accent-gold)] text-gray-300 hover:text-[var(--accent-gold)]"
                  >
                    <MessageCircle className="w-5 h-5" /> {t("productDetails.orderWhatsApp")}
                  </a>
                </div>

                <div className="flex items-center justify-center gap-6 mt-6 text-gray-500 text-xs uppercase tracking-widest">
                  <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-[var(--accent-gold)]" /> Verified Quality</span>
                  <span className="flex items-center gap-2"><Star className="w-4 h-4 text-[var(--accent-gold)]" /> 5-Star Rated</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CheckoutModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        product={product}
      />

      {/* Image Lightbox Modal */}
      {isImageOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 animate-in fade-in duration-300"
          onClick={() => setIsImageOpen(false)}
        >
          <button
            className="absolute top-6 right-6 text-white hover:text-[var(--accent-gold)] transition-colors p-2"
            onClick={(e) => { e.stopPropagation(); setIsImageOpen(false); }}
          >
            <X className="w-10 h-10" />
          </button>

          <div className="relative max-w-7xl w-full flex items-center justify-center h-full" onClick={e => e.stopPropagation()}>
            <button
              className="absolute left-4 text-white hover:text-[var(--accent-gold)] transition-all p-4 z-10 hover:bg-white/5 rounded-full"
              onClick={() => setSelectedImage((prev) => (prev === 0 ? product.images.length - 1 : prev - 1))}
            >
              <ChevronLeft className="w-12 h-12" />
            </button>

            <img
              src={product.images[selectedImage]}
              alt="zoom"
              className="max-h-[90vh] max-w-[90vw] object-contain drop-shadow-2xl animate-in zoom-in-95 duration-300"
            />

            <button
              className="absolute right-4 text-white hover:text-[var(--accent-gold)] transition-all p-4 z-10 hover:bg-white/5 rounded-full"
              onClick={() => setSelectedImage((prev) => (prev === product.images.length - 1 ? 0 : prev + 1))}
            >
              <ChevronRight className="w-12 h-12" />
            </button>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/50 text-sm font-['Oswald'] tracking-widest">
              IMAGE {selectedImage + 1} / {product.images.length}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ProductDetails;