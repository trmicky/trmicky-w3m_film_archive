import { v2 as cloudinary } from 'cloudinary'

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export interface Album {
  name: string
  slug: string
  path: string
}

export interface Image {
  public_id: string
  secure_url: string
  width: number
  height: number
  format: string
}

/**
 * Get all albums (subfolders) from the root folder
 */
export async function getAlbums(): Promise<Album[]> {
  try {
    const rootFolder = process.env.CLOUDINARY_ROOT_FOLDER || 'film'
    
    console.log(`[Cloudinary] Fetching subfolders from: ${rootFolder}`)
    
    const result = await cloudinary.api.sub_folders(rootFolder, {
      max_results: 500,
    })

    console.log(`[Cloudinary] Found ${result.folders?.length || 0} folders`)

    const albums: Album[] = result.folders.map((folder: { name: string; path: string }) => ({
      name: folder.name,
      slug: slugify(folder.name),
      path: folder.path,
    }))

    // Exclude main image folder from album list
    const mainImageFolder = process.env.MAIN_IMAGE_FOLDER
    let filteredAlbums = albums
    
    if (mainImageFolder) {
      // Extract folder name from path (e.g., "film/main" -> "main")
      const mainFolderName = mainImageFolder.split('/').pop() || mainImageFolder
      console.log(`[Cloudinary] Filtering out main folder: "${mainFolderName}" from path: "${mainImageFolder}"`)
      filteredAlbums = albums.filter(album => {
        const shouldExclude = album.name.toLowerCase() === mainFolderName.toLowerCase() || 
                             album.path.toLowerCase().includes(mainFolderName.toLowerCase())
        if (shouldExclude) {
          console.log(`[Cloudinary] Excluding album: "${album.name}" (path: "${album.path}")`)
        }
        return !shouldExclude
      })
      console.log(`[Cloudinary] Excluded main image folder "${mainFolderName}" from album list`)
    } else {
      // Default: exclude "main" folder even if MAIN_IMAGE_FOLDER is not set
      filteredAlbums = albums.filter(album => {
        return album.name.toLowerCase() !== 'main'
      })
      if (albums.length !== filteredAlbums.length) {
        console.log(`[Cloudinary] Excluded "main" folder by default from album list`)
      }
    }

    // Sort albums by name (descending, so newest first)
    const sortedAlbums = filteredAlbums.sort((a, b) => b.name.localeCompare(a.name))
    console.log(`[Cloudinary] Albums:`, sortedAlbums.map(a => a.name))
    return sortedAlbums
  } catch (error: any) {
    // If folder doesn't exist (404), return empty array
    if (error?.error?.http_code === 404 || error?.http_code === 404) {
      console.log(`Folder "${process.env.CLOUDINARY_ROOT_FOLDER || 'film'}" not found. Returning empty albums list.`)
      return []
    }
    console.error('Error fetching albums:', error)
    // Return empty array instead of throwing to prevent page crashes
    return []
  }
}

/**
 * Get all images from a specific album folder
 */
