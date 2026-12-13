import { Home } from "../components/Home";
import { source } from "../lib/source";
export const getStaticProps = () => ({ props: { en: false, p: source() } });
export default Home;
