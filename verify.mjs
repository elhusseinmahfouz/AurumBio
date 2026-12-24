import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readFileSync("SHA256SUMS.txt", "utf8").trim().split(/\r?\n/);
for (const entry of files) {
  const [expected, file] = entry.split("  ");
  for (const dir of ["public", "dist"]) {
    const hash = createHash("sha256")
      .update(readFileSync(dir + "/" + file))
      .digest("hex");
    if (hash !== expected) throw Error("Mismatch in " + dir + "/" + file);
  }
}
console.log(files.length + " files verified in both public and dist.");
