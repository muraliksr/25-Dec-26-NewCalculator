export type MeasurementUnit = "ft" | "mm" | "cm";

const FEET_PER_UNIT: Record<MeasurementUnit, number> = {
  ft: 1,
  mm: 1 / 304.8,
  cm: 1 / 30.48,
};

export function toFeet(value: number, unit: MeasurementUnit): number {
  return value * FEET_PER_UNIT[unit];
}

export function calculateArea(lengthFeet: number, widthFeet: number): number {
  return lengthFeet * widthFeet;
}

export interface TileEstimate {
  roomArea: number;
  tileArea: number;
  requiredTiles: number;
  tilesWith5PercentWastage: number;
  tilesWith10PercentWastage: number;
}

export function calculateTileEstimate(
  roomLengthFeet: number,
  roomWidthFeet: number,
  tileLengthFeet: number,
  tileWidthFeet: number,
): TileEstimate {
  if (
    ![roomLengthFeet, roomWidthFeet, tileLengthFeet, tileWidthFeet].every(
      (value) => Number.isFinite(value) && value > 0,
    )
  ) {
    throw new Error("All room and tile dimensions must be positive numbers.");
  }

  const roomArea = calculateArea(roomLengthFeet, roomWidthFeet);
  const tileArea = calculateArea(tileLengthFeet, tileWidthFeet);
  const requiredTiles = Math.ceil(roomArea / tileArea);

  return {
    roomArea,
    tileArea,
    requiredTiles,
    tilesWith5PercentWastage: Math.ceil(requiredTiles * 1.05),
    tilesWith10PercentWastage: Math.ceil(requiredTiles * 1.1),
  };
}

export function formatArea(value: number): string {
  const fractionDigits =
    value > 0 && value < 1
      ? Math.min(12, Math.max(2, Math.ceil(-Math.log10(value)) + 1))
      : 2;

  return value.toLocaleString("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}
