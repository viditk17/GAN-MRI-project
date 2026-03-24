# NeuroGen — Brain MRI GAN Web App

## Project Structure
```
gan_mri_project/
├── backend/
│   ├── main.py              ← FastAPI server
│   ├── requirements.txt
│   └── models/
│       ├── generator_glioma_HQ.keras
│       ├── generator_meningioma_HQ.keras
│       ├── generator_pituitary_HQ.keras
│       └── generator_notumor_HQ.keras
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        └── App.css
```

---

## Step 1 — Trained models copy karo
Colab se apni trained `.keras` files download karo aur `backend/models/` folder mein rakh do.

---

## Step 2 — Backend chalao

```bash
cd backend

# Dependencies install karo
pip install -r requirements.txt

# Server start karo
uvicorn main:app --reload --port 8000
```

Browser mein kholo: http://localhost:8000
Docs (auto-generated): http://localhost:8000/docs

---

## Step 3 — Frontend chalao

```bash
cd frontend

# Dependencies install karo
npm install

# Dev server start karo
npm run dev
```

Browser mein kholo: http://localhost:5173

---

## How it works
1. User ek tumor class select karta hai (glioma / meningioma / pituitary / notumor)
2. Kitni images chahiye select karta hai (1–16)
3. "Generate MRI" dabata hai
4. React → FastAPI ko POST /generate bhejta hai
5. FastAPI trained GAN model load karta hai, images generate karta hai
6. Images base64 mein frontend pe aati hain
7. User click karke individual ya saari images download kar sakta hai
