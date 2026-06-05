const express = require("express");
const { sanitizeObject } = require("../src/security");
const router = express.Router();

module.exports = (profile, adminOnly) => {
  // Get Profile
  router.get("/", async (_, res) => {
    try {
      const result = await profile.findOne({});
      res.send(result || {});
    } catch (error) {
      res.status(500).send({ error: "Failed to fetch profile" });
    }
  });

  // Update / Create Profile
  router.put("/", adminOnly, async (req, res) => {
    try {
      const data = sanitizeObject(req.body);

      const result = await profile.updateOne(
        {},
        { $set: data },
        { upsert: true }
      );

      res.send(result);
    } catch (err) {
      console.error("Update error:", err);
      res.status(500).send({ error: "Failed to update profile" });
    }
  });

  return router;
};
