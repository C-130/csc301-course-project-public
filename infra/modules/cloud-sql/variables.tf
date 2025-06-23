variable "cloud_sql_vpc_name" {
  type        = string
  description = "The name of the VPC to deploy the cloud sql instance to"
}

variable "cloud_sql_instance_name" {
  type        = string
  description = "The name of the cloud sql instance"
}

variable "db_name" {
  type        = string
  description = "The name of the database"
}

variable "db_version" {
  type        = string
  description = "The version of the database"
  default     = "POSTGRES_15"
}

variable "edition" {
  type        = string
  description = "The edition of the database"
  default     = "ENTERPRISE"
}

variable "project_id" {
  type        = string
  description = "The ID of the project in which to create the Cloud SQL instance."
}

variable "region" {
  type        = string
  description = "The region to deploy the Cloud SQL instance."
}

variable "zone" {
  type        = string
  description = "The zone to deploy the Cloud SQL instance."
  default     = null
}

variable "tier" {
  type        = string
  description = "The machine type to use for the Cloud SQL instance."
}

variable "availability_type" {
  type        = string
  description = "The availability type to use for the Cloud SQL instance."
  default     = "ZONAL"
}

variable "deletion_protection" {
  type        = bool
  description = "Whether or not to enable deletion protection on the Cloud SQL instance."
  default     = true
}

variable "authorized_networks" {
  type = list(object({
    name  = string
    value = string
  }))
  description = "List of authorized networks (CIDR) that can connect to the instance."
  default     = []
}

variable "ipv4_enabled" {
  type        = bool
  description = "Whether or not to enable public (IPv4) address on the instance."
  default     = false
}

variable "require_ssl" {
  type        = bool
  description = "Whether or not SSL connections are required."
  default     = true
}

variable "disk_autoresize" {
  type        = bool
  description = "Configuration to increase storage size automatically."
  default     = true
}

variable "disk_size" {
  type        = number
  description = "The size of data disk, in GB."
  default     = 10
}

variable "disk_type" {
  type        = string
  description = "The type of data disk: PD_SSD or PD_HDD."
  default     = "PD_SSD"
}

variable "db_user" {
  type        = string
  description = "The name of the default user."
}

variable "maintenance_window_day" {
  type        = number
  description = "Day of week (1-7) for maintenance window."
  default     = 7
}

variable "maintenance_window_hour" {
  type        = number
  description = "Hour of day (0-23) for maintenance window."
  default     = 0
}

variable "maintenance_window_update_track" {
  type        = string
  description = "Update track for maintenance window (canary or stable)."
  default     = "stable"
}

variable "backup_enabled" {
  type        = bool
  description = "Whether or not to enable backup configuration."
  default     = true
}

variable "backup_start_time" {
  type        = string
  description = "Start time for daily backup, in HH:MM format."
  default     = "03:00"
}

variable "backup_location" {
  type        = string
  description = "Location for backup storage."
  default     = null
}

variable "point_in_time_recovery_enabled" {
  type        = bool
  description = "Whether point in time recovery is enabled."
  default     = false
}

variable "transaction_log_retention_days" {
  type        = number
  description = "Number of days to retain transaction logs for PITR."
  default     = null
}

variable "query_insights_enabled" {
  type        = bool
  description = "Whether to enable query insights."
  default     = false
}

variable "record_client_address" {
  type        = bool
  description = "Whether to record client address in query insights."
  default     = false
}

variable "record_application_tags" {
  type        = bool
  description = "Whether to record application tags in query insights."
  default     = false
}

variable "database_flags" {
  type = list(object({
    name  = string
    value = string
  }))
  description = "List of database flags to set on the instance."
  default     = []
}

variable "labels" {
  type        = map(string)
  description = "A set of key/value label pairs to assign to the instance."
  default     = {}
}

variable "create_db" {
  type        = bool
  description = "Whether to create the Cloud SQL instance."
  default     = true
}

variable "additional_databases" {
  type = list(object({
    name      = string
    charset   = string
    collation = string
  }))
  description = "List of additional databases to create."
  default     = []
}