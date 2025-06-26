resource "google_compute_global_address" "gke-gateway" {
  name   = "gke-gateway"
  project = var.project_id
}
