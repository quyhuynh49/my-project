from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.models import Session, RefreshToken
from app.core.time import utcnow


class SessionRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, user_id: int, expires_at: datetime) -> Session:
        session = Session(user_id=user_id, expires_at=expires_at)
        self.db.add(session)
        await self.db.flush()
        return session

    async def get_active(self, session_id: int, user_id: int, lock: bool = False) -> Session | None:
        stmt = select(Session).where(
            Session.id == session_id,
            Session.user_id == user_id,
            Session.revoked_at.is_(None),
            Session.expires_at > utcnow(),
        )
        if lock:
            stmt = stmt.with_for_update().execution_options(populate_existing=True)
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def list_active(self, user_id: int) -> list[Session]:
        result = await self.db.scalars(select(Session).where(
            Session.user_id == user_id,
            Session.revoked_at.is_(None),
            Session.expires_at > utcnow(),
        ).order_by(Session.created_at.desc(), Session.id.desc()))
        return list(result)

    async def revoke(
        self,
        user_id: int,
        session_id: int | None = None,
    ) -> bool:
        # Lock sessions before refresh tokens, matching the refresh flow.
        stmt = select(Session.id).where(Session.user_id == user_id)
        if session_id is not None:
            stmt = stmt.where(Session.id == session_id)
        ids = list(await self.db.scalars(stmt.order_by(Session.id).with_for_update()))
        if not ids:
            return False
        now = utcnow()
        await self.db.execute(update(Session).where(
            Session.id.in_(ids), Session.revoked_at.is_(None),
        ).values(revoked_at=now))
        await self.db.execute(update(RefreshToken).where(
            RefreshToken.session_id.in_(ids), RefreshToken.revoked_at.is_(None),
        ).values(revoked_at=now))
        return True