
# ============================================================
#  backend/utils/response_helper.py
# ============================================================
from flask import jsonify

def ok(data=None, mensaje="OK", status=200):
    return jsonify({"ok": True, "mensaje": mensaje, "data": data}), status

def error(mensaje="Error", status=400):
    return jsonify({"ok": False, "mensaje": mensaje, "data": None}), status
