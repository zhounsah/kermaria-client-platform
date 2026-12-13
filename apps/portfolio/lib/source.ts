import { readFileSync } from "node:fs";
import type { Profile } from "./model";
export const source = () =>
  JSON.parse(readFileSync("generated/profile.json", "utf8")) as Profile;
