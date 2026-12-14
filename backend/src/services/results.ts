
import { HORMONE_RANGES } from "../data/ranges";

interface HormoneResults {
    code: string;
    units: string;
    value: number;
}

interface Results {
	id: number;
    userId: number;
    hormoneResults: Array<HormoneResults>;
}

// Function that loops through results of hormones and checks if they are within the ranges
export function getStatus(hormoneResults: HormoneResults[]): string {
  for (const hormone of hormoneResults) {
    const range = HORMONE_RANGES[hormone.code];

    // Also checks if the hormone code exists within the ranges dictionary.
    if (!range) {
      return "NOT IN RANGE";
    }

    if (hormone.value < range.min || hormone.value > range.max) {
      return "NOT IN RANGE";
    }
  }
  return "IN RANGE";
}

//Function that lists the reasons a result is not in range
export function getReasons(hormoneResults: HormoneResults[]): string[] {
    const reasons: string[] = [];

    for (const hormone of hormoneResults) {
    const range = HORMONE_RANGES[hormone.code];

    if (!range) {
      reasons.push(`${hormone.code} has no known range`);
    } else if (hormone.value > range.max) {
      reasons.push(`${hormone.code} ${hormone.value} ${hormone.units} is above the max of ${range.max}`);
    } else if (hormone.value < range.min) {
      reasons.push(`${hormone.code} ${hormone.value} ${hormone.units} is below the min of ${range.min}`);
    }
  }

  return reasons;
}

// takes one result, passes its hormones into getStatus and getReasons,
// returns copy of result with status and reasons added
function addStatusAndReasonToResult(result: Results) {
    return {
        ...result,
        status: getStatus(result.hormoneResults),
        reasons: getReasons(result.hormoneResults),
    };
}

// this would normally be a database query - you don't need to change this function
export async function fetchResults() {
    const json: { default: Results[] } = await import("../data/results.json", {
        //changed 'assert' to 'with' because of outdated syntax when declaring the file type.
        with: { type: "json" },
    });
	const results = json.default;
    
    //uses function and applies it on whole list 
    return results.map(addStatusAndReasonToResult);
}
