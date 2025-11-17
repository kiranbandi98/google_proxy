// proxy.js
// Requires: node-fetch@2
const express = require("express");
const fetch = require("node-fetch"); // install node-fetch@2
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Route: /proxy?url=<ENCODED_TARGET>
app.all("/proxy", async (req, res) => {
  try {
    const target = req.query.url;
    if (!target) {
      return res.status(400).json({ error: "Missing ?url=" });
    }

    const options = {
      method: req.method,
      headers: {}
    };

    // Forward JSON body for POST
    if (req.method !== "GET" && req.body && Object.keys(req.body).length) {
      options.body = JSON.stringify(req.body);
      options.headers["Content-Type"] = "application/json";
    }

    const response = await fetch(target, options);

    // forward status
    res.status(response.status);

    // prefer text and pass through to avoid JSON parse errors in proxy
    const text = await response.text();
    // try to detect if response is JSON, and set header if so
    const ct = response.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      res.set("Content-Type", "application/json");
    } else {
      res.set("Content-Type", ct || "text/plain");
    }

    res.send(text);
  } catch (err) {
    console.error("Proxy Error:", err);
    res.status(500).json({ error: "Proxy Error", message: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Proxy running on http://localhost:${PORT}/proxy`);
});

