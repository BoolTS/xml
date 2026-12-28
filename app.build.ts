import type { BuildConfig } from "bun";

import { build, file, Glob, write } from "bun";

/**
 * Write a `.d.cts` copy of each declaration file, so that TypeScript reads the CommonJS build as CommonJS.
 */
const writeCommonJsTypes = async (): Promise<void> => {
    for await (const name of new Glob("*.d.ts").scan("./dist")) {
        const types = await file(`./dist/${name}`).text();

        await write(`./dist/${name.replace(/\.d\.ts$/, ".d.cts")}`, types.replace(/(["']\.\/[\w-]+)\.js(["'])/g, "$1.cjs$2"));
    }
};

const commonConfig: BuildConfig = {
    entrypoints: ["./src/index.ts"],
    root: "./src",
    outdir: "./dist",
    target: "node",
    sourcemap: "external",
    minify: { whitespace: true, syntax: true, identifiers: true, keepNames: true }
};

await Promise.all([
    build({ ...commonConfig, format: "cjs", naming: "[name].cjs" }),
    build({ ...commonConfig, format: "esm", naming: "[name].mjs" }),
    writeCommonJsTypes()
]);
