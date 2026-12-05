
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.models import RefreshToken
from app.core.time import utcnow


class RefreshTokenRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(
        self,
        user_id: int,
        session_id: int,
        jti: str,
        expires_at: datetime,
    ) -> RefreshToken:
        refresh_token = RefreshToken(
            user_id=user_id,
            session_id=session_id,
            jti=jti,
            expires_at=expires_at,
        )

        self.db.add(refresh_token)
        await self.db.flush()

        return refresh_token

    async def get_active_by_jti(
        self,
        jti: str,
        lock: bool = False,
    ) -> RefreshToken | None:
        stmt = (
            select(RefreshToken)
            .where(
                RefreshToken.jti == jti,
                RefreshToken.revoked_at.is_(None),
            )
        )

        if lock:
            stmt = stmt.with_for_update().execution_options(populate_existing=True)

        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def revoke(
        self,
        refresh_token: RefreshToken,
    ) -> RefreshToken:
        refresh_token.revoked_at = utcnow()

        await self.db.flush()

        return refresh_token