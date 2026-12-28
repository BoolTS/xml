import type { XmlTag } from "./tag.cjs";
import type { TGeneratorOptions } from "./types.cjs";
/**
 * XML document: an XML declaration followed by a root tag.
 */
export declare class XMLGenerator {
    private readonly _root;
    private readonly _version;
    private readonly _encoding;
    private readonly _serializeOptions;
    private readonly _separator;
    /**
     * Create a document.
     * @param root Root tag of the document
     * @param options `version` and `encoding` of the XML declaration, "1.0" and "UTF-8" by default. The encoding is only
     * declared: the text is not converted. `selfClosing` writes empty tags as `<a/>`. `indent` puts tags on their own
     * lines, with a number of spaces or a text for each level.
     * @throws TypeError when the version, the encoding or the indent is not valid
     */
    constructor(root: XmlTag, { version, encoding, selfClosing, indent }?: TGeneratorOptions);
    /**
     * XML text of the document. It is generated again on each read, so read it once and keep the result.
     * @returns XML text with the XML declaration
     * @throws TypeError when a name or a character is not valid, or when a tag contains itself
     */
    get xml(): string;
}
