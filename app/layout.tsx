import type { Metadata } from 'next';
import { Anton, Archivo, Plus_Jakarta_Sans, Caveat } from 'next/font/google';
import './globals.css';
import { TableOrderProvider } from '@/context/TableOrderContext';

const anton = Anton({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-anton',
  display: 'swap',
});

const archivo = Archivo({
  weight: ['600', '700', '800', '900'],
  subsets: ['latin'],
  variable: '--font-archivo',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const caveat = Caveat({
  weight: ['600', '700'],
  subsets: ['latin'],
  variable: '--font-caveat',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'The Wok — Chinese Kitchen & Cocktail Bar',
  description:
    'The Wok — Chinese kitchen by the sea. Explore our rotating signature tasting table, build your own pre-order, flip through our 3D menu book, discover cocktails, and reserve your seat in 3D.',
  openGraph: {
    title: 'The Wok — Chinese Kitchen & Cocktail Bar',
    description:
      'Chinese kitchen by the sea — dim sum, wok hei fire, Cantonese roast, and coastal cocktails.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Wok — Chinese Kitchen & Cocktail Bar',
    description:
      'Chinese kitchen by the sea — dim sum, wok hei fire, Cantonese roast, and coastal cocktails.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${archivo.variable} ${jakarta.variable} ${caveat.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="font-sans bg-white text-[#1A0805] antialiased selection:bg-[#9E132B] selection:text-[#FFD026] overflow-x-clip"
      >
        <TableOrderProvider>{children}</TableOrderProvider>
      </body>
    </html>
  );
}
