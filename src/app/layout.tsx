import type { Metadata } from 'next'
import { getGlobalThemeCSS } from '@/lib/theme'
import './globals.css'

export const metadata: Metadata = {
  title:       'PATHWAYS',
  description: 'Christopher Dowding — Creative Archive',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const themeCSS = await getGlobalThemeCSS()

  return (
    <html lang="en">
      <head>
        {themeCSS && (
          <style
            dangerouslySetInnerHTML={{ __html: themeCSS }}
          />
        )}
      </head>
      <body className="bg-paper text-void antialiased">
        {children}
      </body>
    </html>
  )
}
