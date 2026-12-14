import type { Request, Response } from "express";
import type { Result } from "../../../shared/results";
import { evaluateResult } from "../services/evaluateResult";
import { fetchResults } from "../services/results";

export const resultsHandler = async (_req: Request, res: Response<Result[]>) => {
    const results = await fetchResults();

    res.send(results.map(evaluateResult));
};
