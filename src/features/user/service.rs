use sqlx::PgPool;
use super::dto::UserProfile;
use uuid::Uuid;

pub async fn get_user_by_id(
    pool: &PgPool,
    user_id: Uuid
) -> Result<Option<UserProfile>, sqlx::Error>{
    sqlx::query_as::<_,UserProfile>(
        r#"
        SELECT id, name, email, profile_pic
        FROM users
        WHERE id=$1
        "#
    )
    .bind(user_id)
    .fetch_optional(pool)
    .await
}