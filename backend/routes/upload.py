# ============================================================
#  backend/routes/upload.py
# ============================================================
import os
import uuid
from flask import Blueprint, request, send_from_directory
from werkzeug.utils import secure_filename
from utils.response_helper import ok, error

upload_bp = Blueprint("upload", __name__)

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif", "webp"}
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "..", "uploads")

CARPETAS = {
    "lugares": "lugares",
    "itinerarios": "itinerarios",
    "talleres": "talleres",
    "perfiles": "perfiles",
    "festivales": "festivales",
    "tours": "tours",
}


def allowed_file(filename):
    if not filename:
        return False
    if "." not in filename:
        return False
    ext = filename.rsplit(".", 1)[-1].lower().strip()
    print(f"Extension: '{ext}'")
    return ext in ALLOWED_EXTENSIONS


@upload_bp.route("/<tipo>", methods=["POST"])
def subir_archivo(tipo):
    try:
        print(f"Upload request: tipo={tipo}")
        print(f"Files in request: {list(request.files.keys())}")

        if tipo not in CARPETAS:
            return error("Tipo de carpeta no válido")

        if "archivo" not in request.files:
            return error("No se envio archivo")

        file = request.files["archivo"]
        filename = file.filename
        print(f"Filename: {filename}")

        if not filename:
            return error("No se selecciono archivo")

        if not allowed_file(filename):
            return error(f"Ext no permitida. Usa: {', '.join(ALLOWED_EXTENSIONS)}")

        ext = filename.rsplit(".", 1)[-1].lower()
        new_filename = f"{uuid.uuid4().hex}.{ext}"
        carpeta = os.path.join(UPLOAD_FOLDER, CARPETAS[tipo])

        print(f"Saving to: {os.path.join(carpeta, new_filename)}")

        if not os.path.exists(carpeta):
            os.makedirs(carpeta)

        file.save(os.path.join(carpeta, new_filename))
        url = f"/uploads/{CARPETAS[tipo]}/{new_filename}"
        print(f"Upload success: {url}")
        return ok({"url": url, "filename": new_filename})

    except Exception as e:
        print(f"Upload error: {e}")
        import traceback

        traceback.print_exc()
        return error(f"Error: {str(e)}")


@upload_bp.route("/<filename>", methods=["GET"])
def obtener_archivo(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)
