import { Link } from "react-router-dom";
import { useI18n } from "../i18n";

export function NotFound() {
  const { t, path } = useI18n();
  return (
    <div className="container article not-found">
      <h1>{t.notFound.title}</h1>
      <p className="lede">{t.notFound.text}</p>
      <Link className="button" to={path("/")}>
        {t.notFound.back}
      </Link>
    </div>
  );
}
