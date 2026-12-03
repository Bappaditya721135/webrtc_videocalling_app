use axum::{ extract::State, Extension, http::StatusCode, Json };
use sqlx::PgPool;
use crate::middleware::AuthUser;
use super::{ dto::UserProfile, service };

pub async fn get_me(
    Extension(auth): Extension<AuthUser>,
    State(pool): State<PgPool>
) -> Result<Json<UserProfile>, (StatusCode, &'static str)> {
    match service::get_user_by_id(&pool, auth.user_id).await {
        Ok(Some(user)) => Ok(Json(user)),
        Ok(None) => Err((
            StatusCode::NOT_FOUND,
            "User not found"
        )),
        Err(error) => {
            tracing::error!(
                error = ?error,
                "Failed to fetch user profile"
            );
            Err((
                StatusCode::INTERNAL_SERVER_ERROR,
                "Could not fetch user profile",
            ))
        }
    }
}