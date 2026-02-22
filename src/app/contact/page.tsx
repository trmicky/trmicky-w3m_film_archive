import Link from 'next/link'

export default function Contact() {
  return (
    <main className="min-h-screen py-16 px-6 bg-white">
      <div className="max-w-[720px] mx-auto">
        <Link
          href="/"
          className="text-base text-[#1a1a1a] text-opacity-60 underline decoration-[#1a1a1a] decoration-opacity-30 underline-offset-4 hover:decoration-opacity-60 transition-colors mb-12 inline-block"
        >
          ← Home
        </Link>
        
        <div className="space-y-6 text-lg md:text-xl text-[#1a1a1a] leading-relaxed">
          <p>
            To see the ocean in Boston, I once waited for the train to Wonderland. The screen on the platform read <em>Wonderland – 3 min</em>. I don't remember exactly. Three minutes, or six.
          </p>
          
          <p>
            The train arrived.
          </p>
          
          <p>
            -W3M
          </p>
        </div>
      </div>
    </main>
  )
}

