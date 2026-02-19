/**
 * Soda data and category definitions.
 * Sugar values are grams per 12oz can (355mL).
 * Tier breakpoints: S(<1g), A(2-9g), B(10-19g), C(20-29g), D(30-40g), F(40g+)
 */

const CATEGORIES = {
  sugar: {
    label: "Sugar Content",
    unit: "g per can",
    description: "Rank these sodas by sugar content per 12oz (355mL) can — from zero-sugar to liquid candy.",
    tiers: {
      S: { label: "Virtually Zero", range: "< 1g (< ¼ tsp)", min: 0, max: 1, color: "#a8d8ea" },
      A: { label: "Very Low", range: "2–9g (½–2 tsp)", min: 2, max: 9, color: "#fdcb6e" },
      B: { label: "Moderate", range: "10–19g (2½–5 tsp)", min: 10, max: 19, color: "#ffeaa7" },
      C: { label: "High", range: "20–29g (5–7 tsp)", min: 20, max: 29, color: "#55efc4" },
      D: { label: "Very High", range: "30–40g (7½–10 tsp)", min: 30, max: 40, color: "#74b9ff" },
      F: { label: "Extreme", range: "40g+ (10+ tsp)", min: 40.1, max: Infinity, color: "#ff7675" },
    },
  },
};

const SODAS = [
  // S tier — zero-sugar (0g)
  { id: "coke-zero", name: "Coke Zero", logo: "images/coke-zero.png", sugar: 0, caffeine: 34 },
  { id: "diet-coke", name: "Diet Coke", logo: "images/diet-coke.png", sugar: 0, caffeine: 46 },
  { id: "pepsi-zero", name: "Pepsi Zero Sugar", logo: "images/pepsi-zero.png", sugar: 0, caffeine: 69 },

  // B tier — moderate (10-19g)
  { id: "schweppes-tonic", name: "Schweppes Tonic", logo: "images/schweppes-tonic.png", sugar: 12, caffeine: 0 },

  // C tier — high (20-29g)
  { id: "7up", name: "7Up", logo: "images/7up.png", sugar: 25, caffeine: 0 },

  // D tier — very high (30-40g)
  { id: "coca-cola", name: "Coca-Cola", logo: "images/coca-cola.png", sugar: 39, caffeine: 34 },
  { id: "sprite", name: "Sprite", logo: "images/sprite.png", sugar: 38, caffeine: 0 },
  { id: "dr-pepper", name: "Dr Pepper", logo: "images/dr-pepper.png", sugar: 40, caffeine: 41 },
  { id: "root-beer", name: "A&W Root Beer", logo: "images/root-beer.png", sugar: 38, caffeine: 0 },
  { id: "barqs", name: "Barq's Root Beer", logo: "images/barqs.png", sugar: 39, caffeine: 22 },

  // F tier — extreme (40g+)
  { id: "pepsi", name: "Pepsi", logo: "images/pepsi.png", sugar: 41, caffeine: 38 },
  { id: "mountain-dew", name: "Mountain Dew", logo: "images/mountain-dew.png", sugar: 46, caffeine: 54 },
  { id: "fanta-orange", name: "Fanta Orange", logo: "images/fanta-orange.png", sugar: 44, caffeine: 0 },
  { id: "crush-orange", name: "Crush Orange", logo: "images/crush-orange.png", sugar: 43, caffeine: 0 },
  { id: "sunkist", name: "Sunkist Orange", logo: "images/sunkist.png", sugar: 52, caffeine: 19 },
  { id: "mello-yello", name: "Mello Yello", logo: "images/mello-yello.png", sugar: 47, caffeine: 51 },
];

/**
 * Get the correct tier for a soda based on the selected category.
 */
function getCorrectTier(soda, categoryKey = "sugar") {
  const category = CATEGORIES[categoryKey];
  const value = soda[categoryKey];
  for (const [tier, range] of Object.entries(category.tiers)) {
    if (value >= range.min && value <= range.max) return tier;
  }
  return "F";
}
