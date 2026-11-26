import React, { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { useCart } from '../components/CartContextInstance';
import { api } from '../services/api';
import { formatMoney } from '../utils/quote';
import { PageHeader, Modal, TableShell, inputClass, labelClass, primaryBtn, iconBtn } from '../components/admin/ui';

const EMPTY = {
    name: '', title: '', subtitle: '', mainGoal: '', features: '', duration: '',
    price: '', platform: 'Dịch vụ', image: '', sortOrder: 0, active: true,
};

const AdminServices = () => {
    const { adminCall, refreshData } = useCart();
    const [items, setItems] = useState([]);
    const [form, setForm] = useState(null); // null = đóng modal
    const [editingId, setEditingId] = useState(null);

    const load = useCallback(async () => {
        const res = await adminCall(() => api.getAllServices());
        if (res.ok) setItems(res.data);
    }, [adminCall]);

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const openNew = () => {
        setEditingId(null);
        setForm({ ...EMPTY, sortOrder: items.length + 1 });
    };

    const openEdit = (s) => {
        setEditingId(s.id);
        setForm({ ...EMPTY, ...s, features: s.features.join('\n') });
    };

    const change = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    };

    const submit = async (e) => {
        e.preventDefault();
        const payload = {
            name: form.name,
            title: form.title || form.name,
            subtitle: form.subtitle,
            mainGoal: form.mainGoal,
            features: form.features.split('\n').map((x) => x.trim()).filter(Boolean),
            duration: form.duration,
            price: Number(form.price) || 0,
            platform: form.platform || 'Dịch vụ',
            image: form.image,
            sortOrder: Number(form.sortOrder) || 0,
            active: form.active,
        };
        const res = await adminCall(
            () => (editingId ? api.updateService(editingId, payload) : api.createService(payload)),
            editingId ? 'Đã cập nhật gói dịch vụ' : 'Đã thêm gói dịch vụ'
        );
        if (res.ok) {
            setForm(null);
            await load();
            refreshData();
        }
    };

    const remove = async (s) => {
        if (!window.confirm(`Xóa gói "${s.name}"?`)) return;
        const res = await adminCall(() => api.deleteService(s.id), 'Đã xóa gói dịch vụ');
        if (res.ok) {
            await load();
            refreshData();
        }
    };

    return (
        <div className="max-w-[1600px] mx-auto p-4 md:p-8 space-y-8 font-sans">
            <PageHeader title="Gói dịch vụ" subtitle="Quản lý các gói dịch vụ hiển thị ở trang Dịch vụ.">
                <button onClick={openNew} className={primaryBtn}><FiPlus size={18} /> Thêm gói</button>
            </PageHeader>

            <TableShell headers={['Gói', 'Giá', 'Thứ tự', 'Trạng thái', 'Hành động']} empty={items.length === 0}>
                {items.map((s) => (
                    <tr key={s.id} className="hover:bg-theme-secondary/10 transition-colors">
                        <td className="px-6 py-5">
                            <p className="text-theme-primary font-black uppercase">{s.name}</p>
                            <p className="text-theme-muted text-[10px] font-bold uppercase">{s.subtitle} • {s.features.length} quyền lợi</p>
                        </td>
                        <td className="px-6 py-5 text-[#E10600] font-black">{formatMoney(s.price)}</td>
                        <td className="px-6 py-5 font-black text-theme-primary">{s.sortOrder}</td>
                        <td className="px-6 py-5">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${s.active ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-gray-500/10 text-gray-500 border-gray-500/20'}`}>
                                {s.active ? 'Đang bán' : 'Đang ẩn'}
                            </span>
                        </td>
                        <td className="px-6 py-5">
                            <div className="flex justify-end gap-2">
                                <button onClick={() => openEdit(s)} className={`${iconBtn} hover:bg-amber-500 hover:text-white`}><FiEdit2 size={16} /></button>
                                <button onClick={() => remove(s)} className={`${iconBtn} hover:bg-red-600 hover:text-white`}><FiTrash2 size={16} /></button>
                            </div>
                        </td>
                    </tr>
                ))}
            </TableShell>

            {form && (
                <Modal title={editingId ? 'Chỉnh sửa gói dịch vụ' : 'Thêm gói dịch vụ'} onClose={() => setForm(null)} wide>
                    <form onSubmit={submit} className="space-y-5">
                        <div className="grid md:grid-cols-2 gap-5">
                            <div><label className={labelClass}>Tên gói *</label><input name="name" value={form.name} onChange={change} required className={inputClass} /></div>
                            <div><label className={labelClass}>Tiêu đề hiển thị</label><input name="title" value={form.title} onChange={change} className={inputClass} /></div>
                            <div><label className={labelClass}>Phụ đề</label><input name="subtitle" value={form.subtitle} onChange={change} placeholder="KHỞI ĐỘNG" className={inputClass} /></div>
                            <div><label className={labelClass}>Mục tiêu chính</label><input name="mainGoal" value={form.mainGoal} onChange={change} className={inputClass} /></div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Quyền lợi (mỗi dòng một mục)</label>
                                <textarea name="features" value={form.features} onChange={change} rows={5} className={`${inputClass} resize-none`} />
                            </div>
                            <div><label className={labelClass}>Mô tả thời hạn</label><input name="duration" value={form.duration} onChange={change} placeholder="GIÁ TRỊ TRỌN GÓI (7 NGÀY):" className={inputClass} /></div>
                            <div><label className={labelClass}>Giá (VNĐ) *</label><input type="number" min="0" name="price" value={form.price} onChange={change} required className={inputClass} /></div>
                            <div><label className={labelClass}>Thứ tự hiển thị</label><input type="number" name="sortOrder" value={form.sortOrder} onChange={change} className={inputClass} /></div>
                            <div><label className={labelClass}>URL ảnh (để trống dùng logo)</label><input name="image" value={form.image} onChange={change} className={inputClass} /></div>
                            <label className="flex items-center gap-3 text-theme-primary font-black text-xs uppercase cursor-pointer">
                                <input type="checkbox" name="active" checked={form.active} onChange={change} className="w-5 h-5 accent-[#E10600]" /> Đang bán (hiển thị công khai)
                            </label>
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button type="button" onClick={() => setForm(null)} className="flex-1 py-4 bg-theme-secondary text-theme-primary font-black rounded-2xl text-[10px] uppercase border border-theme cursor-pointer">Hủy</button>
                            <button type="submit" className="flex-[2] py-4 bg-[#E10600] text-white font-black rounded-2xl text-[10px] uppercase shadow-lg shadow-red-600/20 cursor-pointer">{editingId ? 'Cập nhật' : 'Thêm mới'}</button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default AdminServices;
