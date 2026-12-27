import Header from '@/components/Header';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import MobileBar from '@/components/MobileBar';
import { WhatsApp } from '@/components/Icons';
import { getCustomer } from '@/lib/customers';
import { safe } from '@/lib/products';
import { shopData } from '@/lib/seo';
import { waLink } from '@/lib/site';

export default async function SiteLayout({ children }) {
  const { data: customer } = await safe(() => getCustomer(), null);

  return (
    <>
      <JsonLd data={shopData} />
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
