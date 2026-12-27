import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap', weight: ['500', '600', '700', '800'] });

export const metadata = {
  title: {
    default: 'Smart Computer — Laptops, Desktops & Accessories',
    template: '%s | Smart Computer',
  },
  description:
    'Smart Computer — quality second-hand laptops, second-hand desktops, new laptops and computer accessories at the best price.',
};

export const viewport = { themeColor: '#0a1930' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}
