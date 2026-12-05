use sqlx::PgPool;
use super::{ 
    dto::{ CreateMeetingRequest, CreateMeetingResponse }
};
use uuid::Uuid;

pub async fn create_meeting(
    pool: &PgPool,
    payload: CreateMeetingRequest,
    user_id: Uuid
) -> Result<CreateMeetingResponse, sqlx::Error> {
    
    let meeting = sqlx::query_as::<_, CreateMeetingResponse>(
        r#"
        INSERT INTO meetings (
        title,
        meeting_description, 
        meeting_start_time, 
        meeting_end_time, 
        created_by
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, title, meeting_description, meeting_start_time, meeting_end_time, created_by, created_at

        "#
    )
    .bind(payload.title)
    .bind(payload.meeting_description)
    .bind(payload.meeting_start_time)
    .bind(payload.meeting_end_time)
    .bind(user_id)
    .fetch_one(pool)
    .await?;

    Ok(meeting)
}