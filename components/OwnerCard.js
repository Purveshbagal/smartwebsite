import { Phone } from './Icons';
import { SITE } from '@/lib/site';

export default function OwnerCard({ className = '' }) {
  return (
    <section className={`section ${className}`}>
      <div className="container">
        <div className="owner-card">
          <img src="/images/owner-720.webp" width={720} height={720} alt={`${SITE.owner}, owner of ${SITE.name}`} loading="lazy" />
          <div className="prose">
            <span className="kicker">Meet the Owner</span>
            <h2>{SITE.owner}</h2>
            <p className="owner-role">Owner, {SITE.name}</p>
            <p>Visit the shop or call for help choosing the right laptop, desktop, printer or accessory for your needs and budget.</p>
            <a href={`tel:${SITE.phoneRaw}`} className="btn btn-primary"><Phone size={16} /> {SITE.phone}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
