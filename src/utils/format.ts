export const formatPrice = (price: number): string => {
  return price.toFixed(2);
};

export const formatDate = (dateStr: string): string => {
  return dateStr;
};

export const formatDateTime = (dateStr: string): string => {
  return dateStr;
};

export const calculateTotalPrice = (items: { product: { price: number }; quantity: number }[]): number => {
  return items.reduce((total, item) => total + item.product.price * item.quantity, 0);
};

export const calculateFullReduction = (total: number): number => {
  if (total >= 50) return 10;
  if (total >= 30) return 5;
  if (total >= 20) return 3;
  return 0;
};
