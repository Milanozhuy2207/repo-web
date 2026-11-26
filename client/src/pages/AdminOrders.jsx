import React, { useState, useEffect, useCallback } from 'react';
import { FiSearch, FiDownload, FiTrash2, FiEye } from 'react-icons/fi';
import { useCart } from '../components/CartContextInstance';
import { api } from '../services/api';
import { formatMoney } from '../utils/quote';
import { generateQuotePdf } from '../utils/quotePdf';
import { PageHeader, Modal, TableShell, inputClass, labelClass, iconBtn } from '../components/admin/ui';

const STATUS = {
    new: { label: 'Mới', cls: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
    contacted: { label: 'Đã liên hệ', cls: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
    done: { label: 'Hoàn tất', cls: 'bg-green-500/10 text-green-500 border-green-500/20' },
    cancelled: { label: 'Đã hủy', cls: 'bg-red-500/10 text-red-500 border-red-500/20' },
};

const fmtDate = (d) => new Date(d).toLocaleString('vi-VN');

const AdminOrders = () => {
    const { adminCall, settings } = useCart();
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState(null);
    const [status, setStatus] = useState('');
    const [q, setQ] = useState('');
    const [selected, setSelected] = useState(null);
    const [adminNote, setAdminNote] = useState('');

    const load = useCallback(async () => {
        const [list, st] = await Promise.all([
            adminCall(() => api.getOrders({ status, q })),
            adminCall(() => api.getOrderStats()),
        ]);
        if (list.ok) setOrders(list.data);
        if (st.ok) setStats(st.data);
    }, [adminCall, status, q]);

    // Tải lại khi đổi bộ lọc (debounce ô tìm kiếm)
    useEffect(() => {
        const t = setTimeout(load, 250);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status, q]);

    const changeStatus = async (order, next) => {
        const res = await adminCall(() => api.updateOrder(order.id, { status: next }), 'Đã cập nhật trạng thái');
        if (res.ok) {
            if (selected?.id === order.id) setSelected(res.data);
            load();
        }
    };

    const saveNote = async () => {
        const res = await adminCall(() => api.updateOrder(selected.id, { adminNote }), 'Đã lưu ghi chú');
        if (res.ok) {
            setSelected(res.data);
            load();
        }
    };

    const remove = async (order) => {
        if (!window.confirm(`Xóa đơn ${order.code}?`)) return;
        const res = await adminCall(() => api.deleteOrder(order.id), 'Đã xóa đơn');
        if (res.ok) {
            setSelected(null);
            load();
        }
    };

    const open = (order) => {
        setSelected(order);
        setAdminNote(order.adminNote || '');
    };

    const cards = stats && [
        { label: 'Tổng đơn', value: stats.total },
        { label: 'Đơn mới', value: stats.counts.new },
        { label: 'Hoàn tất', value: stats.counts.done },
        { label: 'Giá trị (không tính đơn hủy)', value: formatMoney(stats.revenue) },
    ];

    return (
        <div className="max-w-[1600px] mx-auto p-4 md:p-8 space-y-8 font-sans">
            <PageHeader title="Đơn báo giá" subtitle="Yêu cầu báo giá khách hàng gửi từ website." />

            {cards && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {cards.map((c) => (
                        <div key={c.label} className="bg-theme-card p-6 rounded-[28px] border border-theme">
                            <p className="text-theme-muted text-[10px] font-black uppercase tracking-[0.2em] mb-1">{c.label}</p>
                            <p className="text-2xl font-black text-theme-primary tracking-tighter">{c.value}</p>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex flex-col md:flex-row gap-4 bg-theme-card p-4 rounded-[28px] border border-theme">
                <div className="relative flex-1">
                    <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-[#E10600]" />
                    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo mã, tên, SĐT, email..." className={`${inputClass} pl-14`} />
                </div>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputClass} md:w-56`}>
                    <option value="">Tất cả trạng thái</option>
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
            </div>

            <TableShell headers={['Mã', 'Khách hàng', 'Tổng tiền', 'Trạng thái', 'Ngày tạo', 'Hành động']} empty={orders.length === 0}>
                {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-theme-secondary/10 transition-colors">
                        <td className="px-6 py-5 font-black text-[#E10600]">{o.code}</td>
                        <td className="px-6 py-5">
                            <p className="text-theme-primary font-black text-sm">{o.customer.name}</p>
                            <p className="text-theme-muted text-xs font-bold">{o.customer.phone}</p>
                        </td>
                        <td className="px-6 py-5">
                            <p className="text-theme-primary font-black">{formatMoney(o.grandTotal)}</p>
                            <p className="text-theme-muted text-[10px] font-bold uppercase">{o.items.length} mục</p>
                        </td>
                        <td className="px-6 py-5">
                            <select
                                value={o.status}
                                onChange={(e) => changeStatus(o, e.target.value)}
                                className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase border outline-none cursor-pointer bg-transparent ${STATUS[o.status].cls}`}
                            >
                                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k} className="text-black">{v.label}</option>)}
                            </select>
                        </td>
                        <td className="px-6 py-5 text-theme-muted text-xs font-bold">{fmtDate(o.createdAt)}</td>
                        <td className="px-6 py-5">
                            <div className="flex justify-end gap-2">
                                <button onClick={() => open(o)} className={`${iconBtn} hover:bg-blue-600 hover:text-white`} title="Chi tiết"><FiEye size={16} /></button>
                                <button onClick={() => generateQuotePdf(o, settings)} className={`${iconBtn} hover:bg-green-600 hover:text-white`} title="Tải PDF"><FiDownload size={16} /></button>
                                <button onClick={() => remove(o)} className={`${iconBtn} hover:bg-red-600 hover:text-white`} title="Xóa"><FiTrash2 size={16} /></button>
                            </div>
                        </td>
                    </tr>
                ))}
            </TableShell>

            {selected && (
                <Modal title={`Đơn ${selected.code}`} onClose={() => setSelected(null)} wide>
                    <div className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className={labelClass}>Khách hàng</p>
                                <p className="text-theme-primary font-black">{selected.customer.name}</p>
                                <p className="text-theme-secondary font-bold">{selected.customer.phone}</p>
                                {selected.customer.email && <p className="text-theme-secondary font-bold">{selected.customer.email}</p>}
                            </div>
                            <div>
                                <p className={labelClass}>Thời gian</p>
                                <p className="text-theme-primary font-bold">Tạo: {fmtDate(selected.createdAt)}</p>
                                <p className="text-theme-secondary font-bold">Hết hạn: {fmtDate(selected.expiresAt)}</p>
                            </div>
                            {selected.customer.note && (
                                <div className="md:col-span-2">
                                    <p className={labelClass}>Ghi chú của khách</p>
                                    <p className="text-theme-primary font-medium whitespace-pre-wrap">{selected.customer.note}</p>
                                </div>
                            )}
                        </div>

                        <div className="border border-theme rounded-2xl overflow-hidden">
                            {selected.items.map((it) => (
                                <div key={it.refId} className="flex justify-between gap-4 px-5 py-3 border-b border-theme last:border-0 text-sm">
                                    <div>
                                        <p className="text-theme-primary font-black">{it.name}</p>
                                        <p className="text-theme-muted text-[10px] font-bold uppercase">{it.platform} • SL {it.quantity} × {formatMoney(it.price)}</p>
                                    </div>
                                    <p className="text-theme-primary font-black whitespace-nowrap">{formatMoney(it.price * it.quantity)}</p>
                                </div>
                            ))}
                            <div className="px-5 py-4 bg-theme-secondary/30 text-sm space-y-1">
                                <div className="flex justify-between"><span className="text-theme-muted font-bold">Tạm tính</span><span className="font-black text-theme-primary">{formatMoney(selected.subTotal)}</span></div>
                                {selected.discountAmount > 0 && <div className="flex justify-between"><span className="text-theme-muted font-bold">Chiết khấu ({selected.discountPercent}%)</span><span className="font-black text-green-500">-{formatMoney(selected.discountAmount)}</span></div>}
                                <div className="flex justify-between"><span className="text-theme-muted font-bold">VAT ({selected.vatPercent}%)</span><span className="font-black text-theme-primary">{formatMoney(selected.vat)}</span></div>
                                <div className="flex justify-between text-lg pt-2 border-t border-theme"><span className="font-black text-theme-primary">Tổng cộng</span><span className="font-black text-[#E10600]">{formatMoney(selected.grandTotal)}</span></div>
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>Ghi chú nội bộ</label>
                            <textarea value={adminNote} onChange={(e) => setAdminNote(e.target.value)} rows={3} maxLength={2000} className={`${inputClass} resize-none`} />
                            <div className="flex flex-wrap gap-3 mt-4">
                                <button onClick={saveNote} className="px-6 py-3 bg-[#E10600] text-white font-black rounded-2xl text-[10px] uppercase cursor-pointer">Lưu ghi chú</button>
                                <button onClick={() => generateQuotePdf(selected, settings)} className="px-6 py-3 bg-theme-secondary border border-theme text-theme-primary font-black rounded-2xl text-[10px] uppercase cursor-pointer">Tải PDF</button>
                                <select value={selected.status} onChange={(e) => changeStatus(selected, e.target.value)} className="px-4 py-3 bg-theme-secondary border border-theme text-theme-primary font-black rounded-2xl text-[10px] uppercase outline-none cursor-pointer">
                                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default AdminOrders;
