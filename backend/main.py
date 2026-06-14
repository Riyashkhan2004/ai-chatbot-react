from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

client = OpenAI()

app = FastAPI()

# CORS for React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5174"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

# Company knowledge description
COMPANY_CONTEXT = """
AssureRig (https://assurerig.com/) is a company specializing in industrial equipment inspection, 
quality assurance, and rig inspection services. They offer high-quality testing and certification 
services for oil & gas, construction, and manufacturing sectors. Their mission is to ensure 
equipment safety, compliance, reliability, and performance. AssureRig focuses on professional 
service delivery, timely execution, and customer satisfaction. They provide inspection, testing, 
and consulting solutions designed to meet industry compliance standards.
"""

@app.post("/chat")
async def chat(req: ChatRequest):
    try:
        # Build AI prompt
        prompt = (
            f"You are a helpful assistant for AssureRig.\n\n"
            f"Company Description:\n{COMPANY_CONTEXT}\n\n"
            f"User: {req.message}\n"
            f"Assistant:"
        )

        response = client.responses.create(
            model="gpt-4o-mini",
            input=prompt
        )

        return {"reply": response.output_text}

    except Exception as e:
        print("OPENAI ERROR:", e)
        return {"reply": "Server error. Please try again."}
