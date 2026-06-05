const express = require("express");
const { ObjectId } = require("mongodb");
const { sanitizeObject } = require("../src/security");

module.exports = (ordersCollection, adminOnly) => {
  const router = express.Router();

  // Create Order
 router.post("/", async (req, res) => {
  try {
    const order = sanitizeObject(req.body);

    // Last order find করে new ID generate
    const lastOrder = await ordersCollection
      .find({ orderNumber: { $exists: true } })
      .sort({ orderNumber: -1 })
      .limit(1)
      .toArray();

    let newOrderId = "ORD-000000001";

    if (lastOrder.length > 0 && lastOrder[0].orderNumber) {
      const lastNumber = parseInt(lastOrder[0].orderNumber.split("-")[1]);
      newOrderId = `ORD-${String(lastNumber + 1).padStart(9, "0")}`;
    }

    const result = await ordersCollection.insertOne({
      orderNumber: newOrderId,
      ...order,
      createdAt: new Date(),
    });

    res.send(result);
  } catch (error) {
    console.error("Failed to submit order:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
});


  // Fetch Orders with Pagination
  router.get("/", adminOnly, async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = 20;
      const skip = (page - 1) * limit;

      const orders = await ordersCollection
        .find()
        .skip(skip)
        .limit(limit)
        .sort({ _id: -1 })
        .toArray();

      res.send(orders);
    } catch (error) {
      res.status(500).send({ message: "Internal Server Error" });
    }
  });

  // Fetch single order
  router.get("/:id", adminOnly, async (req, res) => {
    const id = req.params.id;

    if (!ObjectId.isValid(id))
      return res.status(400).send({ message: "Invalid Order ID" });

    try {
      const order = await ordersCollection.findOne({ _id: new ObjectId(id) });

      if (!order) return res.status(404).send({ message: "Order not found" });

      res.send(order);
    } catch (error) {
      res.status(500).send({ message: "Internal Server Error" });
    }
  });

  // Update Order
  router.patch("/:id", adminOnly, async (req, res) => {
    const id = req.params.id;

    if (!ObjectId.isValid(id))
      return res.status(400).send({ message: "Invalid Order ID" });

    const updateData = sanitizeObject(req.body);

    try {
      const result = await ordersCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );

      if (result.matchedCount === 0)
        return res.status(404).send({ message: "Order not found" });

      res.send({ message: "Order updated successfully", result });
    } catch (error) {
      console.error("PATCH update error:", error);
      res.status(500).send({ message: "Internal Server Error" });
    }
  });

  // DELETE order (Fixing your issue)
  router.delete("/:id", adminOnly, async (req, res) => {
    const id = req.params.id;

    if (!ObjectId.isValid(id))
      return res.status(400).send({ message: "Invalid Order ID" });

    try {
      const result = await ordersCollection.deleteOne({
        _id: new ObjectId(id),
      });

      if (result.deletedCount === 0) {
        return res.status(404).send({ message: "Order not found" });
      }

      res.send({ message: "Order deleted successfully" });
    } catch (error) {
      res.status(500).send({ message: "Internal Server Error" });
    }
  });

  return router;
};
