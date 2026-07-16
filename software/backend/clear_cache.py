import shutil
import os

CACHE_DIR = "cache"

if os.path.exists(CACHE_DIR):
    shutil.rmtree(CACHE_DIR)
    print("✅ Cache cleared")
else:
    print("Cache directory not found")

# Also clear __pycache__
for root, dirs, files in os.walk("."):
    for d in dirs:
        if d == "__pycache__":
            shutil.rmtree(os.path.join(root, d))
            print(f"Cleared {os.path.join(root, d)}")
