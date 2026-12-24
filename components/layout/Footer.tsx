import Link from "next/link";

/** Site footer, ported from the original landing page. */
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="fp-content">
        <div className="fp-brand">
          <div className="fp-mascot-badge"><span className="pickle-dot"></span>Happy Nonveg Pickles</div>
          <h3>Happy Nonveg Pickles</h3>
          <p className="fp-desc">Small-batch pickles made with heritage recipes and real ingredients. From classic dill to bold kimchi — every jar is slow-brined, never rushed, always crunchy.</p>
          <div className="fp-social">
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" className="fp-social-icon" aria-label="Instagram">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            </a>
            <a href="https://wa.me/918639478312" target="_blank" rel="noopener noreferrer" className="fp-social-icon" aria-label="WhatsApp">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.498 14.382c-.301-.15-1.767-.867-2.04-.966-.273-.101-.473-.15-.673.15-.197.295-.771.964-.944 1.162-.175.195-.349.21-.646.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.07 0C5.537 0 .226 5.305.226 11.838a11.824 11.824 0 001.588 5.92L0 24l6.391-1.676a11.82 11.82 0 005.678 1.464h.004c6.533 0 11.844-5.305 11.844-11.838 0-3.16-1.232-6.13-3.473-8.372"/></svg>
            </a>
            <a href="#" className="fp-social-icon" aria-label="Facebook">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
          </div>
        </div>
        <div className="fp-col">
          <h4>Company</h4>
          <ul className="fp-links"><li><span>About Us</span></li><li><Link href="/shop">Shop</Link></li><li><span>Contact Us</span></li><li><span>FAQs</span></li></ul>
        </div>
        <div className="fp-col">
          <h4>Policies</h4>
          <ul className="fp-links"><li><span>Privacy Policy</span></li><li><span>Terms &amp; Conditions</span></li><li><span>Return &amp; Refund</span></li><li><span>Shipping Policy</span></li></ul>
        </div>
        <div className="fp-col">
          <h4>Get In Touch</h4>
          <div className="fp-contact-info">
            <div className="fp-contact-item"><div className="fp-icon-box"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg></div><div className="fp-contact-details"><span className="fp-contact-label">Phone</span><span className="fp-contact-value">+91 86394 78312</span></div></div>
            <div className="fp-contact-item"><div className="fp-icon-box"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></div><div className="fp-contact-details"><span className="fp-contact-label">Email</span><span className="fp-contact-value">hello@brinecraft.in</span></div></div>
            <div className="fp-contact-item"><div className="fp-icon-box"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></div><div className="fp-contact-details"><span className="fp-contact-label">Address</span><span className="fp-contact-value">Nellore, A.P 524001</span></div></div>
          </div>
        </div>
      </div>
      <div className="fp-bottom">Designed &amp; Developed by <a href="https://wixo.in" className="fp-dev-link" target="_blank" rel="noopener noreferrer">wixo.in</a></div>
    </footer>
  );
}
