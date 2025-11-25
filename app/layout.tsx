import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Keka Employee Engagement Hub',
  description: 'Intelligent HR automation system for employee lifecycle management',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
