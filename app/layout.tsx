import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Carbon Oracle - Real-time Carbon Credit Price Oracle',
  description: 'A lightweight oracle dApp that uses Pyth data feeds to fetch real-time carbon credit prices and track emissions data flow',
  keywords: ['carbon', 'oracle', 'pyth', 'evvm', 'blockchain', 'defi', 'sustainability'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen bg-gradient-to-br from-carbon-50 to-primary-50">
          {children}
        </div>
      </body>
    </html>
  )
}
