import type { XmlCData } from "./cdata.js";

export type TXmlValue = string | number | boolean;

export type TXmlProperties = {
    [key: string]: TXmlValue | null | undefined;
};

export type TXmlTag = {
    tagName: string;
    data?: TXmlValue | null;
    properties?: TXmlProperties;
};

export type TXmlNode = Readonly<TXmlTag> & {
    readonly childs: ReadonlyArray<TXmlNode | XmlCData | string | number>;
};

export type TSerializeOptions = {
    selfClosing?: boolean;
    indent?: string | number;
};

export type TGeneratorOptions = TSerializeOptions & {
    version?: string | number;
    encoding?: string;
};
