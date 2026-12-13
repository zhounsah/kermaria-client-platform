import Document, { Html, Head, Main, NextScript } from "next/document";
export default class Shell extends Document {
  render() {
    const en = this.props.__NEXT_DATA__.props.pageProps?.en;
    return (
      <Html lang={en ? "en" : "fr"}>
        <Head />
        <body className="dark">
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
