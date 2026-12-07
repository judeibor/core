import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sourcePath = path.join(root, "app/lib/server/network-proxy.ts");
const source = readFileSync(sourcePath, "utf8");
const serverOnlyImport = /^import ["']server-only["'];\\s*$/m;

if (!serverOnlyImport.test(source)) {
  throw new Error("The production network proxy no longer declares its server-only boundary");
}

const testModulePath = path.join(
  root,
  "app/lib/server",
  ".network-proxy-node-test-" + process.pid + ".ts",
);

writeFileSync(
  testModulePath,
  source.replace(serverOnlyImport, "// Server-only boundary retained in production; omitted only in this isolated Node test copy."),
  { encoding: "utf8", flag: "wx" },
);

let loaded;
try {
  loaded = await import(pathToFileURL(testModulePath).href);
} finally {
  unlinkSync(testModulePath);
}

export const verifyNetworkManifestDocument = loaded.verifyNetworkManifestDocument;
