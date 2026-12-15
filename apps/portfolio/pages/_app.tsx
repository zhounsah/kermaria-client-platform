import type { AppProps } from "next/app";
import "../styles/base.css";
import "../styles/stage.css";
import "../styles/site.css";
import "../styles/intro.css";
import "../styles/journey.css";
import "../styles/portfolio.css";
import "../styles/journal.css";
import "../styles/resume.css";
import "../styles/navigation.css";
import "../styles/lab.css";
import "../styles/search.css";
import "../styles/studio.css";
import "../styles/visits.css";
import "../styles/portfolio.css";
export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
