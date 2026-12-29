import { shareArtwork } from "@/lib/share-artwork";
import { shareCards, type ShareTheme } from "@/lib/share-cards";

export const dynamic = "force-static";
export const dynamicParams = false;

const themes = Object.keys(shareCards) as ShareTheme[];

export function generateStaticParams() {
  return themes.filter((key) => key !== "accueil").map((key) => ({ theme: `${key}.png` }));
}

export async function GET(_request: Request, context: { params: Promise<{ theme: string }> }) {
  const { theme } = await context.params;
  const key = themes.find((name) => theme === `${name}.png`);
  if (!key || key === "accueil") return new Response(null, { status: 404 });
  return shareArtwork(key);
}
