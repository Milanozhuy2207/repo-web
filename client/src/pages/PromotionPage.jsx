import React from 'react';
import { useCart } from '../components/CartContextInstance';
import { tierRange } from '../utils/quote';

const HEIGHTS = ['h-[200px]', 'h-[280px]', 'h-[350px]', 'h-[450px]'];
const COLORS = ['bg-[#7c0300]', 'bg-[#a30400]', 'bg-[#c20500]', 'bg-[#E10600]'];

const PromotionPage = () => {
    const { promotions, settings } = useCart();

    const deals = promotions.map((tier, index) => {
        const style = Math.min(index, HEIGHTS.length - 1);
        return {
            id: tier.id,
            range: tierRange(tier),
            discount: `${tier.discountPercent}%`,
            height: HEIGHTS[style],
            bgColor: COLORS[style],
            highlight: tier.highlight,
        };
    });

    return (
        <div className="bg-theme-primary min-h-screen font-sans flex flex-col items-center justify-center py-20 px-4 transition-colors duration-300">
            {/* Main Title */}
            <div className="text-center mb-20">
                <h1 className="text-theme-primary text-6xl md:text-8xl font-black italic tracking-tighter leading-none flex flex-col items-center">
                    <span className="drop-shadow-[0_0_20px_rgba(225,6,0,0.3)]">MUA NHIỀU</span>
                    <span className="drop-shadow-[0_0_20px_rgba(225,6,0,0.3)]">GIẢM ĐẬM</span>
                </h1>
            </div>

            {/* Bars Container */}
            <div className="flex flex-col md:flex-row items-center md:items-end justify-center gap-4 md:gap-6 w-full max-w-6xl mb-12">
                {deals.map((deal) => (
                    <div 
                        key={deal.id} 
                        className={`relative ${deal.height} w-full md:w-full flex flex-col items-center justify-center rounded-[30px] md:rounded-t-[60px] md:rounded-b-none transition-all duration-500 hover:scale-105 cursor-default ${deal.bgColor} py-8 md:py-0`}
                    >
                        {deal.highlight && (
                            <div className="absolute -top-5 md:-top-10 left-1/2 -translate-x-1/2 z-10">
                                <div className="bg-[#fbbf24] text-black text-[8px] md:text-[10px] font-black px-3 md:px-4 py-1.5 rounded-full flex items-center gap-1 whitespace-nowrap shadow-lg">
                                    BÙNG NỔ ⚡
                                </div>
                            </div>
                        )}
                        
                        <div className="text-center px-4">
                            <p className="text-white/80 text-[10px] md:text-xs font-black uppercase tracking-widest mb-1 md:mb-2">
                                BOOKING TỪ
                            </p>
                            <p className="text-white text-sm md:text-lg font-black uppercase mb-2 md:mb-4">
                                {deal.range}
                            </p>
                            <div className="text-white text-5xl md:text-7xl font-black italic tracking-tighter drop-shadow-lg">
                                {deal.discount}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer Text Box */}
            <div className="w-full max-w-4xl bg-theme-secondary backdrop-blur-md border border-theme py-6 px-8 rounded-3xl text-center shadow-xl">
                <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] leading-relaxed">
                    <span className="text-theme-primary">ÁP DỤNG TỰ ĐỘNG CHO PLATFORM: </span>
                    <span className="text-[#E10600]">{settings.promoPlatforms}</span>
                </p>
                <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] mt-2 hidden md:block">
                    <span className="text-theme-primary">THUỘC </span>
                    <span className="text-[#E10600]">{settings.promoBrand}</span>
                </p>
            </div>
        </div>
    );
};

export default PromotionPage;
