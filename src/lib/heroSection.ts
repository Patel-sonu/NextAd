import config from "@payload-config";
import { getPayload } from "payload";

export interface HeroSectionData {
  title: string;
  description: string;
}

export const DEFAULT_HERO_CONTENT: HeroSectionData = {
  title: "Digital Marketing Agency in Indore That Drives Business Growth",
  description:
    "Grow your business with data-driven digital marketing strategies designed to increase online visibility, attract the right audience, and generate qualified leads.",
};

export async function getHeroSectionContent(): Promise<HeroSectionData> {
  try {
    const payload = await getPayload({ config });
    const hero = await payload.findGlobal({
      slug: "hero-section",
      depth: 0,
      overrideAccess: true,
    });

    const title =
      typeof hero?.title === "string" && hero.title.trim()
        ? hero.title.trim()
        : DEFAULT_HERO_CONTENT.title;
    const description =
      typeof hero?.description === "string" && hero.description.trim()
        ? hero.description.trim()
        : DEFAULT_HERO_CONTENT.description;

    return { title, description };
  } catch {
    return DEFAULT_HERO_CONTENT;
  }
}
