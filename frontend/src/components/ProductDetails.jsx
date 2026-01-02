
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CheckCircle, ShoppingBag, ChevronRight, MessageCircle, X, ChevronLeft, Loader2 } from "lucide-react";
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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 text-blue-600">
      <Loader2 className="w-10 h-10 animate-spin" />
    </div>
  );

  if (!product)
    return <div className="text-center py-20 bg-gray-50 min-h-screen">Product Not Found</div>;

  // WhatsApp Message Logic
  const whatsappMessage = encodeURIComponent(
    `Salam! I am interested in the ${isArabic ? product.nameAr : product.name} (Price: ${product.price} DZD). Is it available?`
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-grow w-full py-8">

        <button
          onClick={() => navigate("/")}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
        >
          <ChevronRight className={`w-5 h-5 ${isArabic ? "" : "rotate-180"}`} /> {t("productDetails.backToProducts")}
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="grid md:grid-cols-2 gap-8 p-6 md:p-12">
            {/* Image Gallery */}
            <div className="space-y-4">
              <div
                className="overflow-hidden rounded-xl bg-gray-50 cursor-pointer relative group aspect-square"
                onClick={() => setIsImageOpen(true)}
              >
                <img
                  src={product.images && product.images[selectedImage]}
                  alt={isArabic ? product.nameAr : product.name}
                  className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              {product.images && product.images.length > 1 && (
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${selectedImage === idx
                        ? "border-blue-600 ring-2 ring-blue-100"
                        : "border-transparent hover:border-gray-300"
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
            <div className="flex flex-col">
              <div className="mb-6">
                <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-wider mb-3">
                  {isArabic ? product.categoryAr : product.category}
                </span>
                <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
                  {isArabic ? product.nameAr : product.name}
                </h1>
              </div>

              <div className="mb-8">
                <p className="text-4xl font-black text-blue-600">
                  {product.price.toLocaleString()} {t("productDetails.price")}
                </p>
                {product.oldPrice && (
                  <p className="text-lg text-gray-400 line-through mt-1">
                    {product.oldPrice.toLocaleString()} DZD
                  </p>
                )}
              </div>

              <div className="prose prose-blue text-gray-600 mb-8 max-w-none">
                <p className="whitespace-pre-line leading-relaxed">
                  {isArabic ? product.descriptionAr : product.description}
                </p>
              </div>

              <div className="mt-auto space-y-4">
                <div className={`flex items-center gap-2 font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                  <span className="relative flex h-3 w-3">
                    {product.stock > 0 && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    )}
                    <span className={`relative inline-flex rounded-full h-3 w-3 ${product.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`}></span>
                  </span>
                  <span className="text-sm">
                    {product.stock > 0 ? t("productDetails.inStock") : t("productDetails.outOfStock")}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 pt-4">
                  <button
                    onClick={() => setIsModalOpen(true)}
                    disabled={product.stock <= 0}
                    className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all ${product.stock > 0
                      ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200 hover:-translate-y-1 active:scale-95'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      }`}
                  >
                    <ShoppingBag className="w-6 h-6" /> {t("productDetails.buyNow")}
                  </button>

                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-green-500 text-white py-4 rounded-xl font-bold hover:bg-green-600 shadow-lg shadow-green-200 flex items-center justify-center gap-3 transition-all hover:-translate-y-1 active:scale-95"
                  >
                    <MessageCircle className="w-6 h-6" /> {t("productDetails.orderWhatsApp")}
                  </a>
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/95 backdrop-blur-md p-4 animate-in fade-in duration-300"
          onClick={() => setIsImageOpen(false)}
        >
          <button
            className="absolute top-6 right-6 text-white hover:bg-white/10 rounded-full transition-colors p-3"
            onClick={(e) => { e.stopPropagation(); setIsImageOpen(false); }}
          >
            <X className="w-8 h-8" />
          </button>

          <div className="relative max-w-5xl w-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <button
              className="absolute left-0 text-white hover:bg-white/10 rounded-full transition-colors p-4 z-10"
              onClick={() => setSelectedImage((prev) => (prev === 0 ? product.images.length - 1 : prev - 1))}
            >
              <ChevronLeft className="w-10 h-10" />
            </button>

            <img
              src={product.images[selectedImage]}
              alt="zoom"
              className="max-h-[85vh] object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-300"
            />

            <button
              className="absolute right-0 text-white hover:bg-white/10 rounded-full transition-colors p-4 z-10"
              onClick={() => setSelectedImage((prev) => (prev === product.images.length - 1 ? 0 : prev + 1))}
            >
              <ChevronRight className="w-10 h-10" />
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ProductDetails;