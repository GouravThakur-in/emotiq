# Emotiq — Development Notes

## Backend Flow

1. Start the FastAPI server using Uvicorn.
2. Initialize the FastAPI application.
3. Use the application lifespan to load:
   - BiGRU model
   - Tokenizer

## Prediction Pipeline

User enters text
↓
FastAPI `/predict` endpoint
↓
Pydantic validation
↓
Text preprocessing
↓
Tokenization
↓
Sequence padding
↓
BiGRU model inference
↓
Probability calculation
↓
Argmax
↓
Predicted emotion

## API Flow

### GET `/`

Serves the frontend `index.html`.

### GET `/health`

Checks whether the server and model are available.

### POST `/predict`

Receives text and returns:

- Predicted emotion
- Confidence
- Probability of each emotion









server start -> uvicorn
fastapi -> app create


life-span -> event run krne ke liye 
life-span -> load gru model
life -span -> load tokenizer

now api is ready to use



user -> link -> https://localhot:8000
get ke rout "\" -> home page
server -> index.html

user -> type(suppose "I am Feeling good!")
post ("\predict")
now we can see the text is not in correct form for model
so we will validate the pydantic model

validate request (using pydantic)


preprocess text (lower case, punctuation remove)
tokenizer -> words to numbers
padded_sequences
BiGRU model
argmax to get max probability
argmax max-> show on docs