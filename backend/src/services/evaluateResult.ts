import type { HormoneCode, OutOfRangeResult, RawResult, Result } from "../../../shared/results";
import { hormoneRanges } from "../constants/hormoneRanges";

function isHormoneCode(code: string): code is HormoneCode {
    return Object.hasOwn(hormoneRanges, code);
}

function evaluateHormone(code: HormoneCode, value: number, units: string): OutOfRangeResult | null {
    const { min, max } = hormoneRanges[code];
    if (value >= min && value <= max) return null;

    return { code, value, units, min, max, direction: value < min ? "LOW" : "HIGH" };
}

export function evaluateResult(result: RawResult): Result {
    const outOfRangeResults: OutOfRangeResult[] = [];
    const unknownCodes: string[] = [];

    for (const { code, value, units } of result.hormoneResults) {
        if (!isHormoneCode(code)) {
            unknownCodes.push(code);
            continue;
        }

        const finding = evaluateHormone(code, value, units);
        if (finding) outOfRangeResults.push(finding);
    }

    const row = { ...result, outOfRangeResults };
    if (result.hormoneResults.length === 0) {
        return { ...row, kind: "invalid", error: "No hormone measurements available" };
    }
    if (unknownCodes.length > 0) {
        return { ...row, kind: "invalid", error: `Unknown hormone codes: ${unknownCodes.join(", ")}` };
    }

    return {
        ...row,
        kind: "valid",
        status: outOfRangeResults.length === 0 ? "IN RANGE" : "NOT IN RANGE",
    };
}
