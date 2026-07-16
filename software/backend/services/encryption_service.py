"""
File encryption service for securing uploaded documents at rest.
Uses Fernet (AES-128) encryption with automatic cleanup after 24 hours.
"""

from cryptography.fernet import Fernet
from pathlib import Path
import os
from datetime import datetime, timedelta
import json

class FileEncryptionService:
    def __init__(self, key_path: str = "encryption.key"):
        self.key_path = Path(key_path)
        self.key = self._load_or_create_key()
        self.cipher = Fernet(self.key)
        self.metadata_file = Path("uploads/.metadata.json")
    
    def _load_or_create_key(self) -> bytes:
        """Load existing key or create new one"""
        if self.key_path.exists():
            with open(self.key_path, 'rb') as f:
                return f.read()
        else:
            key = Fernet.generate_key()
            with open(self.key_path, 'wb') as f:
                f.write(key)
            # Secure the key file (Windows)
            os.chmod(self.key_path, 0o600)
            return key
    
    def encrypt_file(self, file_path: Path) -> Path:
        """
        Encrypt a file in place and track metadata.
        Returns path to encrypted file.
        """
        # Read original file
        with open(file_path, 'rb') as f:
            data = f.read()
        
        # Encrypt
        encrypted_data = self.cipher.encrypt(data)
        
        # Write encrypted file with .enc extension
        encrypted_path = file_path.with_suffix(file_path.suffix + '.enc')
        with open(encrypted_path, 'wb') as f:
            f.write(encrypted_data)
        
        # Remove original
        file_path.unlink()
        
        # Track metadata
        self._add_metadata(encrypted_path)
        
        return encrypted_path
    
    def decrypt_file(self, encrypted_path: Path) -> bytes:
        """Decrypt and return file contents (in memory only)"""
        with open(encrypted_path, 'rb') as f:
            encrypted_data = f.read()
        
        return self.cipher.decrypt(encrypted_data)
    
    def _add_metadata(self, file_path: Path):
        """Track encrypted file with timestamp"""
        metadata = self._load_metadata()
        
        metadata[str(file_path)] = {
            'encrypted_at': datetime.now().isoformat(),
            'expires_at': (datetime.now() + timedelta(hours=24)).isoformat()
        }
        
        self._save_metadata(metadata)
    
    def _load_metadata(self) -> dict:
        """Load metadata file"""
        if self.metadata_file.exists():
            with open(self.metadata_file, 'r') as f:
                return json.load(f)
        return {}
    
    def _save_metadata(self, metadata: dict):
        """Save metadata file"""
        self.metadata_file.parent.mkdir(exist_ok=True)
        with open(self.metadata_file, 'w') as f:
            json.dump(metadata, f, indent=2)
    
    def cleanup_expired_files(self):
        """Delete files older than 24 hours"""
        metadata = self._load_metadata()
        now = datetime.now()
        
        expired_files = []
        
        for file_path, info in metadata.items():
            expires_at = datetime.fromisoformat(info['expires_at'])
            
            if now > expires_at:
                # Delete file
                path = Path(file_path)
                if path.exists():
                    path.unlink()
                    print(f"Deleted expired file: {file_path}")
                
                expired_files.append(file_path)
        
        # Update metadata
        for file_path in expired_files:
            del metadata[file_path]
        
        self._save_metadata(metadata)
        
        return len(expired_files)

# Global instance
encryption_service = FileEncryptionService()
