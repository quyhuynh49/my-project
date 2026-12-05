
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from starlette.concurrency import run_in_threadpool
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError

from app.core.models import User, Session
from app.repositories.session import SessionRepository
from app.core.time import utcnow
from app.repositories.refresh_token import RefreshTokenRepository
from app.repositories.user import UserRepository
from app.core.settings import settings
from app.utils.transaction import commit_transaction

from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    RefreshTokenRequest,
    TokenData,
)

from app.utils.jwt import (
    hash_password,
    decode_access_token,
    decode_refresh_token,
    verify_password,
    create_access_token,
    create_refresh_token,
)

class AuthService:
    def __init__(
        self,
        db: AsyncSession,
        user_repository: UserRepository,
        refresh_token_repository: RefreshTokenRepository,
        session_repository: SessionRepository,
    ):
        self.session_repository = session_repository
        self.db = db
        self.user_repository = user_repository
        self.refresh_token_repository = refresh_token_repository
    
    async def register(
        self,
        payload: RegisterRequest,
    ) -> TokenData:
        existing_user = await self.user_repository.get_by_email(
            payload.email
        )

        if existing_user:
            raise HTTPException(
                status_code=409,
                detail="Email already registered",
            )

        try:
            async with commit_transaction(self.db):
                user = User(
                    email=payload.email,
                    hashed_password=await run_in_threadpool(
                        hash_password,
                        payload.password,
                    ),
                    is_active=True,
                    is_superuser=False,
                )

                created_user = await self.user_repository.create(
                    user
                )

                await self.update_last_login(created_user)

                session = await self.create_session(
                    created_user.id
                )

                tokens = await self.generate_tokens(
                    created_user,
                    session,
                )

        except IntegrityError as exc:
            original_error = exc.orig.__cause__

            if (
                getattr(original_error, "sqlstate", None) == "23505"
                and getattr(
                    original_error,
                    "constraint_name",
                    None,
                ) == "users_email_key"
            ):
                raise HTTPException(
                    status_code=409,
                    detail="Email already registered",
                ) from exc

            raise

        return tokens

    async def login(
        self,
        payload: LoginRequest,
    ) -> TokenData:
        async with commit_transaction(self.db):
            user = await self.authenticate_user(
                email=payload.email,
                password=payload.password,
            )

            await self.update_last_login(user)

            session = await self.create_session(user.id)

            tokens = await self.generate_tokens(user, session)

        return tokens

    async def refresh_token(
        self,
        payload: RefreshTokenRequest,
    ) -> TokenData:
        token_payload = decode_refresh_token(
            payload.refresh_token
        )

        async with commit_transaction(self.db):
            user_id = int(token_payload["sub"])

            user = await self.user_repository.get_by_id(
                user_id,
                lock=True,
            )

            if user is None or not user.is_active:
                raise HTTPException(
                    status_code=401,
                    detail="Invalid or inactive user",
                )

            session = await self.session_repository.get_active(
                int(token_payload["sid"]),
                user_id,
                lock=True,
            )

            if session is None:
                raise HTTPException(
                    status_code=401,
                    detail="Invalid or expired session",
                )

            stored_token = (
                await self.refresh_token_repository.get_active_by_jti(
                    token_payload["jti"],
                    lock=True,
                )
            )

            now = utcnow()

            if (
                stored_token is None
                or stored_token.user_id != user_id
                or stored_token.session_id != session.id
                or stored_token.expires_at <= now
                or session.expires_at <= now
            ):
                raise HTTPException(
                    status_code=401,
                    detail="Invalid or expired refresh token",
                )

            await self.refresh_token_repository.revoke(
                stored_token
            )

            session.expires_at = (
                now + timedelta(
                    days=settings.jwt_refresh_token_lifetime_days
                )
            ).replace(microsecond=0)

            tokens = await self.generate_tokens(user, session)

        return tokens

    async def authenticate_user(
        self,
        email: str,
        password: str,
    ) -> User:
        # Coordinate login with account deactivation and password changes.
        user = await self.user_repository.get_by_email(email, lock=True)

        if not user or not await run_in_threadpool(
            verify_password,
            password,
            user.hashed_password,
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Email or password is incorrect",
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is inactive",
            )

        return user

    async def generate_tokens(
        self,
        user: User,
        session: Session,
    ) -> TokenData:
        access_token = create_access_token(
            subject=str(user.id),
            session_id=session.id,
            expires_at=session.expires_at,
        )

        refresh_token = create_refresh_token(
            expires_at=session.expires_at,
            subject=str(user.id),
            session_id=session.id,
        )

        refresh_payload = decode_refresh_token(refresh_token)

        refresh_expires_at = datetime.fromtimestamp(
            refresh_payload["exp"],
            tz=timezone.utc,
        )

        await self.refresh_token_repository.create(
            user_id=user.id,
            session_id=session.id,
            jti=refresh_payload["jti"],
            expires_at=refresh_expires_at,
        )

        return TokenData(
            access_token=access_token,
            refresh_token=refresh_token,
            expires_in=max(0, decode_access_token(access_token)["exp"] - int(utcnow().timestamp())),
        )

    async def update_last_login(
        self,
        user: User,
    ) -> None:
        user.last_login = utcnow()
        await self.db.flush()

    async def create_session(self, user_id: int) -> Session:
        return await self.session_repository.create(
            user_id=user_id,
            expires_at=(
                utcnow() + timedelta(
                    days=settings.jwt_refresh_token_lifetime_days
                )
            ).replace(microsecond=0),
        )

    async def get_sessions(self, user_id: int) -> list[Session]:
        return await self.session_repository.list_active(user_id)

    async def get_current_session(self, access_token: str) -> Session:
        payload = decode_access_token(access_token)
        user_id = int(payload["sub"])
        user = await self.user_repository.get_by_id(user_id)
        if user is None or not user.is_active:
            raise HTTPException(status_code=401, detail="Invalid or inactive user")

        session = await self.session_repository.get_active(int(payload["sid"]), user_id)
        if session is None:
            raise HTTPException(status_code=401, detail="Invalid or expired session")
        return session

    async def logout(
        self,
        user_id: int,
        session_id: int | None,
    ) -> None:
        async with commit_transaction(self.db):
            user = await self.user_repository.get_by_id(
                user_id,
                lock=True,
            )

            if user is None or not user.is_active:
                raise HTTPException(
                    status_code=401,
                    detail="Invalid or inactive user",
                )

            found = await self.session_repository.revoke(
                user_id,
                session_id,
            )

            if session_id is not None and not found:
                raise HTTPException(
                    status_code=404,
                    detail="Session not found",
                )