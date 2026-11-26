// Tính chiết khấu + VAT. Dùng chung logic với client (client/src/utils/quote.js).
export function computeTotals(lines, tiers, vatPercent) {
  const totalQty = lines.reduce((s, l) => s + l.quantity, 0);
  const subTotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);

  let discountPercent = 0;
  for (const t of tiers) {
    const inRange = totalQty >= t.minQty && (t.maxQty == null || totalQty <= t.maxQty);
    if (inRange) discountPercent = Math.max(discountPercent, t.discountPercent);
  }

  const discountAmount = Math.round((subTotal * discountPercent) / 100);
  const discounted = subTotal - discountAmount;
  const vat = Math.round((discounted * vatPercent) / 100);

  return {
    subTotal,
    discountPercent,
    discountAmount,
    vatPercent,
    vat,
    grandTotal: discounted + vat,
  };
}
