# Smart Computer — Website + Admin Panel

Next.js 16. Database install karaychi garaj nahi.

- Product chi mahiti: `data/db.json` (pahila product add kelyavar aapoaap banto)
- Photos: `uploads/` folder

## Chalu kasa karaycha

```
npm install
npm run dev
```

- Website: http://localhost:3000
- Admin panel: http://localhost:3000/sc-admin-x7k9 — login `.env.local` madhe (`.env.example` copy karun banva)

## Live sathi (production)

```
npm run build
npm start
```

**Backup:** `data/` ani `uploads/` he 2 folder copy kara — tumcha sagla data tyat ahe.

## JPG photo — auto background remove

- Admin madhe "Upload JPG — Auto Remove Background" vaparla ki BiRefNet AI model (MIT license) background kadhto.
- Fast model: `.models/birefnet-lite-fast.onnx` (~181MB). **Navin server var `.models` folder nakki copy kara.**
  - He original BiRefNet_lite model ch ahe, fakt slow "deformable conv" bhag native `DeformConv` ne badlala — output same, ~10× fast (ek photo ~5–10 sec).
  - Hi file harvli tar: `scripts/make-fast-bg-model.py` ne parat banavta yete (Python 3.12 + `pip install onnx onnxruntime`):
    `python scripts/make-fast-bg-model.py .models/onnx-community/BiRefNet_lite-ONNX/onnx/model.onnx .models/birefnet-lite-fast.onnx`
  - Fast file nasel tar original model vaparla jato (internet varun aapoaap download), pan to 30–90 sec gheto.
- AI vegLya process madhe chalto, tyamule website slow hot nahi. 10 minute kaam nasel tar to band hoto ani RAM mokli hote.

## Badal kuthe karayche

- Shop phone, WhatsApp, email, address: `lib/site.js`
- Admin username / password: `.env.local` (`ADMIN_USERNAME`, `ADMIN_PASSWORD`) — badlalyavar server restart kara.
- Online payment (Buy Now): `.env.local` madhe `RAZORPAY_KEY_ID` ani `RAZORPAY_KEY_SECRET`. Keys nastil tar Buy Now button disat nahi. Badlalyavar server restart kara.
- Admin link badlaycha asel tar: `app/sc-admin-x7k9` folder che nav badla ani `lib/site.js` madhe `ADMIN_PATH` same kara.
