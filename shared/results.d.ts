export type HormoneCode = "AMH" | "FT4" | "PROL" | "OEST" | "FSH" | "LH" | "TEST" | "SHBG";
export type ResultStatus = "IN RANGE" | "NOT IN RANGE";

export interface HormoneResult {
    code: string;
    units: string;
    value: number;
}

export interface RawResult {
    id: number;
    userId: number;
    hormoneResults: HormoneResult[];
}

export interface OutOfRangeResult extends HormoneResult {
    code: HormoneCode;
    min: number;
    max: number;
    direction: "LOW" | "HIGH";
}

interface BaseResult extends RawResult {
    outOfRangeResults: OutOfRangeResult[];
}

export interface ValidResult extends BaseResult {
    kind: "valid";
    status: ResultStatus;
    error?: never;
}

export interface InvalidResult extends BaseResult {
    kind: "invalid";
    error: string;
    status?: never;
}

export type Result = ValidResult | InvalidResult;
