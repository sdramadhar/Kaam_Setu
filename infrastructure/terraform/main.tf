# ========================================================
# Kaam Setu (काम सेतु) — Production Cloud Infrastructure
# Terraform Infrastructure as Code (GCP asia-south1 / Mumbai)
# ========================================================

terraform {
  required_version = ">= 1.6.0"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.15.0"
    }
  }
}

provider "google" {
  project = var.gcp_project_id
  region  = var.gcp_region
}

variable "gcp_project_id" {
  type        = string
  description = "GCP Project ID for Kaam Setu platform"
  default     = "kaamsetu-production"
}

variable "gcp_region" {
  type        = string
  description = "Primary Cloud Region (Mumbai, India)"
  default     = "asia-south1"
}

variable "environment" {
  type        = string
  description = "Target deployment environment (staging/production)"
  default     = "production"
}

# 1. Dedicated VPC Network for Kaam Setu
resource "google_compute_network" "kaamsetu_vpc" {
  name                    = "kaamsetu-vpc-${var.environment}"
  auto_create_subnetworks = false
}

resource "google_compute_subnetwork" "kaamsetu_subnet" {
  name          = "kaamsetu-subnet-${var.environment}"
  ip_cidr_range = "10.0.0.0/20"
  region        = var.gcp_region
  network       = google_compute_network.kaamsetu_vpc.id
}

# 2. Managed PostgreSQL 16 with PostGIS extension support
resource "google_sql_database_instance" "kaamsetu_postgres" {
  name             = "kaamsetu-pg-${var.environment}"
  database_version = "POSTGRES_16"
  region           = var.gcp_region

  settings {
    tier = "db-custom-2-7680"
    ip_configuration {
      ipv4_enabled    = false
      private_network = google_compute_network.kaamsetu_vpc.id
    }
    backup_configuration {
      enabled                        = true
      point_in_time_recovery_enabled = true
      start_time                     = "03:00"
    }
  }
}

# 3. Managed Redis 7.2 Cache & Rate Limiting
resource "google_redis_instance" "kaamsetu_redis" {
  name               = "kaamsetu-redis-${var.environment}"
  tier               = "BASIC"
  memory_size_gb     = 1
  region             = var.gcp_region
  authorized_network = google_compute_network.kaamsetu_vpc.id
  redis_version      = "REDIS_7_2"
}

# 4. Cloud Storage Bucket for Encrypted Backups
resource "google_storage_bucket" "kaamsetu_backups" {
  name          = "kaamsetu-backups-${var.environment}-asia-south1"
  location      = "ASIA-SOUTH1"
  force_destroy = false

  uniform_bucket_level_access = true

  versioning {
    enabled = true
  }

  lifecycle_rule {
    action {
      type = "Delete"
    }
    condition {
      age = 90
    }
  }
}

output "database_private_ip" {
  value       = google_sql_database_instance.kaamsetu_postgres.private_ip_address
  description = "Private IP of PostgreSQL database instance"
}

output "redis_host" {
  value       = google_redis_instance.kaamsetu_redis.host
  description = "Private Host IP of Redis instance"
}
