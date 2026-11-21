export function slugifyProductName(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
}

export function getProductSlug(product: { id: number; name: string }): string {
  const nameSlug = slugifyProductName(product.name)
  return `${nameSlug || 'phone'}-${product.id}`
}
