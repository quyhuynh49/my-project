from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator
from app.schemas.response import APIResponse

class PasswordRequest(BaseModel):
    password: str = Field(
        min_length=1,
        max_length=128,
        repr=False,
    )

    @field_validator("password")
    @classmethod
    def validate_bcrypt_input(cls, value: str) -> str:
        if len(value.encode("utf-8")) > 72 or "\x00" in value:
            raise ValueError("Invalid password: maximum 72 UTF-8 bytes, no NUL characters")
        return value


class RegisterRequest(PasswordRequest):
    email: EmailStr

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if len(value) < 8:
            raise ValueError("Password must contain at least 8 characters")

        if not value.strip():
            raise ValueError("Password cannot contain only whitespace")

        return value


class LoginRequest(PasswordRequest):
    email: EmailStr
 
class LogoutRequest(BaseModel):
    session_id: int | None = Field(
        default=None,
        gt=0,
        le=9223372036854775807,
    )
    all: bool = False

    @model_validator(mode="after")
    def validate_target(self):
        if self.all and self.session_id is not None:
            raise ValueError("Choose session_id or all, not both")
        return self


class SessionData(BaseModel):
    id: int
    created_at: datetime
    expires_at: datetime
    revoked_at: datetime | None
    status: Literal["active", "expired", "revoked"]
    is_current: bool


class RefreshTokenRequest(BaseModel):
    refresh_token: str = Field(min_length=1, max_length=4096, repr=False)


class TokenData(BaseModel):
    access_token: str
    refresh_token: str
    type: Literal["Bearer"] = "Bearer"
    expires_in: int = Field(ge=0)
    

class UserInfo(BaseModel):
    id: int
    email: EmailStr
    first_name: str | None = None
    last_name: str | None = None
    image_url: str | None = None
    is_active: bool
    is_superuser: bool
    last_login: datetime | None = None

    class Config:
        from_attributes = True

class ProfileData(BaseModel):
    account: UserInfo

TokenResponse = APIResponse[TokenData]
AuthInfoResponse = APIResponse[ProfileData]