from cryptography.fernet import Fernet
import os

# Generate a key if not exists (In production, this should be properly managed)
# For this local app, we'll generate one per session or verify consistency.
KEY_FILE = "secret.key"

def load_key():
    if not os.path.exists(KEY_FILE):
        key = Fernet.generate_key()
        with open(KEY_FILE, "wb") as key_file:
            key_file.write(key)
    else:
        with open(KEY_FILE, "rb") as key_file:
            key = key_file.read()
    return key

cipher_suite = Fernet(load_key())

def encrypt_file(file_path):
    """Encrypts a file in place."""
    try:
        with open(file_path, "rb") as f:
            file_data = f.read()
        
        encrypted_data = cipher_suite.encrypt(file_data)
        
        with open(file_path, "wb") as f:
            f.write(encrypted_data)
        return True
    except Exception as e:
        print(f"Encryption failed: {e}")
        return False

def decrypt_file(file_path):
    """Decrypts a file in place."""
    try:
        with open(file_path, "rb") as f:
            encrypted_data = f.read()
        
        decrypted_data = cipher_suite.decrypt(encrypted_data)
        
        with open(file_path, "wb") as f:
            f.write(decrypted_data)
        return True
    except Exception as e:
        print(f"Decryption failed: {e}")
        return False
