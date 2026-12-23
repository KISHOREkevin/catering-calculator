import type { UnitType } from "@/db/schema";

export type DisplayUnit = "g" | "kg" | "ml" | "L" | "pcs";

export const UNIT_TYPE_LABELS: Record<UnitType, string> = {
  weight: "Weight (g / kg)",
  volume: "Volume (ml / L)",
  count: "Count (pcs)",
};

export const BASE_UNIT_LABEL: Record<UnitType, DisplayUnit> = {
  weight: "g",
  volume: "ml",
  count: "pcs",
};

export const ALLOWED_UNITS: Record<UnitType, DisplayUnit[]> = {
  weight: ["g", "kg"],
  volume: ["ml", "L"],
  count: ["pcs"],
};

export function toBaseUnit(value: number, unit: DisplayUnit): number {
  if (unit === "kg" || unit === "L") return value * 1000;
  return value;
}

export function fromBaseUnit(baseValue: number, unit: DisplayUnit): number {
  if (unit === "kg" || unit === "L") return baseValue / 1000;
  return baseValue;
}

/**
 * Formats a base quantity (g, ml, or pcs) into a human-friendly string.
 * Examples:
 *  - 1500 g -> { primary: "1.5 kg", secondary: "1,500 g", raw: "1500 g" }
 *  - 450 g  -> { primary: "450 g", secondary: null, raw: "450 g" }
 *  - 2400 ml -> { primary: "2.4 L", secondary: "2,400 ml", raw: "2400 ml" }
 *  - 12.2 pcs -> { primary: "13 pcs", secondary: "exact 12.2", raw: "13 pcs" }
 */
export function formatQuantity(
  baseQty: number,
  unitType: UnitType,
): { primary: string; secondary: string | null } {
  const numFmt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

  if (unitType === "weight") {
    const roundedG = Math.round(baseQty * 100) / 100;
    if (roundedG >= 1000) {
      const kg = Math.round((roundedG / 1000) * 1000) / 1000;
      return {
        primary: `${numFmt.format(kg)} kg`,
        secondary: `${numFmt.format(roundedG)} g`,
      };
    }
    return { primary: `${numFmt.format(roundedG)} g`, secondary: null };
  }

  if (unitType === "volume") {
    const roundedMl = Math.round(baseQty * 100) / 100;
    if (roundedMl >= 1000) {
      const liters = Math.round((roundedMl / 1000) * 1000) / 1000;
      return {
        primary: `${numFmt.format(liters)} L`,
        secondary: `${numFmt.format(roundedMl)} ml`,
      };
    }
    return { primary: `${numFmt.format(roundedMl)} ml`, secondary: null };
  }

  const exact = Math.round(baseQty * 100) / 100;
  const ceiled = Math.ceil(baseQty - 1e-9);
  return {
    primary: `${new Intl.NumberFormat("en-IN").format(ceiled)} pcs`,
    secondary: Math.abs(ceiled - exact) > 0.01 ? `exact ${numFmt.format(exact)}` : null,
  };
}

/**
 * Formats a purchase rate cleanly (e.g. "₹80.00 / 1 kg", "₹120.00 / 500 g", "₹6.00 / 1 pcs").
 */
export function formatRate(
  purchasePrice: number,
  purchaseQuantityBase: number,
  unitType: UnitType,
  formatCurrencyFn: (amount: number) => string,
): string {
  const qty = formatQuantity(purchaseQuantityBase, unitType);
  return `${formatCurrencyFn(purchasePrice)} / ${qty.primary}`;
}

export function suggestInputUnit(
  baseQty: number,
  unitType: UnitType,
): { value: number; unit: DisplayUnit } {
  if (unitType === "weight") {
    if (baseQty >= 1000 && baseQty % 100 === 0) {
      return { value: Number((baseQty / 1000).toFixed(3)), unit: "kg" };
    }
    return { value: Number(baseQty.toFixed(3)), unit: "g" };
  }
  if (unitType === "volume") {
    if (baseQty >= 1000 && baseQty % 100 === 0) {
      return { value: Number((baseQty / 1000).toFixed(3)), unit: "L" };
    }
    return { value: Number(baseQty.toFixed(3)), unit: "ml" };
  }
  return { value: Number(baseQty.toFixed(3)), unit: "pcs" };
}
