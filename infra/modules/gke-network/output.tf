output "gke-gateway-ip" {
  value = google_compute_global_address.gke-gateway.address
}