from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

def generate_response(user_message):
    if not user_message:
        return "Please say something."

    message = user_message.lower().strip()

    if "hi" in message or "hello" in message or "hey" in message:
        return "Hello 👋 How can I help you?"

    elif "bye" in message or "goodbye" in message:
        return "Good Bye 👋 Have a nice day!"

    elif "good morning" in message:
        return "Good Morning ☀️ Hope you have a great day!"

    elif "good afternoon" in message:
        return "Good Afternoon 😊"

    elif "good evening" in message:
        return "Good Evening 🌙"

    else:
        return "I'm not sure how to respond to that. Can you tell me more?"

@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()

        print("Received data:", data)   # DEBUG

        if not data or "message" not in data:
            return jsonify({"response": "No message received"}), 400

        user_message = data["message"]

        bot_response = generate_response(user_message)

        print("Bot response:", bot_response)  # DEBUG

        return jsonify({"response": bot_response})

    except Exception as e:
        print("Error:", str(e))
        return jsonify({"response": "Server error occurred"}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
