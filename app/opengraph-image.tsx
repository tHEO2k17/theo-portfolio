import { OG_CONTENT_TYPE, OG_SIZE, renderProfileCard } from "@/lib/og";
import { OG_IMAGE_ALT } from "@/lib/seo";

export const alt = OG_IMAGE_ALT;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderProfileCard();
}
