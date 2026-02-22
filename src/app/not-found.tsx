import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen py-16 px-6 bg-white">
      <div className="max-w-[720px] mx-auto">
        <h1 className="text-4xl md:text-5xl font-normal mb-4 tracking-tight">
          Not Found
        </h1>
        <p className="text-base text-[#1a1a1a] text-opacity-60 mb-12">
          The page you're looking for doesn't exist.
        </p>
        <hr className="border-t border-[#1a1a1a] border-opacity-20 mb-12" />
        <Link
          href="/"
          className="text-base text-[#1a1a1a] underline decoration-[#1a1a1a] decoration-opacity-30 underline-offset-4 hover:decoration-opacity-60 transition-colors"
        >
          Return home
        </Link>
      </div>
    </main>
  )
}

