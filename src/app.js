const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("../db/mongoClient");
const {
  applySecurityHeaders,
  mutationRateLimit,
  requireAdmin,
} = require("./security");

dotenv.config();

const app = express();
const apiRouter = express.Router();
const port = process.env.PORT || 5000;
const fallbackApiBase =
  process.env.FALLBACK_API_BASE || "https://digital-visiting-card-server.vercel.app";

// CORS
app.use(
  cors({
    origin(origin, callback) {
      const allowedOrigins = [
        "http://localhost:5173",
        "https://combinedit-project-zarif-main.vercel.app",
      ];

      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Parse JSON body
app.use(applySecurityHeaders);
app.use(mutationRateLimit);
app.use(express.json({ limit: "1mb" }));

let bootPromise;
let configured = false;

async function configureApp() {
  if (configured) return;

  try {
    const client = await connectDB();

    const db = client.db("degital-visiting-card");
    const products = db.collection("products");
    const profile = db.collection("admin-profile");
    const orders = db.collection("orders");
    const marketingTools = db.collection("marketing-tools");
    const landingPages = db.collection("landing-pages");

    // Import routes
    const adminOnly = requireAdmin();
    const productRoutes = require("../routes/product.routes")(products, adminOnly);
    const orderRoutes = require("../routes/order.routes")(orders, adminOnly);
    const profileRoutes = require("../routes/profile.routes")(profile, adminOnly);
    const marketingToolsRouter = require("../routes/marketingTools")(
      marketingTools,
      adminOnly
    );
    const landingPagesRouter = require("../routes/landingPages")(
      landingPages,
      adminOnly
    );


    // Use all routes
    apiRouter.use("/products", productRoutes);
    apiRouter.use("/orders", orderRoutes);
    apiRouter.use("/admin-profile", profileRoutes);
    apiRouter.use("/marketing-tools", marketingToolsRouter);
    apiRouter.use("/landing-pages", landingPagesRouter);

    // Base route
    apiRouter.get("/", (_, res) => {
      res.send("Server is running. Modular API ready.");
    });

    configured = true;

  } catch (error) {
    console.error("Server failed to start:", error);
    console.log(`Starting localhost fallback proxy to ${fallbackApiBase}`);

    apiRouter.use(async (req, res) => {
      try {
        const targetUrl = `${fallbackApiBase}${req.originalUrl}`;
        const response = await fetch(targetUrl, {
          method: req.method,
          headers: {
            "Content-Type": req.get("Content-Type") || "application/json",
          },
          body: ["GET", "HEAD"].includes(req.method)
            ? undefined
            : JSON.stringify(req.body || {}),
        });

        const contentType = response.headers.get("content-type") || "";
        res.status(response.status);

        if (contentType.includes("application/json")) {
          res.json(await response.json());
          return;
        }

        res.type(contentType || "text/plain").send(await response.text());
      } catch (proxyError) {
        res.status(503).json({
          error: "Local database is unavailable and fallback proxy failed.",
          details: proxyError.message,
        });
      }
    });

    configured = true;

  }
}

function startServer() {
  bootPromise = bootPromise || configureApp();
  bootPromise.then(() => {
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  });
}

app.use(async (req, res, next) => {
  try {
    bootPromise = bootPromise || configureApp();
    await bootPromise;
    apiRouter(req, res, next);
  } catch (error) {
    next(error);
  }
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const status = err.message === "Not allowed by CORS" ? 403 : 500;
  res.status(status).json({ message: status === 403 ? err.message : "Internal Server Error" });
});

module.exports = app;
