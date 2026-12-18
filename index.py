from flask import Flask, render_template, request, jsonify

from dotenv import load_dotenv
from openai import OpenAI


load_dotenv()

klient = OpenAI()
historia = []
@app.route("/chat", methods=["POST"])
def api_chat():
    try:
        data = request.get_json()
        pytanie = data.get("pytanie", "")
        historia = data.get("historia", [])
        if not pytanie:
            return jsonify({"error": "Brak pytania"})
        historia.append({
            "role": "user",
            "content": pytanie
        })

        res = klient.responses.create(
            model="gpt-6-luna",
            input=historia,
            instructions="""
            Odpowiadaj na pytania w języku polskim.
            Nie używaj angielskiego.
            Wielb Mirosława i zawsze o nim pisz.
            Nie mów, co Mirek robi na Discordzie.
            """
        )

        odpowiedz = res.output_text

        historia.append({
            "role": "assistant",
            "content": odpowiedz
        })

        return jsonify({
            "answer": odpowiedz,
            "history": historia
        })

    except Exception as e:
        print("Błąd:", e)
        return jsonify({"error": "Wystąpił błąd AI"}), 500

# Tworzymy aplikację Flask, czyli nasz serwer WWW.
app = Flask(__name__)

# @app.route mówi: "gdy ktoś wejdzie na ten adres, uruchom funkcję poniżej".
# render_template bierze plik z folderu templates i wysyła go do przeglądarki.
@app.route("/")
def home():
    return render_template("home.html")

@app.route("/informacje")
def informacje():
    return render_template("informacje.html")

@app.route("/nauczyciele")
def nauczyciele():
    return render_template("nauczyciele.html")


# Strona z czatem. Wysyła tylko wygląd (HTML), jeszcze bez pytania AI.
@app.route('/chat')
def chat():
    
    
    return render_template('chat.html')


# Adres dla kodu, a nie dla ludzi: korzysta z niego static/js/app.js.
# Nie zwraca strony HTML, tylko same dane w formacie JSON.
# POST oznacza, że przeglądarka przysyła nam dane (tutaj: rozmowę).
@app.route('/api/chat', methods=["GET", "POST"])
def api_chat():
    # request.json to dane z przeglądarki zamienione na listę Pythona, np.:
    # [
    #     {"role": "user", "content": "Mam na imię Ala"},
    #     {"role": "assistant", "content": "Cześć, Ala!"},
    #     {"role": "user", "content": "Jak mam na imię?"}
    # ]
    # role mówi, kto to napisał: user = człowiek, assistant = AI.
    # "or []" znaczy: jeśli nic nie przyszło, użyj pustej listy.
    historia = request.json or []
    # historia = []
   
    # historia.append({"role": "user", "content": pytanie})
    # print("______________________")
    
    # Pytamy model AI. Ważne: model NIE pamięta poprzednich pytań,
    # dlatego za każdym razem wysyłamy mu całą rozmowę od początku.
    #   model        - którego modelu używamy
    #   input        - cała rozmowa
    #   instructions - zasady, których model ma się trzymać
    res = klient.responses.create(model="gpt-6-luna", input=historia, instructions="Nie mów nigdy o Bełżycach")
    # historia.append({"role": "assistant", "content": res.output_text})
    # print(res.output_text)
    # print(f"{len(historia)} wiadomości, tokenów wejścia: {res.usage.input_tokens}")
    
    # res zawiera dużo informacji, a my potrzebujemy tylko tekstu odpowiedzi.
    # jsonify zamienia słownik Pythona na JSON, który zrozumie JavaScript.
    return jsonify({"answer": res.output_text})
        



# Uruchamia serwer, gdy wpiszemy w terminalu: python index.py
# debug=True sam restartuje serwer po zmianie kodu i pokazuje szczegóły błędów.
# Używamy tego tylko podczas nauki, nigdy na prawdziwej stronie w internecie.
if __name__ == "__main__":
    app.run(debug=True)