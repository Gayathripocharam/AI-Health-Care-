from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request

class AuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Optional: Add global request interception logic here.
        # Currently handled mostly via FastAPI Depends(get_current_user)
        response = await call_next(request)
        return response
