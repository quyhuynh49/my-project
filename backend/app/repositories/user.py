from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.models import User


class UserRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(
        self,
        user_id: int,
        lock: bool = False,
    ) -> User | None:
        stmt = select(User).where(User.id == user_id)

        if lock:
            stmt = stmt.with_for_update().execution_options(
                populate_existing=True
            )

        result = await self.db.execute(stmt)

        return result.scalar_one_or_none()

    async def get_by_email(
        self,
        email: str,
        lock: bool = False,
    ) -> User | None:
        stmt = select(User).where(User.email == email)

        if lock:
            stmt = stmt.with_for_update().execution_options(
                populate_existing=True
            )

        result = await self.db.execute(stmt)

        return result.scalar_one_or_none()

    async def create(self, user: User) -> User:
        self.db.add(user)

        await self.db.flush()
        await self.db.refresh(user)

        return user

    async def update(
        self,
        user: User,
        data: dict[str, Any],
    ) -> User:
        for field, value in data.items():
            setattr(user, field, value)

        await self.db.flush()

        return user