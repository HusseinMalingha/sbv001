import express from "express";
import "dotenv/config";
import cors from "cors";
import session from "express-session";
import MongoStore from "connect-mongo";
import morgan from "morgan";
import passport from "passport";
import { initializePassport } from "./passportConfig.js";
import { apiLimiter, authLimiter } from "./middleware/rateLimiter.js";
import routes from "./routes/index.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandlers.js";

const app = express();
const IS_PRODUCTION = process.env.NODE_ENV === "production";

app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "default-secret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      dbName: "sbv001_db",
      collectionName: "sessions",
      ttl: 24 * 60 * 60,
    }),
    cookie: {
      secure: IS_PRODUCTION,
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    },
  }),
);

if (IS_PRODUCTION) {
  app.set("trust proxy", 1);
}

app.use(morgan("dev"));
initializePassport();
app.use(passport.initialize());
app.use(passport.session());

app.use("/api/v1/auth", authLimiter);
app.use("/api/v1", apiLimiter);

app.get("/api", (req, res) => {
  res.json({
    success: true,
    message: "Sports Blaze API",
    version: "v1",
    base: "/api/v1",
    routes: ["/auth", "/posts", "/dashboard", "/status"],
  });
});

app.get("/api/v1", (req, res) => {
  res.json({
    success: true,
    message: "Sports Blaze API v1",
    routes: ["/auth", "/posts", "/dashboard", "/status"],
  });
});

app.use("/api/v1", routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
