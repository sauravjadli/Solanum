from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import numpy as np
from io import BytesIO
from PIL import Image
import tensorflow as tf

app = FastAPI()

# uvicorn main:app --reload

origins = [
    "http://localhost",
    "http://localhost:3000",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    MODEL = tf.keras.models.load_model("./model/model.keras")
    CLASS_NAMES = ["Early Blight", "Late Blight", "Healthy"]
except IOError:
    print("Error: Model file not found. Please check the path.")
    print("The application will run, but the /predict endpoint will return an error.")
    MODEL = None
    CLASS_NAMES = []


# --- Image Processing Function ---
def read_file_as_image(data) -> np.ndarray:
    image = Image.open(BytesIO(data))
    return np.array(image)

# --- Prediction Endpoint ---
@app.post("/predict")
async def predict(
    file: UploadFile = File(...)
):
    if not MODEL:
        return {"error": "Model is not loaded. Cannot make a prediction."}
        
    image = read_file_as_image(await file.read())

    img_batch = np.expand_dims(image, 0)
    
    predictions = MODEL.predict(img_batch)

   
    predicted_class = CLASS_NAMES[np.argmax(predictions[0])]
    confidence = float(np.max(predictions[0]))
    
    
    return {
        'class': predicted_class,
        'confidence': confidence
    }


if __name__ == "__main__":
    uvicorn.run(app, host='localhost', port=8000)
