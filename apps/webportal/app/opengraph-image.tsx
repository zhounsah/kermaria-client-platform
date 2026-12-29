import { shareArtwork, shareSize } from "@/lib/share-artwork";
import { getShareImage } from "@/lib/share-cards";

export const alt = getShareImage("/").alt;
export const size = shareSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return shareArtwork("accueil");
}
