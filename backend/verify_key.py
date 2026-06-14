import os
from dotenv import load_dotenv

load_dotenv()

key = os.getenv("OPENAI_API_KEY")
print("KEY REPR:", repr(key))
print("KEY LENGTH:", len(key))
