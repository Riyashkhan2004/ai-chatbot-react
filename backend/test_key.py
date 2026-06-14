from openai import OpenAI

client = OpenAI()

resp = client.models.list()
print("API key working. Models fetched.")
