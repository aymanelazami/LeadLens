"""
LeadLens — Note Schemas.
"""

import uuid
from datetime import datetime
from pydantic import BaseModel


class NoteResponse(BaseModel):
    id: uuid.UUID
    lead_id: uuid.UUID
    user_id: uuid.UUID
    content: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CreateNoteRequest(BaseModel):
    content: str
