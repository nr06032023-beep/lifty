import { describe, expect, it } from "vitest";
import {
  buildMuscleBalance,
  buildPersonalRecords,
  estimatedOneRepMax
} from "./training-insights.js";

describe("training insights", () => {
  it("estimates 1RM only for eligible sets", () => {
    expect(estimatedOneRepMax(100, 5)).toBe(116.7);
    expect(estimatedOneRepMax(100, 13)).toBeNull();
  });
  it("keeps the strongest record", () => {
    expect(
      buildPersonalRecords([
        { exerciseId: "b", exerciseName: "Banca", muscleGroup: "Pecho", weight: 80, reps: 8 },
        { exerciseId: "b", exerciseName: "Banca", muscleGroup: "Pecho", weight: 90, reps: 5 }
      ])[0]
    ).toMatchObject({ bestWeight: 90, bestVolume: 640, estimated1RM: 105 });
  });
  it("weights secondary muscles at half volume", () => {
    expect(
      buildMuscleBalance([
        {
          exerciseId: "r",
          exerciseName: "Remo",
          muscleGroup: "Espalda",
          secondaryMuscles: "Biceps",
          weight: 50,
          reps: 10
        }
      ])
    ).toEqual([
      { muscle: "Espalda", volume: 500, intensity: 100 },
      { muscle: "Biceps", volume: 250, intensity: 50 }
    ]);
  });
});
