import { CV } from "../components/CV";
import { cvSource } from "../lib/source";
export const getStaticProps = () => ({ props: { en: false, p: cvSource() } });
export default CV;
