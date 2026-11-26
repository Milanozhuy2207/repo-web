import React, { useState } from 'react';
import { useCart } from '../components/CartContextInstance';
import { api } from '../services/api';
import { PageHeader, inputClass, labelClass } from '../components/admin/ui';

const FIELDS = [
    ['companyName', 'Tên công ty (hiển thị trên báo giá)', 'text'],
    ['tagline', 'Khẩu hiệu cuối báo giá', 'text'],
    ['hotline', 'Hotline', 'text'],
    ['zalo', 'Số Zalo', 'text'],
    ['email', 'Email liên hệ', 'email'],
    ['website', 'Website', 'text'],
    ['vatPercent', 'Thuế VAT (%)', 'number'],
    ['quoteValidDays', 'Báo giá có hiệu lực (ngày)', 'number'],
    ['promoPlatforms', 'Nền tảng áp dụng khuyến mãi', 'text'],
    ['promoBrand', 'Đơn vị sở hữu (trang khuyến mãi)', 'text'],
];

const AdminSettings = () => {
    const { settings, adminCall, refreshData } = useCart();
    const [edits, setEdits] = useState({});
    const form = { ...settings, ...edits };
    const [saving, setSaving] = useState(false);

    const change = (e) => setEdits((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const payload = Object.fromEntries(
            FIELDS.map(([k, , type]) => [k, type === 'number' ? Number(form[k]) : form[k]])
        );
        const res = await adminCall(() => api.updateSettings(payload), 'Đã lưu cài đặt');
        if (res.ok) {
            await refreshData();
            setEdits({});
        }
        setSaving(false);
    };

    return (
        <div className="max-w-3xl mx-auto p-4 md:p-8 space-y-8 font-sans">
            <PageHeader title="Cài đặt hệ thống" subtitle="Thông tin liên hệ, thuế và hiệu lực báo giá." />
            <form onSubmit={submit} className="bg-theme-card border border-theme rounded-[32px] p-8 space-y-5">
                <div className="grid md:grid-cols-2 gap-5">
                    {FIELDS.map(([key, label, type]) => (
                        <div key={key}>
                            <label className={labelClass}>{label}</label>
                            <input
                                type={type}
                                name={key}
                                value={form[key] ?? ''}
                                onChange={change}
                                required
                                min={type === 'number' ? 0 : undefined}
                                step={type === 'number' ? 'any' : undefined}
                                className={inputClass}
                            />
                        </div>
                    ))}
                </div>
                <button type="submit" disabled={saving} className="w-full py-4 bg-[#E10600] disabled:opacity-60 text-white font-black rounded-2xl text-[10px] uppercase shadow-lg shadow-red-600/20 cursor-pointer">
                    {saving ? 'Đang lưu...' : 'Lưu cài đặt'}
                </button>
            </form>
        </div>
    );
};

export default AdminSettings;
