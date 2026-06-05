// routes/landingPages.js
const express = require("express");
const { ObjectId } = require("mongodb");
const { sanitizeObject } = require("../src/security");

module.exports = (landingPagesCollection, adminOnly) => {
  const router = express.Router();

  // GET all landing pages
  router.get("/", async (req, res) => {
    try {
      const pages = await landingPagesCollection
        .find({})
        .sort({ createdAt: -1 })
        .toArray();
      res.send({ data: pages });
    } catch (err) {
      console.error("Failed to fetch landing pages:", err);
      res.status(500).send({ message: "Internal Server Error" });
    }
  });

  // GET single landing page by ID
  router.get("/:id", async (req, res) => {
    const { id } = req.params;
    if (!ObjectId.isValid(id))
      return res.status(400).send({ message: "Invalid landing page ID" });

    try {
      const page = await landingPagesCollection.findOne({ _id: new ObjectId(id) });
      if (!page) return res.status(404).send({ message: "Landing page not found" });

      res.send({ data: page });
    } catch (err) {
      console.error("Failed to fetch landing page:", err);
      res.status(500).send({ message: "Internal Server Error" });
    }
  });

  // POST create new landing page
  router.post("/", adminOnly, async (req, res) => {
    const { productId, nameBn, nameEn } = sanitizeObject(req.body);

    if (!productId || !nameBn || !nameEn) {
      return res.status(400).send({ message: "All fields are required" });
    }

    try {
      const result = await landingPagesCollection.insertOne({
        productId: ObjectId.isValid(productId) ? new ObjectId(productId) : productId,
        nameBn,
        nameEn,
        createdAt: new Date(),
      });

      res.status(201).send({ message: "Landing page created", data: result });
    } catch (err) {
      console.error("Failed to create landing page:", err);
      res.status(500).send({ message: "Internal Server Error" });
    }
  });

  // PUT update landing page by ID
  router.put("/:id", adminOnly, async (req, res) => {
    const { id } = req.params;
    if (!ObjectId.isValid(id))
      return res.status(400).send({ message: "Invalid landing page ID" });

    const updateData = sanitizeObject(req.body);

    try {
      const result = await landingPagesCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );

      if (result.matchedCount === 0)
        return res.status(404).send({ message: "Landing page not found" });

      res.send({ message: "Landing page updated", result });
    } catch (err) {
      console.error("Failed to update landing page:", err);
      res.status(500).send({ message: "Internal Server Error" });
    }
  });

  // DELETE landing page by ID
  router.delete("/:id", adminOnly, async (req, res) => {
    const { id } = req.params;
    if (!ObjectId.isValid(id))
      return res.status(400).send({ message: "Invalid landing page ID" });

    try {
      const result = await landingPagesCollection.deleteOne({ _id: new ObjectId(id) });

      if (result.deletedCount === 0)
        return res.status(404).send({ message: "Landing page not found" });

      res.send({ message: "Landing page deleted" });
    } catch (err) {
      console.error("Failed to delete landing page:", err);
      res.status(500).send({ message: "Internal Server Error" });
    }
  });

  return router;
};
