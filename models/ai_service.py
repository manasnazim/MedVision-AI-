from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import cv2
import onnxruntime as ort
from ultralytics import YOLO
import numpy as np
import base64
import logging
import os
import time
from pathlib import Path

app = FastAPI(title="FYP Bone Fracture AI Service")
logger = logging.getLogger("ai_service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

CLASS_NAMES = [
    "Comminuted fracture",
    "Greenstick fracture",
    "Hairline fracture",
    "Impacted fracture",
    "Longitudinal fracture",
    "Oblique-Spiral fracture",
]

BILINGUAL_REPORT = {
    "Comminuted fracture": {
        "en": "Comminuted fracture detected with multiple bone fragments.",
        "ur": "ہڈی کے متعدد ٹکڑوں میں تقسیم شدہ فریکچر پایا گیا ہے۔"
    },
    "Greenstick fracture": {
        "en": "Greenstick fracture detected (partial bending or break).",
        "ur": "جزوی فریکچر (Greenstick) پایا گیا ہے۔"
    },
    "Hairline fracture": {
        "en": "Hairline fracture detected with a fine crack.",
        "ur": "ہڈی میں باریک فریکچر (Hairline) پایا گیا ہے۔"
    },
    "Impacted fracture": {
        "en": "Impacted fracture detected, where one bone fragment is driven into another.",
        "ur": "ہڈی کے دھنسے ہوئے فریکچر (Impacted) کی نشاندہی ہوئی ہے۔"
    },
    "Longitudinal fracture": {
        "en": "Longitudinal fracture detected along the length of the bone.",
        "ur": "ہڈی کی لمبائی کے ساتھ فریکچر (Longitudinal) کی نشاندہی ہوئی ہے۔"
    },
    "Oblique-Spiral fracture": {
        "en": "Oblique-spiral fracture detected along a diagonal, twisting line.",
        "ur": "ہڈی میں ترچھا اور گھومتا ہوا فریکچر (Oblique-Spiral) پایا گیا ہے۔"
    },
}

MODEL_DIR = Path(__file__).resolve().parent

print("Loading YOLO26 Locator...")
locator = YOLO(MODEL_DIR / "YOLO26m_best.pt")

print("Loading six-class DenseNet-121 classifier...")
classifier_options = ort.SessionOptions()
classifier_options.intra_op_num_threads = min(os.cpu_count() or 1, 4)
classifier_options.inter_op_num_threads = 1
classifier_options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
classifier_session = ort.InferenceSession(
    str(MODEL_DIR / "densenet121_6class.onnx"),
    sess_options=classifier_options,
    providers=["CPUExecutionProvider"],
)
classifier_input = classifier_session.get_inputs()[0]
classifier_output = classifier_session.get_outputs()[0]
if classifier_output.shape[-1] != len(CLASS_NAMES):
    raise ValueError(
        f"Classifier has {classifier_output.shape[-1]} outputs; "
        f"expected {len(CLASS_NAMES)} classes."
    )
if len(classifier_input.shape) != 4 or classifier_input.shape[-1] != 3:
    raise ValueError(f"Unexpected classifier input shape: {classifier_input.shape}")
classifier_height, classifier_width = classifier_input.shape[1:3]
if not isinstance(classifier_height, int) or not isinstance(classifier_width, int):
    raise ValueError(f"Classifier requires fixed image dimensions: {classifier_input.shape}")
CLASSIFIER_BATCH_SIZE = 16

@app.post("/analyze")
async def analyze_xray(file: UploadFile = File(...), padding: int = 15):
    request_started = time.perf_counter()
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        img_cv = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img_cv is None:
            raise HTTPException(status_code=400, detail="Invalid image file")

        img_rgb = cv2.cvtColor(img_cv, cv2.COLOR_BGR2RGB)
        h, w, _ = img_cv.shape

        yolo_started = time.perf_counter()
        results = locator(img_cv, conf=0.4, iou=0.3, verbose=False)[0]
        yolo_seconds = time.perf_counter() - yolo_started

        if len(results.boxes) == 0:
            _, buffer = cv2.imencode('.jpg', img_cv)
            base64_img = base64.b64encode(buffer).decode('utf-8')
            logger.info(
                "Analysis complete: YOLO %.2fs, no detections, total %.2fs",
                yolo_seconds,
                time.perf_counter() - request_started,
            )
            return {
                "status": "success",
                "fractures_found": 0,
                "annotated_image": f"data:image/jpeg;base64,{base64_img}",
                "report": []
            }

        img_draw = img_rgb.copy()
        detected_fractures = []
        box_coordinates = results.boxes.xyxy.cpu().numpy().astype(np.int32)
        box_confidences = results.boxes.conf.cpu().numpy()
        classifier_inputs = []
        detection_data = []

        for coordinates, conf_loc in zip(box_coordinates, box_confidences):
            x1, y1, x2, y2 = map(int, coordinates)
            x1_pad, y1_pad = max(0, x1 - padding), max(0, y1 - padding)
            x2_pad, y2_pad = min(w, x2 + padding), min(h, y2 + padding)
            cropped_roi = img_rgb[y1_pad:y2_pad, x1_pad:x2_pad]

            resized_roi = cv2.resize(
                cropped_roi,
                (classifier_width, classifier_height),
                interpolation=cv2.INTER_LINEAR,
            )
            classifier_inputs.append(resized_roi.astype(np.float32) / 255.0)
            detection_data.append((x1, y1, x2, y2, float(conf_loc)))

        classifier_started = time.perf_counter()
        input_batch = np.stack(classifier_inputs)
        probability_batch = np.concatenate([
            classifier_session.run(
                [classifier_output.name],
                {classifier_input.name: input_batch[start:start + CLASSIFIER_BATCH_SIZE]},
            )[0]
            for start in range(0, len(input_batch), CLASSIFIER_BATCH_SIZE)
        ])
        classifier_seconds = time.perf_counter() - classifier_started

        for i, ((x1, y1, x2, y2, conf_loc), probabilities) in enumerate(
            zip(detection_data, probability_batch)
        ):
            predicted_index = int(np.argmax(probabilities))
            predicted_class = CLASS_NAMES[predicted_index]
            confidence = float(probabilities[predicted_index])

            prob_dict = {
                CLASS_NAMES[idx]: round(float(probabilities[idx]) * 100, 1)
                for idx in range(len(CLASS_NAMES))
            }

            detected_fractures.append({
                "id": i + 1,
                "class": predicted_class,
                "locator_confidence": round(conf_loc * 100, 1),
                "classifier_confidence": round(confidence * 100, 1),
                "english_description": BILINGUAL_REPORT[predicted_class]["en"],
                "urdu_description": BILINGUAL_REPORT[predicted_class]["ur"],
                "class_probabilities": prob_dict,
                "bbox": [x1, y1, x2, y2]
            })

            cv2.rectangle(img_draw, (x1, y1), (x2, y2), (255, 0, 0), 3)
            label = f"#{i+1} {predicted_class} ({round(confidence * 100)}%)"
            cv2.putText(img_draw, label, (x1, max(20, y1 - 10)),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 0), 2)

        img_draw_bgr = cv2.cvtColor(img_draw, cv2.COLOR_RGB2BGR)
        _, buffer = cv2.imencode('.jpg', img_draw_bgr)
        base64_img = base64.b64encode(buffer).decode('utf-8')

        logger.info(
            "Analysis complete: YOLO %.2fs, classifier %d regions %.2fs, total %.2fs",
            yolo_seconds,
            len(detection_data),
            classifier_seconds,
            time.perf_counter() - request_started,
        )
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