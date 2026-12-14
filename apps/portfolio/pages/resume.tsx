import { CV } from "../components/CV";
import { cvSource } from "../lib/source";
export const getStaticProps = () => ({ props: { en: true, p: cvSource() } });
export default CV;
