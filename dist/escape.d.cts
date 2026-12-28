import type { TXmlValue } from "./types.cjs";
/**
 * Escape a value which is written between an opening and a closing tag. A text without special characters is returned
 * after a single scan.
 * @param value Value to escape
 * @returns Escaped text
 * @throws TypeError when the value has a character which XML does not allow
 */
export declare const escapeText: (value: TXmlValue) => string;
/**
 * Escape a value which is written inside a double-quoted attribute. Tabs and line breaks are escaped too, because XML
 * parsers turn them into spaces otherwise.
 * @param value Value to escape
 * @returns Escaped text
 * @throws TypeError when the value has a character which XML does not allow
 */
export declare const escapeAttribute: (value: TXmlValue) => string;
