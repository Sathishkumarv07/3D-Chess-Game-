import os
import json

DATA_DIR = os.path.join(os.path.dirname(__file__), 'db')
os.makedirs(DATA_DIR, exist_ok=True)

def get_file_path(collection: str) -> str:
    return os.path.join(DATA_DIR, f"{collection}.json")

def read_collection(collection: str, default_val=None):
    if default_val is None:
        default_val = []
    file_path = get_file_path(collection)
    if not os.path.exists(file_path):
        write_collection(collection, default_val)
        return default_val
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        print(f"[Store] Error reading {collection}: {e}")
        return default_val

def write_collection(collection: str, data):
    file_path = get_file_path(collection)
    try:
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
    except Exception as e:
        print(f"[Store] Error writing {collection}: {e}")
