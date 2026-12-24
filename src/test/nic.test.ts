import { describe, expect, it } from "vitest";
import { calculateCheckDigit, generateIds, searchIds } from "@/lib/nic";

describe("Uploaded NIC algorithm", () => {
  it("generates all 10,000 results matching the Python reference", () => {
    const ids = generateIds("2008116");
    expect(ids).toHaveLength(10000);
    expect(ids.slice(0, 10)).toEqual(["200811600002", "200811600010", "200811600029", "200811600037", "200811600045", "200811600053", "200811600061", "200811600070", "200811600088", "200811600096"]);
    expect(ids.at(-1)).toBe("200811699993");
    expect(new Set(ids).size).toBe(10000);
  });
  it("requires exactly seven digits and preserves leading zeroes", () => {
    for (const value of ["", "123456", "12345678", "2008abc"]) expect(() => generateIds(value)).toThrow("Enter exactly 7 digits");
    expect(generateIds(" 0000000 ")[0]).toBe("000000000000");
    expect(calculateCheckDigit("00000000000")).toBe(0);
  });
  it("searches any part of a result and supports no matches", () => {
    const ids = generateIds("2008116");
    expect(searchIds(ids, "200811600002")).toEqual(["200811600002"]);
    expect(searchIds(ids, "  ")).toBe(ids);
    expect(searchIds(ids, "abc")).toEqual([]);
  });
});