import type { Metadata } from 'next'
import HomePage from '@/components/HomePage'
import { SITE_URL } from '@/lib/constants'
import { supabase } from '@/lib/supabase'
import { getProductCategory } from '@/lib/productCategories'
import type { StoreProduct } from '@/components/HomePage'

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL },
}

export const revalidate = 300

export default async function Page() {
  let initialProducts: StoreProduct[] = []
  let initialError: string | null = null

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    initialError = 'Products are temporarily unavailable.'
  } else {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        initialError = 'Failed to load products. Check your Supabase connection.'
      } else {
        initialProducts = (data ?? []).map((product) => ({
          id: product.id,
          name: product.name,
          brand: product.brand,
          price: product.price,
          status: product.status,
          image_url: product.image_url ?? '',
          spec: product.spec ?? '',
          stock_quantity: product.stock_quantity ?? 0,
          category: getProductCategory(product.category),
        }))
      }
    } catch (error: unknown) {
      console.error('Unable to load homepage products:', error)
      initialError = 'Failed to load products. Check your Supabase connection.'
    }
  }

  return (
    <HomePage
      initialProducts={initialProducts}
      initialError={initialError}
    />
  )
}
