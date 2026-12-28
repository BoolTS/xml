/**
 * CDATA section: a text which is written as it is, without escaping. Use it for readers which need CDATA, such as HTML
 * inside an RSS feed.
 */
export declare class XmlCData {
    readonly data: string;
    /**
     * Create a CDATA section.
     * @param data Raw text of the section
     */
    constructor(data: string);
    /**
     * XML text of the section. A "]]>" inside the text is split over two sections, because it would end the section.
     * @returns XML text
     * @throws TypeError when the text has a character which XML does not allow
     */
    get xml(): string;
}
