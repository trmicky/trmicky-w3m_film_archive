'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import { Image as ImageType } from '@/lib/cloudinary'

interface LightboxProps {
  images: ImageType[]
  currentIndex: number
  onClose: () => void
  onPrevious: () => void
  onNext: () => void
  albumName: string
}

export default function Lightbox({
  images,
  currentIndex,
  onClose,
  onPrevious,
  onNext,
  albumName,
}: LightboxProps) {
  const currentImage = images[currentIndex]

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft') {
        onPrevious()
      } else if (e.key === 'ArrowRight') {
        onNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'unset'
    }
  }, [onClose, onPrevious, onNext])

  if (!currentImage) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-white flex items-center justify-center"
      onClick={onClose}
    >
      <div 
        className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-base text-[#1a1a1a] text-opacity-60 tabular-nums">
          {currentIndex + 1} / {images.length}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onClose()
          }}
          className="text-base text-[#1a1a1a] underline decoration-[#1a1a1a] decoration-opacity-30 underline-offset-4 hover:decoration-opacity-60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1a1a1a] focus:ring-opacity-20 rounded cursor-pointer"
        >
          Close
        </button>
      </div>

      <div
        className="relative w-full h-full flex items-center justify-center px-6 py-20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative max-w-full max-h-full">
          <Image
            src={currentImage.secure_url}
            alt={`${albumName} - Photo ${currentIndex + 1}`}
            width={currentImage.width}
            height={currentImage.height}
            className="max-w-full max-h-[calc(100vh-10rem)] object-contain"
            priority
          />
        </div>

        {currentIndex > 0 && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onPrevious()
            }}
            className="absolute left-6 top-1/2 -translate-y-1/2 text-base text-[#1a1a1a] underline decoration-[#1a1a1a] decoration-opacity-30 underline-offset-4 hover:decoration-opacity-60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1a1a1a] focus:ring-opacity-20 rounded"
          >
            Previous
          </button>
        )}

        {currentIndex < images.length - 1 && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onNext()
            }}
            className="absolute right-6 top-1/2 -translate-y-1/2 text-base text-[#1a1a1a] underline decoration-[#1a1a1a] decoration-opacity-30 underline-offset-4 hover:decoration-opacity-60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1a1a1a] focus:ring-opacity-20 rounded"
          >
            Next
          </button>
        )}
      </div>
    </div>
  )
}

