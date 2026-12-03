import { expect, test } from "@playwright/test";
import en from "../src/messages/en.json" with { type: "json" };
import tr from "../src/messages/tr.json" with { type: "json" };

/** Flattens nested message objects into "a.b.c" keys (array items keep their index). */
function keys(obj: unknown, prefix = ""): string[] {
  if (obj === null || typeof obj !== "object") return [prefix];
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
    keys(v, prefix ? `${prefix}.${k}` : k),
  );
}

test.describe("translations", () => {
  test("en and tr define exactly the same keys", () => {
    const a = keys(en).sort();
    const b = keys(tr).sort();
    expect(
      a.filter((k) => !b.includes(k)),
      "missing in tr",
    ).toEqual([]);
    expect(
      b.filter((k) => !a.includes(k)),
      "missing in en",
    ).toEqual([]);
  });

  test("no empty strings", () => {
    const empty = (o: unknown, p = ""): string[] =>
      typeof o === "string"
        ? o.trim()
          ? []
          : [p]
        : o && typeof o === "object"
          ? Object.entries(o).flatMap(([k, v]) => empty(v, `${p}.${k}`))
          : [];
    expect([...empty(en, "en"), ...empty(tr, "tr")]).toEqual([]);
  });
});
