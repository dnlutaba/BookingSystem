export function formatPrice(amount: number): string {
  return `K${Math.round(amount).toLocaleString()}`
}
