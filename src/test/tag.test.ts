import { describe, expect, test } from "bun:test";
import { XmlCData, XmlTag } from "../index.js";

/**
 * Build a chain of tags where each tag has one child.
 * @param depth Number of parents above the deepest tag
 * @returns Outermost tag
 */
const createChain = (depth: number): XmlTag => {
    let tag = new XmlTag({ tagName: "r" });

    for (let i = 0; i < depth; i++) {
        tag = new XmlTag({ tagName: "r" }).append(tag);
    }

    return tag;
};

describe("XmlTag output", () => {
    test("writes an empty tag", () => {
        expect(new XmlTag({ tagName: "a" }).xml).toBe("<a></a>");
        expect(new XmlTag({ tagName: "a", data: "", properties: {} }).xml).toBe("<a></a>");
    });

    test("writes attributes in order", () => {
        const tag = new XmlTag({ tagName: "a", data: "x", properties: { id: 0, "xml:lang": "vi" } });

        expect(tag.xml).toBe('<a id="0" xml:lang="vi">x</a>');
    });

    test("writes nested children in order", () => {
        const tag = new XmlTag({ tagName: "a" })
            .append(new XmlTag({ tagName: "b" }).append(new XmlTag({ tagName: "c", data: 1 }), new XmlTag({ tagName: "d" })))
            .append(new XmlTag({ tagName: "e", data: "2" }));

        expect(tag.xml).toBe("<a><b><c>1</c><d></d></b><e>2</e></a>");
    });

    test("keeps the number 0 as data", () => {
        expect(new XmlTag({ tagName: "a", data: 0 }).xml).toBe("<a>0</a>");
    });

    test("includes children which are added after a first read", () => {
        const child = new XmlTag({ tagName: "b" });
        const parent = new XmlTag({ tagName: "a" }).append(child);

        expect(parent.xml).toBe("<a><b></b></a>");
        child.append(new XmlTag({ tagName: "c" }));
        expect(parent.xml).toBe("<a><b><c></c></b></a>");
    });

    test("writes a tag which is used in two places", () => {
        const shared = new XmlTag({ tagName: "b", data: 1 });

        expect(new XmlTag({ tagName: "a" }).append(shared, shared).xml).toBe("<a><b>1</b><b>1</b></a>");
    });
});

describe("XmlTag escaping", () => {
    test("escapes text", () => {
        expect(new XmlTag({ tagName: "a", data: 'Tom & <b> "q"\r\n\t' }).xml).toBe(
            '<a>Tom &amp; &lt;b&gt; "q"&#13;\n\t</a>'
        );
        expect(new XmlTag({ tagName: "a", data: "]]>" }).xml).toBe("<a>]]&gt;</a>");
    });

    test("escapes attributes", () => {
        expect(new XmlTag({ tagName: "a", properties: { x: '1" on="<&>\t\r\n' } }).xml).toBe(
            '<a x="1&quot; on=&quot;&lt;&amp;&gt;&#9;&#13;&#10;"></a>'
        );
    });

    test("keeps Vietnamese text and emoji", () => {
        expect(new XmlTag({ tagName: "a", data: "Tiếng Việt 🎉" }).xml).toBe("<a>Tiếng Việt 🎉</a>");
    });

    test.each(["\u0000", "\u000B", "\u001F", "\uD800", "\uFFFE"])("rejects the character %j", (character) => {
        expect(() => new XmlTag({ tagName: "a", data: `x${character}` }).xml).toThrow("Invalid XML character");
        expect(() => new XmlTag({ tagName: "a", properties: { x: character } }).xml).toThrow("Invalid XML character");
    });
});

describe("XmlTag names", () => {
    test.each(["a", "image:loc", "_x-1.y", "tên", "\u{10000}a"])("accepts %j", (name) => {
        expect(new XmlTag({ tagName: name, properties: { [name]: 1 } }).xml).toBe(`<${name} ${name}="1"></${name}>`);
    });

    test.each(["", "1a", "-a", "a b", "a><b", "a=", "a\n"])("rejects %j", (name) => {
        expect(() => new XmlTag({ tagName: name }).xml).toThrow("Invalid XML name");
        expect(() => new XmlTag({ tagName: "a", properties: { [name]: 1 } }).xml).toThrow("Invalid XML name");
    });
});

describe("XmlTag append", () => {
    test("writes mixed content in order, after data", () => {
        const bold = new XmlTag({ tagName: "b", data: "chào" });

        expect(new XmlTag({ tagName: "p", data: "Xin " }).append(bold, " bạn & ", 2).xml).toBe(
            "<p>Xin <b>chào</b> bạn &amp; 2</p>"
        );
        expect(new XmlTag({ tagName: "p", data: 0 }).append(bold).xml).toBe("<p>0<b>chào</b></p>");
    });

    test("skips empty values but keeps the number 0", () => {
        expect(new XmlTag({ tagName: "a" }).append(undefined, null, false, true, "", 0).xml).toBe("<a>0</a>");
        expect(new XmlTag({ tagName: "a" }).append(undefined, "").childs).toHaveLength(0);
    });

    test("serializes a very deep tree", () => {
        expect(createChain(100_000).xml).toHaveLength(700_007);
    });

    test("rejects a tag which contains itself", () => {
        const parent = new XmlTag({ tagName: "a" });
        const child = new XmlTag({ tagName: "b" }).append(new XmlTag({ tagName: "c" }), parent);

        parent.append(child);

        expect(() => parent.xml).toThrow("contains itself");
    });
});

describe("XmlTag values", () => {
    test("leaves out attributes and data without a value", () => {
        const properties = { a: undefined, b: null, c: "", d: 0, e: false };

        expect(new XmlTag({ tagName: "x", data: null, properties }).xml).toBe('<x c="" d="0" e="false"></x>');
    });

    test("writes booleans in data", () => {
        expect(new XmlTag({ tagName: "a", data: false }).xml).toBe("<a>false</a>");
        expect(new XmlTag({ tagName: "a", data: true }).xml).toBe("<a>true</a>");
    });
});

describe("XmlCData", () => {
    test("writes the text without escaping", () => {
        expect(new XmlTag({ tagName: "a" }).append("&", new XmlCData("<p>&</p>")).xml).toBe(
            "<a>&amp;<![CDATA[<p>&</p>]]></a>"
        );
    });

    test("splits every end marker", () => {
        expect(new XmlCData("a]]>b]]>").xml).toBe("<![CDATA[a]]]]><![CDATA[>b]]]]><![CDATA[>]]>");
    });

    test("rejects characters which XML does not allow", () => {
        expect(() => new XmlCData("\u0000").xml).toThrow("Invalid XML character");
    });
});
