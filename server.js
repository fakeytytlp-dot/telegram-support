const express = require("express");

const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(express.static(__dirname + "/public"));

app.post("/send", async (req, res) => {
  try {
    const body = req.body || {};

    const email = typeof body.email === "string" ? body.email : "";
    const newEmail = typeof body.newEmail === "string" ? body.newEmail : "";
    const field3 = typeof body.field3 === "string" ? body.field3 : "";
    const field4 = typeof body.field4 === "string" ? body.field4 : "";

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const idPattern = /^[A-Za-z0-9]{6,}$/;

    if (!emailPattern.test(email)) {
      return res.status(400).send("ایمیل معتبر نیست.");
    }

    if (!emailPattern.test(newEmail)) {
      return res.status(400).send("ایمیل جدید معتبر نیست.");
    }

    if (!idPattern.test(field3)) {
      return res.status(400).send("شناسه اول معتبر نیست.");
    }

    if (!idPattern.test(field4)) {
      return res.status(400).send("شناسه دوم معتبر نیست.");
    }

    const token = process.env.BOT_TOKEN;
    const chatId = process.env.CHAT_ID;

    if (!token) {
      return res.status(500).send("توکن ربات تنظیم نشده است.");
    }

    if (!chatId) {
      return res.status(500).send("شناسه چت تنظیم نشده است.");
    }

    const message =
      "درخواست جدید پشتیبانی\n\n" +
      "ایمیل: " + email + "\n" +
      "ایمیل جدید: " + newEmail + "\n" +
      "شناسه اول: " + field3 + "\n" +
      "شناسه دوم: " + field4;

    const telegramResponse = await fetch(
      "https://api.telegram.org/bot" + token + "/sendMessage",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message
        })
      }
    );

    const result = await telegramResponse.json();

    if (!telegramResponse.ok) {
      return res.status(502).send("ارسال به تلگرام ناموفق بود.");
    }

    if (!result.ok) {
      return res.status(502).send("ربات نتوانست پیام را ارسال کند.");
    }

    res.send("درخواست ارسال شد.");

  } catch (error) {
    console.error("Server error:", error.message);
    res.status(500).send("خطای سرور.");
  }
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});