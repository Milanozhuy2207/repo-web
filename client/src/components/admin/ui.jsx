import React from 'react';
import { FiX } from 'react-icons/fi';

export const inputClass =
    'w-full bg-theme-secondary border border-theme rounded-2xl px-5 py-4 text-sm font-bold text-theme-primary outline-none focus:border-[#E10600]';
export const labelClass = 'block text-theme-muted text-[10px] font-black uppercase mb-2';
export const primaryBtn =
    'bg-[#E10600] text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-2 hover:bg-red-700 transition-all shadow-xl shadow-red-600/20 active:scale-95 cursor-pointer';
export const iconBtn =
    'p-3 bg-theme-secondary text-theme-primary rounded-xl transition-all cursor-pointer';

export const PageHeader = ({ title, subtitle, children }) => (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-theme pb-8">
        <div>
            <h1 className="text-theme-primary text-3xl md:text-4xl font-black italic tracking-tighter uppercase">{title}</h1>
            {subtitle && <p className="text-theme-muted text-sm font-medium mt-1">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">{children}</div>
    </div>
);

export const Modal = ({ title, onClose, children, wide = false }) => (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={onClose}></div>
        <div className={`relative bg-theme-card w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} rounded-[40px] border border-theme shadow-2xl overflow-hidden`}>
            <div className="p-6 border-b border-theme flex justify-between items-center bg-[#E10600]">
                <h2 className="font-black text-lg uppercase text-white">{title}</h2>
                <button onClick={onClose} className="text-white/60 hover:text-white cursor-pointer"><FiX size={24} /></button>
            </div>
            <div className="p-8 max-h-[80vh] overflow-y-auto">{children}</div>
        </div>
    </div>
);

export const TableShell = ({ headers, children, empty }) => (
    <div className="bg-theme-card rounded-[32px] border border-theme shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-theme-secondary/30 border-b border-theme">
                    <tr className="text-theme-muted text-[10px] font-black uppercase tracking-[0.2em]">
                        {headers.map((h, i) => (
                            <th key={h} className={`px-6 py-5 ${i === headers.length - 1 ? 'text-right' : ''}`}>{h}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-theme">
                    {children}
                    {empty && (
                        <tr><td colSpan={headers.length} className="px-6 py-16 text-center opacity-30 font-black uppercase text-xs">Không có dữ liệu</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
);
