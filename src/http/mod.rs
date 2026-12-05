use axum::{routing::get, Router};
use crate::features::{auth, user, meeting};
use sqlx::PgPool;


pub fn router(pool: PgPool) -> Router {
    Router::new()
        .route("/health", get(health))
        .nest("/api/v1/auth", auth::routes::router())
        .nest("/api/v1/user", user::routes::router())
        .nest("/api/v1/meeting", meeting::routes::router())
        .with_state(pool)

}



async fn health() -> &'static str {
    "health checkup success"
}