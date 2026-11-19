
from flask import Flask, render_template, request, jsonify
from pathlib import Path
import json
import uuid

app = Flask(__name__)

UPLOAD_FOLDER = Path("static/uploads")
WARDROBE_FILE = Path("clothes.json")

UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)


def load_clothes():
    if WARDROBE_FILE.exists():
        return json.loads(WARDROBE_FILE.read_text())
    return []


def save_clothes(clothes):
    WARDROBE_FILE.write_text(json.dumps(clothes, indent=2))


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/clothes", methods=["GET"])
def get_clothes():
    return jsonify(load_clothes())


@app.route("/api/clothes", methods=["POST"])
def upload_clothes():
    if "photo" not in request.files:
        return jsonify({"error": "No photo uploaded"}), 400

    photo = request.files["photo"]
    category = request.form.get("category", "other")

    if not photo.filename:
        return jsonify({"error": "No file selected"}), 400

    extension = Path(photo.filename).suffix.lower()
    filename = f"{uuid.uuid4().hex}{extension}"
    photo.save(UPLOAD_FOLDER / filename)

    clothes = load_clothes()
    item = {
        "id": uuid.uuid4().hex,
        "category": category,
        "image": f"/static/uploads/{filename}"
    }

    clothes.append(item)
    save_clothes(clothes)

    return jsonify(item)


if __name__ == "__main__":
    app.run(debug=True)
