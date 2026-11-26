export const formatMoney = (amount) => Number(amount || 0).toLocaleString('vi-VN') + ' ₫';

export const DEFAULT_SETTINGS = {
  companyName: 'VEN KHEO NETWORK',
  tagline: 'KET NOI THUONG HIEU VOI CONG DONG',
  hotline: '0962500719',
  zalo: '0962500719',
  email: 'contact@venkheo.com',
  website: 'venkheo.com',
  vatPercent: 8,
  quoteValidDays: 7,
  promoPlatforms: 'FACEBOOK GROUP, FACEBOOK PAGE',
  promoBrand: 'VenKheoLLC.',
};

// Nhãn hiển thị của một bậc khuyến mãi
export const tierRange = (t) => (t.maxQty == null ? `TRÊN ${t.minQty - 1} BÀI` : `${t.minQty} - ${t.maxQty} BÀI`);

// Ước tính báo giá ở client (server tính lại khi tạo đơn - logic giống server/src/utils/pricing.js)
export function calcQuote(items, tiers, vatPercent) {
  const totalQty = items.reduce((s, i) => s + (i.quantity || 1), 0);
  const subTotal = items.reduce((s, i) => s + (i.price || 0) * (i.quantity || 1), 0);

  let discountPercent = 0;
  for (const t of tiers) {
    const inRange = totalQty >= t.minQty && (t.maxQty == null || totalQty <= t.maxQty);
    if (inRange) discountPercent = Math.max(discountPercent, t.discountPercent);
  }

  const discountAmount = Math.round((subTotal * discountPercent) / 100);
  const discounted = subTotal - discountAmount;
  const vat = Math.round((discounted * vatPercent) / 100);

  return { totalQty, subTotal, discountPercent, discountAmount, vatPercent, vat, grandTotal: discounted + vat };
}
