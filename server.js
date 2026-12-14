// MELORA.SONG Telegram bot — Render (Node.js 22)
const http = require("node:http");

const PORT = Number(process.env.PORT || 3000);
const BOT_TOKEN = process.env.BOT_TOKEN;
const SECRET = process.env.SECRET;
const ADMIN_ID = process.env.ADMIN_ID || "0";

const PRICES = "💰 تعرفه‌ها\n\n▫️ آهنگ پایه: ... تومان\n▫️ آهنگ ویژه: ... تومان\n▫️ آهنگ + ویدیو: ... تومان";
const HOW = "❓ مراحل سفارش\n\n۱. فرم سفارش را پر کن\n۲. قیمت و زمان تحویل را اعلام می‌کنیم\n۳. بعد از تأیید، آهنگ ساخته می‌شود\n۴. آهنگ همین‌جا برایت ارسال می‌شود";
const ORDER = "📝 در پاسخ به همین پیام، این موارد را بنویس:\n\n۱. مناسبت\n۲. اسم گیرنده\n۳. سبک موسیقی\n۴. خاطره یا حرفی که در آهنگ باشد\n۵. تاریخ تحویل";
const SUPPORT = "💬 پیامت را در پاسخ به همین پیام بنویس.";

const MENU = {
  inline_keyboard: [
    [{ text: "🎵 سفارش آهنگ", callback_data: "order" }],
    [{ text: "💰 قیمت‌ها", callback_data: "prices" }, { text: "❓ مراحل", callback_data: "how" }],
    [{ text: "🎧 نمونه‌کارها", url: "https://t.me/MeloraSong" }, { text: "▶️ یوتیوب", url: "https://www.youtube.com/@MeloraSong" }],
    [{ text: "📸 اینستاگرام", url: "https://instagram.com/melora.song" }, { text: "💬 پشتیبانی", callback_data: "support" }]
  ]
};

async function telegram(method, body) {
  const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
  return response.json();
}

async function send(chat_id, text, reply_markup) {
  const body = { chat_id, text };
  if (reply_markup) body.reply_markup = reply_markup;
  return telegram("sendMessage", body);
}

async function handle(update) {
  const q = update.callback_query;
  if (q) {
    await telegram("answerCallbackQuery", { callback_query_id: q.id });
    const id = q.from.id;
    if (q.data === "order") return send(id, ORDER, { force_reply: true });
    if (q.data === "support") return send(id, SUPPORT, { force_reply: true });
    return send(id, q.data === "prices" ? PRICES : HOW, MENU);
  }

  const m = update.message;
  if (!m || !m.chat || m.chat.type !== "private") return;
  const id = m.chat.id;
  const messageText = m.text || "";

  if (messageText === "/id") return send(id, String(id));
  if (messageText.startsWith("/start")) {
    return send(id, "سلام 🌷 به ملورا سانگ خوش آمدی.\nآهنگ اختصاصی خودت را سفارش بده 🎶", MENU);
  }

  const replied = m.reply_to_message;
  if (String(id) === String(ADMIN_ID)) {
    const match = replied?.text?.match(/#id(\d+)/);
    if (!match) return send(id, "برای پاسخ، روی پیامی که #id دارد ریپلای کن.");
    const result = await telegram("copyMessage", {
      chat_id: match[1],
      from_chat_id: id,
      message_id: m.message_id
    });
    return send(id, result.ok ? "✅ ارسال شد" : "❌ ارسال نشد");
  }

  const kind = replied?.text === ORDER ? "🎵 سفارش جدید" : "💬 پیام جدید";
  const user = m.from?.username ? "@" + m.from.username : (m.from?.first_name || "کاربر");
  const result = await send(ADMIN_ID, `${kind}\nاز: ${user}\n#id${id}\n\n${messageText}`);
  if (result.ok && !messageText) {
    await telegram("copyMessage", {
      chat_id: ADMIN_ID,
      from_chat_id: id,
      message_id: m.message_id
    });
  }
  return send(id, result.ok ? "✅ دریافت شد. به‌زودی پاسخ می‌دهیم." : "❌ ارسال نشد، کمی بعد دوباره امتحان کن.", MENU);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && url.pathname === "/") {
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
    return res.end("MELORA.SONG bot is running");
  }

  if (req.method === "GET" && url.pathname === "/setup") {
    if (!BOT_TOKEN || !SECRET) {
      res.writeHead(500, { "content-type": "application/json" });
      return res.end(JSON.stringify({ ok: false, error: "Missing BOT_TOKEN or SECRET" }));
    }
    if (url.searchParams.get("key") !== SECRET) {
      res.writeHead(403, { "content-type": "application/json" });
      return res.end(JSON.stringify({ ok: false, error: "Forbidden" }));
    }
    const result = await telegram("setWebhook", {
      url: `https://${req.headers.host}/webhook`,
      secret_token: SECRET
    });
    res.writeHead(result.ok ? 200 : 502, { "content-type": "application/json" });
    return res.end(JSON.stringify(result));
  }

  if (req.method === "POST" && url.pathname === "/webhook") {
    if (!SECRET || req.headers["x-telegram-bot-api-secret-token"] !== SECRET) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    let raw = "";
    req.on("data", chunk => { raw += chunk; });
    req.on("end", async () => {
      try {
        const update = JSON.parse(raw || "{}");
        await handle(update);
        res.writeHead(200, { "content-type": "text/plain" });
        res.end("OK");
      } catch (error) {
        console.error("Update handling failed:", error);
        res.writeHead(500, { "content-type": "text/plain" });
        res.end("Error");
      }
    });
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`MELORA.SONG bot listening on port ${PORT}`);
});
