import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import routes from "./routes/index.js";
import { errorHandler } from "./middleware/error.middleware.js";
import ApiError from "./errors/ApiError.js";

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

app.use(cookieParser());

// Routes

app.use("/api/v1", routes);

app.use((req, res, next) => {
  next(new ApiError(404, "Route not found"));
});

app.use(errorHandler);

export default app;
