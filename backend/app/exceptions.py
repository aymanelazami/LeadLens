"""
LeadLens — Custom Exception Classes.
"""

from fastapi import HTTPException, status


class LeadLensException(Exception):
    """Base exception for LeadLens application."""

    def __init__(self, message: str = "An internal error occurred"):
        self.message = message
        super().__init__(self.message)


class AuthenticationError(LeadLensException):
    """Raised when authentication fails."""

    def __init__(self, message: str = "Authentication failed"):
        super().__init__(message)


class AuthorizationError(LeadLensException):
    """Raised when user lacks permission."""

    def __init__(self, message: str = "Insufficient permissions"):
        super().__init__(message)


class NotFoundError(LeadLensException):
    """Raised when a resource is not found."""

    def __init__(self, resource: str = "Resource", identifier: str = ""):
        message = f"{resource} not found"
        if identifier:
            message = f"{resource} '{identifier}' not found"
        super().__init__(message)


class DuplicateError(LeadLensException):
    """Raised when a duplicate resource is detected."""

    def __init__(self, resource: str = "Resource", field: str = ""):
        message = f"{resource} already exists"
        if field:
            message = f"{resource} with this {field} already exists"
        super().__init__(message)


class RateLimitError(LeadLensException):
    """Raised when rate limit is exceeded."""

    def __init__(self, message: str = "Rate limit exceeded. Please try again later."):
        super().__init__(message)


class InstagramError(LeadLensException):
    """Raised when Instagram API operations fail."""

    def __init__(self, message: str = "Instagram operation failed"):
        super().__init__(message)


class ExternalAPIError(LeadLensException):
    """Raised when an external API call fails."""

    def __init__(self, api_name: str, message: str = ""):
        full_message = f"External API error ({api_name})"
        if message:
            full_message = f"{full_message}: {message}"
        super().__init__(full_message)


# --- HTTP Exception shortcuts ---

def http_400(detail: str = "Bad request") -> HTTPException:
    return HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=detail)


def http_401(detail: str = "Not authenticated") -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def http_403(detail: str = "Forbidden") -> HTTPException:
    return HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=detail)


def http_404(detail: str = "Not found") -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=detail)


def http_409(detail: str = "Conflict") -> HTTPException:
    return HTTPException(status_code=status.HTTP_409_CONFLICT, detail=detail)


def http_429(detail: str = "Too many requests") -> HTTPException:
    return HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=detail)
