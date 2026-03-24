from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import tensorflow as tf
import base64
import io
from PIL import Image
import os

app = FastAPI(title="Brain MRI GAN API")

# ── CORS (React frontend ke liye) ──
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

LATENT_DIM = 128
IMG_SIZE   = 256
CLASSES    = ["glioma", "meningioma", "pituitary", "notumor"]

# ── Models cache (ek baar load, baar baar use) ──
loaded_models = {}

def get_model(class_name: str):
    if class_name not in loaded_models:
        path = f"models/generator_{class_name}_HQ.keras"
        if not os.path.exists(path):
            raise HTTPException(
                status_code=404,
                detail=f"Model for '{class_name}' not found. Pehle training complete karo."
            )
        loaded_models[class_name] = tf.keras.models.load_model(path)
    return loaded_models[class_name]

def numpy_to_base64(img_array: np.ndarray) -> str:
    """NumPy array → base64 PNG string"""
    img = Image.fromarray(img_array.astype("uint8"), mode="L")
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    return base64.b64encode(buffer.getvalue()).decode("utf-8")


# ── Request schema ──
class GenerateRequest(BaseModel):
    class_name: str   # glioma / meningioma / pituitary / notumor
    count: int = 4    # kitni images chahiye (max 16)


# ── Health check ──
@app.get("/")
def root():
    return {"status": "ok", "message": "Brain MRI GAN API is running"}


# ── Available classes ──
@app.get("/classes")
def get_classes():
    return {"classes": CLASSES}


# ── Main generate endpoint ──
@app.post("/generate")
def generate_images(req: GenerateRequest):
    if req.class_name not in CLASSES:
        raise HTTPException(status_code=400, detail=f"Invalid class. Choose from: {CLASSES}")

    count = min(max(req.count, 1), 16)  # 1 to 16

    generator = get_model(req.class_name)

    noise  = tf.random.normal([count, LATENT_DIM])
    imgs   = generator(noise, training=False).numpy()
    imgs   = (imgs * 127.5 + 127.5).clip(0, 255)

    images_b64 = []
    for i in range(count):
        img_2d = imgs[i, :, :, 0]
        images_b64.append(numpy_to_base64(img_2d))

    return {
        "class_name": req.class_name,
        "count": count,
        "images": images_b64   # list of base64 PNG strings
    }
