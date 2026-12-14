use axum::{Extension, extract::{State, Path}, Json, http::StatusCode};
use sqlx::PgPool;
use super::{
    dto::{CreateMeetingRequest, CreateMeetingResponse, DeleteMeetingResponse},
    service
};
use uuid::Uuid;
use crate::middleware::AuthUser;


// CREATE MEETING 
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


// GET MEETING LIST 
pub async fn get_my_meetings(
    Extension(auth): Extension<AuthUser>,
    State(pool): State<PgPool>
) -> Result<Json<Vec<CreateMeetingResponse>>,(StatusCode, &'static str)> {
 match service::get_my_meetings(
    &pool,
    auth.user_id
 ).await {
    Ok(meetings) => Ok(Json(meetings)),
    Err(error) => {
        tracing::error!(
            error = ?error,
            "Failed to fetch meetings"
        );
        Err((
            StatusCode::INTERNAL_SERVER_ERROR,
            "Failed to fetch meetings"
        ))
    }
 }   
}



// GET MEETING BY ID 
pub async fn get_meeting_by_id(
    Extension(auth): Extension<AuthUser>,
    State(pool): State<PgPool>,
    Path(meeting_id): Path<Uuid>
) -> Result<Json<CreateMeetingResponse>,(StatusCode, &'static str)>{
    match service::get_meeting_by_id(
        &pool,
        meeting_id,
        auth.user_id
    ).await {
        Ok(Some(meeting)) => Ok(Json(meeting)),
        Ok(None) => {
            Err((
                StatusCode::NOT_FOUND,
                "Meeting not found"
            ))
        },
        Err(error) => {
            tracing::error!(
                error = ?error,
                "Failed to fetch meeting"
            );
            Err((
                StatusCode::INTERNAL_SERVER_ERROR,
                "Failed to fetch meeting"
            ))
        }
    }
}


// DELETE MEETING BY ID 
pub async fn delete_meeting_by_id(
    Extension(auth): Extension<AuthUser>,
    State(pool): State<PgPool>,
    Path(meeting_id): Path<Uuid>
) -> Result<Json<DeleteMeetingResponse>, (StatusCode, &'static str)> {
    match service::delete_meeting_by_id(
        &pool,
        meeting_id,
        auth.user_id
    ).await {
        Ok(Some(meeting)) => Ok(Json(DeleteMeetingResponse {
            message: "Meeting deleted successfully".to_string(),
            meeting: meeting
        })),
        Ok(None) => Err((StatusCode::NOT_FOUND, "meeting not found")),
        Err(error) => {
            tracing::error!(error = ?error, "Failed to delete meeting");
            Err((StatusCode::INTERNAL_SERVER_ERROR, "Failed to delete meeting"))
        }
    }
}