export async function getAlbumImages(albumPath: string): Promise<Image[]> {
  try {
    console.log(`[Cloudinary] Searching for images in folder: ${albumPath}`)
    
    // Try using resources API first (more reliable for newly uploaded images)
    let images: Image[] = []
    
    // Try using resources API first (more reliable for newly uploaded images)
    try {
      // Try with trailing slash
      let resourcesResult = await cloudinary.api.resources({
        type: 'upload',
        prefix: `${albumPath}/`,
        max_results: 500,
      })
      
      console.log(`[Cloudinary] Resources API (with slash) found ${resourcesResult.resources?.length || 0} images`)
      
      if (resourcesResult.resources && resourcesResult.resources.length > 0) {
        images = resourcesResult.resources.map((resource: any) => ({
          public_id: resource.public_id,
          secure_url: resource.secure_url,
          width: resource.width,
          height: resource.height,
          format: resource.format,
        }))
      } else {
        // Try without trailing slash
        resourcesResult = await cloudinary.api.resources({
          type: 'upload',
          prefix: albumPath,
          max_results: 500,
        })
        
        console.log(`[Cloudinary] Resources API (no slash) found ${resourcesResult.resources?.length || 0} images`)
        
        if (resourcesResult.resources && resourcesResult.resources.length > 0) {
          images = resourcesResult.resources.map((resource: any) => ({
            public_id: resource.public_id,
            secure_url: resource.secure_url,
            width: resource.width,
            height: resource.height,
            format: resource.format,
          }))
        }
      }
    } catch (resourcesError: any) {
      console.log(`[Cloudinary] Resources API failed:`, resourcesError?.message || resourcesError)
    }
    
    // If resources API didn't find images, try Search API as fallback
    if (images.length === 0) {
      try {
        // Try Search API without sort_by first (simpler, more reliable)
        const searchResult = await cloudinary.search
          .expression(`folder:${albumPath}/*`)
          .max_results(500)
          .execute()
        
        console.log(`[Cloudinary] Search API (no sort) found ${searchResult.resources?.length || 0} images`)
        
        if (searchResult.resources && searchResult.resources.length > 0) {
          images = searchResult.resources.map((resource: any) => ({
            public_id: resource.public_id,
            secure_url: resource.secure_url,
            width: resource.width,
            height: resource.height,
            format: resource.format,
          }))
        }
      } catch (searchError: any) {
        console.log(`[Cloudinary] Search API (no sort) failed:`, searchError?.message || searchError?.error?.message || searchError)
      }
    }
    
    // Also try without wildcard
    if (images.length === 0) {
      try {
        const searchResult2 = await cloudinary.search
          .expression(`folder:"${albumPath}"`)
          .max_results(500)
          .execute()
        
        console.log(`[Cloudinary] Search API (quoted, no sort) found ${searchResult2.resources?.length || 0} images`)
        
        if (searchResult2.resources && searchResult2.resources.length > 0) {
          images = searchResult2.resources.map((resource: any) => ({
            public_id: resource.public_id,
            secure_url: resource.secure_url,
            width: resource.width,
            height: resource.height,
            format: resource.format,
          }))
        }
      } catch (searchError2: any) {
        console.log(`[Cloudinary] Search API (quoted, no sort) failed:`, searchError2?.message || searchError2?.error?.message || searchError2)
      }
    }
    
    // Try with just the folder name (without parent path)
    if (images.length === 0) {
      try {
        const folderName = albumPath.split('/').pop() || albumPath
        const searchResult3 = await cloudinary.search
          .expression(`folder:"${folderName}"`)
          .max_results(500)
          .execute()
        
        console.log(`[Cloudinary] Search API (folder name only) found ${searchResult3.resources?.length || 0} images`)
        
        if (searchResult3.resources && searchResult3.resources.length > 0) {
          images = searchResult3.resources.map((resource: any) => ({
            public_id: resource.public_id,
            secure_url: resource.secure_url,
            width: resource.width,
            height: resource.height,
            format: resource.format,
          }))
        }
      } catch (searchError3: any) {
        console.log(`[Cloudinary] Search API (folder name only) failed:`, searchError3?.message || searchError3?.error?.message || searchError3)
      }
    }

    console.log(`[Cloudinary] Total images found: ${images.length} in folder: ${albumPath}`)
    
    if (images.length > 0) {
      console.log(`[Cloudinary] Sample image public_id: ${images[0].public_id}`)
    }
    
    // Sort by public_id to ensure consistent ordering
    images.sort((a, b) => a.public_id.localeCompare(b.public_id))

    return images
  } catch (error: any) {
    console.error('[Cloudinary] Error fetching album images:', error)
    // Return empty array instead of throwing to prevent page crashes
    return []
  }
}

/**
 * Get album by slug
 */
export async function getAlbumBySlug(slug: string): Promise<Album | null> {
  try {
    const albums = await getAlbums()
    return albums.find((album) => album.slug === slug) || null
  } catch (error) {
    console.error('Error fetching album by slug:', error)
    return null
  }
}

/**
 * Convert a string to a URL-friendly slug
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Get a specific image by public_id
 */
