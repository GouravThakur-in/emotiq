from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
import re
from pydantic import BaseModel, Field
from tensorflow.keras.models import load_model
import pickle
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from tensorflow.keras.preprocessing.sequence import pad_sequences
from tensorflow.keras.preprocessing.text import Tokenizer
import numpy as np



""" 
1. we are going to make some constrain like
  a. model path(BiGRU)
  b. Tokenizer path
  c. max sequence legth 
  d. emotion labels
  e. emotion emojis
"""

# a. model path
model_path = "Artifacts/BiGRU_Model.keras"


# b.tokenizer_path 
tokenizer_path = "Artifacts/tokenizer.pkl"


# c. max sequence length
max_sequence_length = 50

# d. emotion labels
emotion_labels = ['sadness','joy','love','anger','fear','surprise']

# e. emotion emojis
emotion_emojis = {
    'sadness': '😢',
    'joy': '😂',
    'love': '❤️',
    'anger': '😡',
    'fear': '😨',
    'surprise': '😲'
}

""" 
2. preprocessing the upcoming text
 a. cleaning the data (lower case)
 b. removing apostrophes (eg. can't -> cant)
 c. remove special character
 d. remove extra spaces
 """

def preprocess_text(text:str)->str: # mtlb text ke form mai aaye input or jaye bhi text ke form mai
    # cleaning the data 
    text = text.lower()
    text = re.sub(r"'","",text)
    text = re.sub(r"[^a-z0-9\s]"," ",text)
    text = re.sub(r"\s+"," ",text).strip()
    return text



""" 
3. Request and Response Schemas
 a. text input -> input schema the text sent by the user.
 b. prediction response -> out schema emotion to predict
 c. Health response (server heath check)
"""

class TextInput(BaseModel):
    text : str = Field(
        ...,
        min_length = 1,
        max_length = 2000,
        description = "The sentence to analyze",
        json_schema_extra = {"example": "I feel so happy and exicted "}
    )


class PredictionResponse(BaseModel):
    text : str 
    prediction_emotion : str
    confidence : float
    all_probabilities: dict[str,float]



class HealthResponse(BaseModel):
    status : str
    model_loaded : bool


""" 
4. Model loading and lifespan management
stop server -> remove model

1. job1 -> run model before server starts
2. job2 -> run model after server closses
"""

# @asynccontextmanager ka main benefit ye hai ki 
# ek hi function mein 2 phases ka kaam manage kar sakte ho:


dl_model ={

}

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Loading the model and tokenizer...")
    dl_model['BiGRU'] = load_model(model_path) #BiGRU Model
    with open(tokenizer_path, 'rb') as file:
       dl_model['tokenizer'] = pickle.load(file) #Tokenizer Model

    print("Model are loaded successfully...")


    yield # pause, model is loaded and server is running and at this poin
    # model wait for request

    dl_model.clear() # ek baar server band hogya uske baad model ko load hone se hta do

app = FastAPI(
    lifespan=lifespan)

"""
# 5. Mount the static files to the FastAPI app
a. enable cross origen resource sharing  -> to allow requests from different origins 
""" 

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.mount('/static', StaticFiles(directory='static'), name='static')



"""
6. API Endpoints.
 a. server ui at homepage('/')
 b. heath check endpoint('/health')
 c. predict emotion endpoint('/predict')
"""

# server UI at homepage('/')
@app.get('/',include_in_schema = False)
def server_ui():
    return FileResponse('static/index.html')


#  b. heath check endpoint('/health')
@app.get('/health',response_model = HealthResponse)
def heath_check():
    return HealthResponse(status='Server is running',model_loaded = bool(dl_model))


# prediction endpoint('/prediction)
@app.post('/predict', response_model=PredictionResponse)
def predict_emotion(text_input : TextInput):

    """
     1. clean the input (preprocess_text)
     2. convert the words into numeric using tokenizer
     3. padding 
     4. run prediction by BiGRU
     5. return top emotion and full probability
    """
    BiGRU_model = dl_model.get("BiGRU")
    tokenizer_model = dl_model.get("tokenizer")

    if BiGRU_model is None or tokenizer_model is None:
        raise HTTPException(status_code =503, detail ="Model is not loaded yet. Please try again later.")

    #  1. clean the input (preprocess_text)
    cleanned_text = preprocess_text(text_input.text)


    # 2. convert the words into numeric using tokenizer
    # 3. padding 
    # Convert the cleaned text into a sequence of integer tokens.
    tokenized_text = tokenizer_model.texts_to_sequences([cleanned_text])


    padded_sequence = pad_sequences(
        tokenized_text,
        maxlen = max_sequence_length,
        padding = "post",
        truncating = "post"
    )


    probabilities = BiGRU_model.predict(padded_sequence)[0]
    top_emotion_index = int(np.argmax(probabilities))
    all_probabilities = {
    label: float(prob)
    for label, prob in zip(emotion_labels, probabilities)
    }


    return PredictionResponse(
        text = text_input.text,
        prediction_emotion= emotion_labels[top_emotion_index],
        confidence= float(probabilities[top_emotion_index]),
        all_probabilities=all_probabilities
    )



