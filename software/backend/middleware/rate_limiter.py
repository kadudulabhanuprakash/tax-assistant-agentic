from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
import time

# Simple in-memory rate limiter using Token Bucket or Sliding Window
# For this MVP, we'll use a simple dictionary tracking request timestamps per IP

class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, requests_per_minute=20):
        super().__init__(app)
        self.limit = requests_per_minute
        self.requests = {}  # { ip: [timestamp1, timestamp2, ...] }

    async def dispatch(self, request: Request, call_next):
        # Allow static files or documentation (optional, but good practice)
        if request.url.path.startswith("/docs") or request.url.path.startswith("/openapi"):
            return await call_next(request)

        client_ip = request.client.host
        current_time = time.time()
        
        # Initialize if new IP
        if client_ip not in self.requests:
            self.requests[client_ip] = []
        
        # Clean up timestamps older than 60 seconds
        self.requests[client_ip] = [t for t in self.requests[client_ip] if current_time - t < 60]
        
        # Check limit
        if len(self.requests[client_ip]) >= self.limit:
             return JSONResponse(
                status_code=429,
                content={"detail": "Too many requests. Please try again in a minute."}
            )
        
        # Record request
        self.requests[client_ip].append(current_time)
        
        response = await call_next(request)
        return response
