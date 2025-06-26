# Cloud NAT configuration
resource "google_compute_router" "router" {
  for_each = toset(var.regions)
  
  name    = "${var.project_id}-router-${each.value}"
  region  = each.value
  network = var.network_name
  project = var.project_id

  bgp {
    asn = 64514
  }
}

resource "google_compute_router_nat" "nat" {
  for_each = toset(var.regions)
  
  name                               = "${var.project_id}-nat-${each.value}"
  router                            = "${var.project_id}-router-${each.value}"
  region                            = each.value
  nat_ip_allocate_option            = "AUTO_ONLY"
  project = var.project_id
  source_subnetwork_ip_ranges_to_nat = "ALL_SUBNETWORKS_ALL_IP_RANGES"

  log_config {
    enable = true
    filter = "ERRORS_ONLY"
  }

  depends_on = [ google_compute_router.router ]
} 