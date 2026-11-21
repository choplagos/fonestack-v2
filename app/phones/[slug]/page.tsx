import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Script from 'next/script'
import { supabase } from '@/lib/supabase'
import { getProductCategory, type ProductCategory } from '@/lib/productCategories'
import { getProductSlug } from '@/lib/productSlug'
import { createSeoMetadata } from '@/lib/seoMetadata'
import { makeWhatsAppUrl } from '@/lib/whatsapp'
import { SITE_URL, WHATSAPP_NUMBER } from '@/lib/constants'
import type { Database } from '@/lib/database.types'

export const revalidate = 300

type Product = Database['public']['Tables']['products']['Row']

async function getProducts(): Promise<Product[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return []
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Unable to load products:', error)
    return []
  }

  return data ?? []
}

async function getProduct(slug: string): Promise<Product | null> {
  const products = await getProducts()
  return products.find((product) => getProductSlug(product) === slug) ?? null
}

export async function generateStaticParams() {
  const products = await getProducts()
  return products.map((product) => ({ slug: getProductSlug(product) }))
}

function getProductTitle(product: Product): string {
  const storage = product.storage_gb ? ` ${product.storage_gb}GB` : ''
  const fullTitle = `${product.brand} ${product.name}${storage} Price in Lagos | Fonestack`
  if (fullTitle.length <= 60) return fullTitle

  const fallback = `${product.name}${storage} Price Lagos | Fonestack`
  if (fallback.length <= 60) return fallback

  const suffix = 'Price Lagos | Fonestack'
  return `${product.name.slice(0, Math.max(12, 60 - suffix.length - 1)).trim()} ${suffix}`
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const product = await getProduct(params.slug)
  if (!product) return {}

  const storage = product.storage_gb ? `${product.storage_gb}GB ` : ''
  const description =
    `Buy ${product.brand} ${product.name} ${storage}at Fonestack in Ikeja, Lagos. Check the price, condition, availability and verified purchase options today.`
      .slice(0, 160)

  return createSeoMetadata({
    title: getProductTitle(product),
    description,
    path: `/phones/${getProductSlug(product)}`,
  })
}

export default async function ProductPage({
  params,
}: {
  params: { slug: string }
}) {
  const product = await getProduct(params.slug)
  if (!product) notFound()

  const category: ProductCategory = getProductCategory(product.category)
  const categoryLabel = category === 'phones' ? 'Phones' : category === 'laptops' ? 'Laptops' : 'Audio'
  const storage = product.storage_gb ? `${product.storage_gb}GB` : null
  const condition = product.status === 'used' ? 'Fairly used' : 'New'
  const inStock = product.status !== 'demo'
    && (product.in_stock !== false)
    && (product.stock_quantity ?? 0) > 0
  const whatsappUrl = makeWhatsAppUrl(
    WHATSAPP_NUMBER,
    `Hi Fonestack! I'm interested in ${product.brand} ${product.name}${storage ? ` ${storage}` : ''}. Price: ₦${product.price.toLocaleString()}. Is this available?`,
  )
  const productUrl = `${SITE_URL}/phones/${getProductSlug(product)}`
  const altText = `${product.brand} ${product.name}${storage ? ` ${storage}` : ''}${product.color ? ` in ${product.color}` : ''}`

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    brand: { '@type': 'Brand', name: product.brand },
    description: product.spec ?? product.description ?? `${product.brand} ${product.name} at Fonestack.`,
    image: product.image_url ? [product.image_url] : [],
    sku: String(product.id),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'NGN',
      price: product.price,
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: productUrl,
      seller: { '@type': 'LocalBusiness', name: 'Fonestack' },
    },
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: categoryLabel, item: `${SITE_URL}/#products` },
      { '@type': 'ListItem', position: 3, name: product.name, item: productUrl },
    ],
  }

  return (
    <>
      <Script id="product-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <main className="mx-auto max-w-6xl px-6 py-12">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-slate-500">
          <Link href="/" className="hover:text-premiumYellow">Home</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/#products" className="hover:text-premiumYellow">{categoryLabel}</Link>
          <span aria-hidden="true"> / </span>
          <span>{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="relative min-h-[360px] overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={altText}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain"
                priority
              />
            ) : (
              <div role="img" aria-label={`${altText} placeholder`} className="flex h-full min-h-[320px] items-center justify-center text-7xl">
                {category === 'phones' ? '📱' : category === 'laptops' ? '💻' : '🎧'}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-premiumYellow">{product.brand}</p>
            <h1 className="mt-3 text-3xl font-black leading-tight md:text-4xl">{product.name}</h1>
            <p className="mt-5 text-3xl font-black text-premiumYellow">₦{product.price.toLocaleString()}</p>
            <dl className="mt-8 grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-2xl border border-white/10 p-4">
                <dt className="text-slate-500">Condition</dt>
                <dd className="mt-1 font-bold">{condition}</dd>
              </div>
              {storage && (
                <div className="rounded-2xl border border-white/10 p-4">
                  <dt className="text-slate-500">Storage</dt>
                  <dd className="mt-1 font-bold">{storage}</dd>
                </div>
              )}
              {product.color && (
                <div className="rounded-2xl border border-white/10 p-4">
                  <dt className="text-slate-500">Colour</dt>
                  <dd className="mt-1 font-bold">{product.color}</dd>
                </div>
              )}
              <div className="rounded-2xl border border-white/10 p-4">
                <dt className="text-slate-500">Availability</dt>
                <dd className="mt-1 font-bold">{inStock ? 'In stock' : 'Out of stock'}</dd>
              </div>
            </dl>

            {product.spec && <p className="mt-8 leading-7 text-slate-300">{product.spec}</p>}

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-premiumYellow px-6 py-3 font-bold text-black"
              >
                Buy on WhatsApp
              </a>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-4 text-sm">
          <Link href="/#products" className="font-bold text-premiumYellow">Browse all devices</Link>
          <Link href="/" className="text-slate-400 hover:text-white">Back to Fonestack</Link>
        </div>
      </main>
    </>
  )
}
