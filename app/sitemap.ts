import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { BLOG_POSTS } from "@/lib/blogPosts";

const pages = [
  { path: '/', lastModified: new Date('2026-10-22') },
  { path: '/blog', lastModified: new Date('2026-10-26') },
  { path: '/diagnose', lastModified: new Date('2026-10-27') },
  { path: '/plan', lastModified: new Date('2026-10-26') },
  { path: '/budget-smartphone-students-nigeria', lastModified: new Date('2026-10-20') },
  { path: '/buy-android-phone-ikeja-cheap', lastModified: new Date('2026-10-20') },
  { path: '/fairly-used-iphone-price-computer-village', lastModified: new Date('2026-10-20') },
  { path: '/phone-screen-repair-ikeja-price', lastModified: new Date('2026-10-20') },
  { path: '/trade-in-old-phone-lagos', lastModified: new Date('2026-10-20') },
  { path: '/sell-my-phone-computer-village', lastModified: new Date('2026-10-20') },
  { path: '/iphone-battery-replacement-ikeja', lastModified: new Date('2026-10-20') },
  { path: '/bnpl', lastModified: new Date('2026-10-20') },
  { path: '/easy-buy-phone-financing-lagos', lastModified: new Date('2026-10-20') },
  { path: '/contact', lastModified: new Date('2026-10-22') },
  { path: '/privacy-policy', lastModified: new Date('2026-11-03') },
  { path: '/terms', lastModified: new Date('2026-10-22') },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const pageEntries: MetadataRoute.Sitemap = pages.map((page) => ({
      url: new URL(page.path, SITE_URL).toString(),
      lastModified: page.lastModified,
    }))

  const articleEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: new URL(`/blog/${post.slug}`, SITE_URL).toString(),
    lastModified: new Date(post.updatedAt ?? post.publishedAt),
  }))

  return [...pageEntries, ...articleEntries]
}
