locals {
  vpc = var.cloud_sql_vpc_name != null ? var.cloud_sql_vpc_name : "default"
}

module "postgresql-db" {
  count = var.create_db ? 1 : 0

  source  = "terraform-google-modules/sql-db/google//modules/postgresql"
  version = "~> 25.2"

  name              = var.db_name
  database_version  = var.db_version
  project_id        = var.project_id
  availability_type = var.availability_type
  region            = var.region
  zone              = var.zone
  tier              = var.tier
  edition           = var.edition

  additional_databases = var.additional_databases

  deletion_protection = var.deletion_protection
  ip_configuration = {
    authorized_networks = var.authorized_networks
    ipv4_enabled        = var.ipv4_enabled
    private_network     = null
    ssl_mode            = "ALLOW_UNENCRYPTED_AND_ENCRYPTED"
    require_ssl         = var.require_ssl
  }

  disk_autoresize = var.disk_autoresize
  disk_size       = var.disk_size
  disk_type       = var.disk_type

  user_name = var.db_user

  maintenance_window_day          = var.maintenance_window_day
  maintenance_window_hour         = var.maintenance_window_hour
  maintenance_window_update_track = var.maintenance_window_update_track

  backup_configuration = {
    enabled                        = var.backup_enabled
    start_time                     = var.backup_start_time
    location                       = var.backup_location
    point_in_time_recovery_enabled = var.point_in_time_recovery_enabled
    transaction_log_retention_days = var.transaction_log_retention_days
  }

  insights_config = {
    query_insights_enabled  = var.query_insights_enabled
    record_client_address   = var.record_client_address
    record_application_tags = var.record_application_tags
  }

  database_flags = var.database_flags
}

resource "google_secret_manager_secret" "db_password_secret" {
  project = var.project_id
  secret_id = "cloud-sql-password-${var.db_name}"

  replication {
    auto {}
  }

  depends_on = [
    module.postgresql-db,
  ]
}

resource "google_secret_manager_secret_version" "db_password_secret_version" {
  secret      = google_secret_manager_secret.db_password_secret.id
  secret_data = module.postgresql-db[0].generated_user_password
}