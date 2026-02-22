import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getAlbumBySlug, getAlbumImages } from '@/lib/cloudinary'
import AlbumGrid from './ui/AlbumGrid'

// Disable caching to always fetch fresh data from Cloudinary
export const revalidate = 0
export const dynamic = 'force-dynamic'

interface PageProps {
  params: {
    slug: string
  }
}

export default async function AlbumPage({ params }: PageProps) {
  try {
    const album = await getAlbumBySlug(params.slug)

    if (!album) {
      notFound()
    }

    const images = await getAlbumImages(album.path)

  return (
    <main className="min-h-screen py-16 px-6 bg-white">
      <div className="max-w-[720px] mx-auto">
        <Link
          href="/"
          className="text-base text-[#1a1a1a] text-opacity-60 underline decoration-[#1a1a1a] decoration-opacity-30 underline-offset-4 hover:decoration-opacity-60 transition-colors mb-8 inline-block"
        >
          ← Home
        </Link>
        
        <h1 className="text-4xl md:text-5xl font-normal mb-4 tracking-tight">
          {album.name}
        </h1>
        
        <p className="text-base text-[#1a1a1a] text-opacity-60 mb-12">
          {images.length} {images.length === 1 ? 'photo' : 'photos'}
        </p>
        
        <hr className="border-t border-[#1a1a1a] border-opacity-20 mb-12" />
        
        <AlbumGrid images={images} albumName={album.name} />
      </div>
    </main>
    )
  } catch (error) {
    console.error('Error loading album page:', error)
    notFound()
  }
}

