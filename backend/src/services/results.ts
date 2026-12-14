import type { RawResult } from "../../../shared/results";
import results from "../data/results.json";

// this would normally be a database query - you don't need to change this function
export async function fetchResults(): Promise<RawResult[]> {
    return results;
}
