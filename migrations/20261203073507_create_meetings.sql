-- Add migration script here
CREATE TABLE meetings(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    meeting_description TEXT,
    meeting_start_time TIMESTAMPTZ NOT NULL,
    meeting_end_time TIMESTAMPTZ,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (meeting_end_time >= meeting_start_time)
);