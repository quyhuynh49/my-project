
from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.utils.auth import get_current_session, login_required
from app.core.database import get_db
from app.core.models import Session
from app.core.time import utcnow
from app.repositories.session import SessionRepository
from app.repositories.user import UserRepository
from app.repositories.refresh_token import RefreshTokenRepository
from app.schemas.response import APIResponse

from app.schemas.auth import (
    AuthInfoResponse,
    LoginRequest,
    LogoutRequest,
    SessionData,
    ProfileData,
    RegisterRequest,
    TokenResponse,
    RefreshTokenRequest,
)

from app.services.auth import AuthService

router = APIRouter(
    prefix="/auth",
    tags=["Auth"],
)

def get_auth_service(
    db: AsyncSession = Depends(get_db),
) -> AuthService:
    return AuthService(
        db=db,
        user_repository=UserRepository(db),
        refresh_token_repository=RefreshTokenRepository(db),
        session_repository=SessionRepository(db),
    )

@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register(
    payload: RegisterRequest,
    auth_service: AuthService = Depends(get_auth_service),
):
    tokens = await auth_service.register(
        payload=payload,
    )

    return APIResponse(
        success=True,
        message="Registration successful",
        data=tokens,
    )

@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
)
async def login(
    payload: LoginRequest,
    auth_service: AuthService = Depends(get_auth_service),
):
    tokens = await auth_service.login(
        payload=payload,
    )

    return APIResponse(
        success=True,
        message="Login successful",
        data=tokens,
    )

@router.post(
    "/refresh",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
)
async def refresh_token(
    payload: RefreshTokenRequest,
    auth_service: AuthService = Depends(get_auth_service),
):
    tokens = await auth_service.refresh_token(payload)

    return APIResponse(
        success=True,
        message="Token refreshed successfully",
        data=tokens,
    )

@router.get(
    "/info",
    response_model=AuthInfoResponse,
    status_code=status.HTTP_200_OK,
)
@login_required
async def info(
    request: Request,
    current_session: Session = Depends(get_current_session),
    db: AsyncSession = Depends(get_db),
):
    return APIResponse(
        success=True,
        message="User information retrieved successfully",
        data=ProfileData(account=request.state.user),
    )

def session_data(session: Session, current_session_id: int) -> SessionData:
    session_status = "active"
    if session.revoked_at is not None:
        session_status = "revoked"
    elif session.expires_at <= utcnow():
        session_status = "expired"
    return SessionData(
        id=session.id,
        created_at=session.created_at,
        expires_at=session.expires_at,
        revoked_at=session.revoked_at,
        status=session_status,
        is_current=session.id == current_session_id,
    )


@router.get("/sessions", response_model=APIResponse[list[SessionData]])
@login_required
async def get_sessions(
    request: Request,
    current_session: Session = Depends(get_current_session),
    db: AsyncSession = Depends(get_db),
    service: AuthService = Depends(get_auth_service),
):
    sessions = await service.get_sessions(request.state.user.id)
    return APIResponse(message="Sessions retrieved successfully", data=[
        session_data(session, current_session.id)
        for session in sessions
    ])

@router.post("/logout", response_model=APIResponse[None])
@login_required
async def logout(
    request: Request,
    payload: LogoutRequest | None = None,
    current_session: Session = Depends(get_current_session),
    db: AsyncSession = Depends(get_db),
    service: AuthService = Depends(get_auth_service),
):
    payload = payload if payload is not None else LogoutRequest()
    session_id = None if payload.all else (payload.session_id or current_session.id)
    await service.logout(request.state.user.id, session_id)
    return APIResponse(message="Logged out successfully", data=None)
