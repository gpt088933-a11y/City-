import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Calusa Coast — Monochrome Open-World Geometry',
  description:
    'Interactive full-scale untextured monochrome 3D open-world map geometry viewer with sculpted terrain, barrier islands, bridges, waterways, Key Lento architectural boulevard, 17 named POIs, realistic daylight sky dome, 2D metric blueprint, and Blender OBJ export.',
  openGraph: {
    title: 'Calusa Coast — Monochrome Open-World Geometry',
    description:
      'Full-scale untextured monochrome 3D open-world map with terrain, islands, causeway bridges, high-detail architecture, 17 POIs, and Blender OBJ export.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Calusa Coast — Monochrome Open-World Geometry',
    description:
      'Full-scale untextured monochrome 3D open-world map with terrain, islands, causeway bridges, high-detail architecture, 17 POIs, and Blender OBJ export.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${ibmPlexMono.variable}`}>
      <body className="font-sans bg-[#d7e3ee] text-[#18191b] antialiased overflow-hidden" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
