const express = require("express");
const axios = require("axios");
const router = express.Router();

router.post("/", async (req, res) => {
  const { language, version, code } = req.body;

  if (!code) {
    return res.status(400).json({ output: "No code provided" });
  }

  try {
    const response = await axios.post(
      "https://emkc.org/api/v2/piston/execute",
      {
        language: language,
        version: version,
        files: [
          {
            content: code,
          },
        ],
      }
    );
    res.json(response.data);
  } catch (error) {
    console.error("Execution Error:", error.message);
    res.status(500).json({ error: "Failed to execute code" });
  }
});

module.exports = router;
