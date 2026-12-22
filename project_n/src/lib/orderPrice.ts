interface PricedItem {
  unitPrice?: number | null;
  product?: { price: number } | null;
}

/**
 * Price per piece that was fixed when the order was made. Unpaid orders from
 * before that was recorded use the product's current price.
 */
export function getUnitPrice({ unitPrice, product }: PricedItem): number {
  return unitPrice ?? product?.price ?? 0;
}
