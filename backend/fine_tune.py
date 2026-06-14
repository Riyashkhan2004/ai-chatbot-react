from openai import OpenAI

client = OpenAI()

# Upload dataset
file = client.files.create(
    file=open("cricket_finetune.jsonl", "rb"),
    purpose="fine-tune"
)

print("Uploaded file ID:", file.id)

print("Using model:", "gpt-3.5-turbo-0125")

# IMPORTANT: ONLY THIS MODEL IS ALLOWED
job = client.fine_tuning.jobs.create(
    training_file=file.id,
    model="gpt-3.5-turbo-0125"
)

print("Fine-tuning job started:", job.id)
