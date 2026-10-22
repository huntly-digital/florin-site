import { Fragment, type ReactNode } from "react";
import { SUPPORT_EMAIL } from "../config";

/** Text with `{email}` turned into a mail link and `{date}` filled in. */
export function Rich({ text, date }: { text: string; date?: string }) {
  const parts = text.replace("{date}", date ?? "").split("{email}");
  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {index > 0 && <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>}
          {part}
        </Fragment>
      ))}
    </>
  );
}

/** Long-form page: title, lede, an optional intro and titled sections (guide, privacy, terms). */
export function Article({
  title,
  lede,
  intro,
  sections,
  date,
  footer,
}: {
  title: string;
  lede?: string;
  intro?: string;
  sections: { title: string; body: string[] }[];
  date?: string;
  footer?: ReactNode;
}) {
  return (
    <div className="container article">
      <header className="page-header">
        <h1>{title}</h1>
        {lede && (
          <p className="lede">
            <Rich text={lede} date={date} />
          </p>
        )}
      </header>
      <div className="article-layout">
        <nav className="toc" aria-label={title}>
          {sections.map((section, index) => (
            <a key={section.title} href={`#s${index + 1}`}>
              {section.title}
            </a>
          ))}
        </nav>
        <div className="prose">
          {intro && (
            <p className="intro">
              <Rich text={intro} />
            </p>
          )}
          {sections.map((section, index) => (
            <section key={section.title} id={`s${index + 1}`}>
              <h2>{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph}>
                  <Rich text={paragraph} date={date} />
                </p>
              ))}
            </section>
          ))}
          {footer}
        </div>
      </div>
    </div>
  );
}
