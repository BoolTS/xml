/**
 * Check that a tag or attribute name is a valid XML 1.0 name.
 * @param name Name to check
 * @throws TypeError when the name is not valid
 */
export declare const assertName: (name: string) => void;
/**
 * Check that a text only has characters which XML 1.0 allows. Control characters and lone surrogates are not allowed,
 * and can not be escaped either.
 * @param text Text to check
 * @throws TypeError when the text has a character which is not allowed
 */
export declare const assertCharacters: (text: string) => void;
/**
 * Check the version of an XML declaration.
 * @param version Version to check, such as "1.0"
 * @throws TypeError when the version is not valid
 */
export declare const assertVersion: (version: string) => void;
/**
 * Check the encoding name of an XML declaration.
 * @param encoding Encoding name to check, such as "UTF-8"
 * @throws TypeError when the encoding name is not valid
 */
export declare const assertEncoding: (encoding: string) => void;
/**
 * Turn the indent option into the text which is written for each level.
 * @param indent Number of spaces, or a text with only spaces and tabs
 * @returns Text for one level, empty when the output is not indented
 * @throws TypeError when the indent is not valid
 */
export declare const toIndentText: (indent: string | number) => string;
