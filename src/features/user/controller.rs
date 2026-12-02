use axum::{ extract::State, Extension };
use sqlx::PgPool;
use crate::middleware::AuthUser;

pub async fn get_me(
    Extension(auth): Extension<AuthUser>,
    State(pool): State<PgPool>
) -> &'static str {
    println!("user id: {:?}", auth.user_id);
    "hello from me"
}