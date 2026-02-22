import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'W3M Film Archive',
  description: 'A minimal film photo archive',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="flex flex-col min-h-screen">
        <div className="flex-1">{children}</div>
        <footer className="py-8 px-6 border-t border-[#1a1a1a] border-opacity-20">
          <div className="max-w-[720px] mx-auto">
            <p className="text-sm text-[#1a1a1a] text-opacity-60 text-center">
              All photographs © W3M. All rights reserved. <a 
                href="mailto:trmickey88@gmail.com"
                className="underline decoration-[#1a1a1a] decoration-opacity-30 underline-offset-4 hover:decoration-opacity-60 transition-colors"
              >
                trmickey88@gmail.com
              </a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  )
}

