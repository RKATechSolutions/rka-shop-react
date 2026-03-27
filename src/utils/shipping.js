const METRO_RANGES = [
  [1000,1999],[2000,2249],[2555,2574],[2740,2786],[3000,3207],[3335,3341],
  [3428,3429],[3750,3810],[4000,4209],[4500,4549],[5000,5199],[6000,6214],
  [7000,7019],[7050,7055],[8000,8999],
];

export function checkPostcode(pc) {
  const n = parseInt(pc, 10);
  if (isNaN(n) || pc.length !== 4) return { valid: false };
  const isMetro = METRO_RANGES.some(([lo, hi]) => n >= lo && n <= hi);
  const cities = {
    2: 'Sydney', 3: 'Melbourne', 4: 'Brisbane',
    5: 'Adelaide', 6: 'Perth', 7: 'Hobart', 8: 'Darwin',
  };
  const city = cities[Math.floor(n / 1000)] || 'Australia';
  return { valid: true, isRegional: !isMetro, city };
}

export function calcShipping(subtotal, postcodeMeta) {
  if (!postcodeMeta || !postcodeMeta.valid) {
    const isFree = subtotal >= 250;
    return { cost: isFree ? 0 : 25, label: isFree ? 'FREE' : '$25 flat rate', isFree, isRegional: false };
  }
  if (postcodeMeta.isRegional) {
    return { cost: 0, label: 'Quote required', isFree: false, isRegional: true };
  }
  const isFree = subtotal >= 250;
  return { cost: isFree ? 0 : 25, label: isFree ? 'FREE' : '$25 flat rate', isFree, isRegional: false };
}
