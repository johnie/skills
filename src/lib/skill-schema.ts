import { z } from "zod";

import { categoryIds } from "./skill-metadata.ts";

/**
 * `skills.config.ts` and the listing it holds per skill. `content-collections.ts` and the unit tests load this
 * file under plain Node (no path aliases); client components import its types only, which keeps zod out of
 * their bundle.
 */

const text = z.string().trim().min(1);

const SkillListing = z.object({
  category: z.enum(categoryIds, {
    error: `must be one of ${categoryIds.join(", ")}; to add one, extend categoryIds in src/lib/skill-metadata.ts`,
  }),
  /** What it will not do. */
  never: text,
  /** What the skill looks at. */
  reads: text,
  /** One sentence for the listing; the frontmatter `description` is written for model triggering, not for people. */
  summary: text,
  /** What it creates or changes. */
  writes: text,
});

/**
 * A listing per skill directory name, and the names kept off the site. A name is one or the other: an excluded
 * skill's listing is never read.
 */
export const SkillsConfigSchema = z
  .object({
    exclude: z.array(text),
    skills: z.record(text, SkillListing),
  })
  .refine(({ exclude, skills }) => !exclude.some((name) => name in skills), {
    error: "A skill is either listed under skills or excluded, not both",
  });

export type SkillsConfig = z.input<typeof SkillsConfigSchema>;

/** A skill as the listing shows it. */
export type Skill = z.output<typeof SkillListing> & { name: string };
