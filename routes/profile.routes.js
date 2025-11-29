const express = require("express");
const router = express.Router();

module.exports = (profile) => {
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
  router.put("/", async (req, res) => {
    try {
      const { _id, ...data } = req.body;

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
