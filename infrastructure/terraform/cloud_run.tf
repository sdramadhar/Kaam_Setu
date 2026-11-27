# ========================================================
# Kaam Setu (काम सेतु) — Cloud Run Services Configuration
# Terraform Definitions for Serverless Web, API, and AI Engine
# ========================================================

# 1. API Gateway Cloud Run Service
resource "google_cloud_run_v2_service" "api_service" {
  name     = "kaamsetu-api-${var.environment}"
  location = var.gcp_region
  ingress  = "INGRESS_TRAFFIC_ALL"

  template {
    scaling {
      min_instance_count = var.environment == "production" ? 2 : 0
      max_instance_count = var.environment == "production" ? 15 : 3
    }

    containers {
      image = "gcr.io/${var.gcp_project_id}/api:${var.environment}"

      resources {
        limits = {
          cpu    = "1000m"
          memory = "1024Mi"
        }
      }

      env {
        name  = "NODE_ENV"
        value = var.environment
      }
      env {
        name  = "PORT"
        value = "4000"
      }
      env {
        name = "DATABASE_URL"
        value_source {
          secret_key_ref {
            secret  = "kaamsetu-database-url"
            version = "latest"
          }
        }
      }
      env {
        name = "JWT_SECRET"
        value_source {
          secret_key_ref {
            secret  = "kaamsetu-jwt-secret"
            version = "latest"
          }
        }
      }

      startup_probe {
        http_get {
          path = "/health"
          port = 4000
        }
        initial_delay_seconds = 5
        period_seconds        = 10
        failure_threshold     = 3
      }

      liveness_probe {
        http_get {
          path = "/health"
          port = 4000
        }
        period_seconds    = 15
        failure_threshold = 3
      }
    }
  }

  traffic {
    type    = "TRAFFIC_TARGET_ALLOCATION_TYPE_LATEST"
    percent = 100
  }
}

# 2. Next.js Web Frontend Cloud Run Service
resource "google_cloud_run_v2_service" "web_service" {
  name     = "kaamsetu-web-${var.environment}"
  location = var.gcp_region
  ingress  = "INGRESS_TRAFFIC_ALL"

  template {
    scaling {
      min_instance_count = var.environment == "production" ? 1 : 0
      max_instance_count = var.environment == "production" ? 10 : 2
    }

    containers {
      image = "gcr.io/${var.gcp_project_id}/web:${var.environment}"

      resources {
        limits = {
          cpu    = "1000m"
          memory = "1024Mi"
        }
      }

      env {
        name  = "NODE_ENV"
        value = var.environment
      }
      env {
        name  = "PORT"
        value = "3000"
      }

      liveness_probe {
        http_get {
          path = "/"
          port = 3000
        }
        period_seconds    = 20
        failure_threshold = 3
      }
    }
  }

  traffic {
    type    = "TRAFFIC_TARGET_ALLOCATION_TYPE_LATEST"
    percent = 100
  }
}

# 3. AI Matching Engine Cloud Run Service
resource "google_cloud_run_v2_service" "ai_engine_service" {
  name     = "kaamsetu-ai-${var.environment}"
  location = var.gcp_region
  ingress  = "INGRESS_TRAFFIC_INTERNAL_ONLY"

  template {
    scaling {
      min_instance_count = 0
      max_instance_count = var.environment == "production" ? 5 : 2
    }

    containers {
      image = "gcr.io/${var.gcp_project_id}/ai-engine:${var.environment}"

      resources {
        limits = {
          cpu    = "1000m"
          memory = "2048Mi"
        }
      }

      env {
        name  = "PORT"
        value = "8000"
      }
      env {
        name  = "ENVIRONMENT"
        value = var.environment
      }

      liveness_probe {
        http_get {
          path = "/health"
          port = 8000
        }
        period_seconds    = 20
        failure_threshold = 3
      }
    }
  }
}
