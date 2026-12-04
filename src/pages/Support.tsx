import { Link } from "react-router-dom";
import { SUPPORT_EMAIL } from "../config";
import { useI18n } from "../i18n";

export function Support() {
  const { t, path } = useI18n();
  return (
    <div className="container article">
      <header className="page-header">
        <h1>{t.support.title}</h1>
        <p className="lede">{t.support.lede}</p>
      </header>

      <div className="card contact-card">
        <a className="button" href={`mailto:${SUPPORT_EMAIL}?subject=Florin`}>
          {t.support.emailCta}
        </a>
        <a className="contact-email" href={`mailto:${SUPPORT_EMAIL}?subject=Florin`}>
          {SUPPORT_EMAIL}
        </a>
        <p>{t.support.response}</p>
        <p className="fine-print">{t.support.include}</p>
      </div>

      <section className="faq">
        <h2>{t.support.faqTitle}</h2>
        {t.support.faq.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>

      <p className="fine-print">
        <Link to={path("/guide")}>{t.nav.guide} →</Link>
      </p>
    </div>
  );
}
