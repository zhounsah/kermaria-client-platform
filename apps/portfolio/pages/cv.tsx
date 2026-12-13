import { CV } from "../components/CV";
import { source } from "../lib/source";
export const getStaticProps = () => ({ props: { en: false, p: source() } });
export default CV;
