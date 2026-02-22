# Film Photo Archive

A minimal, typography-first Next.js film photo archive website using Cloudinary.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file in the root directory and add your Cloudinary credentials:
```
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_ROOT_FOLDER=film

# Optional: Configure main image for homepage
# Option 1: Main image folder (recommended - create a folder like "film/main" and put images there)
MAIN_IMAGE_FOLDER=film/main

# Option 2: Direct public_id
# MAIN_IMAGE_PUBLIC_ID=film/album-name/image-name

# Option 3: Album name + image index
# MAIN_IMAGE_ALBUM=Album Name
# MAIN_IMAGE_INDEX=0
```

3. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the site.

## Cloudinary Setup

1. Create a Cloudinary account at [cloudinary.com](https://cloudinary.com)
2. Upload your photos to Cloudinary in the following structure:
   ```
   film/
     ├── Album Name 1/
     ├── Album Name 2/
     └── Album Name 3/
   ```
3. Each subfolder inside `film/` will appear as an album on the website

## Deployment

This project is configured for deployment on Vercel:

1. Push your code to GitHub
2. Import the project in Vercel
3. Add your environment variables in Vercel's dashboard
4. Deploy

## Environment Variables

### Required
- `CLOUDINARY_CLOUD_NAME` - Your Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Your Cloudinary API key
- `CLOUDINARY_API_SECRET` - Your Cloudinary API secret (never exposed to client)
- `CLOUDINARY_ROOT_FOLDER` - Root folder name (default: `film`)

### Optional - Main Image Configuration
- `MAIN_IMAGE_FOLDER` - Folder path for main images (e.g., `film/main`). The first image in this folder will be displayed on the homepage. **Recommended method** - just create a folder and upload images there!
- `MAIN_IMAGE_PUBLIC_ID` - Direct Cloudinary public_id for the main homepage image (e.g., `film/album-name/image-name`)
- `MAIN_IMAGE_ALBUM` - Album name to use for main image (alternative to MAIN_IMAGE_FOLDER)
- `MAIN_IMAGE_INDEX` - Image index within the specified album (default: `0`)

**Note**: Priority order: MAIN_IMAGE_PUBLIC_ID → MAIN_IMAGE_FOLDER → MAIN_IMAGE_ALBUM → First image from first album (fallback)

**Example**: Create a folder `film/main` in Cloudinary, upload your main images there, and set `MAIN_IMAGE_FOLDER=film/main` in `.env.local`

# w3m_film_archive
# w3m_film_archive
