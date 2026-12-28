import { barplot, bench, do_not_optimize, run, summary } from "mitata";
import { XmlTag as BaselineXmlTag } from "xml-baseline";
import { XmlTag } from "../src/index.js";

const versions = [
    { name: "1.0.1", Tag: BaselineXmlTag },
    { name: "current", Tag: XmlTag }
];

if (process.argv.includes("--reverse")) {
    versions.reverse();
}

/**
 * Build a sitemap.
 * @param Tag Tag class of the version to measure
 * @param urls Number of `<url>` tags
 * @returns Root tag of the sitemap
 */
const createSitemap = (Tag: typeof XmlTag, urls: number): XmlTag => {
    const root = new Tag({ tagName: "urlset", properties: { xmlns: "http://www.sitemaps.org/schemas/sitemap/0.9" } });

    for (let i = 0; i < urls; i++) {
        root.append(
            new Tag({ tagName: "url", properties: { id: i } }).append(
                new Tag({ tagName: "loc", data: `https://example.com/p/${i}` }),
                new Tag({ tagName: "lastmod", data: "2026-12-28" })
            )
        );
    }

    return root;
};

for (const urls of [10, 1_000, 50_000]) {
    barplot(() => {
        summary(() => {
            for (const { name, Tag } of versions) {
                const sitemap = createSitemap(Tag as typeof XmlTag, urls);

                bench(`${urls} urls, ${name}`, () => do_not_optimize(Buffer.byteLength(sitemap.xml)));
            }
        });
    });
}

await run();
