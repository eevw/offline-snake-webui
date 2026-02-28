from flask import Flask, render_template

app = Flask(__name__)


@app.get("/")
def index():
    return render_template("index.html")


if __name__ == "__main__":
    # Local-only by default; change host to 0.0.0.0 if you want LAN access.
    app.run(host="127.0.0.1", port=5000, debug=False)
