import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Home, Briefcase, ChevronRight, Plus, X, Trash2 } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { Address } from '../types';

export default function AddressScreen() {
  const navigate = useNavigate();
  const { profile, updateAddress, addAddress, selectAddress, deleteAddress } = useUser();
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAddress) {
      await updateAddress(editingAddress.id, editingAddress);
      setEditingAddress(null);
    }
  };

  const handleDelete = async () => {
    if (editingAddress) {
      setIsDeleting(true);
    }
  };

  const confirmActualDelete = async () => {
    if (editingAddress) {
      await deleteAddress(editingAddress.id);
      setIsDeleting(false);
      setEditingAddress(null);
    }
  };

  const handleAddNew = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const detail = (form.elements.namedItem('detail') as HTMLInputElement).value;
    const label = (form.elements.namedItem('label') as HTMLInputElement).value;
    
    await addAddress({
      label,
      detail,
      type: 'other'
    });
    setIsAddingNew(false);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
      {/* Header */}
      <header className="bg-white px-4 h-14 flex items-center border-b border-gray-100 sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-600">
          <ArrowLeft size={24} className="text-[#FF5722]" />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold text-gray-800 pr-8">Địa chỉ giao hàng</h1>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 space-y-4">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
          {profile.addresses.map((addr, index) => (
            <button
              key={addr.id}
              onClick={() => setEditingAddress(addr)}
              className={`w-full flex items-center gap-4 p-4 text-left hover:bg-gray-50 transition-colors ${
                index !== profile.addresses.length - 1 ? 'border-b border-gray-50' : ''
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500">
                {addr.type === 'home' ? <Home size={20} /> : addr.type === 'work' ? <Briefcase size={20} /> : <Plus size={20} />}
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-800 flex items-center gap-2">
                  {addr.label}
                  {profile.selectedAddressId === addr.id && (
                    <span className="bg-orange-50 text-[#FF5722] text-[10px] px-2 py-0.5 rounded-full uppercase tracking-tighter">Mặc định</span>
                  )}
                </p>
                {addr.detail && <p className="text-sm text-gray-500 line-clamp-1">{addr.detail}</p>}
              </div>
              <ChevronRight size={20} className="text-gray-300" />
            </button>
          ))}
        </div>
      </main>

      {/* Footer Button */}
      <div className="p-4 bg-white border-t border-gray-100">
        <button 
          onClick={() => setIsAddingNew(true)}
          className="w-full bg-[#FF5722] text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-100 active:scale-95 transition-all"
        >
          Thêm địa chỉ mới
        </button>
      </div>

      {/* Edit/Add Modal */}
      <AnimatePresence>
        {(editingAddress || isAddingNew) && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setEditingAddress(null); setIsAddingNew(false); }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full max-w-lg bg-white rounded-t-[32px] sm:rounded-[32px] p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-gray-900">
                  {isAddingNew ? 'Thêm địa chỉ mới' : `Cập nhật ${editingAddress?.label}`}
                </h3>
                <button 
                  onClick={() => { setEditingAddress(null); setIsAddingNew(false); }}
                  className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={isAddingNew ? handleAddNew : handleSave} className="space-y-6">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Tên gợi nhớ (ví dụ: Nhà riêng)</label>
                  <input
                    name="label"
                    required
                    defaultValue={editingAddress?.label || ''}
                    onChange={(e) => editingAddress && setEditingAddress({ ...editingAddress, label: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 font-bold focus:ring-4 focus:ring-orange-100 focus:border-[#FF5722] transition-all"
                    placeholder="Nhà riêng, Công ty..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Địa chỉ chi tiết</label>
                  <textarea
                    name="detail"
                    required
                    defaultValue={editingAddress?.detail || ''}
                    onChange={(e) => editingAddress && setEditingAddress({ ...editingAddress, detail: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 font-bold focus:ring-4 focus:ring-orange-100 focus:border-[#FF5722] transition-all min-h-[120px] resize-none"
                    placeholder="Số nhà, tên đường, phường/xã..."
                  />
                </div>
                
                <div className="space-y-3">
                  <button
                    type="submit"
                    className="w-full bg-[#FF5722] text-white font-black py-5 rounded-2xl shadow-xl shadow-orange-200 active:scale-95 transition-all"
                  >
                    {isAddingNew ? 'Thêm địa chỉ' : 'Lưu thay đổi'}
                  </button>
                  
                  {!isAddingNew && editingAddress?.detail && (
                    <button
                      type="button"
                      onClick={() => {
                        selectAddress(editingAddress.id);
                        setEditingAddress(null);
                        navigate(-1);
                      }}
                      className="w-full bg-gray-900 text-white font-black py-5 rounded-2xl shadow-xl shadow-gray-100 active:scale-95 transition-all"
                    >
                      Sử dụng địa chỉ này
                    </button>
                  )}

                  {!isAddingNew && (
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="w-full bg-red-50 text-red-500 font-bold py-4 rounded-2xl hover:bg-red-100 transition-all flex items-center justify-center gap-2"
                    >
                      <Trash2 size={18} />
                      Xoá địa chỉ này
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleting && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDeleting(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white rounded-[32px] p-8 shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                <Trash2 size={32} />
              </div>
              <h4 className="text-xl font-black text-gray-900 mb-2">Xoá địa chỉ?</h4>
              <p className="text-gray-500 mb-8">
                Bạn có chắc chắn muốn xoá địa chỉ <span className="font-bold text-gray-900">"{editingAddress?.label}"</span>? Hành động này không thể hoàn tác.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setIsDeleting(false)}
                  className="w-full bg-gray-100 text-gray-900 font-bold py-4 rounded-2xl hover:bg-gray-200 transition-all"
                >
                  Huỷ
                </button>
                <button
                  onClick={confirmActualDelete}
                  className="w-full bg-red-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-red-100 active:scale-95 transition-all"
                >
                  Xoá ngay
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
