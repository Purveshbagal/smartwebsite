import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBar from '@/components/MobileBar';
import { WhatsApp } from '@/components/Icons';
import { waLink } from '@/lib/site';

export default function SiteLayout({ children }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <a className="wa-float" href={waLink('Hi Smart Computer, I have an enquiry.')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
        <WhatsApp size={28} />
      </a>
      <MobileBar />
    </>
  );
}
