import { socialLinks } from '../data/socialLinks';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const activeLinks = socialLinks.filter(
    (item) => item.url && !item.url.includes('placeholder')
  );

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p className="site-footer__text">DESIGNED &amp; BUILT BY GAUTAM.</p>

        <div className="site-footer__meta">
          {activeLinks.length > 0 && (
            <ul className="site-footer__links" aria-label="Social links">
              {activeLinks.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.url}
                    target={item.type === 'email' ? undefined : '_blank'}
                    rel={item.type === 'email' ? undefined : 'noopener noreferrer'}
                    className="site-footer__link"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          )}

          <p className="site-footer__copyright">&copy; {currentYear} GAUTAM</p>
        </div>
      </div>
    </footer>
  );
}
