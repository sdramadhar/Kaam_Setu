# ========================================================
# Kaam Setu (काम सेतु) — Environment Configuration Matrix
# ========================================================

# The application strictly separates configuration by deployment environment.
# Under no circumstances should real production keys be used in staging or local environments.

# --------------------------------------------------------
# LOCAL SANDBOX (.env.local)
# --------------------------------------------------------
NODE_ENV=development
PORT=4000
DATABASE_URL="postgresql://shramsetu_user:shramsetu_pass@localhost:5432/shramsetu_db?schema=public"
REDIS_URL="redis://localhost:6379"
AI_ENGINE_URL="http://localhost:8000"
JWT_SECRET="local_dev_only_insecure_jwt_secret_token_12345"
ALLOW_ANONYMOUS_SANDBOX=true
ENABLE_LIVE_PAYMENTS=false
SMS_SANDBOX_MODE=true

# --------------------------------------------------------
# STAGING ENVIRONMENT (GCP Cloud Run / Local Staging Compose)
# --------------------------------------------------------
# Managed through Google Secret Manager in Cloud Run
# or passed via docker-compose.staging.yml
NODE_ENV=staging
PORT=4000
DATABASE_URL="postgresql://shramsetu_user:shramsetu_pass@postgres:5432/shramsetu_db?schema=public"
REDIS_URL="redis://:staging_redis_secret@redis:6379"
AI_ENGINE_URL="http://ai-engine:8000"
JWT_SECRET="staging_super_secure_jwt_secret_token_at_least_32_chars_long"
ALLOW_ANONYMOUS_SANDBOX=true
ENABLE_LIVE_PAYMENTS=false
SMS_SANDBOX_MODE=true
CORS_ORIGIN="https://staging.kaamsetu.in,http://localhost:3000"

# --------------------------------------------------------
# PRODUCTION ENVIRONMENT (Requires Founder Authorization)
# --------------------------------------------------------
# Injected via Cloud Secret Manager (Role: roles/secretmanager.secretAccessor)
# NODE_ENV=production
# DATABASE_URL=projects/123456/secrets/kaamsetu-prod-db-url/versions/latest
# REDIS_URL=projects/123456/secrets/kaamsetu-prod-redis-url/versions/latest
# JWT_SECRET=projects/123456/secrets/kaamsetu-prod-jwt-secret/versions/latest
# ENABLE_LIVE_PAYMENTS=false  # Must remain false until official banking clearance
# SMS_SANDBOX_MODE=false
