export function priceForQty(basePrice, qty, isAggressive = false) {
  const margin = isAggressive ? 0.30 : 0.95;
  const tiers = [
    { min: 1,  max: 9,    disc: 0,    label: 'Standard' },
    { min: 10, max: 19,   disc: 0.08, label: 'Trade (10–19)' },
    { min: 20, max: null, disc: 0.15, label: 'Project (20+)' },
  ];
  const tier = tiers.find(t => qty >= t.min && (t.max === null || qty <= t.max)) || tiers[0];
  const unitPrice = +(basePrice * (1 - tier.disc)).toFixed(2);
  const savings   = +((basePrice - unitPrice) * qty).toFixed(2);
  return { unitPrice, savings, tier, tiers };
}

export function buildTiers(basePrice) {
  return [
    { label: 'Standard',     minQty: 1,  maxQty: 9,    price: +basePrice.toFixed(2),                     discount: 0 },
    { label: 'Trade (10–19)',minQty: 10, maxQty: 19,   price: +(basePrice * 0.92).toFixed(2),            discount: 0.08 },
    { label: 'Project (20+)',minQty: 20, maxQty: null,  price: +(basePrice * 0.85).toFixed(2),            discount: 0.15 },
  ];
}

export const fmt = n =>
  '$' + Number(n).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
