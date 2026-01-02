import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const ProductForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const token = localStorage.getItem('userToken');

    const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'dfvdfvdfv'; // User should replace
    const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'rahti_store'; // User should replace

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
            console.log("Admin CRUD: Using identifier from URL:", id);
            console.log("Admin CRUD: Token status:", token ? "Token present" : "Token MISSING");

            const res = await fetch(`${API_URL}/admin/products/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            console.log("Admin: Fetch response status:", res.status);

            if (res.ok) {
                const data = await res.json();
                console.log("Admin: RAW DATA received from server:", data);

                if (!data || Object.keys(data).length === 0) {
                    console.warn("Admin: Received empty object from server!");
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

                console.log("Admin: Successfully mapped data to form state:", mappedData);
                setFormData(mappedData);
            } else {
                const errorText = await res.text();
                let errorMsg = `Server error (${res.status})`;
                try {
                    const errorJson = JSON.parse(errorText);
                    errorMsg = errorJson.message || errorMsg;
                } catch (e) { }

                console.error("Admin: Request failed with message:", errorMsg);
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
            console.log("Starting upload to Cloudinary...", { CLOUD_NAME, UPLOAD_PRESET });
            for (const file of files) {
                const data = new FormData();
                data.append('file', file);
                data.append('upload_preset', UPLOAD_PRESET);

                const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
                    method: 'POST',
                    body: data
                });

                const fileData = await res.json();
                console.log("Cloudinary response:", fileData);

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
            loading: isEditMode ? 'Updating product...' : 'Adding product...',
            success: async (res) => {
                if (res.ok) {
                    navigate(import.meta.env.VITE_ADMIN_PRODUCTS);
                    return isEditMode ? 'Product updated successfully' : 'Product added successfully';
                }
                const errorData = await res.json();
                throw new Error(errorData.message || 'Failed to save');
            },
            error: (err) => `Error: ${err.message}`
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8 relative">
            {formLoading && (
                <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-50 flex items-center justify-center">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                </div>
            )}
            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">{isEditMode ? 'Edit Product' : 'Add New Product'}</h2>
                    <button onClick={() => navigate(import.meta.env.VITE_ADMIN_PRODUCTS)} className="text-gray-500 hover:text-gray-700">Cancel</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {pageError && (
                        <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm font-medium">
                            Error: {pageError}
                        </div>
                    )}
                    {/* General Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Internal ID</label>
                            <input name="id" value={formData.id} onChange={handleChange} className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none" required placeholder="e.g. titan-pro-1" />
                        </div>
                        <div className="md:col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Price (DZD)</label>
                            <input name="price" type="number" value={formData.price} onChange={handleChange} className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none" required />
                        </div>
                        <div className="md:col-span-1">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Stock</label>
                            <input name="stock" type="number" value={formData.stock} onChange={handleChange} className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none" required />
                        </div>
                    </div>

                    {/* Bilingual Names */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Name (EN)</label>
                                <input name="name" value={formData.name} onChange={handleChange} className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none" required />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Category (EN)</label>
                                <input name="category" value={formData.category} onChange={handleChange} className="w-full border border-gray-200 rounded-lg p-2.5" />
                            </div>
                        </div>

                        <div className="space-y-4 text-right" dir="rtl">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">الاسم (AR)</label>
                                <input name="nameAr" value={formData.nameAr} onChange={handleChange} className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none font-arabic" required />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">الفئة (AR)</label>
                                <input name="categoryAr" value={formData.categoryAr} onChange={handleChange} className="w-full border border-gray-200 rounded-lg p-2.5 font-arabic" />
                            </div>
                        </div>
                    </div>

                    {/* Image Upload Area */}
                    <div className="space-y-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Product Images</label>

                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {formData.images.map((url, index) => {
                                // Logic to handle local relative paths for admin preview
                                const displayUrl = (url.startsWith('http') || url.startsWith('data:'))
                                    ? url
                                    : (url.startsWith('/') ? url : `/${url}`);

                                return (
                                    <div key={index} className="relative group aspect-square rounded-lg overflow-hidden border border-gray-200 bg-gray-50 text-right">
                                        <img src={displayUrl} alt="Product" className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(url)}
                                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                );
                            })}

                            <label className={`cursor-pointer aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-2 hover:border-blue-500 hover:bg-blue-50 transition-all ${uploading ? 'pointer-events-none opacity-50' : ''}`}>
                                {uploading ? (
                                    <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                                ) : (
                                    <>
                                        <Upload className="w-6 h-6 text-gray-400" />
                                        <span className="text-xs font-medium text-gray-500">Upload</span>
                                    </>
                                )}
                                <input type="file" multiple className="hidden" onChange={handleImageUpload} accept="image/*" />
                            </label>
                        </div>
                    </div>

                    {/* Descriptions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Description (EN)</label>
                            <textarea name="description" rows="5" value={formData.description} onChange={handleChange} className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
                        </div>
                        <div className="text-right" dir="rtl">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">الوصف (AR)</label>
                            <textarea name="descriptionAr" rows="5" value={formData.descriptionAr} onChange={handleChange} className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none font-arabic"></textarea>
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-6 border-t border-gray-100">
                        <button type="button" onClick={() => navigate(import.meta.env.VITE_ADMIN_PRODUCTS)} className="px-6 py-2.5 rounded-lg font-medium text-gray-600 hover:bg-gray-100 transition-colors">Discard</button>
                        <button
                            type="submit"
                            disabled={uploading}
                            className={`px-8 py-2.5 rounded-lg font-bold text-white shadow-lg transition-all ${uploading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:scale-95'}`}
                        >
                            {isEditMode ? 'Update Product' : 'Add Product'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProductForm;
