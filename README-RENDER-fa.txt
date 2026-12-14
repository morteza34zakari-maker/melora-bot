راه‌اندازی ربات MELORA.SONG روی Render

۱) فایل‌های این پوشه را در ریشه مخزن GitHub بارگذاری کن.
۲) در Render یک Web Service از همان مخزن بساز.
۳) Runtime را Node انتخاب کن.
۴) Build Command: npm install
۵) Start Command: npm start
۶) Root Directory را خالی بگذار.
۷) در Environment Variables این سه متغیر را بساز:
   BOT_TOKEN = توکن ربات از BotFather
   SECRET = یک رمز محرمانه طولانی با حروف انگلیسی، عدد، _ و -
   ADMIN_ID = 0

۸) بعد از اضافه‌کردن فایل‌ها و متغیرها، Deploy کن.
۹) وقتی سرویس فعال شد، آدرس عمومی آن را با /setup?key=رمزت باز کن.
   نمونه: https://YOUR-SERVICE.onrender.com/setup?key=YOUR_SECRET
   باید پاسخ ok:true ببینی.
۱۰) در تلگرام به ربات /id بفرست. عددی که ربات می‌دهد را در مقدار ADMIN_ID قرار بده و سرویس را دوباره Deploy کن.

نکات امنیتی:
- BOT_TOKEN و SECRET را در GitHub یا چت نفرست.
- این مقادیر را فقط در Environment Variables در Render وارد کن.
- مقدار SECRET را خودت بساز و امن نگه دار.
