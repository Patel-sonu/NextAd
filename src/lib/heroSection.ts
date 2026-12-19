import { cache } from "react";
import config from "@payload-config";
import { getPayload } from "payload";
import { DEFAULT_HERO_CONTENT, type HeroSectionData } from "./heroDefaults";

export { DEFAULT_HERO_CONTENT, type HeroSectionData };

export const getHeroSectionContent = cache(
  async (): Promise<HeroSectionData> => {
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
  },
);
