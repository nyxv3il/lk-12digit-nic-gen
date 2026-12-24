import { describe, expect, it } from "vitest";
import { birthdayPrefix, calculateCheckDigit, generateIds, searchIds } from "@/lib/nic";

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

describe("Birthday prefix", () => {
  it("uses the zero-padded day of year for Male", () => {
    expect(birthdayPrefix(new Date(2009, 0, 10), "male")).toBe("2009010");
    expect(birthdayPrefix(new Date(2009, 0, 1), "male")).toBe("2009001");
  });
  it("adds 500 for Female", () => {
    expect(birthdayPrefix(new Date(2009, 0, 10), "female")).toBe("2009510");
    expect(birthdayPrefix(new Date(2009, 11, 31), "female")).toBe("2009865");
  });
  it("includes February 29 and subsequent days in leap years", () => {
    expect(birthdayPrefix(new Date(2008, 1, 29), "male")).toBe("2008060");
    expect(birthdayPrefix(new Date(2008, 2, 1), "female")).toBe("2008561");
    expect(birthdayPrefix(new Date(2008, 11, 31), "female")).toBe("2008866");
    expect(birthdayPrefix(new Date(2009, 2, 1), "male")).toBe("2009060");
  });
  it("accounts for century leap-year rules", () => {
    expect(birthdayPrefix(new Date(1900, 2, 1), "male")).toBe("1900060");
    expect(birthdayPrefix(new Date(2000, 2, 1), "male")).toBe("2000061");
    expect(birthdayPrefix(new Date(2100, 2, 1), "male")).toBe("2100060");
  });
  it("rejects invalid birthdays", () => {
    expect(() => birthdayPrefix(new Date("invalid"), "male")).toThrow("valid birthday");
  });
});
