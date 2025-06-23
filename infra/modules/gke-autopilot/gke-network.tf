data "google_compute_network" "gke_network" {
  name = var.network
  project = var.project_id
}

data "google_compute_subnetwork" "gke_subnetwork" {
  name = var.subnetwork
  region = var.region
  project = var.project_id 
}