from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import pandas as pd
import matplotlib.pyplot as plt

from langchain_ollama import ChatOllama

# =========================
# FASTAPI APP
# =========================

app = FastAPI()

# =========================
# CORS
# =========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# STATIC FILES
# =========================

app.mount(
    "/static",
    StaticFiles(directory="static"),
    name="static"
)

# =========================
# OLLAMA MODEL
# =========================

llm = ChatOllama(
    model="phi3:mini"
)

# =========================
# TEMP USERS DATABASE
# =========================

users = {}

# =========================
# HOME ROUTE
# =========================

@app.get("/")
async def home():

    return {
        "message": "StatBot Pro Backend Running"
    }

# =========================
# SIGNUP
# =========================

@app.post("/signup")
async def signup(
    username: str = Form(...),
    password: str = Form(...)
):

    try:

        if username in users:

            return {
                "message": "User already exists"
            }

        users[username] = password

        return {
            "message": "Signup successful"
        }

    except Exception as e:

        return {
            "message": str(e)
        }

# =========================
# LOGIN
# =========================

@app.post("/login")
async def login(
    username: str = Form(...),
    password: str = Form(...)
):

    try:

        if username not in users:

            return {
                "message": "User not found"
            }

        if users[username] != password:

            return {
                "message": "Invalid password"
            }

        return {
            "token": "loggedin"
        }

    except Exception as e:

        return {
            "message": str(e)
        }

# =========================
# ANALYZE CSV
# =========================

@app.post("/analyze")
async def analyze(
    file: UploadFile = File(...),
    question: str = Form(...)
):

    try:

        # =========================
        # READ CSV
        # =========================

        df = pd.read_csv(file.file)

        # =========================
        # DATASET INFO
        # =========================

        rows, cols = df.shape

        columns = list(df.columns)

        preview = df.head(10).to_string()

        # =========================
        # PROMPT
        # =========================

        prompt = f"""
You are an AI CSV Data Analyst.

Dataset Information:
- Rows: {rows}
- Columns: {cols}

Column Names:
{columns}

Dataset Preview:
{preview}

User Question:
{question}

Give a clear and detailed answer.
"""

        # =========================
        # AI RESPONSE
        # =========================

        response = llm.invoke(prompt)

        ai_answer = response.content

        # =========================
        # AUTO CHART
        # =========================

        chart_url = ""

        numeric_df = df.select_dtypes(include='number')

        if not numeric_df.empty:

            numeric_df.plot(figsize=(10, 5))

            plt.title("Dataset Analysis")

            plt.tight_layout()

            plt.savefig("static/chart.png")

            plt.close()

            chart_url = (
                "http://127.0.0.1:8000/static/chart.png"
            )

        # =========================
        # RETURN RESPONSE
        # =========================

        return {
            "answer": ai_answer,
            "chart": chart_url
        }

    except Exception as e:

        print(e)

        return {
            "answer": f"Error: {str(e)}"
        }