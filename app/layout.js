import "./globals.css";

export const metadata = {
  title: "Variora Enterprise — Memo, Invoice & Letterhead",
  description: "Offline-First Invoice, Quotation, Challan & Official Letterhead PWA",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export const viewport = {
  themeColor: "#0f172a",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-[#FAF8F5] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
