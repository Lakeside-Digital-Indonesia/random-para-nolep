import { describe, expect, test } from "bun:test";
import { createSubmitGuard } from "./useForm";

describe("ui/controls helpers", () => {
  test("createSubmitGuard prevents duplicate execution while pending and unlocks afterwards", async () => {
    const guard = createSubmitGuard();
    let calls = 0;
    let release!: () => void;
    const gate = new Promise<void>((resolve) => { release = resolve; });

    const first = guard.run(async () => {
      calls++;
      await gate;
    });
    const second = guard.run(async () => {
      calls++;
    });

    expect(guard.isPending()).toBe(true);
    expect(await second).toBe(false);
    expect(calls).toBe(1);

    release();
    expect(await first).toBe(true);
    expect(guard.isPending()).toBe(false);

    // Unlocks after rejection too.
    await expect(guard.run(async () => {
      calls++;
      throw new Error("boom");
    })).rejects.toThrow("boom");
    expect(guard.isPending()).toBe(false);
    expect(calls).toBe(2);

    expect(await guard.run(async () => { calls++; })).toBe(true);
    expect(calls).toBe(3);
  });
});