export async function getImageByPublicId(publicId: string): Promise<Image | null> {
  try {
    const result = await cloudinary.api.resource(publicId, {
      type: 'upload',
    })
    
    return {
      public_id: result.public_id,
      secure_url: result.secure_url,
      width: result.width,
      height: result.height,
      format: result.format,
    }
  } catch (error: any) {
    console.error(`[Cloudinary] Error fetching image by public_id "${publicId}":`, error?.message || error)
    return null
  }
}

/**
 * Get main image for homepage
 * Priority:
 * 1. MAIN_IMAGE_PUBLIC_ID (direct public_id)
 * 2. MAIN_IMAGE_FOLDER (folder path, e.g., "film/main")
 * 3. MAIN_IMAGE_ALBUM + MAIN_IMAGE_INDEX (album name + image index)
 * 4. First image from first album (fallback)
 */
export async function getMainImage(): Promise<{ image: Image | null; album: Album | null }> {
  // Option 1: Direct public_id
  const mainImagePublicId = process.env.MAIN_IMAGE_PUBLIC_ID
  if (mainImagePublicId) {
    const image = await getImageByPublicId(mainImagePublicId)
    if (image) {
      return { image, album: null }
    }
  }
  
  // Option 2: Main image folder (e.g., "film/main")
  const mainImageFolder = process.env.MAIN_IMAGE_FOLDER
  console.log(`[Cloudinary] MAIN_IMAGE_FOLDER env var: "${mainImageFolder}"`)
  
  if (mainImageFolder) {
    console.log(`[Cloudinary] Fetching main image from folder: ${mainImageFolder}`)
    const images = await getAlbumImages(mainImageFolder)
    if (images.length > 0) {
      console.log(`[Cloudinary] Found ${images.length} images in main folder, using first one`)
      return { image: images[0], album: null }
    } else {
      console.log(`[Cloudinary] No images found in main folder: ${mainImageFolder}`)
    }
  } else {
    // Fallback: try "film/main" if MAIN_IMAGE_FOLDER is not set
    const rootFolder = process.env.CLOUDINARY_ROOT_FOLDER || 'film'
    const defaultMainFolder = `${rootFolder}/main`
    console.log(`[Cloudinary] MAIN_IMAGE_FOLDER not set, trying default: ${defaultMainFolder}`)
    const images = await getAlbumImages(defaultMainFolder)
    console.log(`[Cloudinary] Default main folder search result: ${images.length} images`)
    if (images.length > 0) {
      console.log(`[Cloudinary] Found ${images.length} images in default main folder, using first one`)
      console.log(`[Cloudinary] First image URL: ${images[0].secure_url.substring(0, 80)}...`)
      return { image: images[0], album: null }
    } else {
      console.log(`[Cloudinary] No images found in default main folder: ${defaultMainFolder}`)
    }
  }
  
  // Option 3: Album name + image index
  const mainImageAlbum = process.env.MAIN_IMAGE_ALBUM
  const mainImageIndex = process.env.MAIN_IMAGE_INDEX ? parseInt(process.env.MAIN_IMAGE_INDEX, 10) : 0
  
  if (mainImageAlbum) {
    const albums = await getAlbums()
    const album = albums.find(a => a.name === mainImageAlbum || a.slug === mainImageAlbum)
    
    if (album) {
      const images = await getAlbumImages(album.path)
      if (images.length > 0 && images[mainImageIndex]) {
        return { image: images[mainImageIndex], album }
      }
    }
  }
  
  // Option 4: Fallback to first image from first album
  const albums = await getAlbums()
  if (albums.length > 0) {
    const firstAlbum = albums[0]
    const images = await getAlbumImages(firstAlbum.path)
    if (images.length > 0) {
      return { image: images[0], album: firstAlbum }
    }
  }
  
  return { image: null, album: null }
}

/**
 * Get optimized image URL for Next.js Image component
 */
export function getOptimizedImageUrl(publicId: string, width?: number, height?: number): string {
  const transformations: string[] = []
  
  if (width) transformations.push(`w_${width}`)
  if (height) transformations.push(`h_${height}`)
  transformations.push('c_limit', 'f_auto', 'q_auto')
  
  return cloudinary.url(publicId, {
    secure: true,
    transformation: [{ width, height, crop: 'limit', fetch_format: 'auto', quality: 'auto' }],
  })
}

