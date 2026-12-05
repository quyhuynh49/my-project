from datetime import timedelta, datetime
from uuid import uuid4
from fastapi import HTTPException, status
from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.time import utcnow
from app.core.settings import settings

# PASSWORD ------------------------------------------------------------

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
)

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(
    plain_password: str,
    hashed_password: str,
) -> bool:
    return pwd_context.verify(
        plain_password,
        hashed_password,
    )

# TOKEN ------------------------------------------------------------

def create_access_token(
    subject: str,
    session_id: int,
    expires_at: datetime,
) -> str:
    expire = min(
        utcnow() + timedelta(minutes=settings.jwt_access_token_lifetime_minutes),
        expires_at,
    )

    payload = {
        "sub": subject,
        "sid": str(session_id),
        "token_type": "access",
        "exp": expire,
    }

    return jwt.encode(
        payload,
        settings.jwt_secret_key,
        algorithm="HS256",
    )

def create_refresh_token(
    subject: str,
    session_id: int,
    expires_at: datetime,
) -> str:

    payload = {
        "sub": subject,
        "sid": str(session_id),
        "token_type": "refresh",
        "jti": str(uuid4()),
        "exp": expires_at,
    }

    return jwt.encode(
        payload,
        settings.jwt_secret_key,
        algorithm="HS256",
    )



def decode_token_by_type(
    token: str,
    expected_token_type: str,
) -> dict:
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=["HS256"],
            options={"require_exp": True, "require_sub": True},
        )

        if payload.get("token_type") != expected_token_type:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type",
            )

        if expected_token_type == "refresh":
            jti = payload.get("jti")
            if not isinstance(jti, str) or not 1 <= len(jti) <= 255:
                raise HTTPException(status_code=401, detail="Invalid refresh token")

        for claim in ("sub", "sid"):
            value = payload.get(claim)
            if (
                not isinstance(value, str)
                or not 1 <= len(value) <= 19
                or not value.isascii()
                or not value.isdigit()
                or not 0 < int(value) <= 9223372036854775807
            ):
                raise HTTPException(status_code=401, detail="Invalid token identity")
        if type(payload["exp"]) is not int:
            raise HTTPException(status_code=401, detail="Invalid token expiry")
        return payload

    except (JWTError, TypeError, ValueError, OverflowError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )

def decode_access_token(token: str) -> dict:
    return decode_token_by_type(
        token=token,
        expected_token_type="access",
    )

def decode_refresh_token(token: str) -> dict:
    return decode_token_by_type(
        token=token,
        expected_token_type="refresh",
    )