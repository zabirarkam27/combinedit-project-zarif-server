// routes/marketingTools.js
const express = require("express");
const { sanitizeObject } = require("../src/security");

module.exports = (marketingCollection, adminOnly) => {
  const router = express.Router();

  // GET all marketing tool settings
  router.get("/", async (req, res) => {
    try {
      const settings = await marketingCollection.findOne({});
      res.send(settings || {});
    } catch (err) {
      console.error("Failed to fetch marketing settings:", err);
      res.status(500).send({ message: "Internal Server Error" });
    }
  });

  // PUT or PATCH to update marketing tool settings
  router.put("/", adminOnly, async (req, res) => {
    try {
      const updateData = sanitizeObject(req.body);

      if (!updateData || typeof updateData !== "object") {
        return res.status(400).send({ message: "Invalid data" });
      }

      // Single document update (upsert: true ensures document creation if it doesn't exist)
      const result = await marketingCollection.updateOne(
        {},
        { $set: updateData },
        { upsert: true }
      );

      res.send({ message: "Marketing settings updated successfully", result });
    } catch (err) {
      console.error("Failed to update marketing settings:", err);
      res.status(500).send({ message: "Internal Server Error" });
    }
  });

  return router;
};
