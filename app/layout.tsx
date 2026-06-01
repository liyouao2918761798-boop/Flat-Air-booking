import Link from "next/link";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dairy Flat Air | Li Youao 24025209",
  description: "159.352 Assignment 2 online booking system for Dairy Flat Air."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link className="brand" href="/">
            <span className="brand-mark">DFA</span>
            <span>
              <strong>Dairy Flat Air</strong>
              <small>Li Youao 24025209</small>
            </span>
          </Link>
          <nav aria-label="Primary navigation">
            <Link href="/routes">Routes</Link>
            <Link href="/fleet">Fleet</Link>
            <Link href="/search">Search</Link>
            <Link href="/trips">Passenger trips</Link>
            <Link href="/cancel">Cancel</Link>
            <Link href="/help">Help</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <span>159.352 Assignment 2</span>
          <span>Li Youao</span>
          <span>24025209</span>
          <span>Next.js + MongoDB Atlas + Vercel</span>
        </footer>
      </body>
    </html>
  );
}
