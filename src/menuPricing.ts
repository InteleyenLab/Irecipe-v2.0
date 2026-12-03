export type MenuItem = {
  name: string;
  ingredientCost: number;
  prepMinutes: number;
  targetMargin: number;
};

export function priceMenuItem(item: MenuItem, laborRate = 120) {
  if (item.targetMargin <= 0 || item.targetMargin >= 1) throw new Error("targetMargin must be between 0 and 1");
  const laborCost = item.prepMinutes * laborRate;
  const totalCost = item.ingredientCost + laborCost;
  return { ...item, laborCost, totalCost, suggestedPrice: Math.ceil(totalCost / (1 - item.targetMargin) / 100) * 100 };
}