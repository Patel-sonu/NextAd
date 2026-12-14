import { getHeroSectionContent } from "@/src/lib/heroSection";

export const dynamic = "force-dynamic";

export async function GET() {
  const hero = await getHeroSectionContent();
  return Response.json(hero);
}
