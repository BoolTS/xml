import type { TXmlValue } from "./types.js";

import { assertCharacters } from "./validate.js";

const TEXT_NEEDS_WORK = /[&<>\u0000-\u0008\u000B-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/;
const ATTRIBUTE_NEEDS_WORK = /[&<>"\u0000-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/;
const TEXT_SPECIAL = /[&<>\r]/g;
const ATTRIBUTE_SPECIAL = /[&<>"\t\n\r]/g;

const REFERENCES: Readonly<Record<string, string>> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "\t": "&#9;",
    "\n": "&#10;",
    "\r": "&#13;"
};

/**
 * Get the XML reference of a special character.
 * @param character Special character
 * @returns Reference which stands for the character
 */
const toReference = (character: string): string => REFERENCES[character] ?? character;

/**
 * Escape a value which is written between an opening and a closing tag. A text without special characters is returned
 * after a single scan.
 * @param value Value to escape
 * @returns Escaped text
 * @throws TypeError when the value has a character which XML does not allow
 */
export const escapeText = (value: TXmlValue): string => {
    const text = String(value);

    if (!TEXT_NEEDS_WORK.test(text)) {
        return text;
    }

    assertCharacters(text);

    return text.replace(TEXT_SPECIAL, toReference);
};

/**
 * Escape a value which is written inside a double-quoted attribute. Tabs and line breaks are escaped too, because XML
 * parsers turn them into spaces otherwise.
 * @param value Value to escape
 * @returns Escaped text
 * @throws TypeError when the value has a character which XML does not allow
 */
export const escapeAttribute = (value: TXmlValue): string => {
    const text = String(value);

    if (!ATTRIBUTE_NEEDS_WORK.test(text)) {
        return text;
    }

    assertCharacters(text);

    return text.replace(ATTRIBUTE_SPECIAL, toReference);
};
