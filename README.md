# @bool-ts/xml

Small XML generator without dependencies, for Bun and Node.js. It has an ES module build and a CommonJS build, both with types.

```bash
bun add @bool-ts/xml
```

## Usage

```ts
import { XMLGenerator, XmlTag } from "@bool-ts/xml";

const urlset = new XmlTag({
    tagName: "urlset",
    properties: { xmlns: "http://www.sitemaps.org/schemas/sitemap/0.9" }
}).append(
    new XmlTag({ tagName: "url" }).append(
        new XmlTag({ tagName: "loc", data: "https://example.com/?a=1&b=2" })
    )
);

const xml = new XMLGenerator(urlset).xml;
```

- Pass raw values: texts and attributes are escaped for you.
- Attributes which are `null` or `undefined` are left out. `false`, `0` and `""` are written.
- Invalid names, and characters which XML does not allow, throw a `TypeError` when `.xml` is read.
- `.xml` is generated again on each read. Read it once and keep the result.

### Mixed and optional content

`append()` takes tags, texts, numbers and CDATA sections, and writes them after `data`. It skips booleans, `null`, `undefined` and `""`, so optional content needs no `if`:

```ts
import { XmlCData, XmlTag } from "@bool-ts/xml";

new XmlTag({ tagName: "item", properties: { id: 1, lang: undefined } }).append(
    "Hello ",
    new XmlTag({ tagName: "b", data: "world" }),
    new XmlCData("<p>HTML</p>"),
    image && new XmlTag({ tagName: "image", data: image })
);
```

The number `0` is written, so use `count > 0 && tag` instead of `count && tag`.

### Output options

```ts
new XMLGenerator(root, { version: "1.0", encoding: "UTF-8", selfClosing: true, indent: 4 }).xml;
```

- `selfClosing` (default `false`) writes empty tags as `<a/>`.
- `indent` (default none) is a number of spaces, or a text such as `"\t"`. A tag which has a text or CDATA stays on one line, so its content does not change.

## Migrate from 1.x

- Text and attributes are now escaped. Remove your own escaping, and do not pass XML markup through `data`: use child tags or `XmlCData`.
- `data: 0` is now written. It was dropped before.
- `append()` on a tag with data now adds the content after the data. It was ignored before.
- Attributes which are `null` or `undefined` are left out. They were written as text before.
- Invalid names and characters now throw.
- `version: 1` is now written as `"1.0"`, and missing options use their defaults.
- In subclasses, the protected `__initializer` and `_childs` are replaced by the public `tagName`, `data`, `properties` and `childs`.
- Only the package root can be imported, not files inside `dist`.

## Development

```bash
bun install
bun run test
bun run bench
bun run build
```
