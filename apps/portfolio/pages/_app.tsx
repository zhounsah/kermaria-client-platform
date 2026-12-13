import type { AppProps } from "next/app";
import "../styles/base.css";
import "../styles/stage.css";
import "../styles/site.css";
export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
