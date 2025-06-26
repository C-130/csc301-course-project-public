# Enable Google Cloud APIs for the project
resource "google_project_service" "enabled_apis" {
  for_each = toset(var.apis_to_enable)

  project = var.project_id
  service = each.value

  # Prevent the API from being disabled when the resource is destroyed
  disable_dependent_services = var.disable_dependent_services
  disable_on_destroy         = var.disable_on_destroy

  timeouts {
    create = var.timeout_create
    update = var.timeout_update
    delete = var.timeout_delete
  }
}

# # Optional: Enable billing for the project if billing account is provided
# resource "google_billing_project_info" "billing" {
#   count = var.billing_account != null ? 1 : 0

#   billing_account = var.billing_account
#   project_id      = var.project_id
# } 