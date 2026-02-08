"use strict";

require("dotenv/config");
const cors = require("cors");
const express = require("express");
const morgan = require("morgan");
const helmet = require("helmet");
const compression = require("compression");

const { errorHandler } = require("./middleware/errors");
const { connect } = require("./models/db");
const isAuthenticated = require("./middleware/isAuthenticated");
const router = require("./routers/listing");
const authRouter = require("./routers/auth");
const logger = require("./util/logger");

connect();
const app = express();

app.use(
  cors({
    origin: (process.env.CORS_ALLOWLIST || "").split(","),
    // credentials: true,
  }),
);

if (process.env.NODE_ENV === "production") {
  app.use(helmet());
  app.use(compression());
}

app.use(express.json());
app.use(morgan("tiny"));

app.use("/auth", authRouter);
app.use("/api/listing", isAuthenticated, router);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, (err) => {
  if (err) {
    logger.error("Something went wrong", err);
    return;
  }
  logger.debug(`Server running at ${PORT}`);
});
