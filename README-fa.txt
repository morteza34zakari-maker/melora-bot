راه‌اندازی ربات ملورا سانگ

۱. در تلگرام به @BotFather پیام بده، /newbot را بزن و توکن بگیر. توکن را به کسی نده.
۲. در dash.cloudflare.com حساب رایگان بساز و از Workers & Pages یک Worker ایجاد کن.
۳. در Edit code کد پیش‌فرض را پاک کن، محتوای melora-bot.js را بگذار و Deploy را بزن.
۴. در Settings → Variables and Secrets این سه مقدار را اضافه کن:
   BOT_TOKEN = توکن ربات
   SECRET = یک رمز طولانی (فقط حروف انگلیسی، عدد، _ و -)
   ADMIN_ID = 0
۵. آدرس Worker را با /setup?key=رمزت باز کن. باید "ok":true ببینی.
۶. در ربات /id را بفرست، عدد را در ADMIN_ID بگذار و دوباره Deploy کن.

قبل از انتشار، قیمت‌ها را در بالای کد جای ... بنویس.
