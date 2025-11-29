const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./db/mongoClient");

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// CORS
app.use(
  cors({
    origin: ["http://localhost:5173"], // <-- Add production URL later
    credentials: true,
  })
);

// Parse JSON body
app.use(express.json());

async function startServer() {
  try {
    const client = await connectDB();

    const db = client.db("degital-visiting-card");
    const products = db.collection("products");
    const profile = db.collection("admin-profile");
    const orders = db.collection("orders");
    const marketingTools = db.collection("marketing-tools");
    const landingPages = db.collection("landing-pages");

    // Import routes
    const productRoutes = require("./routes/product.routes")(products);
    const orderRoutes = require("./routes/order.routes")(orders);
    const profileRoutes = require("./routes/profile.routes")(profile);
    const marketingToolsRouter = require("./routes/marketingTools")(
      marketingTools
    );
    const landingPagesRouter = require("./routes/landingPages")(landingPages);


    // Use all routes
    app.use("/products", productRoutes);
    app.use("/orders", orderRoutes);
    app.use("/admin-profile", profileRoutes);
    app.use("/marketing-tools", marketingToolsRouter);
    app.use("/landing-pages", landingPagesRouter);

    // Base route
    app.get("/", (_, res) => {
      res.send("Server is running. Modular API ready.");
    });

    // Start express server
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Server failed to start:", error);
  }
}

startServer();
