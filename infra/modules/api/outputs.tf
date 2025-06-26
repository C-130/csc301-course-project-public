output "enabled_apis" {
  description = "List of APIs that have been enabled"
  value       = var.apis_to_enable
}

output "project_id" {
  description = "The project ID where APIs were enabled"
  value       = var.project_id
}

output "api_resources" {
  description = "Map of enabled API resources"
  value       = google_project_service.enabled_apis
}

output "billing_enabled" {
  description = "Whether billing was configured for the project"
  value       = var.billing_account != null
} 