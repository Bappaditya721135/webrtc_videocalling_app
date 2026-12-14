use sqlx::PgPool;
use super::{ 
    dto::{ CreateMeetingRequest, CreateMeetingResponse }
};
use uuid::Uuid;

// CREATE NEW MEETINGS 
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


// GET MY MEETING LIST 
pub async fn get_my_meetings(
    pool: &PgPool,
    user_id: Uuid
) -> Result<Vec<CreateMeetingResponse>, sqlx::Error> {
    sqlx::query_as::<_,CreateMeetingResponse>(
        r#"
        SELECT 
            id, 
            title, 
            meeting_description,
            meeting_start_time, 
            meeting_end_time, 
            created_by, 
            created_at 
        FROM meetings 
        WHERE created_by = $1
        ORDER BY created_at DESC, id DESC
        "#
    )
    .bind(user_id)
    .fetch_all(pool)
    .await
}


// GET MEETING BY ID 
pub async fn get_meeting_by_id(
    pool: &PgPool,
    meeting_id: Uuid,
    user_id: Uuid,
) -> Result<Option<CreateMeetingResponse>, sqlx::Error> {
    sqlx::query_as::<_,CreateMeetingResponse> (
        r#"
        SELECT 
            id,
            title,
            meeting_description,
            meeting_start_time,
            meeting_end_time,
            created_by,
            created_at
        FROM meetings
        WHERE id = $1 AND created_by = $2
        "#
    )
    .bind(meeting_id)
    .bind(user_id)
    .fetch_optional(pool)
    .await
}


// DELETE MEETING BY ID 
pub async fn delete_meeting_by_id(
    pool: &PgPool,
    meeting_id: Uuid,
    user_id: Uuid
) -> Result<Option<CreateMeetingResponse>, sqlx::Error>{
    sqlx::query_as::<_, CreateMeetingResponse> (
        r#"
        DELETE FROM meetings
        WHERE id = $1 AND created_by = $2
        RETURNING id, title, meeting_description,
        meeting_start_time, meeting_end_time,
        created_by, created_at
        "#
    )
    .bind(meeting_id)
    .bind(user_id)
    .fetch_optional(pool)
    .await
}