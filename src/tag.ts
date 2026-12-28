import type { XmlCData } from "./cdata.js";
import type { TXmlNode, TXmlProperties, TXmlTag, TXmlValue } from "./types.js";

import { serialize } from "./serializer.js";

export type TXmlContent = XmlTag | XmlCData | string | number;

export type TXmlChild = TXmlContent | boolean | null | undefined;

/**
 * XML tag which contains texts, CDATA sections and other tags, in any order.
 */
export class XmlTag implements TXmlNode {
    readonly tagName: string;
    readonly data: TXmlValue | null | undefined;
    readonly properties: TXmlProperties | undefined;

    private readonly _childs: TXmlContent[] = [];

    /**
     * Create a tag. Names and values are checked and escaped when the tag is serialized.
     * @param initializer Name, first text and attributes of the tag, with raw values which are not escaped yet
     */
    constructor({ tagName, data, properties }: TXmlTag) {
        this.tagName = tagName;
        this.data = data;
        this.properties = properties;
    }

    /**
     * Content after `data`, in the order in which it is written.
     * @returns Read-only list of the content
     */
    get childs(): ReadonlyArray<TXmlContent> {
        return this._childs;
    }

    /**
     * Add content after the current content. Booleans, `null`, `undefined` and empty texts are skipped, so
     * `condition && tag` can be passed directly.
     * @param childs Tags, CDATA sections and raw texts to add
     * @returns This tag, to chain calls
     */
    append(...childs: TXmlChild[]): this {
        for (const child of childs) {
            if (child !== undefined && child !== null && child !== "" && typeof child !== "boolean") {
                this._childs.push(child);
            }
        }

        return this;
    }

    /**
     * XML text of this tag and its descendants. It is generated again on each read, so read it once and keep the result.
     * @returns XML text without the XML declaration
     * @throws TypeError when a name or a character is not valid, or when a tag contains itself
     */
    get xml(): string {
        return serialize(this);
    }
}
