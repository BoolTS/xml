import type { TSerializeOptions, TXmlNode } from "./types.js";

import { escapeAttribute, escapeText } from "./escape.js";
import { assertName, toIndentText } from "./validate.js";

const FIRST_CYCLE_CHECK_DEPTH = 1024;

/**
 * Check a name, unless the same name was already checked in this serialization.
 * @param name Name to check
 * @param validNames Names which are already checked. A new valid name is added to it.
 * @throws TypeError when the name is not valid
 */
const assertNameOnce = (name: string, validNames: Set<string>): void => {
    if (!validNames.has(name)) {
        assertName(name);
        validNames.add(name);
    }
};

/**
 * Write the start of a tag: its name and its attributes, without the closing bracket. Attributes which are `null` or
 * `undefined` are left out.
 * @param node Node to write
 * @param validNames Names which are already checked in this serialization
 * @returns Start of the tag
 * @throws TypeError when a name or a character is not valid
 */
const startTag = ({ tagName, properties }: TXmlNode, validNames: Set<string>): string => {
    assertNameOnce(tagName, validNames);

    let output = `<${tagName}`;

    if (properties) {
        for (const key of Object.keys(properties)) {
            const value = properties[key];

            if (value !== undefined && value !== null) {
                assertNameOnce(key, validNames);
                output += ` ${key}="${escapeAttribute(value)}"`;
            }
        }
    }

    return output;
};

/**
 * Check that no node is its own ancestor.
 * @param ancestors Nodes from the root to the current node
 * @throws TypeError when a node appears twice
 */
const assertNoCycle = (ancestors: ReadonlyArray<TXmlNode>): void => {
    if (new Set(ancestors).size !== ancestors.length) {
        throw new TypeError("Can not serialize an XML tag which contains itself");
    }
};

/**
 * Tell if a node only contains tags, so that whitespace can be added between them without changing a text.
 * @param node Node to check
 * @returns `true` when the node has no text and no CDATA section
 */
const hasOnlyTags = ({ data, childs }: TXmlNode): boolean =>
    (data ?? "") === "" && childs.every((child) => typeof child === "object" && "tagName" in child);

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
export const serialize = (root: TXmlNode, { selfClosing = false, indent = "" }: TSerializeOptions = {}): string => {
    const indentText = toIndentText(indent);
    const validNames = new Set<string>();
    const ancestors: TXmlNode[] = [];
    const nextChildIndexes: number[] = [];
    let indentedDepth = 0;
    let cycleCheckDepth = FIRST_CYCLE_CHECK_DEPTH;
    let output = "";
    let node: TXmlNode | undefined = root;

    while (node) {
        const text: string = escapeText(node.data ?? "");

        output += startTag(node, validNames);

        if (node.childs.length > 0) {
            output += `>${text}`;

            if (indentText !== "" && indentedDepth === ancestors.length && hasOnlyTags(node)) {
                indentedDepth++;
            }

            ancestors.push(node);
            nextChildIndexes.push(0);

            if (ancestors.length === cycleCheckDepth) {
                assertNoCycle(ancestors);
                cycleCheckDepth *= 2;
            }
        } else {
            output += selfClosing && text === "" ? "/>" : `>${text}</${node.tagName}>`;
        }

        node = undefined;

        while (!node && ancestors.length > 0) {
            const depth = ancestors.length;
            const parent = ancestors[depth - 1]!;
            const index = nextChildIndexes[depth - 1]!;
            const isIndented = indentedDepth === depth;

            if (index < parent.childs.length) {
                const child = parent.childs[index]!;

                nextChildIndexes[depth - 1] = index + 1;

                if (typeof child !== "object") {
                    output += escapeText(child);
                } else if ("tagName" in child) {
                    output += isIndented ? `\n${indentText.repeat(depth)}` : "";
                    node = child;
                } else {
                    output += child.xml;
                }
            } else {
                output += `${isIndented ? `\n${indentText.repeat(depth - 1)}` : ""}</${parent.tagName}>`;
                ancestors.pop();
                nextChildIndexes.pop();
                indentedDepth = Math.min(indentedDepth, depth - 1);
            }
        }
    }

    return output;
};
