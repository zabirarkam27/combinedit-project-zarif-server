const express = require("express");
const { ObjectId } = require("mongodb");
const { sanitizeObject } = require("../src/security");

module.exports = (products, adminOnly) => {
  const router = express.Router();

  // Helper: Validate ObjectId
  const validateId = (id, res) => {
    if (!ObjectId.isValid(id)) {
      res.status(400).send({ message: "Invalid ID" });
      return false;
    }
    return true;
  };

  // GET all products
  router.get("/", async (_, res) => {
    try {
      const data = await products.find().toArray();
      res.send(data);
    } catch (error) {
      res.status(500).send({ error: "Failed to fetch products" });
    }
  });

  // GET product by ID
  router.get("/:id", async (req, res) => {
    const { id } = req.params;
    if (!validateId(id, res)) return;

    try {
      const product = await products.findOne({ _id: new ObjectId(id) });
      if (!product)
        return res.status(404).send({ message: "Product not found" });

      res.send(product);
    } catch {
      res.status(500).send({ error: "Failed to fetch product" });
    }
  });

  // CREATE new product
  router.post("/", adminOnly, async (req, res) => {
    try {
      const product = sanitizeObject(req.body);
      const result = await products.insertOne(product);
      res.status(201).send(result);
    } catch {
      res.status(500).send({ error: "Failed to add product" });
    }
  });

  // UPDATE product
  router.put("/:id", adminOnly, async (req, res) => {
    const { id } = req.params;
    if (!validateId(id, res)) return;

    try {
      const product = sanitizeObject(req.body);
      const result = await products.updateOne(
        { _id: new ObjectId(id) },
        { $set: product }
      );
      res.send(result);
    } catch {
      res.status(500).send({ error: "Failed to update product" });
    }
  });

  // DELETE product
  router.delete("/:id", adminOnly, async (req, res) => {
    const { id } = req.params;
    if (!validateId(id, res)) return;

    try {
      const result = await products.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    } catch {
      res.status(500).send({ error: "Failed to delete product" });
    }
  });

  return router;
};
