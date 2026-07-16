"""
Cache Service for Tax Assistant
Implements file-based caching to reduce redundant OCR and AI processing
"""

import hashlib
import json
import os
from pathlib import Path
from typing import Optional, Any
from datetime import datetime, timedelta
import pickle

class CacheService:
    """Service for caching OCR results and AI responses"""
    
    def __init__(self, cache_dir: str = "cache"):
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(exist_ok=True)
        
        # Separate directories for different cache types
        self.ocr_cache_dir = self.cache_dir / "ocr"
        self.ai_cache_dir = self.cache_dir / "ai"
        
        self.ocr_cache_dir.mkdir(exist_ok=True)
        self.ai_cache_dir.mkdir(exist_ok=True)
        
        # Cache TTL (Time To Live)
        self.ocr_ttl = timedelta(days=7)  # OCR results valid for 7 days
        self.ai_ttl = timedelta(days=1)   # AI results valid for 1 day
    
    def get_file_hash(self, file_path: str) -> str:
        """Generate SHA256 hash of file content"""
        sha256_hash = hashlib.sha256()
        
        with open(file_path, "rb") as f:
            # Read file in chunks to handle large files
            for byte_block in iter(lambda: f.read(4096), b""):
                sha256_hash.update(byte_block)
        
        return sha256_hash.hexdigest()
    
    def get_prompt_hash(self, prompt: str) -> str:
        """Generate hash of prompt text"""
        return hashlib.sha256(prompt.encode()).hexdigest()
    
    def _is_cache_valid(self, cache_file: Path, ttl: timedelta) -> bool:
        """Check if cache file exists and is not expired"""
        if not cache_file.exists():
            return False
        
        # Check file age
        file_time = datetime.fromtimestamp(cache_file.stat().st_mtime)
        age = datetime.now() - file_time
        
        return age < ttl
    
    def get_ocr_cache(self, file_path: str) -> Optional[str]:
        """Get cached OCR result for a file"""
        file_hash = self.get_file_hash(file_path)
        cache_file = self.ocr_cache_dir / f"{file_hash}.txt"
        
        if self._is_cache_valid(cache_file, self.ocr_ttl):
            with open(cache_file, 'r', encoding='utf-8') as f:
                return f.read()
        
        return None
    
    def set_ocr_cache(self, file_path: str, ocr_result: str) -> None:
        """Cache OCR result for a file"""
        file_hash = self.get_file_hash(file_path)
        cache_file = self.ocr_cache_dir / f"{file_hash}.txt"
        
        with open(cache_file, 'w', encoding='utf-8') as f:
            f.write(ocr_result)
    
    def get_ai_cache(self, prompt: str) -> Optional[Any]:
        """Get cached AI response for a prompt"""
        prompt_hash = self.get_prompt_hash(prompt)
        cache_file = self.ai_cache_dir / f"{prompt_hash}.pkl"
        
        if self._is_cache_valid(cache_file, self.ai_ttl):
            with open(cache_file, 'rb') as f:
                return pickle.load(f)
        
        return None
    
    def set_ai_cache(self, prompt: str, response: Any) -> None:
        """Cache AI response for a prompt"""
        prompt_hash = self.get_prompt_hash(prompt)
        cache_file = self.ai_cache_dir / f"{prompt_hash}.pkl"
        
        with open(cache_file, 'wb') as f:
            pickle.dump(response, f)
    
    def cleanup_expired_cache(self) -> int:
        """Remove expired cache files"""
        removed_count = 0
        
        # Clean OCR cache
        for cache_file in self.ocr_cache_dir.glob("*.txt"):
            if not self._is_cache_valid(cache_file, self.ocr_ttl):
                cache_file.unlink()
                removed_count += 1
        
        # Clean AI cache
        for cache_file in self.ai_cache_dir.glob("*.pkl"):
            if not self._is_cache_valid(cache_file, self.ai_ttl):
                cache_file.unlink()
                removed_count += 1
        
        return removed_count
    
    def clear_all_cache(self) -> None:
        """Clear all cache files"""
        for cache_file in self.ocr_cache_dir.glob("*"):
            cache_file.unlink()
        
        for cache_file in self.ai_cache_dir.glob("*"):
            cache_file.unlink()
    
    def get_cache_stats(self) -> dict:
        """Get cache statistics"""
        ocr_files = list(self.ocr_cache_dir.glob("*.txt"))
        ai_files = list(self.ai_cache_dir.glob("*.pkl"))
        
        ocr_size = sum(f.stat().st_size for f in ocr_files)
        ai_size = sum(f.stat().st_size for f in ai_files)
        
        return {
            "ocr_cache_count": len(ocr_files),
            "ai_cache_count": len(ai_files),
            "ocr_cache_size_mb": round(ocr_size / (1024 * 1024), 2),
            "ai_cache_size_mb": round(ai_size / (1024 * 1024), 2),
            "total_size_mb": round((ocr_size + ai_size) / (1024 * 1024), 2)
        }


# Global cache service instance
cache_service = CacheService()
