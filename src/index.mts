import { createCommand } from "@commander-js/extra-typings";
import { buildCommand } from "./commands/build.ts";

const program = createCommand();

program
  .name("node-to-worker")
  .description("CLI for porting Node.js projects to Cloudflare Workers")
  .version("0.1.0");

program.addCommand(buildCommand);

program.parse();
