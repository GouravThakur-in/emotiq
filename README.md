# EmotiQ — Emotion Classification using Deep Learning

EmotiQ is an end-to-end **multi-class text emotion classification** application that analyzes user-written text and predicts one of six emotions:

**Joy, Sadness, Anger, Fear, Love, Surprise**

The project combines NLP preprocessing, recurrent deep learning models, model comparison, a FastAPI backend, and a React frontend into a deployable application.

## Live Demo

**https://emotiq-7pen.onrender.com**

##  Features

- Multi-class emotion classification for 6 emotions
- NLP preprocessing, tokenization, and sequence padding
- Class-imbalance handling using class weights
- Comparison of **RNN, LSTM, GRU, and BiGRU**
- Confusion matrix-based evaluation
- Best-performing **BiGRU** model
- REST API using **FastAPI**
- Interactive **React + Vite** frontend
- Real-time prediction with confidence and class probabilities
- Health-check endpoint for backend/model availability
- Deployed application accessible through a web interface

##  Model Development

The model-development workflow includes:

1. Dataset collection from Hugging Face
2. Data inspection and EDA
3. Class distribution analysis
4. Text preprocessing
5. Tokenization and sequence padding
6. Handling class imbalance using class weights
7. Training multiple recurrent neural network architectures
8. Comparing model performance
9. Selecting the best-performing model
10. Saving the trained model and tokenizer for inference

### Models Compared

| Model | Purpose |
|---|---|
| RNN | Baseline recurrent model |
| LSTM | Captures longer-term dependencies |
| GRU | Lightweight recurrent architecture |
| BiGRU | Bidirectional sequence modeling |

The final **BiGRU** model achieved **92.25% test accuracy** on the evaluated test set.

##  Evaluation

Model evaluation includes:

- Accuracy
- Loss
- Confusion Matrix
- Class-wise prediction analysis

The confusion matrix is used to inspect how effectively the model distinguishes between the six emotion classes.

##  Application Architecture

```text
                ┌──────────────────────┐
                │   React Frontend     │
                │   (Vite + Tailwind)  │
                └──────────┬───────────┘
                           │
                           │ HTTP Request
                           ▼
                ┌──────────────────────┐
                │    FastAPI Backend   │
                │                      │
                │  /health             │
                │  /predict            │
                └──────────┬───────────┘
                           │
                           ▼
                ┌──────────────────────┐
                │ Tokenizer + BiGRU    │
                │   Trained Model      │
                └──────────┬───────────┘
                           │
                           ▼
                ┌──────────────────────┐
                │ Emotion + Confidence │
                │ + Class Probabilities│
                └──────────────────────┘
```

## Tech Stack

### Machine Learning / Deep Learning
- Python
- TensorFlow / Keras
- NumPy
- Pandas
- Scikit-learn

### NLP
- Tokenization
- Sequence Padding
- Class Weighting
- Multi-class Classification

### Backend
- FastAPI
- REST API
- CORS

### Frontend
- React 19
- Vite
- Tailwind CSS
- lucide-react

### Tools
- Git
- GitHub
- VS Code
- Hugging Face

## 🔌 API Endpoints

### `GET /health`

Checks whether the API is running and whether the trained model is loaded.

Example response:

```json
{
  "status": "ok",
  "model_loaded": true
}
```

### `POST /predict`

Accepts text and returns the predicted emotion, confidence, and probabilities for all classes.

Example response:

```json
{
  "text": "I am extremely happy today!",
  "prediction_emotion": "joy",
  "confidence": 0.95,
  "all_probabilities": {}
}
```

## 💻 Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/GouravThakur-in/emotiq.git
cd emotiq
```

### 2. Create and activate a virtual environment

```bash
python -m venv .venv
```

Windows:

```bash
.venv\Scripts\activate
```

Linux/macOS:

```bash
source .venv/bin/activate
```

### 3. Install backend dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create or update the environment configuration required by the application.

For the frontend, the API base URL can be configured with:

```env
VITE_API_URL=http://127.0.0.1:8000
```

### 5. Start the FastAPI backend

Use the project's FastAPI entry point and start the server with your configured command.

### 6. Start the frontend

```bash
npm install
npm run dev
```

The frontend is built with React and Vite.

##  Project Structure

```text
emotiq/
│
├── Artifacts/
│   ├── BiGRU_Model.keras
│   └── tokenizer.pkl
│
├── static/
│
├── src/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
│
├── requirements.txt
├── runtime.txt
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🔬 Example Predictions

The model was tested on unseen sentences representing different emotions, including:

- `"I can't believe how happy I am right now, this is amazing"` → **Joy**
- `"I feel so alone and hopeless today."` → **Sadness**
- `"I am furious that they cancelled the trip at the last minute."` → **Anger**
- `"I feel terrified when walking down dark alleyways alone."` → **Fear**
- `"I am shocked to hear that!"` → **Surprise**

##  Why EmotiQ?

This project demonstrates an end-to-end AI workflow:

**Dataset → EDA → NLP Preprocessing → Model Training → Model Comparison → Evaluation → Model Serialization → FastAPI → React → Deployment**

It was built to demonstrate practical skills in **NLP, Deep Learning, model evaluation, API development, and AI application deployment**.

##  Future Improvements

- Add transformer-based models such as BERT
- Improve minority-class performance with advanced balancing strategies
- Add explainability features for predictions
- Add persistent prediction history
- Add automated testing and CI/CD
- Monitor model performance after deployment

## 👨 Author

**Gourav Thakur**

- GitHub: https://github.com/GouravThakur-in
- LinkedIn: https://www.linkedin.com/in/gourav-thakur7425/
- Portfolio: https://gouravprotfolio.lovable.app
