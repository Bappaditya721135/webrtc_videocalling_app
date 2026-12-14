use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use sqlx::FromRow;

#[derive(Debug, Deserialize)]
pub struct CreateMeetingRequest {
    pub title: String,
    pub meeting_description: Option<String>,
    pub meeting_start_time: DateTime<Utc>,
    pub meeting_end_time: Option<DateTime<Utc>> 
}


#[derive(Debug, Serialize, FromRow)]
pub struct CreateMeetingResponse {
    pub id: Uuid,
    pub title: String,
    pub meeting_description: Option<String>,
    pub meeting_start_time: DateTime<Utc>,
    pub meeting_end_time: Option<DateTime<Utc>>,
    pub created_by: Uuid,
    pub created_at: DateTime<Utc>
}


#[derive(Debug, Serialize)]
pub struct DeleteMeetingResponse {
    pub message: String,
    pub meeting: CreateMeetingResponse
}