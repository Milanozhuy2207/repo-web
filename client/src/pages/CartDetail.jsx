import React, { useState } from 'react';
import { useCart } from "../components/CartContextInstance"
import { FiTrash2, FiShoppingCart, FiArrowLeft, FiPlus, FiMinus, FiCheckCircle, FiDownload } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { formatMoney } from '../utils/quote';
import { generateQuotePdf } from '../utils/quotePdf';

const inputClass = "w-full bg-theme-primary border border-theme rounded-xl px-4 py-3 text-sm font-bold text-theme-primary outline-none focus:border-[#E10600] transition-all";

const CartDetail = () => {
    const { cartItems, removeFromCart, updateQuantity, checkout, quote, settings } = useCart()

    const [customer, setCustomer] = useState({ name: '', phone: '', email: '', note: '' });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [placedOrder, setPlacedOrder] = useState(null);

    const handleChange = (e) => setCustomer(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const downloadPdf = async (order) => {
        try {
            await generateQuotePdf(order, settings);
        } catch (err) {
            console.error('Không tạo được PDF:', err);
            setError('Không tạo được file PDF, vui lòng thử lại.');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const order = await checkout(customer);
            setPlacedOrder(order);
            await downloadPdf(order);
        } catch (err) {
            setError(err.message || 'Không gửi được yêu cầu, vui lòng thử lại.');
        } finally {
            setSubmitting(false);
        }
    };

    if (placedOrder) {
        return (
            <div className="min-h-screen bg-theme-primary pt-24 pb-12 px-4 flex items-center justify-center font-sans">
                <div className="max-w-lg w-full bg-theme-secondary border border-theme rounded-[32px] p-8 md:p-12 text-center shadow-xl">
                    <FiCheckCircle size={64} className="text-green-500 mx-auto mb-6" />
                    <h2 className="text-theme-primary text-2xl font-black uppercase tracking-tight mb-2">Đã gửi yêu cầu báo giá</h2>
                    <p className="text-theme-muted text-sm font-medium mb-6">
                        Mã báo giá của bạn: <span className="text-[#E10600] font-black">{placedOrder.code}</span>.
                        Chúng tôi sẽ liên hệ qua số {placedOrder.customer.phone} trong thời gian sớm nhất.
                    </p>
                    <p className="text-theme-primary font-black text-xl mb-8">{formatMoney(placedOrder.grandTotal)}</p>
                    <div className="flex flex-col gap-3">
                        <button
                            onClick={() => downloadPdf(placedOrder)}
                            className="w-full bg-[#E10600] hover:bg-red-700 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <FiDownload size={16} /> Tải lại báo giá (PDF)
                        </button>
                        <Link to="/" className="w-full bg-theme-primary border border-theme text-theme-primary font-black py-4 rounded-2xl uppercase tracking-widest text-xs">
                            Về trang chủ
                        </Link>
                    </div>
                    {error && <p className="text-red-500 text-xs font-bold mt-4">{error}</p>}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-theme-primary pt-24 pb-12 px-4 md:px-8 font-sans transition-colors duration-300">
            <div className="max-w-[1200px] mx-auto">
                <div className="mb-8 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2 text-theme-muted hover:text-[#E10600] transition-colors font-bold uppercase tracking-wider text-xs">
                        <FiArrowLeft size={16} /> Quay lại trang chủ
                    </Link>
                    {cartItems.length > 0 && (
                        <h1 className="text-theme-primary text-2xl md:text-4xl font-black uppercase tracking-tight">Chi Tiết Báo Giá</h1>
                    )}
                </div>

                {cartItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 px-4">
                        <div className="relative mb-8">
                            <div className="absolute inset-0 bg-[#E10600] blur-[100px] opacity-10 animate-pulse"></div>
                            <div className="relative bg-theme-secondary p-10 rounded-[40px] border border-theme shadow-2xl">
                                <FiShoppingCart size={80} className="text-[#E10600] opacity-20" />
                            </div>
                        </div>
                        <h2 className="text-theme-primary text-2xl md:text-3xl font-black uppercase tracking-tight mb-4 text-center">Giỏ hàng của bạn đang trống</h2>
                        <p className="text-theme-muted font-medium mb-10 text-center max-w-md">Hãy khám phá các kênh cộng đồng và dịch vụ của VenKheoLLC để bắt đầu chiến dịch truyền thông của bạn.</p>
                        <Link to="/" className="bg-[#E10600] hover:bg-red-700 text-white font-black px-10 py-5 rounded-2xl uppercase tracking-[0.2em] transition-all shadow-2xl shadow-red-500/40 active:scale-95 text-sm">
                            Bắt đầu ngay
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Items List */}
                        <div className="lg:col-span-2 space-y-4">
                            {cartItems.map(item => (
                                <div key={item.id} className="bg-theme-secondary p-4 md:p-6 rounded-[24px] border border-theme flex flex-col md:flex-row justify-between items-center gap-4 transition-all hover:border-[#E10600]/30 shadow-sm group">
                                    <div className="flex items-center gap-4 w-full md:w-auto">
                                        <div className="h-16 w-16 rounded-xl overflow-hidden bg-theme-primary shrink-0">
                                            <img 
                                                src={item.image || '/favicon.svg'} 
                                                alt={item.name} 
                                                className="h-full w-full object-cover"
                                                onError={(e) => {
                                                    e.target.src = '/favicon.svg';
                                                    e.target.className = "h-full w-full object-contain p-2 opacity-20";
                                                }}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <span className="text-[#E10600] text-[10px] font-black uppercase tracking-widest">{item.platform}</span>
                                            <h4 className="text-theme-primary font-black text-sm md:text-lg uppercase leading-tight group-hover:text-[#E10600] transition-colors">{item.name}</h4>
                                            {item.category && (
                                                <p className="text-theme-muted text-xs font-bold mt-1 uppercase tracking-wider">{item.category}</p>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-4 md:gap-8">
                                        {/* Quantity Controls */}
                                        <div className="flex items-center bg-theme-primary rounded-xl border border-theme p-1">
                                            <button 
                                                onClick={() => updateQuantity(item.id, (item.quantity || 1) - 1)}
                                                className="h-8 w-8 flex items-center justify-center text-theme-muted hover:text-[#E10600] transition-colors cursor-pointer"
                                            >
                                                <FiMinus size={14} />
                                            </button>
                                            <span className="w-10 text-center text-theme-primary font-black text-sm">
                                                {item.quantity || 1}
                                            </span>
                                            <button 
                                                onClick={() => updateQuantity(item.id, (item.quantity || 1) + 1)}
                                                className="h-8 w-8 flex items-center justify-center text-theme-muted hover:text-[#E10600] transition-colors cursor-pointer"
                                            >
                                                <FiPlus size={14} />
                                            </button>
                                        </div>

                                        <div className="text-right min-w-[100px]">
                                            <p className="text-theme-muted text-[10px] font-black uppercase tracking-wider mb-1">Thành tiền</p>
                                            <p className="text-theme-primary font-black text-sm md:text-lg">{formatMoney((item.price || 0) * (item.quantity || 1))}</p>
                                        </div>

                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            className="h-12 w-12 rounded-xl bg-theme-primary text-theme-muted hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-all cursor-pointer"
                                        >
                                            <FiTrash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Summary + Checkout */}
                        <div className="lg:col-span-1">
                            <form onSubmit={handleSubmit} className="bg-theme-secondary rounded-[32px] border border-theme p-6 md:p-8 sticky top-32 shadow-xl">
                                <h3 className="text-theme-primary font-black text-xl uppercase tracking-wider mb-6 pb-4 border-b border-theme">Tổng cộng</h3>
                                
                                <div className="space-y-4 mb-8">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-theme-muted font-bold uppercase tracking-wider">Tạm tính</span>
                                        <span className="text-theme-primary font-black">{formatMoney(quote.subTotal)}</span>
                                    </div>
                                    
                                    {quote.discountAmount > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-theme-muted font-bold uppercase tracking-wider">Chiết khấu ({quote.discountPercent}%)</span>
                                            <span className="text-green-500 font-black">-{formatMoney(quote.discountAmount)}</span>
                                        </div>
                                    )}
                                    
                                    <div className="flex justify-between text-sm">
                                        <span className="text-theme-muted font-bold uppercase tracking-wider">Thuế VAT ({quote.vatPercent}%)</span>
                                        <span className="text-theme-primary font-black">{formatMoney(quote.vat)}</span>
                                    </div>
                                    
                                    <div className="pt-6 border-t border-theme flex justify-between items-center">
                                        <span className="text-theme-primary font-black text-lg uppercase tracking-wider">Tổng cộng</span>
                                        <span className="text-[#E10600] font-black text-2xl">{formatMoney(quote.grandTotal)}</span>
                                    </div>
                                </div>

                                {/* Thông tin khách hàng */}
                                <div className="space-y-3 mb-6">
                                    <p className="text-theme-muted text-[10px] font-black uppercase tracking-widest">Thông tin liên hệ</p>
                                    <input name="name" value={customer.name} onChange={handleChange} required minLength={2} maxLength={100} placeholder="Họ và tên *" className={inputClass} />
                                    <input name="phone" value={customer.phone} onChange={handleChange} required type="tel" pattern="[0-9+().\s\-]{8,20}" title="Số điện thoại 8-20 ký tự" placeholder="Số điện thoại *" className={inputClass} />
                                    <input name="email" value={customer.email} onChange={handleChange} type="email" maxLength={120} placeholder="Email (không bắt buộc)" className={inputClass} />
                                    <textarea name="note" value={customer.note} onChange={handleChange} rows={2} maxLength={1000} placeholder="Ghi chú (không bắt buộc)" className={`${inputClass} resize-none`} />
                                </div>

                                {error && <p className="text-red-500 text-xs font-bold mb-4">{error}</p>}

                                <button 
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full bg-[#E10600] hover:bg-red-700 disabled:opacity-60 text-white font-black py-5 rounded-2xl uppercase tracking-[0.2em] transition-all shadow-xl shadow-red-500/20 active:scale-95 cursor-pointer text-sm mb-4"
                                >
                                    {submitting ? 'Đang gửi...' : 'Gửi yêu cầu & tải báo giá'}
                                </button>
                                
                                <p className="text-[10px] text-theme-muted text-center font-bold uppercase leading-relaxed opacity-60">
                                    * Báo giá có hiệu lực trong {settings.quoteValidDays} ngày. <br />
                                    Hotline hỗ trợ: {settings.hotline}
                                </p>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CartDetail;
