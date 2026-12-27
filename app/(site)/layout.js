import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBar from '@/components/MobileBar';
import { WhatsApp } from '@/components/Icons';
import { getCustomer } from '@/lib/customers';
import { safe } from '@/lib/products';
import { waLink } from '@/lib/site';

export default async function SiteLayout({ children }) {
  const { data: customer } = await safe(() => getCustomer(), null);

  return (
    <>
      <Header customerName={customer?.name.split(' ')[0]} />
      <main>{children}</main>
      <Footer />
      <a className="wa-float" href={waLink('Hi Smart Computer, I have an enquiry.')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
        <WhatsApp size={28} />
      </a>
      <MobileBar />
    </>
  );
}
