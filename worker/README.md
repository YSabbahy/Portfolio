# Meet Youssef AI — Worker

**مهم:** الشات في الموقع حاليًا أزرار أسئلة جاهزة (`src/data/assistantQa.ts`) ومش بيكلم الـ Worker. عشان تعدّل الردود اللي الزائر بيشوفها عدّل الملف ده.

الـ Worker نفسه API منفصل لأسئلة مكتوبة، ومفاتيحه متخبية فيه. بيستقبل الرسائل، يرد على الأسئلة المتكررة بإجابات ثابتة، ولو السؤال جديد يبعته لموديل مع معلوماتك من `src/knowledge.js`.

## الموديلات (بالترتيب)
1. Gemini (`GEMINI_MODEL`)
2. Groq (`GROQ_MODEL`)
3. Cloudflare Workers AI (binding اسمه `AI`، من غير مفتاح)

لو واحد فشل بيجرب اللي بعده. سيب الـ billing مقفول عشان تفضل على الخطة المجانية.

## النشر
محتاج حساب Cloudflare ومفتاح Gemini أو Groq (اختياريين، من غيرهم بيشتغل Workers AI بس).

```bash
cd worker
npm install
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put GROQ_API_KEY
npx wrangler deploy
```

بعدها حط اللينك + `/chat` في `.env.production` في جذر المشروع:
```
VITE_ASSISTANT_URL=https://portfolio-assistant.<اسمك>.workers.dev/chat
```

## الحدود والحماية
- طلبات من الـ origins اللي في `ALLOWED_ORIGINS` بس. ده بيمنع المواقع التانية من المتصفح، لكنه مش authentication.
- 25 رسالة في الساعة لكل IP، و100 في اليوم إجمالًا (`DAILY_CAP`). الساعة واليوم بتوقيت UTC.
- الإجابات الثابتة مش بتتحسب من الحد.
- العدادات في Durable Object اسمه `RateLimiter`، فالطلبات المتزامنة مش بتعدي الحد. الـ migration في `wrangler.toml` بتنشئه مع أول deploy، ومش محتاج KV. لو كان عندك KV namespace قديم اسمه `RATE_KV` تقدر تمسحه.
- أزرار الإجراءات من قائمة ثابتة؛ الموديل مش بيقدر يفتح لينك من عنده.

## تعديل معلوماتك
عدّل `src/knowledge.js` (ولو لزم `src/faq.js`) وبعدين `npx wrangler deploy`.

## اختبار
```bash
npm test          # أوفلاين، من غير مفاتيح
npx wrangler dev  # محلي على http://localhost:8787
```
