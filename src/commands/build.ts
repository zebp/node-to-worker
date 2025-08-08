import { createCommand } from "@commander-js/extra-typings";
import { build } from "../build/index.ts";

export const buildCommand = createCommand("build")
  .description("Build a Node.js project for Cloudflare Workers")
  .argument("<main>", "The main entry point of the project")
  .action(async (main) => {
    console.log("Building...");
    await build(main);
  });
