import type { XmlTag } from "./tag.js";
import type { TGeneratorOptions, TSerializeOptions } from "./types.js";

import { serialize } from "./serializer.js";
import { assertEncoding, assertVersion, toIndentText } from "./validate.js";

/**
 * XML document: an XML declaration followed by a root tag.
 */
export class XMLGenerator {
    private readonly _root: XmlTag;
    private readonly _version: string;
    private readonly _encoding: string;
    private readonly _serializeOptions: TSerializeOptions;
    private readonly _separator: string;

    /**
     * Create a document.
     * @param root Root tag of the document
     * @param options `version` and `encoding` of the XML declaration, "1.0" and "UTF-8" by default. The encoding is only
     * declared: the text is not converted. `selfClosing` writes empty tags as `<a/>`. `indent` puts tags on their own
     * lines, with a number of spaces or a text for each level.
     * @throws TypeError when the version, the encoding or the indent is not valid
     */
    constructor(
        root: XmlTag,
        { version = "1.0", encoding = "UTF-8", selfClosing = false, indent = "" }: TGeneratorOptions = {}
    ) {
        this._root = root;
        this._version = Number.isInteger(version) ? `${version}.0` : String(version);
        this._encoding = encoding;
        this._serializeOptions = { selfClosing, indent };
        this._separator = toIndentText(indent) === "" ? "" : "\n";

        assertVersion(this._version);
        assertEncoding(this._encoding);
    }

    /**
     * XML text of the document. It is generated again on each read, so read it once and keep the result.
     * @returns XML text with the XML declaration
     * @throws TypeError when a name or a character is not valid, or when a tag contains itself
     */
    get xml(): string {
        const declaration = `<?xml version="${this._version}" encoding="${this._encoding}"?>`;

        return `${declaration}${this._separator}${serialize(this._root, this._serializeOptions)}`;
    }
}
