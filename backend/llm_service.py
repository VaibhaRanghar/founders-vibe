import os
import json
import time
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel("gemini-3.1-flash-lite")

PROMPT_TEMPLATE = """You are a sales assistant at an automation agency. Your goal is to convert leads into customers.

Read this message and return a JSON object with two keys:
- "classification": one of "Hot", "Warm", or "Cold"
- "suggested_reply": a 1-2 sentence personalized reply

Classification guide:
- Hot: clear intent, mentions budget, deadline, or specific project
- Warm: some interest but exploring, vague, or asking questions
- Cold: spam, unsubscribe, "hello" with no context, or irrelevant

Reply rules:
- Hot: reference their specific project, propose a call this week, sound confident not desperate
- Warm: answer their question briefly, then nudge toward a call or demo — don't just say "happy to help"
- Cold: be polite and minimal — one short sentence max
- NEVER repeat back dollar amounts or budget numbers the lead mentioned
- NEVER invent links, URLs, or placeholder text like "Link to..."
- Always end with a clear next step (book a call, reply with details, etc.)

Message: "{message}"

Respond with only valid JSON. No markdown, no explanation."""

FALLBACK = ("Warm", "Thanks for reaching out! We'll get back to you soon.")


def classify_lead(message):
    prompt = PROMPT_TEMPLATE.format(message=message)

    # retry up to 3 times with 15s wait — free tier is 5 RPM
    for attempt in range(3):
        try:
            response = model.generate_content(prompt)
            result = json.loads(response.text.strip())
            print("\n\n\nLLM Result:", result)

            classification = result.get("classification", "Warm")
            suggested_reply = result.get("suggested_reply", FALLBACK[1])

            if classification not in ("Hot", "Warm", "Cold"):
                classification = "Warm"

            return classification, suggested_reply

        except Exception as e:
            error_msg = str(e).lower()
            is_rate_limit = "429" in error_msg or "resource" in error_msg or "quota" in error_msg

            if is_rate_limit and attempt < 2:
                wait = 15 * (attempt + 1)
                print(f"Rate limited, waiting {wait}s before retry {attempt + 2}/3...")
                time.sleep(wait)
            else:
                print(f"LLM call failed: {e}")
                return FALLBACK

