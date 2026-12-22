import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    environment: "node",
    // Property tests play 1,000 random games each: well under 5 s on an idle machine, but a
    // loaded laptop (other builds running) timed them out. The limit guards hangs, not speed.
    // The nightly job raises FC_RUNS to 20,000, where a passing test takes about a minute on a
    // GitHub runner: the limit grows with the number of runs (20 minutes there).
    testTimeout: Math.max(1, Number(process.env.FC_RUNS ?? 1000) / 1000) * 60_000,
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      reporter: ["text-summary", "text"],
      // The rules engine is the heart of the game: every line must be exercised.
      thresholds: { lines: 100, functions: 100, statements: 100, branches: 95 },
    },
  },
});
