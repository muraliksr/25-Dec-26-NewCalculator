import { describe, expect, it } from "vitest";
import {
  calculateArea,
  calculateTileEstimate,
  formatArea,
  toFeet,
} from "./calculations";

describe("measurement calculations", () => {
  it("converts millimetres and centimetres to feet before calculating area", () => {
    expect(toFeet(3048, "mm")).toBeCloseTo(10);
    expect(toFeet(304.8, "cm")).toBeCloseTo(10);
    expect(calculateArea(toFeet(3048, "mm"), toFeet(3048, "mm"))).toBeCloseTo(100);
  });

  it("shows small converted areas without rounding them down to zero", () => {
    const squareMillimetres = calculateArea(toFeet(20, "mm"), toFeet(20, "mm"));
    const squareCentimetres = calculateArea(toFeet(20, "cm"), toFeet(20, "cm"));

    expect(formatArea(squareMillimetres)).toBe("0.0043");
    expect(formatArea(squareCentimetres)).toBe("0.43");
  });

  it("estimates whole tiles and wastage for the requested 10 by 10 room", () => {
    expect(calculateTileEstimate(10, 10, 2, 4)).toEqual({
      roomArea: 100,
      tileArea: 8,
      requiredTiles: 13,
      tilesWith5PercentWastage: 14,
      tilesWith10PercentWastage: 15,
    });
  });

  it("rejects zero, negative, and non-finite dimensions", () => {
    expect(() => calculateTileEstimate(10, 10, 0, 4)).toThrow();
    expect(() => calculateTileEstimate(10, -1, 2, 4)).toThrow();
    expect(() => calculateTileEstimate(10, Number.NaN, 2, 4)).toThrow();
  });
});
