import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import gu from "../../messages/gu.json";
import hi from "../../messages/hi.json";

/** Shape of a message tree: object keys and array lengths, ignoring string values. */
function shape(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(shape);
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape((v as Record<string, unknown>)[k])]));
  }
  return typeof v;
}

describe("translations", () => {
  it("gu matches en structure", () => expect(shape(gu)).toEqual(shape(en)));
  it("hi matches en structure", () => expect(shape(hi)).toEqual(shape(en)));
});
