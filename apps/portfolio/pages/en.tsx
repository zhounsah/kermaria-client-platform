import { Home } from "../components/Home";
import { source } from "../lib/source";
export const getStaticProps = () => ({ props: { en: true, p: source() } });
export default Home;
