import { Article } from "../components/Rich";
import { useI18n } from "../i18n";

export function Guide() {
  const { t } = useI18n();
  return <Article title={t.guide.title} lede={t.guide.lede} sections={t.guide.sections} />;
}
