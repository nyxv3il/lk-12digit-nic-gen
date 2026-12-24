const WEIGHTS = [8, 4, 3, 2, 7, 6, 5, 8, 4, 3, 2];

export type Gender = "male" | "female";

export function birthdayPrefix(birthday: Date, gender: Gender): string {
  const year = birthday.getFullYear();
  if (Number.isNaN(birthday.getTime()) || year < 1 || year > 9999) throw new Error("Please select a valid birthday.");
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const months = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const day = months.slice(0, birthday.getMonth()).reduce((sum, days) => sum + days, 0) + birthday.getDate();
  return String(year).padStart(4, "0") + String(day + (gender === "female" ? 500 : 0)).padStart(3, "0");
}

export function calculateCheckDigit(prefix: string): number {
  if (!/^\d{11}$/.test(prefix)) throw new Error("Check digit requires exactly 11 digits.");
  const sum = WEIGHTS.reduce((total, weight, i) => total + Number(prefix[i]) * weight, 0);
  return ((11 - (sum % 11)) % 11) % 10;
}

export function generateIds(input: string): string[] {
  const prefix = input.trim();
  if (!/^\d{7}$/.test(prefix)) throw new Error("Enter exactly 7 digits, for example 2008116.");
  return Array.from({ length: 10000 }, (_, serial) => {
    const base = prefix + String(serial).padStart(4, "0");
    return base + calculateCheckDigit(base);
  });
}

export function searchIds(ids: string[], query: string): string[] {
  const search = query.trim();
  return search ? ids.filter((id) => id.includes(search)) : ids;
}