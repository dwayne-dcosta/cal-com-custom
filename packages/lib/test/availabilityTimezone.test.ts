import { describe, expect, it } from "vitest";
import { getWorkingHours } from "../availability";

describe("getWorkingHours - Timezone & Midnight Wrap Edge Cases", () => {
  it("correctly converts UTC availability (9am-5pm) to America/New_York (UTC-5)", () => {
    // 09:00 UTC = 04:00 EST (240 min)
    // 17:00 UTC = 12:00 EST (720 min)
    const availability = [
      {
        days: [1, 2, 3, 4, 5],
        startTime: new Date("2026-07-23T09:00:00.000Z"),
        endTime: new Date("2026-07-23T17:00:00.000Z"),
      },
    ];

    const result = getWorkingHours({ timeZone: "America/New_York" }, availability);

    expect(result.length).toBeGreaterThan(0);
    expect(result[0].startTime).toBe(4 * 60); // 04:00 = 240 mins
    expect(result[0].endTime).toBe(12 * 60);  // 12:00 = 720 mins
  });

  it("handles day-wrapping to previous day for negative UTC offsets (e.g. UTC-8)", () => {
    // 02:00 UTC on Monday (120 min UTC) -> 18:00 (6pm) Sunday in Pacific (PST, UTC-8)
    const availability = [
      {
        days: [1], // Monday
        startTime: new Date("2026-07-23T02:00:00.000Z"),
        endTime: new Date("2026-07-23T06:00:00.000Z"),
      },
    ];

    const result = getWorkingHours({ timeZone: "America/Los_Angeles" }, availability);

    // Should wrap to Sunday (day 0)
    expect(result).toBeDefined();
    expect(result.length).toBeGreaterThan(0);
    expect(result.some((wh) => wh.days.includes(0))).toBe(true);
  });

  it("handles day-wrapping to next day for positive UTC offsets (e.g. UTC+9 Tokyo)", () => {
    // 20:00 UTC (8pm) on Monday -> 05:00 Tuesday in Tokyo
    const availability = [
      {
        days: [1], // Monday
        startTime: new Date("2026-07-23T20:00:00.000Z"),
        endTime: new Date("2026-07-23T23:00:00.000Z"),
      },
    ];

    const result = getWorkingHours({ timeZone: "Asia/Tokyo" }, availability);

    // Should wrap to Tuesday (day 2)
    expect(result).toBeDefined();
    expect(result.length).toBeGreaterThan(0);
    expect(result.some((wh) => wh.days.includes(2))).toBe(true);
  });
});
