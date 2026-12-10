import { Bricolage_Grotesque, Source_Sans_3 } from 'next/font/google';
import './globals.css';

const display = Bricolage_Grotesque({ subsets: ['latin', 'latin-ext'], variable: '--font-display' });
const body = Source_Sans_3({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--font-body' });

export const metadata = {
  title: 'Azerbaijan Football Startups',
  description: 'Latest news from the Azerbaijani startup scene, with a focus on football.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
