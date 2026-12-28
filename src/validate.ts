const NAME_START =
    ":A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\u{10000}-\\u{EFFFF}";
const ASCII_NAME = /^[:A-Z_a-z][-:A-Z_a-z.0-9]*$/;
const UNICODE_NAME = new RegExp(`^[${NAME_START}][${NAME_START}\\-.0-9\\u00B7\\u0300-\\u036F\\u203F\\u2040]*$`, "u");
const INVALID_CHARACTER = /[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/u;
const VERSION = /^1\.[0-9]+$/;
const INDENT = /^[ \t]*$/;
const ENCODING = /^[A-Za-z][A-Za-z0-9._-]*$/;

/**
 * Check that a tag or attribute name is a valid XML 1.0 name.
 * @param name Name to check
 * @throws TypeError when the name is not valid
 */
export const assertName = (name: string): void => {
    if (!ASCII_NAME.test(name) && !UNICODE_NAME.test(name)) {
        throw new TypeError(`Invalid XML name: ${JSON.stringify(name)}`);
    }
};

/**
 * Check that a text only has characters which XML 1.0 allows. Control characters and lone surrogates are not allowed,
 * and can not be escaped either.
 * @param text Text to check
 * @throws TypeError when the text has a character which is not allowed
 */
export const assertCharacters = (text: string): void => {
    const index = text.search(INVALID_CHARACTER);

    if (index !== -1) {
        const code = text.charCodeAt(index).toString(16).toUpperCase().padStart(4, "0");

        throw new TypeError(`Invalid XML character U+${code} at index ${index}`);
    }
};

/**
 * Check the version of an XML declaration.
 * @param version Version to check, such as "1.0"
 * @throws TypeError when the version is not valid
 */
export const assertVersion = (version: string): void => {
    if (!VERSION.test(version)) {
        throw new TypeError(`Invalid XML version: ${JSON.stringify(version)}`);
    }
};

/**
 * Check the encoding name of an XML declaration.
 * @param encoding Encoding name to check, such as "UTF-8"
 * @throws TypeError when the encoding name is not valid
 */
export const assertEncoding = (encoding: string): void => {
    if (!ENCODING.test(encoding)) {
        throw new TypeError(`Invalid XML encoding: ${JSON.stringify(encoding)}`);
    }
};

/**
 * Turn the indent option into the text which is written for each level.
 * @param indent Number of spaces, or a text with only spaces and tabs
 * @returns Text for one level, empty when the output is not indented
 * @throws TypeError when the indent is not valid
 */
export const toIndentText = (indent: string | number): string => {
    if (typeof indent === "number" && (!Number.isInteger(indent) || indent < 0)) {
        throw new TypeError(`Invalid XML indent: ${indent}`);
    }

    const text = typeof indent === "number" ? " ".repeat(indent) : indent;

    if (!INDENT.test(text)) {
        throw new TypeError(`Invalid XML indent: ${JSON.stringify(indent)}`);
    }

    return text;
};
