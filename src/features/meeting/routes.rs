use axum::{Router, routing::post, middleware};
use super::controller;
use sqlx::PgPool;
use crate::middleware::require_auth;

pub fn router() -> Router<PgPool> {
    Router::new()
        .route(
            "/create-new",
            post(controller::create_meeting)
            .route_layer(middleware::from_fn(require_auth))
        )
}