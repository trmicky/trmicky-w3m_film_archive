'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Image as ImageType } from '@/lib/cloudinary'
import Lightbox from './Lightbox'

interface AlbumGridProps {
  images: ImageType[]
  albumName: string
}

export default function AlbumGrid({ images, albumName }: AlbumGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const openLightbox = (index: number) => {
    setLightboxIndex(index)
  }

  const closeLightbox = () => {
    setLightboxIndex(null)
  }

  const goToPrevious = () => {
    if (lightboxIndex !== null && lightboxIndex > 0) {
      setLightboxIndex(lightboxIndex - 1)
    }
  }

  const goToNext = () => {
    if (lightboxIndex !== null && lightboxIndex < images.length - 1) {
      setLightboxIndex(lightboxIndex + 1)
    }
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
        {images.map((image, index) => (
          <button
            key={image.public_id}
            onClick={() => openLightbox(index)}
            className="relative aspect-square overflow-hidden bg-[#f0f0f0] transition-transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-[#1a1a1a] focus:ring-opacity-20"
          >
            <Image
              src={image.secure_url}
              alt={`${albumName} - Photo ${index + 1}`}
              fill
              sizes="(max-width: 768px) 50vw, 33vw"
              className="object-cover"
              loading="lazy"
            />
          </button>
        ))}
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          images={images}
          currentIndex={lightboxIndex}
          onClose={closeLightbox}
          onPrevious={goToPrevious}
          onNext={goToNext}
          albumName={albumName}
        />
      )}
    </>
  )
}

