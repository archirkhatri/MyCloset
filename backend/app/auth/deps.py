import uuid
import base64
import requests
from functools import lru_cache

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError

from app.core.config import settings


reusable_oauth2 = HTTPBearer()


@lru_cache(maxsize=1)
def _get_jwks() -> dict:
    """
    Fetch Supabase public JWKS keys.
    """
    supabase_url = settings.SUPABASE_URL.rstrip("/")
    url = f"{supabase_url}/auth/v1/.well-known/jwks.json"

    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        return response.json()
    except Exception as e:
        raise RuntimeError(
            f"Could not fetch JWKS from Supabase: {e}"
        )


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(reusable_oauth2),
) -> uuid.UUID:

    token = credentials.credentials

    # Try Supabase JWKS verification first
    try:
        jwks = _get_jwks()

        payload = jwt.decode(
            token,
            jwks,
            algorithms=["ES256", "HS256"],
            audience="authenticated",
            options={"verify_at_hash": False},
        )

        return _extract_user_id(payload)

    except (JWTError, RuntimeError):
        pass

    # Fallback to HS256 using Supabase JWT secret
    secret = settings.SUPABASE_JWT_SECRET

    secrets_to_try = [secret]

    try:
        decoded = base64.b64decode(secret)
        secrets_to_try.append(decoded.decode("latin-1"))
    except Exception:
        pass

    for secret_value in secrets_to_try:
        try:
            payload = jwt.decode(
                token,
                secret_value,
                algorithms=["HS256"],
                audience="authenticated",
            )

            return _extract_user_id(payload)

        except JWTError:
            continue

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token. Please sign in again.",
    )


def _extract_user_id(payload: dict) -> uuid.UUID:

    user_id_str = payload.get("sub")

    if not user_id_str:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token missing subject claim.",
        )

    try:
        return uuid.UUID(user_id_str)

    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid user identifier in token.",
        )