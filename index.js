import cookieParser from "cookie-parser";
import express from "express";
import { createServer } from "http";
import { FORNTEND_URL, PORT } from "./src/config/config.js";
import connectDB from "./src/db/dataBaseConnection.js";
import HttpError from "./src/interface/httpError.js";
import { error, info } from "./src/library/Logging.js";
import { router as userRoutes } from "./src/routes/user/index.routes.js";
import { router as adminRoutes } from "./src/routes/admin/index.routes.js";
import dns from "node:dns"

const app = express();
// CommonJS
// const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

// Or ES Modules
// import dns from 'node:dns';
// dns.setServers(['8.8.8.8', '1.1.1.1']);
// CONNECT DATABASE AND START SERVER
connectDB()
  .then(() => {
    info("Database connected successfully");
    startServer();
  })
  .catch((err) => {
    error(`Unable to connect to MongoDB`);
    error(err);
    process.exit(1);
  });

const startServer = async () => {
  // MIDDELWARE FOR LOGGING REQUESTS AND RESPONSES
  app.use((req, res, next) => {
    info(
      `Incoming -> Method: [${req.method}] - Url: [${req.url}] - IP: [${
        req.socket.remoteAddress
      }] - Time: [${new Date()}]`,
    );

    res.on("finish", () => {
      info(
        `Finish -> Method: [${req.method}] - Url: [${req.url}] - IP: [${
          req.socket.remoteAddress
        }] - Time: [${new Date()}] - Status: [${res.statusCode}]`,
      );
    });
    next();
  });
  // MIDDLEWARE FOR PARSING COOKIES AND JSON DATA
  app.use(cookieParser());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(express.raw({ type: "application/octet-stream", limit: "10mb" }));
  const server = createServer(app);

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    const allowedOrigins = FORNTEND_URL.split(",").map((url) => url.trim().replace(/\/$/, ""));
    if (allowedOrigins.includes(origin)) {
      res.header("Access-Control-Allow-Origin", origin);
    }

    res.header(
      "Access-Control-Allow-Headers",
      "Origin,X-Requested-with,Content-Type,Accept,Authorization",
    );
    res.header("Access-Control-Allow-Credentials", "true");

    // Expose custom headers to the frontend
    res.header("Access-Control-Expose-Headers", "X-Error-Message");

    if (req.method == "OPTIONS") {
      res.header("Access-Control-Allow-Methods", "PUT,POST,PATCH,DELETE,GET");
      return res.status(200).json({});
    }
    next();
  });

  app.use("/api/v1/user", userRoutes);
  app.use("/api/v1/admin", adminRoutes);

  // HealthCheck
  app.get("/ping", (req, res) => res.status(200).json({ message: "ping" }));
  // Handle 404 errors
  /**Router Error handling*/
  app.use((req, res, next) => {
    const err = new Error("not found");
    error(err);
    return res.status(404).json({ message: err.message });
  });

  // Handle errors thrown by controllers
  /** Handle all errors thrown by controllers and log to MongoDB */
  app.use(async function (err, req, res, next) {
    // Log the error using errorHandler module
    error(err);

    try {
      if (err instanceof HttpError) {
        return err.sendError(res);
      } else {
        return res.status(500).json({
          error: {
            title: "general_error",
            detail: "An error occurred, Please retry again later",
            code: 500,
          },
        });
      }
    } catch (error) {
      return res.status(500).json({
        error: {
          title: "general_error",
          detail: "An error occurred, Please retry again later",
          code: 500,
        },
      });
    }
  });

  // START HTTP SERVER
  server.listen(PORT, () => {
    info(`Server is running on http://localhost:${PORT}`);
  });
};
