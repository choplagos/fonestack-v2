'use client'

import Image from 'next/image'
import { useState } from 'react'

const PLACEHOLDER_IMAGE = '/images/device-placeholder.svg'

type ProductImageProps = {
  src?: string | null
  alt: string
  className: string
  imageClassName?: string
  sizes: string
  priority?: boolean
}

export default function ProductImage({
  src,
  alt,
  className,
  imageClassName = 'object-contain',
  sizes,
  priority = false,
}: ProductImageProps) {
  const imageUrl = typeof src === 'string' ? src.trim() : ''
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const usePlaceholder = !imageUrl || failedUrl === imageUrl

  return (
    <div className={className}>
      <Image
        src={usePlaceholder ? PLACEHOLDER_IMAGE : imageUrl}
        alt={alt}
        fill
        sizes={sizes}
        className={imageClassName}
        priority={priority}
        unoptimized
        onError={() => {
          if (!usePlaceholder) setFailedUrl(imageUrl)
        }}
      />
    </div>
  )
}
