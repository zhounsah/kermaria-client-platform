import { CV } from "../components/CV";
import { source } from "../lib/source";
export const getStaticProps = () => ({ props: { en: true, p: source() } });
export default CV;
