import type { TSerializeOptions, TXmlNode } from "./types.cjs";
/**
 * Serialize a node and all its descendants. It walks the tree with its own stack, so the depth of the tree is not
 * limited by the call stack. Cycles are only looked for each time the depth doubles, which keeps normal trees free of
 * that cost.
 * @param root Node to serialize
 * @param options `selfClosing` writes an empty tag as `<a/>`. `indent` puts each tag on its own line, with a number of
 * spaces or a text for each level; a tag which has a text or a CDATA section stays on one line with all its content.
 * @returns XML text without the XML declaration
 * @throws TypeError when a name, a character or the indent is not valid, or when a node contains itself
 */
export declare const serialize: (root: TXmlNode, { selfClosing, indent }?: TSerializeOptions) => string;
