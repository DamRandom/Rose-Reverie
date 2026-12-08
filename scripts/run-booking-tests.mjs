import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "rose-reverie-tests-"));
const tscBin = path.resolve(
  "node_modules",
  ".bin",
  process.platform === "win32" ? "tsc.cmd" : "tsc"
);

try {
  execFileSync(
    tscBin,
    [
      "--module",
      "commonjs",
      "--moduleResolution",
      "node",
      "--target",
      "ES2020",
      "--esModuleInterop",
      "--strict",
      "--skipLibCheck",
      "--rootDir",
      "src",
      "--outDir",
      tempDir,
      "src/booking/__tests__/bookingEngine.test.ts",
    ],
    { stdio: "inherit", shell: process.platform === "win32" }
  );

  const compiledTest = path.join(
    tempDir,
    "booking",
    "__tests__",
    "bookingEngine.test.js"
  );

  const result = spawnSync(process.execPath, ["--test", compiledTest], {
    stdio: "inherit",
  });

  process.exitCode = result.status ?? 1;
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
