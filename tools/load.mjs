// Load the browser engine (src/js/*.js, no DOM modules) into a Node VM
// context with the compiled data, for tests and command-line generation.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const ENGINE_FILES = ["00-core.js", "10-data.js", "20-rules.js", "30-prereq.js", "40-validate.js", "50-names.js", "55-generator.js", "57-loot.js", "60-sheet.js"];

export function loadEngine() {
  const ctx = { console, Math, JSON, Date, Set, Map, Object, Array, String, Number, Boolean, RegExp, Error };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of ENGINE_FILES) {
    const p = path.join(ROOT, "src", "js", f);
    if (!fs.existsSync(p)) continue;
    vm.runInContext(fs.readFileSync(p, "utf8"), ctx, { filename: p });
  }
  const read = (n) => JSON.parse(fs.readFileSync(path.join(ROOT, "data", n), "utf8"));
  ctx.PF.setData({ core: read("core.json"), feats: read("feats.json"), spells: read("spells.json"), items: read("items.json"), npcs: read("npcs.json") });
  return ctx.PF;
}
