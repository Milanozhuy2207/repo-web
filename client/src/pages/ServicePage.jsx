import React from 'react';
import { FiCheckCircle } from 'react-icons/fi';
import { useCart } from '../components/CartContextInstance';
import { formatMoney } from '../utils/quote';
import logo from '../assets/logo.png';

const ServicePage = () => {
    const { addToCart, cartItems, services, isLoading } = useCart();

    return (
        <div className="bg-theme-primary min-h-screen font-sans py-24 px-4 transition-colors duration-300">
            {/* Main Header */}
            <div className="text-center mb-16">
                <h1 className="text-theme-primary text-6xl md:text-8xl font-black italic tracking-tighter mb-4 drop-shadow-[0_0_15px_rgba(225,6,0,0.2)]">
                    DỊCH VỤ <span className="text-[#E10600]">VenKheo</span>
                </h1>
                <p className="text-theme-primary text-sm md:text-lg font-medium italic opacity-80 hidden md:block">
                    Bùng nổ Thảo luận Cộng đồng cùng VenKheoLLC.
                </p>
            </div>

            {!isLoading && services.length === 0 && (
                <p className="text-center text-theme-muted font-bold uppercase text-xs tracking-widest">
                    Hiện chưa có gói dịch vụ nào.
                </p>
            )}

            {/* Services Grid */}
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
                {services.map((service) => {
                    const inCart = cartItems.some(item => item.id === service.id);
                    return (
                        <div 
                            key={service.id} 
                            className="bg-[#0f172a] rounded-[60px] p-10 md:p-14 border border-white/5 shadow-2xl flex flex-col items-center transition-all duration-500 hover:translate-y-[-10px] hover:border-[#E10600]/30 group"
                        >
                            {/* Title Section */}
                            <div className="text-center mb-10">
                                <h2 className="text-[#E10600] text-3xl md:text-5xl font-black tracking-tight mb-2">
                                    {service.title || service.name}
                                </h2>
                                <p className="text-gray-500 text-xs font-black uppercase tracking-[0.3em]">
                                    {service.subtitle}
                                </p>
                            </div>

                            {/* Main Goal Box */}
                            <div className="w-full bg-black/60 rounded-[32px] p-6 mb-10 border border-white/5 text-center">
                                <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">MỤC TIÊU CHÍNH:</p>
                                <p className="text-white font-black text-sm md:text-base">{service.mainGoal}</p>
                            </div>

                            {/* Features List */}
                            <div className="w-full space-y-5 mb-12 flex-1">
                                {service.features.map((feature, idx) => (
                                    <div key={idx} className="flex items-start gap-3">
                                        <FiCheckCircle className="text-[#E10600] mt-1 shrink-0" size={16} />
                                        <span className="text-gray-300 text-sm font-bold leading-tight opacity-90">{feature}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Pricing Section */}
                            <div className="w-full text-center mb-10 border-t border-white/5 pt-10">
                                <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-4">
                                    {service.duration}
                                </p>
                                <div className="text-[#E10600] text-3xl md:text-4xl font-black tracking-tighter italic">
                                    {formatMoney(service.price)}
                                </div>
                            </div>

                            {/* Action Button */}
                            <button 
                                onClick={() => addToCart({ ...service, image: service.image || logo })}
                                disabled={inCart}
                                className={`w-full font-black text-xs py-5 rounded-3xl uppercase tracking-[0.1em] transition-all active:scale-95 ${
                                    inCart
                                    ? 'bg-gray-500/20 text-gray-500 cursor-default'
                                    : 'bg-[#E10600] hover:bg-[#b20500] text-white shadow-[0_10px_30px_rgba(225,6,0,0.3)]'
                                }`}
                            >
                                {inCart ? 'ĐÃ THÊM VÀO GIỎ' : 'THÊM VÀO CHIẾN DỊCH'}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ServicePage;
