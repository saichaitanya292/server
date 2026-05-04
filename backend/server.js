const express = require("express");
const AWS = require("aws-sdk");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

AWS.config.update({
  region: "us-east-1",
});

const lex = new AWS.LexRuntimeV2();

const S3_BASE_URL =
  "https://shoe-flipflops.s3.us-east-1.amazonaws.com/flipflop/";

app.post("/chat", async (req, res) => {
  const userMessage = req.body.message;

  const params = {
    botId: "3GIAFRY2NG",
    botAliasId: "TSTALIASID",
    localeId: "en_US",
    sessionId: "user123",
    text: userMessage,
  };

  try {
    const response = await lex.recognizeText(params).promise();

    let replyText =
      response.messages && response.messages.length > 0
        ? response.messages[0].content
        : "";

    let products = [];

    try {
      const parsed = JSON.parse(replyText);

      products = parsed.map((item, index) => {
        const imageMap = ["mff2.jpg", "mff4.jpg", "mff5.jpg"];

        return {
          ...item,
          image: S3_BASE_URL + imageMap[index % imageMap.length],
        };
      });
    } catch (e) {}

    res.json({
      reply: products.length > 0 ? products : replyText,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Lex error" });
  }
});

app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
