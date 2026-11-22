from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import cv2
import torch
import torch.nn as nn
from torchvision import models, transforms
from ultralytics import YOLO
from PIL import Image
import numpy as np
import base64
from pathlib import Path

app = FastAPI(title="FYP Bone Fracture AI Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

CLASS_NAMES = ["Comminuted", "Greenstick", "Hairline", "Oblique", "Spiral"]

BILINGUAL_REPORT = {
    "Comminuted": {
        "en": "Comminuted Fracture detected with multiple bone fragments.",
        "ur": "ہڈی کے متعدد ٹکڑوں میں تقسیم شدہ فریکچر پایا گیا ہے۔"
    },
    "Greenstick": {
        "en": "Greenstick Fracture detected (partial bending/break).",
        "ur": "جزوی فریکچر (Greenstick) پایا گیا ہے۔"
    },
    "Hairline": {
        "en": "Hairline (Stress) Fracture detected with a fine crack.",
        "ur": "ہڈی میں باریک فریکچر (Hairline) پایا گیا ہے۔"
    },
    "Oblique": {
        "en": "Oblique Fracture detected along the diagonal axis.",
        "ur": "ہڈی کے ترچھے حصے میں فریکچر (Oblique) پایا گیا ہے۔"
    },
    "Spiral": {
        "en": "Spiral Fracture detected wrapping around the bone.",
        "ur": "ہڈی کے گرد گھماؤ دار فریکچر (Spiral) پایا گیا ہے۔"
    }
}

device = torch.device("cuda:0" if torch.cuda.is_available() else "cpu")
MODEL_DIR = Path(__file__).resolve().parent

print("Loading YOLO26 Locator...")
locator = YOLO(MODEL_DIR / "YOLO26m_best.pt")

print("Loading DenseNet-121 Classifier...")
densenet_model = models.densenet121(weights=None)
num_ftrs = densenet_model.classifier.in_features
densenet_model.classifier = nn.Linear(num_ftrs, len(CLASS_NAMES))
densenet_model.load_state_dict(
    torch.load(MODEL_DIR / "densenet121_best.pth", map_location=device)
)
densenet_model = densenet_model.to(device)
densenet_model.eval()

preprocess = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

@app.post("/analyze")
async def analyze_xray(file: UploadFile = File(...), padding: int = 15):
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        img_cv = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img_cv is None:
            raise HTTPException(status_code=400, detail="Invalid image file")

        img_rgb = cv2.cvtColor(img_cv, cv2.COLOR_BGR2RGB)
        h, w, _ = img_cv.shape

        results = locator(img_cv, conf=0.4, iou=0.3, verbose=False)[0]

        if len(results.boxes) == 0:
            _, buffer = cv2.imencode('.jpg', img_cv)
            base64_img = base64.b64encode(buffer).decode('utf-8')
            return {
                "status": "success",
                "fractures_found": 0,
                "annotated_image": f"data:image/jpeg;base64,{base64_img}",
                "report": []
            }

        img_draw = img_rgb.copy()
        detected_fractures = []

        for i, box in enumerate(results.boxes):
            x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
            conf_loc = box.conf[0].item()

            x1_pad, y1_pad = max(0, x1 - padding), max(0, y1 - padding)
            x2_pad, y2_pad = min(w, x2 + padding), min(h, y2 + padding)
            cropped_roi = img_rgb[y1_pad:y2_pad, x1_pad:x2_pad]

            pil_roi = Image.fromarray(cropped_roi)
            input_tensor = preprocess(pil_roi).unsqueeze(0).to(device)

            with torch.no_grad():
                outputs = densenet_model(input_tensor)
                probabilities = torch.softmax(outputs, dim=1)[0]
                conf_cls, preds = torch.max(probabilities, 0)

            predicted_class = CLASS_NAMES[preds.item()]

            prob_dict = {
                CLASS_NAMES[idx]: round(probabilities[idx].item() * 100, 1)
                for idx in range(len(CLASS_NAMES))
            }

            detected_fractures.append({
                "id": i + 1,
                "class": predicted_class,
                "locator_confidence": round(conf_loc * 100, 1),
                "classifier_confidence": round(conf_cls.item() * 100, 1),
                "english_description": BILINGUAL_REPORT[predicted_class]["en"],
                "urdu_description": BILINGUAL_REPORT[predicted_class]["ur"],
                "class_probabilities": prob_dict,
                "bbox": [x1, y1, x2, y2]
            })

            cv2.rectangle(img_draw, (x1, y1), (x2, y2), (255, 0, 0), 3)
            label = f"#{i+1} {predicted_class} ({round(conf_cls.item()*100)}%)"
            cv2.putText(img_draw, label, (x1, max(20, y1 - 10)),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 0), 2)

        img_draw_bgr = cv2.cvtColor(img_draw, cv2.COLOR_RGB2BGR)
        _, buffer = cv2.imencode('.jpg', img_draw_bgr)
        base64_img = base64.b64encode(buffer).decode('utf-8')

        return {
            "status": "success",
            "fractures_found": len(detected_fractures),
            "annotated_image": f"data:image/jpeg;base64,{base64_img}",
            "report": detected_fractures
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)