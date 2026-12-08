import {
  existsSync,
  lstatSync,
  mkdirSync,
  readlinkSync,
  symlinkSync,
  unlinkSync,
} from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

import kleur from "kleur";

import { discoverSkills, SKILLS_DIR, skillPath } from "../catalog/skills";

/** Where Claude Code discovers personal skills. */
export const TARGET_DIR = path.join(homedir(), ".claude", "skills");

const targetPath = (name: string) => path.join(TARGET_DIR, name);

/**
 * What sits at a skill's path in `TARGET_DIR`. `stale` is a symlink that isn't this repo's skill, dangling or
 * pointing elsewhere: safe to replace or remove. `occupied` is a real file or directory, which is never touched.
 */
type LinkState = "absent" | "linked" | "broken" | "stale" | "occupied";

export const linkState = (name: string): LinkState => {
  const target = targetPath(name);
  const stats = lstatSync(target, { throwIfNoEntry: false });

  if (stats === undefined) {
    return "absent";
  }

  if (!stats.isSymbolicLink()) {
    return "occupied";
  }

  // existsSync follows the link, so it is false for a dangling one.
  if (!existsSync(target)) {
    return "broken";
  }

  return readlinkSync(target) === skillPath(name) ? "linked" : "stale";
};

const icons = {
  linked: kleur.green("✓"),
  unlinked: kleur.dim("○"),
  warning: kleur.yellow("⚠"),
};

const stateIcons: Record<LinkState, string> = {
  absent: icons.unlinked,
  broken: icons.warning,
  linked: icons.linked,
  occupied: icons.warning,
  stale: icons.unlinked,
};

/**
 * Called out after the name: a dangling link and a real file in the way both need action (linking over a real file
 * fails); a link to somewhere else is replaced by linking.
 */
const stateNotes: Partial<Record<LinkState, string>> = {
  broken: kleur.yellow(" (broken)"),
  occupied: kleur.yellow(" (not a symlink, remove it to link)"),
  stale: kleur.dim(" (links elsewhere)"),
};

/** One line of the skill list. */
export const skillLine = (name: string, state: LinkState): string =>
  `${stateIcons[state]} ${name}${stateNotes[state] ?? ""}`;

/** Both return the line to print, and throw an `Error` whose message says why nothing changed. */
export const linkSkill = (name: string): string => {
  if (!discoverSkills().includes(name)) {
    throw new Error(`Error: Skill '${name}' not found in ${SKILLS_DIR}`);
  }

  const state = linkState(name);

  if (state === "occupied") {
    throw new Error(
      `Error: ${targetPath(name)} exists but is not a symlink. Remove it manually first.`
    );
  }

  if (state === "absent") {
    mkdirSync(TARGET_DIR, { recursive: true });
  } else {
    unlinkSync(targetPath(name));
  }

  symlinkSync(skillPath(name), targetPath(name));

  return `${icons.linked} Linked: ${name}`;
};

export const unlinkSkill = (name: string): string => {
  // Not checked against discoverSkills(), so a link left by a deleted skill can still be removed; but the name
  // must stay one entry inside TARGET_DIR, or `unlink ../settings.json` would delete a link outside it.
  if (name === "" || path.basename(name) !== name) {
    throw new Error(`Error: '${name}' is not a skill name`);
  }

  const state = linkState(name);

  if (state === "absent") {
    return kleur.dim(`Skill '${name}' is not linked`);
  }

  if (state === "occupied") {
    throw new Error(
      `Error: ${targetPath(name)} exists but is not a symlink. Remove it manually.`
    );
  }

  unlinkSync(targetPath(name));

  return `${icons.unlinked} Unlinked: ${name}`;
};
