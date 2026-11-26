import React, { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { useCart } from '../components/CartContextInstance';
import { api } from '../services/api';
import { tierRange } from '../utils/quote';
import { PageHeader, Modal, TableShell, inputClass, labelClass, primaryBtn, iconBtn } from '../components/admin/ui';

const EMPTY = { minQty: '', maxQty: '', discountPercent: '', highlight: false };

const AdminPromotions = () => {
    const { adminCall, refreshData } = useCart();
    const [items, setItems] = useState([]);
    const [form, setForm] = useState(null);
    const [editingId, setEditingId] = useState(null);

    const load = useCallback(async () => {
        const res = await adminCall(() => api.getPromotions());
        if (res.ok) setItems(res.data);
    }, [adminCall]);

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const openNew = () => {
        setEditingId(null);
        setForm(EMPTY);
    };

    const openEdit = (p) => {
        setEditingId(p.id);
        setForm({ minQty: p.minQty, maxQty: p.maxQty ?? '', discountPercent: p.discountPercent, highlight: !!p.highlight });
    };

    const change = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    };

    const submit = async (e) => {
        e.preventDefault();
        const payload = {
            minQty: Number(form.minQty),
            maxQty: form.maxQty === '' ? null : Number(form.maxQty),
            discountPercent: Number(form.discountPercent),
            highlight: form.highlight,
        };
        const res = await adminCall(
            () => (editingId ? api.updatePromotion(editingId, payload) : api.createPromotion(payload)),
            editingId ? 'Đã cập nhật mức khuyến mãi' : 'Đã thêm mức khuyến mãi'
        );
        if (res.ok) {
            setForm(null);
            await load();
            refreshData();
        }
    };

    const remove = async (p) => {
        if (!window.confirm(`Xóa mức "${tierRange(p)}"?`)) return;
        const res = await adminCall(() => api.deletePromotion(p.id), 'Đã xóa mức khuyến mãi');
        if (res.ok) {
            await load();
            refreshData();
        }
    };

    return (
        <div className="max-w-[1200px] mx-auto p-4 md:p-8 space-y-8 font-sans">
            <PageHeader title="Khuyến mãi" subtitle="Chiết khấu tự động theo tổng số lượng bài trong giỏ hàng.">
                <button onClick={openNew} className={primaryBtn}><FiPlus size={18} /> Thêm mức</button>
            </PageHeader>

            <TableShell headers={['Số lượng', 'Chiết khấu', 'Nổi bật', 'Hành động']} empty={items.length === 0}>
                {items.map((p) => (
                    <tr key={p.id} className="hover:bg-theme-secondary/10 transition-colors">
                        <td className="px-6 py-5 text-theme-primary font-black uppercase">{tierRange(p)}</td>
                        <td className="px-6 py-5 text-[#E10600] font-black text-lg">{p.discountPercent}%</td>
                        <td className="px-6 py-5 text-theme-muted font-black text-xs uppercase">{p.highlight ? 'Có' : '—'}</td>
                        <td className="px-6 py-5">
                            <div className="flex justify-end gap-2">
                                <button onClick={() => openEdit(p)} className={`${iconBtn} hover:bg-amber-500 hover:text-white`}><FiEdit2 size={16} /></button>
                                <button onClick={() => remove(p)} className={`${iconBtn} hover:bg-red-600 hover:text-white`}><FiTrash2 size={16} /></button>
                            </div>
                        </td>
                    </tr>
                ))}
            </TableShell>

            {form && (
                <Modal title={editingId ? 'Chỉnh sửa mức khuyến mãi' : 'Thêm mức khuyến mãi'} onClose={() => setForm(null)}>
                    <form onSubmit={submit} className="space-y-5">
                        <div className="grid grid-cols-2 gap-5">
                            <div><label className={labelClass}>Từ (bài) *</label><input type="number" min="1" name="minQty" value={form.minQty} onChange={change} required className={inputClass} /></div>
                            <div><label className={labelClass}>Đến (bài, để trống = không giới hạn)</label><input type="number" min="1" name="maxQty" value={form.maxQty} onChange={change} className={inputClass} /></div>
                            <div><label className={labelClass}>Chiết khấu (%) *</label><input type="number" min="0" max="100" step="0.5" name="discountPercent" value={form.discountPercent} onChange={change} required className={inputClass} /></div>
                            <label className="flex items-end pb-4 gap-3 text-theme-primary font-black text-xs uppercase cursor-pointer">
                                <input type="checkbox" name="highlight" checked={form.highlight} onChange={change} className="w-5 h-5 accent-[#E10600]" /> Gắn nhãn "Bùng nổ"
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

export default AdminPromotions;
