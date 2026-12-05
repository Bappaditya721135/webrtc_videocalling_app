use axum::{Extension, extract::State, Json, http::StatusCode};
use sqlx::PgPool;
use super::{
    dto::{CreateMeetingRequest, CreateMeetingResponse},
    service
};
use crate::middleware::AuthUser;

pub async fn create_meeting(
    Extension(auth): Extension<AuthUser>,
    State(pool): State<PgPool>,
    Json(payload): Json<CreateMeetingRequest>
) -> Result<(StatusCode, Json<CreateMeetingResponse>), (StatusCode, &'static str)> {


    if payload.title.trim().is_empty() {
        return Err((
            StatusCode::BAD_REQUEST,
            "body must contain title"
        ));
    }

    if let Some(end_time) = payload.meeting_end_time {
        if end_time < payload.meeting_start_time {
            return Err((
                StatusCode::BAD_REQUEST,
                "meeting end time can not be before start time"
            ));
        }
    };

    match service::create_meeting(
        &pool,
        payload,
        auth.user_id
    ).await {
        Ok(meeting) => Ok((
                StatusCode::CREATED,
                Json(meeting)
            )),
        Err(error) => {
            tracing::error!(
                error = ?error,
                "Failed to create meeting"
            );
          Err((
            StatusCode::INTERNAL_SERVER_ERROR,
            "Failed to create meeting"
        ))
        }
    }
    
}