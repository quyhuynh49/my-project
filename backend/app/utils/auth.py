from functools import wraps

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.utils.jwt import decode_access_token
from app.core.models import Session
from app.repositories.session import SessionRepository
from app.repositories.user import UserRepository

bearer_scheme = HTTPBearer(auto_error=False)

async def get_current_session(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> Session:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Bearer token required", headers={"WWW-Authenticate": "Bearer"})
    payload = decode_access_token(credentials.credentials)
    session = await SessionRepository(db).get_active(int(payload["sid"]), int(payload["sub"]))
    if session is None:
        raise HTTPException(status_code=401, detail={"code": "SESSION_EXPIRED", "message": "Invalid or expired session"})
    return session


def login_required(view):
    @wraps(view)
    async def wrapper(request: Request, *args, **kwargs):
        session = kwargs["current_session"]
        user = await UserRepository(kwargs["db"]).get_by_id(session.user_id)

        if user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail={"code": "SESSION_EXPIRED", "message": "User not found"},
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is inactive",
            )

        request.state.user = user
        return await view(request, *args, **kwargs)

    return wrapper
