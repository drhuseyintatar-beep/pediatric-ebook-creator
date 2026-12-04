import { describe, expect, it } from "vitest";
import { reviewHash } from "./review.js";

describe("reviewHash", () => {
  it("is deterministic and sensitive to title and content", async () => {
    const a = await reviewHash("Kolik", "# Metin");
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(await reviewHash("Kolik", "# Metin")).toBe(a);
    expect(await reviewHash("Kolik ", "# Metin")).toBe(a); // baş/son boşluk önemsiz
    expect(await reviewHash("Gaz", "# Metin")).not.toBe(a);
    expect(await reviewHash("Kolik", "# Metin.")).not.toBe(a);
  });

  it("treats Windows and Unix line endings the same", async () => {
    expect(await reviewHash("T", "a\r\nb")).toBe(await reviewHash("T", "a\nb"));
  });

  it("cannot be confused by moving text between title and content", async () => {
    expect(await reviewHash("A\nB", "C")).not.toBe(await reviewHash("A", "B\nC"));
  });
});
