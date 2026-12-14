use argon2::{
    password_hash::{rand_core::OsRng, PasswordHasher, SaltString},
    Argon2,
    PasswordVerifier,
    PasswordHash,
};
use jsonwebtoken::{
    decode, encode, get_current_timestamp, Algorithm, DecodingKey, EncodingKey, Header,
    Validation,
};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use tracing::info;

use sqlx::PgPool;
use super::dto::{SignupRequest, UserResponse, SignInRequest};

#[derive(Debug)]
#[derive(sqlx::FromRow)]
struct UserWithPassword {
    id: uuid::Uuid,
    name: String,
    email: String,
    password_hash: String,
    profile_pic: Option<String>,
}

#[derive(Debug)]
pub enum AuthError {
    EmailAlreadyExists,
    InvalidCredentials,
    PasswordHash,
    Database(sqlx::Error),
}


pub const ACCESS_TOKEN_TTL: u64 = 15 * 60;
pub const REFRESH_TOKEN_TTL: u64 = 7 * 24 * 60 * 60;

#[derive(Serialize, Deserialize)]
pub struct Claims {
    pub sub: String,
    pub iat: u64,
    pub exp: u64,
    pub token_type: String,
}


fn generate_token(
    user_id: Uuid,
    key: &EncodingKey,
    token_type: &str,
    ttl: u64,
) -> Result<String, jsonwebtoken::errors::Error> {
    let now = get_current_timestamp();

    let claims = Claims {
        sub: user_id.to_string(),
        iat: now,
        exp: now + ttl,
        token_type: token_type.to_string(),
    };
    encode(
        &Header::new(Algorithm::HS256),
        &claims,
        key,
    )
}

pub fn generate_access_token(user_id: Uuid, key: &EncodingKey) -> Result<String, jsonwebtoken::errors::Error> {
    generate_token(user_id, key, "access", ACCESS_TOKEN_TTL)
}

pub fn generate_refresh_token(user_id: Uuid, key: &EncodingKey) -> Result<String, jsonwebtoken::errors::Error> {
    generate_token(user_id, key, "refresh", REFRESH_TOKEN_TTL)
}

pub fn verify_refresh_token(token: &str, key: &DecodingKey) -> Option<Uuid> {
    let mut validation = Validation::new(Algorithm::HS256);
    validation.leeway = 0;
    validation.set_required_spec_claims(&["exp", "sub"]);

    let claims = decode::<Claims>(token, key, &validation).ok()?.claims;
    if claims.token_type != "refresh" {
        return None;
    }

    Uuid::parse_str(&claims.sub).ok()
}


pub async fn create_user(pool: &PgPool, input: SignupRequest) -> Result<Option<UserResponse>, AuthError> {
    let salt = SaltString::generate(&mut OsRng);

    let password_hash = Argon2::default()
        .hash_password(input.password.as_bytes(), &salt)
        .map_err(|_| AuthError::PasswordHash)?
        .to_string();


    let user = sqlx::query_as::<_,UserResponse>(
        r#"
        INSERT INTO Users (name, email, password_hash, profile_pic)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (email) DO NOTHING
        RETURNING id, name, email, profile_pic
        "#
    )
    .bind(&input.name)
    .bind(&input.email)
    .bind(&password_hash)
    .bind(&input.profile_pic)
    .fetch_optional(pool)
    .await
    .map_err(AuthError::Database)?;

    Ok(user)
}


pub async fn sign_in_user(pool: &PgPool, input: SignInRequest) -> Result<Option<UserResponse>, AuthError> {

    let user = sqlx::query_as::<_, UserWithPassword>(
        r#"
        SELECT id, name, email, password_hash, profile_pic FROM users WHERE email = $1
        "#
    )
    .bind(&input.email)
    .fetch_optional(pool)
    .await
    .map_err(AuthError::Database)?;

    println!("user: {:?}", user);

    let Some(user) = user else {
        return Ok(None);
    };

    let parsed_hash = PasswordHash::new(&user.password_hash)
        .map_err(|_| AuthError::PasswordHash)?;

    if Argon2::default()
        .verify_password(input.password.as_bytes(), &parsed_hash)
        .is_err() 
    {
        return Ok(None);
    }

    Ok(Some(UserResponse {
        id: user.id,
        name: user.name,
        email: user.email,
        profile_pic: user.profile_pic,
    }))

}
