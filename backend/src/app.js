import express from "express";
import cors from "cors";
import routes from "./routes/index.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// Routes

app.use("/api/v1", routes);

app.use(errorHandler);

export default app;
