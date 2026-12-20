import { base } from "./model";
export type Result = {
  aliases?: string;
  category: string;
  title: string;
  terms: string;
  path: string;
};

const pending = new Map<string, Promise<Result[]>>();
export function loadIndex(lang: "en" | "fr") {
  let request = pending.get(lang);
  if (!request) {
    request = fetch(base + "/bundle/search-" + lang + ".json", {
      credentials: "omit",
    })
      .then(async (res) => {
        if (!res.ok) throw Error("Search index");
        const entries = await res.json();
        if (
          !Array.isArray(entries) ||
          entries.some(
            (item) =>
              typeof item.terms !== "string" ||
              !/^([a-z0-9-]+\/)?[a-z0-9-]+\.html(\?bloc=E[567])?(#[a-z0-9-]+)?$/.test(
                item.path,
              ),
          )
        )
          throw Error("Search target");
        return entries as Result[];
      })
      .catch((err) => {
        pending.delete(lang);
        throw err;
      });
    pending.set(lang, request);
  }
  return request;
}
