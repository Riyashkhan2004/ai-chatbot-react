from openai import OpenAI
from dotenv import load_dotenv
import os

load_dotenv()  # THIS WAS MISSING

client = OpenAI()  # SDK reads env automatically

response = client.responses.create(
    model="gpt-4o-mini",
    input="Say hello"
)

print(response.output_text)
