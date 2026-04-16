import sys

sys.path.insert(0, ".")

from app import app

if __name__ == "__main__":
    print("Starting Flask server on http://localhost:5000")
    print("Test endpoints:")
    print("  - http://localhost:5000/api/categorias/")
    print("  - http://localhost:5000/api/ubicaciones/departamentos")
    app.run(debug=True, port=5000)
