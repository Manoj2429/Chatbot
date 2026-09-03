import random
from datetime import datetime

from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

BOT_NAME = "Nova"

JOKES = [
    "Why do programmers prefer dark mode? Because light attracts bugs.",
    "I told my computer I needed a break, and it said no problem \u2014 it froze immediately.",
    "Why did the developer go broke? Because they used up all their cache.",
    "There are 10 types of people: those who understand binary, and those who don't.",
]

HELP_TEXT = (
    "I can chat casually, tell you the time, crack a joke, or just listen. "
    "Try saying 'joke', 'time', 'help', or tell me your name!"
)


def generate_response(user_message):
    if not user_message or not user_message.strip():
        return "Please say something \u2014 I'm listening."

    message = user_message.lower().strip()

    if any(word in message for word in ["hi", "hello", "hey", "yo"]):
        return f"Hello \U0001F44B I'm {BOT_NAME}. How can I help you today?"

    if any(word in message for word in ["bye", "goodbye", "see you", "later"]):
        return "Goodbye \U0001F44B Have a wonderful day!"

    if "good morning" in message:
        return "Good morning \u2600\ufe0f Hope your day goes great!"
    if "good afternoon" in message:
        return "Good afternoon \U0001F60A"
    if "good evening" in message:
        return "Good evening \U0001F319"

    if any(word in message for word in ["thank", "thanks", "thx"]):
        return "You're very welcome! \U0001F60A"

    if "your name" in message or "who are you" in message:
        return f"I'm {BOT_NAME}, your friendly chat assistant \U0001F916"

    if "my name is" in message:
        name = message.split("my name is", 1)[1].strip().title()
        return f"Nice to meet you, {name}! \U0001F44B" if name else "Nice to meet you!"

    if "how are you" in message:
        return "I'm doing great, thanks for asking! How about you?"

    if "help" in message or "what can you do" in message:
        return HELP_TEXT

    if "time" in message:
        return f"The current server time is {datetime.now().strftime('%I:%M %p')}."

    if "date" in message or "today" in message:
        return f"Today's date is {datetime.now().strftime('%B %d, %Y')}."

    if "joke" in message or "funny" in message:
        return random.choice(JOKES)

    if "weather" in message:
        return "I can't check live weather yet, but I'm happy to chat about anything else!"

    return "I'm not sure how to respond to that yet. Try 'help' to see what I can do."


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "bot": BOT_NAME})


@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()

        print("Received data:", data)  # DEBUG

        if not data or "message" not in data:
            return jsonify({"response": "No message received"}), 400

        user_message = data["message"]

        bot_response = generate_response(user_message)

        print("Bot response:", bot_response)  # DEBUG

        return jsonify(
            {
                "response": bot_response,
                "bot": BOT_NAME,
                "timestamp": datetime.now().strftime("%I:%M %p"),
            }
        )

    except Exception as e:
        print("Error:", str(e))
        return jsonify({"response": "Server error occurred"}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
