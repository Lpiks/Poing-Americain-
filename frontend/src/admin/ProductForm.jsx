import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, X, Loader2, Save, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const ProductForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const token = localStorage.getItem('userToken');

    const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'dfvdfvdfv'; // User should replace
    const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'poing_store'; // Updated default

    const [uploading, setUploading] = useState(false);
    const [formLoading, setFormLoading] = useState(isEditMode);
    const [pageError, setPageError] = useState(null);
    const [formData, setFormData] = useState({
        id: '',
        name: '',
        nameAr: '',
        price: '',
        category: '',
        categoryAr: '',
        description: '',
        descriptionAr: '',
        stock: 10,
        images: []
    });

    useEffect(() => {
        if (isEditMode) {
            fetchProduct();
        }
    }, [id]);

    const fetchProduct = async () => {
        setFormLoading(true);
        setPageError(null);
        try {
            const res = await fetch(`${API_URL}/admin/products/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                const data = await res.json();
                if (!data || Object.keys(data).length === 0) {
                    setPageError("The server returned an empty product object.");
                    return;
                }

                // Defensive mapping with defaults
                const mappedData = {
                    id: String(data.id || data._id || ''),
                    name: String(data.name || ''),
                    nameAr: String(data.nameAr || ''),
                    price: data.price !== undefined && data.price !== null ? data.price : '',
                    category: String(data.category || ''),
                    categoryAr: String(data.categoryAr || ''),
                    description: String(data.description || ''),
                    descriptionAr: String(data.descriptionAr || ''),
                    stock: data.stock !== undefined && data.stock !== null ? data.stock : 10,
                    images: Array.isArray(data.images) ? data.images : []
                };

                setFormData(mappedData);
            } else {
                const errorText = await res.text();
                let errorMsg = `Server error (${res.status})`;
                try {
                    const errorJson = JSON.parse(errorText);
                    errorMsg = errorJson.message || errorMsg;
                } catch (e) { }

                setPageError(errorMsg);

                if (res.status === 401) {
                    toast.error("Your session expired. Please log in again.");
                    navigate(import.meta.env.VITE_ADMIN_LOGIN);
                }
            }
        } catch (error) {
            console.error('Admin: Critical Network Error:', error);
            setPageError(`Network Error: ${error.message}. Is the backend running at ${API_URL}?`);
            toast.error('Network Error: Failed to fetch product');
        } finally {
            setFormLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setUploading(true);
        const uploadedUrls = [];

        try {
            for (const file of files) {
                const data = new FormData();
                data.append('file', file);
                data.append('upload_preset', UPLOAD_PRESET);

                const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
                    method: 'POST',
                    body: data
                });

                const fileData = await res.json();

                if (fileData.secure_url) {
                    uploadedUrls.push(fileData.secure_url);
                } else {
                    throw new Error(fileData.error?.message || "Upload failed");
                }
            }

            setFormData(prev => ({
                ...prev,
                images: [...prev.images, ...uploadedUrls]
            }));
            toast.success(`${uploadedUrls.length} images uploaded!`);
        } catch (error) {
            console.error("Upload error detail:", error);
            toast.error(`Upload failed: ${error.message}`);
        } finally {
            setUploading(false);
        }
    };

    const removeImage = (urlToRemove) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter(url => url !== urlToRemove)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const method = isEditMode ? 'PUT' : 'POST';
        const url = isEditMode ? `${API_URL}/admin/products/${id}` : `${API_URL}/admin/products`;

        const savePromise = fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        });

        toast.promise(savePromise, {
            loading: isEditMode ? 'Updating asset...' : 'Registering asset...',
            success: async (res) => {
                if (res.ok) {
                    navigate(import.meta.env.VITE_ADMIN_PRODUCTS);
                    return isEditMode ? 'Asset updated' : 'Asset commissioned';
                }
                const errorData = await res.json();
                throw new Error(errorData.message || 'Failed to save');
            },
            error: (err) => `Error: ${err.message}`
        });
    };

    return (
        <div className="min-h-screen bg-gray-900 p-8 relative">
            {formLoading && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
                    <Loader2 className="w-12 h-12 text-[var(--accent-gold)] animate-spin" />
                </div>
            )}
            <div className="max-w-5xl mx-auto">
                <div className="flex justify-between items-center mb-8 border-b border-[var(--border-color)] pb-6">
                    <div>
                        <h2 className="text-3xl font-black text-white uppercase tracking-tighter font-['Oswald']">{isEditMode ? 'Edit Asset Protocol' : 'New Asset Registration'}</h2>
                        <p className="text-gray-500 uppercase tracking-widest text-xs mt-1">Classified Equipment Management</p>
                    </div>
                    <button
                        onClick={() => navigate(import.meta.env.VITE_ADMIN_PRODUCTS)}
                        className="group flex items-center gap-2 text-gray-500 hover:text-[var(--accent-gold)] transition-colors uppercase font-bold text-xs tracking-widest"
                    >
                        <div className="p-2 border border-current rounded-sm group-hover:bg-[var(--accent-gold)] group-hover:text-black transition-all">
                            <ArrowLeft className="w-4 h-4" />
                        </div>
                        Abort Mission
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {pageError && (
                        <div className="p-4 bg-red-900/20 border border-red-500/50 text-red-500 rounded-sm text-sm font-bold uppercase tracking-wide">
                            Error: {pageError}
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Info Column */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* General Info */}
                            <div className="bg-[var(--bg-secondary)] p-6 rounded-sm border border-[var(--border-color)] shadow-xl">
                                <h3 className="text-[10px] uppercase font-black tracking-[0.2em] text-[var(--accent-gold)] mb-6 flex items-center gap-2">
                                    <span className="w-1 h-4 bg-[var(--accent-gold)] inline-block"></span>
                                    Core Specifications
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-1">
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">Asset ID (Internal)</label>
                                        <input name="id" value={formData.id} onChange={handleChange} className="w-full bg-black/30 border border-[var(--border-color)] text-white rounded-sm p-3 focus:border-[var(--accent-gold)] outline-none font-mono text-sm transition-colors" required placeholder="e.g. MK-TACT-01" />
                                    </div>
                                    <div className="md:col-span-1">
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">Unit Price (DZD)</label>
                                        <input name="price" type="number" value={formData.price} onChange={handleChange} className="w-full bg-black/30 border border-[var(--border-color)] text-[var(--accent-gold)] font-bold rounded-sm p-3 focus:border-[var(--accent-gold)] outline-none font-mono text-sm transition-colors" required placeholder="0.00" />
                                    </div>
                                    <div className="md:col-span-1">
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">Inventory Stock</label>
                                        <input name="stock" type="number" value={formData.stock} onChange={handleChange} className="w-full bg-black/30 border border-[var(--border-color)] text-white rounded-sm p-3 focus:border-[var(--accent-gold)] outline-none font-mono text-sm transition-colors" required />
                                    </div>
                                </div>
                            </div>

                            {/* Descriptions */}
                            <div className="bg-[var(--bg-secondary)] p-6 rounded-sm border border-[var(--border-color)] shadow-xl">
                                <h3 className="text-[10px] uppercase font-black tracking-[0.2em] text-[var(--accent-gold)] mb-6 flex items-center gap-2">
                                    <span className="w-1 h-4 bg-[var(--accent-gold)] inline-block"></span>
                                    Tactical Description
                                </h3>
                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">Detail (English)</label>
                                        <textarea name="description" rows="5" value={formData.description} onChange={handleChange} className="w-full bg-black/30 border border-[var(--border-color)] text-gray-300 rounded-sm p-3 focus:border-[var(--accent-gold)] outline-none transition-colors text-sm leading-relaxed"></textarea>
                                    </div>
                                    <div className="text-right" dir="rtl">
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">الوصف (Arabic)</label>
                                        <textarea name="descriptionAr" rows="5" value={formData.descriptionAr} onChange={handleChange} className="w-full bg-black/30 border border-[var(--border-color)] text-gray-300 rounded-sm p-3 focus:border-[var(--accent-gold)] outline-none font-arabic transition-colors text-sm leading-relaxed"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar Column */}
                        <div className="lg:col-span-1 space-y-8">
                            {/* Bilingual Names */}
                            <div className="bg-[var(--bg-secondary)] p-6 rounded-sm border border-[var(--border-color)] shadow-xl">
                                <h3 className="text-[10px] uppercase font-black tracking-[0.2em] text-[var(--accent-gold)] mb-6 flex items-center gap-2">
                                    <span className="w-1 h-4 bg-[var(--accent-gold)] inline-block"></span>
                                    Designation
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">Name (EN)</label>
                                        <input name="name" value={formData.name} onChange={handleChange} className="w-full bg-black/30 border border-[var(--border-color)] text-white rounded-sm p-3 focus:border-[var(--accent-gold)] outline-none transition-colors text-sm font-bold" required />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">Category (EN)</label>
                                        <input name="category" value={formData.category} onChange={handleChange} className="w-full bg-black/30 border border-[var(--border-color)] text-white rounded-sm p-3 focus:border-[var(--accent-gold)] outline-none transition-colors text-sm" />
                                    </div>
                                    <div className="pt-4 border-t border-[var(--border-color)]"></div>
                                    <div className="text-right" dir="rtl">
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">الاسم (AR)</label>
                                        <input name="nameAr" value={formData.nameAr} onChange={handleChange} className="w-full bg-black/30 border border-[var(--border-color)] text-white rounded-sm p-3 focus:border-[var(--accent-gold)] outline-none font-arabic font-bold transition-colors text-sm" required />
                                    </div>
                                    <div className="text-right" dir="rtl">
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">الفئة (AR)</label>
                                        <input name="categoryAr" value={formData.categoryAr} onChange={handleChange} className="w-full bg-black/30 border border-[var(--border-color)] text-white rounded-sm p-3 focus:border-[var(--accent-gold)] outline-none font-arabic transition-colors text-sm" />
                                    </div>
                                </div>
                            </div>

                            {/* Images */}
                            <div className="bg-[var(--bg-secondary)] p-6 rounded-sm border border-[var(--border-color)] shadow-xl">
                                <h3 className="text-[10px] uppercase font-black tracking-[0.2em] text-[var(--accent-gold)] mb-6 flex items-center gap-2">
                                    <span className="w-1 h-4 bg-[var(--accent-gold)] inline-block"></span>
                                    Visual Intel
                                </h3>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-2">
                                        {formData.images.map((url, index) => {
                                            const displayUrl = (url.startsWith('http') || url.startsWith('data:'))
                                                ? url
                                                : (url.startsWith('/') ? url : `/${url}`);

                                            return (
                                                <div key={index} className="relative group aspect-square rounded-sm overflow-hidden border border-[var(--border-color)] bg-black/50">
                                                    <img src={displayUrl} alt="Asset" className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeImage(url)}
                                                        className="absolute top-1 right-1 bg-red-600/90 text-white p-1 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                                                    >
                                                        <X size={12} strokeWidth={3} />
                                                    </button>
                                                </div>
                                            );
                                        })}

                                        <label className={`cursor-pointer aspect-square rounded-sm border border-dashed border-[var(--border-color)] flex flex-col items-center justify-center gap-2 hover:border-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/5 transition-all group ${uploading ? 'pointer-events-none opacity-50' : ''}`}>
                                            {uploading ? (
                                                <Loader2 className="w-5 h-5 text-[var(--accent-gold)] animate-spin" />
                                            ) : (
                                                <>
                                                    <Upload className="w-5 h-5 text-gray-500 group-hover:text-[var(--accent-gold)] transition-colors" />
                                                    <span className="text-[10px] font-black uppercase text-gray-500 group-hover:text-[var(--accent-gold)] tracking-widest">Upload</span>
                                                </>
                                            )}
                                            <input type="file" multiple className="hidden" onChange={handleImageUpload} accept="image/*" />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-6 border-t border-[var(--border-color)] sticky bottom-0 bg-[var(--bg-primary)]/95 backdrop-blur-md p-4 -mx-4 lg:mx-0 z-10 border-t-[var(--accent-gold)]/20">
                        <button type="button" onClick={() => navigate(import.meta.env.VITE_ADMIN_PRODUCTS)} className="px-6 py-3 rounded-sm font-bold text-gray-400 hover:text-white uppercase tracking-widest text-xs transition-colors">Discard Changes</button>
                        <button
                            type="submit"
                            disabled={uploading}
                            className={`px-8 py-3 rounded-sm font-black text-black uppercase tracking-[0.2em] text-xs shadow-[0_0_15px_rgba(212,175,55,0.2)] hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] flex items-center gap-3 transition-all ${uploading ? 'bg-gray-600 cursor-not-allowed' : 'bg-[var(--accent-gold)] hover:bg-yellow-500 active:scale-[0.98]'}`}
                        >
                            <Save className="w-4 h-4" />
                            {isEditMode ? 'Update Asset' : 'Commission Asset'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProductForm;
