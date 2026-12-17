import { useEffect, useState } from "react";

// Keep a shareable selection without overwriting filters belonging to other sections.
export function useChoice(param: string, values: string[], anchor?: string) {
  const [value, setValue] = useState("");
  useEffect(() => {
    function read() {
      setValue(new URLSearchParams(location.search).get(param) ?? "");
    }
    read();
    window.addEventListener("popstate", read);
    window.addEventListener("pageshow", read);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener("pageshow", read);
    };
  }, [param]);
  const index = Math.max(0, values.indexOf(value));
  function choose(n: number) {
    const key = values[n] ?? "";
    const url = new URL(location.href);
    if (key) url.searchParams.set(param, key);
    else url.searchParams.delete(param);
    if (anchor) url.hash = anchor;
    history.replaceState(history.state, "", url);
    setValue(key);
  }
  return [index, choose] as const;
}
