import express from "express";
import cors from "cors";
import { resultsRouter } from "./routers/results";

const PORT = Number(process.env.PORT ?? 52863);
const HOST = process.env.HOST ?? "0.0.0.0";

function main() {
    const app = express();

    app.use(cors());
    app.use(express.json());

    app.get("/", (_req, res) => {
        res.send("OK");
    });

    app.use("/results", resultsRouter);

    app.listen(PORT, HOST, () => {
        console.log(`Started API on ${HOST}:${PORT} 🚀 ✨`);
    });
}

main();
