const express = require("express");
const fetch = require("node-fetch"); // npm install node-fetch@2

const app = express();
app.use(express.json());
app.use(express.static("public"));

const SCRIPT_URL =
"https://script.google.com/macros/s/AKfycbxvG0aL7BhUWyjjV3Y_coQwKfLDwlEPnq3psu_srcZcKz1Hq3jc2LSn0tR_6_CA0JB2EQ/exec";

/* CREATE ORDER */
app.post("/order", async (req, res) => {
  const { username } = req.body;
  const order_id = Date.now().toString();

  await fetch(SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "create",
      order_id,
      username
    })
  });

  res.json({ success: true });
});

/* READ ORDERS */
app.get("/orders", async (req, res) => {
  const r = await fetch(SCRIPT_URL);
  const data = await r.json();
  res.json(data.reverse()); // newest first
});

app.listen(3000, () =>
  console.log("http://localhost:3000")
);


