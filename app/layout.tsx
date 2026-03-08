import "./globals.css"
import { ReactNode } from "react"
import "handsontable/dist/handsontable.full.min.css"
import AuthProvider from "@/components/AuthProvider"


export const metadata = {
  title: "Realtime Spreadsheet",
}

export default function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en">
      <body className="p-6">
        
  <AuthProvider>
    {children}
  </AuthProvider>

      </body>
    </html>
  )
}