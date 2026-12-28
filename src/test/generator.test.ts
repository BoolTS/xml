import { describe, expect, test } from "bun:test";
import { XmlCData, XMLGenerator, XmlTag } from "../index.js";

const root = new XmlTag({ tagName: "a" });

describe("XMLGenerator", () => {
    test("uses version 1.0 and UTF-8 by default", () => {
        expect(new XMLGenerator(root).xml).toBe('<?xml version="1.0" encoding="UTF-8"?><a></a>');
    });

    test("fills in the options which are missing", () => {
        expect(new XMLGenerator(root, { version: "1.1" }).xml).toBe('<?xml version="1.1" encoding="UTF-8"?><a></a>');
        expect(new XMLGenerator(root, { encoding: "UTF-16" }).xml).toBe('<?xml version="1.0" encoding="UTF-16"?><a></a>');
    });

    test("writes a numeric version with its decimal", () => {
        expect(new XMLGenerator(root, { version: 1.0 }).xml).toStartWith('<?xml version="1.0"');
        expect(new XMLGenerator(root, { version: 1.1 }).xml).toStartWith('<?xml version="1.1"');
    });

    test("rejects an invalid declaration", () => {
        expect(() => new XMLGenerator(root, { version: '1.0"?>' })).toThrow("Invalid XML version");
        expect(() => new XMLGenerator(root, { encoding: 'UTF-8" x="' })).toThrow("Invalid XML encoding");
    });
});

describe("XMLGenerator output options", () => {
    const declaration = '<?xml version="1.0" encoding="UTF-8"?>';

    test("closes only empty tags by themselves", () => {
        const tag = new XmlTag({ tagName: "a" }).append(
            new XmlTag({ tagName: "b", properties: { x: 1 } }),
            new XmlTag({ tagName: "c", data: 0 })
        );

        expect(new XMLGenerator(tag, { selfClosing: true }).xml).toBe(`${declaration}<a><b x="1"/><c>0</c></a>`);
    });

    test("indents tags but never adds whitespace next to a text", () => {
        const tag = new XmlTag({ tagName: "a" }).append(
            new XmlTag({ tagName: "p" }).append(
                "x",
                new XmlTag({ tagName: "b" }).append(new XmlTag({ tagName: "i" }).append(new XmlTag({ tagName: "u" })))
            ),
            new XmlTag({ tagName: "c" }).append(new XmlCData("y")),
            new XmlTag({ tagName: "d" }).append(new XmlTag({ tagName: "e", data: 1 }))
        );

        expect(new XMLGenerator(tag, { indent: 2 }).xml).toBe(
            [
                declaration,
                "<a>",
                "  <p>x<b><i><u></u></i></b></p>",
                "  <c><![CDATA[y]]></c>",
                "  <d>",
                "    <e>1</e>",
                "  </d>",
                "</a>"
            ].join("\n")
        );
        expect(new XMLGenerator(tag, { indent: "\t" }).xml).toContain("\n\t\t<e>1</e>\n\t</d>");
        expect(new XMLGenerator(tag, { indent: 0 }).xml).not.toContain("\n");
    });

    test.each([-1, 1.5, Number.NaN, "x", "\n"])("rejects the indent %p", (indent) => {
        expect(() => new XMLGenerator(root, { indent })).toThrow("Invalid XML indent");
    });
});
