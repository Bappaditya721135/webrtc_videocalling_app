use axum::{
    extract::Request,
    http::{header, StatusCode},
    middleware::Next,
    response::{Response, IntoResponse},
    Extension
};

use jsonwebtoken::{ decode, Algorithm, DecodingKey, Validation };
use crate::features::auth::service::Claims;
use uuid::Uuid;


#[derive(Debug, Clone)]
pub struct AuthUser {
    pub user_id: Uuid,
}


fn unauthorized() -> Response {
    (
        StatusCode::UNAUTHORIZED,
        [(header::WWW_AUTHENTICATE, "Bearer")],
        "Missing or invalid access token"
    ).into_response()
}


pub async fn require_auth (
    Extension(key): Extension<DecodingKey>,
    mut request: Request,
    next: Next,
) -> Result<Response, Response> {
    let authorization = request
                        .headers()
                        .get(header::AUTHORIZATION)
                        .and_then(|value| value.to_str().ok())
                        .ok_or_else(unauthorized)?;
    
    let (scheme, token) = authorization
                          .split_once(' ')
                          .ok_or_else(unauthorized)?;
    
    let token = token.trim();

    if !scheme.eq_ignore_ascii_case("Bearer")
        || token.is_empty()
        || token.chars().any(char::is_whitespace)
    {
        return Err(unauthorized());
    }

    // SET VALIDATION RULES 
    let mut validation = Validation::new(Algorithm::HS256);
    validation.leeway = 0;
    validation.set_required_spec_claims(&["exp", "sub"]);


    let token_data = decode::<Claims>(token, &key, &validation)
                     .map_err(|_| unauthorized())?;

    if token_data.claims.token_type != "access" {
        return Err(unauthorized());
    }

    
    let user_id = Uuid::parse_str(&token_data.claims.sub)
                    .map_err(|_| unauthorized())?;
    request.extensions_mut().insert(AuthUser { user_id });


    Ok(next.run(request).await)
}
