# melora-bot
// Melora Song Telegram bot — Cloudflare Workers
// Variables: BOT_TOKEN, ADMIN_ID, SECRET (letters, digits, _ or - only)

// متن‌ها و قیمت‌ها را اینجا تغییر بده
const PRICES = "💰 تعرفه‌ها\n\n▫️ آهنگ پایه: ... تومان\n▫️ آهنگ ویژه: ... تومان\n▫️ آهنگ + ویدیو: ... تومان";
const HOW = "❓ مراحل سفارش\n\n۱. فرم سفارش را پر کن\n۲. قیمت و زمان تحویل را اعلام می‌کنیم\n۳. بعد از تأیید، آهنگ ساخته می‌شود\n۴. آهنگ همین‌جا برایت ارسال می‌شود";
const ORDER = "📝 در پاسخ به همین پیام، این موارد را بنویس:\n\n۱. مناسبت\n۲. اسم گیرنده\n۳. سبک موسیقی\n۴. خاطره یا حرفی که در آهنگ باشد\n۵. تاریخ تحویل";
const SUPPORT = "💬 پیامت را در پاسخ به همین پیام بنویس.";

const MENU = {
  inline_keyboard: [
    [{ text: "🎵 سفارش آهنگ", callback_data: "order" }],
    [{ text: "💰 قیمت‌ها", callback_data: "prices" }, { text: "❓ مراحل", callback_data: "how" }],
    [{ text: "🎧 نمونه‌کارها", url: "https://t.me/MeloraSong" }, { text: "▶️ یوتیوب", url: "https://www.youtube.com/@MeloraSong" }],
    [{ text: "📸 اینستاگرام", url: "https://instagram.com/melora.song" }, { text: "💬 پشتیبانی", callback_data: "support" }],
  ],
};

async function tg(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return r.json();
}

const send = (env, chat_id, text, reply_markup) =>
  tg(env, "sendMessage", { chat_id, text, reply_markup });

async function handle(update, env) {
  const q = update.callback_query;
  if (q) {
    await tg(env, "answerCallbackQuery", { callback_query_id: q.id });
    const id = q.from.id;
    if (q.data === "order") return send(env, id, ORDER, { force_reply: true });
    if (q.data === "support") return send(env, id, SUPPORT, { force_reply: true });
    return send(env, id, q.data === "prices" ? PRICES : HOW, MENU);
  }

  const m = update.message;
  if (!m || m.chat.type !== "private") return;
  const id = m.chat.id;
  const text = m.text || "";

  if (text === "/id") return send(env, id, String(id));
  if (text.startsWith("/start"))
    return send(env, id, "سلام 🌷 به ملورا سانگ خوش آمدی.\nآهنگ اختصاصی خودت را سفارش بده 🎶", MENU);

  const replied = m.reply_to_message;

  // پاسخ مدیر به مشتری
  if (String(id) === String(env.ADMIN_ID)) {
    const match = replied?.text?.match(/#id(\d+)/);
    if (!match) return send(env, id, "برای پاسخ، روی پیامی که #id دارد ریپلای کن.");
    const res = await tg(env, "copyMessage", { chat_id: match[1], from_chat_id: id, message_id: m.message_id });
    return send(env, id, res.ok ? "✅ ارسال شد" : "❌ ارسال نشد");
  }

  // پیام مشتری به مدیر
  const kind = replied?.text === ORDER ? "🎵 سفارش جدید" : "💬 پیام جدید";
  const user = m.from.username ? "@" + m.from.username : m.from.first_name;
  const res = await send(env, env.ADMIN_ID, `${kind}\nاز: ${user}\n#id${id}\n\n${text}`);
  if (res.ok && !text)
    await tg(env, "copyMessage", { chat_id: env.ADMIN_ID, from_chat_id: id, message_id: m.message_id });
  return send(env, id, res.ok ? "✅ دریافت شد. به‌زودی پاسخ می‌دهیم." : "❌ ارسال نشد، کمی بعد دوباره امتحان کن.", MENU);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/setup" && url.searchParams.get("key") === env.SECRET) {
      const res = await tg(env, "setWebhook", { url: url.origin, secret_token: env.SECRET });
      return Response.json(res);
    }
    if (request.method !== "POST" || request.headers.get("x-telegram-bot-api-secret-token") !== env.SECRET)
      return new Response("OK");
    await handle(await request.json(), env);
    return new Response("OK");
  },
};
