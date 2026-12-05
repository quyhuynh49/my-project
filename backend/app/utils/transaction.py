from contextlib import asynccontextmanager

from collections.abc import AsyncIterator
from sqlalchemy.ext.asyncio import AsyncSession

@asynccontextmanager
async def commit_transaction(
    db: AsyncSession,
) -> AsyncIterator[None]:
    try:
        yield
        await db.commit()

    except Exception:
        await db.rollback()
        raise