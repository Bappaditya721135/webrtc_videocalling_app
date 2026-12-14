use axum::{
    Router, 
    routing::{ post, get }, 
    middleware
};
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
        .route(
            "/get-my-meetings",
            get(controller::get_my_meetings)
            .route_layer(middleware::from_fn(require_auth))
        )
        .route(
            "/{meeting_id}",
            get(controller::get_meeting_by_id)
            .delete(controller::delete_meeting_by_id)
            .route_layer(middleware::from_fn(require_auth))
        )
        
}