from flask import Flask

app = Flask(__name__)


@app.route("/")
def start():
    return "<h1>Quiz klasy 2b</h1>"


if __name__ == "__main__":
    app.run(debug=True)