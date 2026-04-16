import requests

img_url = "http://localhost:5000/uploads/lugares/5da35a4c3f964c42aed02378319799eb.jpg"
res = requests.get(img_url, timeout=5)
print(f"Status: {res.status_code}")
print(f"Content-Type: {res.headers.get('Content-Type', 'N/A')}")
print(f"Content-Length: {len(res.content)}")
