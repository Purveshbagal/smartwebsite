import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { HOME_DESCRIPTION, HOME_TITLE, KEYWORDS, SITE_URL } from '@/lib/seo';
import { SITE } from '@/lib/site';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap', weight: ['500', '600', '700', '800'] });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE.name,
  title: { default: HOME_TITLE, template: '%s | Smart Computer Shevgaon' },
  description: HOME_DESCRIPTION,
  keywords: KEYWORDS,
};

export const viewport = { themeColor: '#0a1930' };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${jakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}
