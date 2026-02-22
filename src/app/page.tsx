import Link from 'next/link'
import Image from 'next/image'
import { getAlbums, getMainImage } from '@/lib/cloudinary'

// Disable caching to always fetch fresh data from Cloudinary
export const revalidate = 0
export const dynamic = 'force-dynamic'

export default async function Home() {
  const albums = await getAlbums()
  
  // Get main image (can be configured via environment variables)
  const { image: mainImage, album: mainAlbum } = await getMainImage()
  
  console.log(`[Home] Main image:`, mainImage ? `Found` : 'Not found')
  if (mainImage) {
    console.log(`[Home] Main image URL:`, mainImage.secure_url)
    console.log(`[Home] Main image dimensions:`, `${mainImage.width}x${mainImage.height}`)
  }
  console.log(`[Home] Main album:`, mainAlbum?.name || 'None')

  return (
    <main>
      <div className="flex flex-col md:flex-row min-h-screen">
        {/* Left sidebar with folder list */}
        <aside className="w-full md:w-80 lg:w-96 p-8 md:p-12 overflow-y-auto">
          <h1 className="text-2xl md:text-3xl font-normal mb-12 tracking-tight">
            W3M Film Archive
          </h1>
          
          <nav>
            <ul className="space-y-1">
              <li>
                <Link
                  href="/contact"
                  className="text-lg md:text-xl font-normal hover:opacity-80 transition-opacity duration-200 block"
                  style={{ color: '#5B9BD5' }}
                >
                  <span className="tabular-nums inline-block w-8 md:w-10 opacity-60">
                    00.
                  </span>
                  note
                </Link>
              </li>
              {albums.length === 0 ? (
                <li>
                  <p className="text-base text-[#1a1a1a] text-opacity-60 mt-4">
                    No albums found. Make sure the folder &quot;{process.env.CLOUDINARY_ROOT_FOLDER || 'film'}&quot; exists in your Cloudinary account with subfolders containing photos.
                  </p>
                </li>
              ) : (
                albums.map((album, index) => (
                  <li key={album.slug}>
                    <Link
                      href={`/album/${album.slug}`}
                      className="text-lg md:text-xl font-normal text-[#1a1a1a] hover:text-[#ef4444] transition-colors duration-200 block"
                    >
                      <span className="tabular-nums inline-block w-8 md:w-10 text-[#1a1a1a] text-opacity-60">
                        {String(index + 1).padStart(2, '0')}.
                      </span>
                      {album.name}
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </nav>
        </aside>

        {/* Main content area with image */}
        <div className="flex-1 flex items-center justify-center p-8 md:p-12 bg-white">
          {mainImage ? (
            <div className="relative w-full max-w-4xl" style={{ minHeight: '400px' }}>
              <Image
                src={mainImage.secure_url}
                alt={mainAlbum?.name || 'W3M Film Archive'}
                width={mainImage.width}
                height={mainImage.height}
                sizes="(max-width: 768px) 100vw, 80vw"
                className="object-contain w-full h-auto"
                priority
                unoptimized={false}
              />
            </div>
          ) : (
            <div className="text-center text-[#1a1a1a] text-opacity-60">
              <p className="text-lg">No images available</p>
              <p className="text-sm mt-2">Main image URL: {mainImage?.secure_url || 'N/A'}</p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

