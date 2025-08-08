import type { Plugin } from "vite";
import { isEcmaLike } from "./util.ts";
import path from "node:path";
import { existsSync } from "node:fs";

export function dirname(): Plugin {
  return {
    name: "node-to-worker:dirname",
    enforce: "pre",
    transform(code, id) {
      if (!isEcmaLike(id) || !code.includes("__dirname")) {
        return;
      }

      if (!existsSync(id)) {
        return;
      }

      const dirname = path.dirname(id);
      const relative = path.relative(process.cwd(), dirname);
      const normalizedForVirtualRoot = path.resolve("/app/", relative);

      // console.log({ id, dirname, relative, normalizedForVirtualRoot });

      return code.replace(/__dirname/g, `"${dirname}"`);
    },
  };
}
