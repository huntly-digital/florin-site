import { Article } from "../components/Rich";
import { APPLE_EULA_URL, POLICY_DATE } from "../config";
import { useI18n } from "../i18n";

/** Privacy policy and terms of use share a layout: date as the lede, intro above the sections. */
export function Legal({ page }: { page: "privacy" | "terms" }) {
  const { t, lang } = useI18n();
  const content = t[page];
  const date = new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(POLICY_DATE);
  return (
    <Article
      title={content.title}
      lede={content.updated}
      date={date}
      intro={content.intro}
      sections={content.sections}
      footer={
        page === "terms" && (
          <p className="fine-print">
            <a href={APPLE_EULA_URL}>{t.footer.eula} →</a>
          </p>
        )
      }
    />
  );
}
