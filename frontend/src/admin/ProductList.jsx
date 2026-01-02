import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Trash2, Plus, ShieldCheck, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const token = localStorage.getItem('userToken');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await fetch(`${API_URL}/products`);
            const data = await res.json();
            setProducts(data);
        } catch (error) {
            console.error('Error fetching products:', error);
            toast.error('Failed to load products');
        }
    };

    const handleDeleteClick = (id) => {
        setProductToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const deleteProduct = async (id) => {
        const deletePromise = fetch(`${API_URL}/admin/products/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        toast.promise(deletePromise, {
            loading: 'Deleting product...',
            success: (res) => {
                if (res.ok) {
                    setProducts(products.filter(p => p.id !== id && p._id !== id));
                    return 'Product deleted successfully';
                }
                throw new Error('Failed to delete');
            },
            error: 'Failed to delete product'
        });
    };

    return (
        <div className="p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-black text-white uppercase tracking-tighter font-['Oswald']">Arsenal Inventory</h1>
                        <p className="text-sm text-gray-500 uppercase tracking-widest mt-1">Manage Tactical Gear</p>
                    </div>
                    <Link
                        to={import.meta.env.VITE_ADMIN_PRODUCTS_NEW}
                        className="flex items-center gap-2 bg-[var(--accent-gold)] text-black px-6 py-3 rounded-sm hover:bg-yellow-500 font-bold uppercase tracking-widest shadow-lg shadow-yellow-500/20 active:scale-95 transition-all"
                    >
                        <Plus className="w-5 h-5" /> Add Unit
                    </Link>
                </div>

                <div className="bg-[var(--bg-secondary)] rounded-sm border border-[var(--border-color)] overflow-hidden shadow-2xl">
                    <table className="min-w-full divide-y divide-[var(--border-color)]">
                        <thead className="bg-black/40">
                            <tr>
                                <th className="px-6 py-4 text-left text-[10px] font-black text-[var(--accent-gold)] uppercase tracking-[0.2em]">Visual</th>
                                <th className="px-6 py-4 text-left text-[10px] font-black text-[var(--accent-gold)] uppercase tracking-[0.2em]">Product Ident</th>
                                <th className="px-6 py-4 text-left text-[10px] font-black text-[var(--accent-gold)] uppercase tracking-[0.2em]">Cost</th>
                                <th className="px-6 py-4 text-left text-[10px] font-black text-[var(--accent-gold)] uppercase tracking-[0.2em]">Class</th>
                                <th className="px-6 py-4 text-left text-[10px] font-black text-[var(--accent-gold)] uppercase tracking-[0.2em]">Stock Level</th>
                                <th className="px-6 py-4 text-right text-[10px] font-black text-[var(--accent-gold)] uppercase tracking-[0.2em]">Command</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-color)] bg-[var(--bg-secondary)] text-gray-300">
                            {products.map((product) => (
                                <tr key={product.id || product._id} className="hover:bg-white/5 transition-colors group">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="w-12 h-12 rounded-sm bg-black/40 border border-[var(--border-color)] p-1">
                                            <img src={product.images && product.images[0]} alt={product.name} className="h-full w-full object-contain" />
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-bold text-white tracking-wide truncate max-w-xs font-['Oswald'] uppercase">{product.name}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-light text-[var(--accent-gold)]">
                                        {product.price} DZD
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-xs uppercase tracking-widest text-gray-500">
                                        {product.category}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-sm text-xs font-bold uppercase tracking-widest ${product.stock > 0 ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                                            {product.stock} Units
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <Link to={import.meta.env.VITE_ADMIN_PRODUCTS_EDIT.replace(':id', product._id)} className="text-gray-400 hover:text-[var(--accent-gold)] mr-4 transition-colors">
                                            <Edit className="w-4 h-4 inline" />
                                        </Link>
                                        <button onClick={() => handleDeleteClick(product._id)} className="text-gray-400 hover:text-red-500 transition-colors">
                                            <Trash2 className="w-4 h-4 inline" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <ConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={() => deleteProduct(productToDelete)}
                title="Confirm Decommission"
                message="Are you sure you want to remove this unit from the arsenal? This action is irreversible."
                confirmText="Burn It"
            />
        </div>
    );
};

export default ProductList;
