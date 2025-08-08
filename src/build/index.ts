import * as esbuild from "esbuild";
import fs from "node:fs/promises";
import path from "node:path";

const header = `
const builtIns = new Map();

const builtins = new Set([
  "stream",
  "path",
  "util",
  "tty",
  "util",
  "fs",
  "net",
  "events",
  "fs",
  "stream",
  "zlib",
  "buffer",
  "string_decoder",
  "buffer",
  "stream",
  "buffer",
  "buffer",
  "stream",
  "buffer",
  "stream",
  "async_hooks",
  "async_hooks",
  "zlib",
  "path",
  "util",
  "querystring",
  "tty",
  "util",
  "fs",
  "net",
  "url",
  "tty",
  "util",
  "fs",
  "net",
  "http",
  "path",
  "fs",
  "buffer",
  "path",
  "tty",
  "util",
  "fs",
  "net",
  "crypto",
  "fs",
  "path",
  "fs",
  "fs",
  "path",
  "stream",
  "util",
  "querystring",
  "http",
  "path",
  "net",
  "http",
  "crypto",
  "http",
  "path",
  "path",
  "url",
  "events",
  "fs",
  "constants",
  "stream",
  "fs",
  "util",
  "assert",
  "node:events",
  "node:stream",
  "node:string_decoder",
  "node:path",
  "node:url",
  "fs",
  "node:fs",
  "node:fs/promises",
  "node:url",
  "node:path",
  "node:util",
  "util",
  "crypto",
  "crypto",
  "fs",
  "dns",
  "events",
  "net",
  "tls",
  "events",
  "net",
  "stream",
  "string_decoder",
  "path",
  "stream",
  "util",
  "path",
  "fs",
  "events",
  "events",
  "events",
  "util",
  // "pg-native",
  "events",
  "util",
  "path",
]);

const stubs = {
  tty: {
    isatty: () => true,
  },
};

function proxy(module) {
  return new Proxy(stubs[module] ?? {}, {
    get: (target, prop) => {
      if (prop in target) {
        return target[prop];
      }

      throw new Error(\`\${prop} from \${module} was used\`);
    },
  });
}

for (const builtin of builtins) {
  let mod;

  try {
    const { default: mod2 } = await import(builtin);
    mod = mod2;
  } catch (e) {
    console.error(\`Error importing \${builtin}: \${e}\`);
    mod = proxy(builtin);
  }

  builtIns.set(builtin, mod);
  builtIns.set(\`node:\${builtin}\`, mod);
}

globalThis.require = (id) => {
  const mod = builtIns.get(id);
  if (!mod) {
    throw new Error(\`Dynamic require of \${id} is not supported\`);
  }
  return mod;
};
`;

export async function build(main: string) {
  const output = await esbuild.build({
    entryPoints: [main],
    bundle: true,
    minify: false,
    platform: "node",
    format: "cjs",
    target: "es2024",
    write: false,
    outdir: "dist",
    plugins: [
      {
        name: "node-to-worker:dirname",
        setup(build) {
          build.onLoad({ filter: /\.((m)?js|cjs|ts)x?$/ }, async (args) => {
            let code = await fs.readFile(args.path, "utf8");

            if (code.includes("__dirname")) {
              const dirname = path.dirname(args.path);
              const relative = path.relative(process.cwd(), dirname);
              const normalizedForVirtualRoot = path.resolve(
                "/bundle/original/",
                relative
              );
              code = code.replace(
                /__dirname/g,
                `"${normalizedForVirtualRoot}"`
              );
            }

            return {
              loader: "js",
              contents: code,
            };
          });
        },
      },
    ],
  });

  const outputFile = output.outputFiles?.[0];
  if (!outputFile) {
    throw new Error("No output file");
  }

  await fs.mkdir("dist", { recursive: true });
  await fs.writeFile("dist/application.mjs", header + outputFile.text);
}
