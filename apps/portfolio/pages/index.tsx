import { Home } from "../components/Home";
import { homeSource } from "../lib/source";
export const getStaticProps = () => ({ props: { en: false, p: homeSource() } });
export default Home;
