# Meet Youssef AI — Worker (الـ backend الصغير)

الموقع بتاعك static على GitHub Pages، فمفتاح الـ API **لازم** يتخبّى في Worker صغير بدل ما يتحط في كود المتصفح.
الـ Worker ده بيستقبل الرسائل من الموقع، بيضيف معلوماتك (`src/knowledge.js`)، بيكلم Claude، وبيرجّع الرد.

## اللي محتاجه
1. حساب **Cloudflare** مجاني: https://dash.cloudflare.com/sign-up
2. مفتاح **Anthropic API** من https://console.anthropic.com (ده منفصل عن اشتراك claude.ai ومحتاج رصيد؛ الموديل `claude-haiku-5-5` رخيص جدًا لمحادثات قصيرة).
3. Node.js متسطّب على اللاب.

## النشر (مرة واحدة)
```bash
cd worker
npm install
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY     # الصق المفتاح لما يسألك
npx wrangler deploy
```
في الآخر هيطبع لينك زي: `https://portfolio-assistant.<اسمك>.workers.dev`

## ربطه بالموقع
افتح ملف `.env.production` في جذر المشروع (برا مجلد worker) وحط اللينك + `/chat`:
```
VITE_ASSISTANT_URL=https://portfolio-assistant.<اسمك>.workers.dev/chat
```
بعدها commit و push زي ما بتعمل، والزرار "Ask AI" هيظهر في الموقع.
(طول ما السطر ده فاضي، الزرار مخفي على الموقع.)

## الحماية (مفعّلة بالفعل)
- بيقبل طلبات من `https://ysabbahy.github.io` بس (غيّرها في `wrangler.toml` → `ALLOWED_ORIGINS` لو عملت دومين).
- حد أقصى 25 رسالة في الساعة لكل زائر، و1500 رسالة في اليوم إجمالًا (`DAILY_CAP`) عشان رصيدك ما يتصرفش.
- أزرار الإجراءات بتتنفذ من قائمة ثابتة في الموقع؛ الموديل مش بيقدر يفتح أي لينك من عنده.
- **اختياري ومنصوح بيه:** عدّاد دائم عبر KV: `npx wrangler kv namespace create RATE_KV` وحط الـ id في `wrangler.toml` (الأسطر المعلّقة).

## تعديل معلوماتك
كل اللي بيعرفه المساعد عنك في `src/knowledge.js`. لو أضفت مشروع أو مهارة جديدة في الموقع، ضيفها هناك كمان وأعد `npx wrangler deploy`.
لو المعلومة مش مكتوبة هناك، المساعد بيقول إنه ما يعرفش وبيحوّل الزائر للتواصل معاك.

## اختبار
```bash
npm test          # اختبارات أوفلاين للـ Worker (من غير مفتاح ولا إنترنت)
npx wrangler dev  # تشغيل محلي على http://localhost:8787
```


## Free providers (replaces the Anthropic setup above)
Order: Gemini, then Groq, then Cloudflare Workers AI. Keep billing disabled.

    npx wrangler secret put GEMINI_API_KEY
    npx wrangler secret put GROQ_API_KEY
    npx wrangler deploy
