# GKE Autopilot Cluster using official Google Terraform module
locals {
  ip_range_pods = ""
  ip_range_services = ""
}

module "gke_autopilot" {
  count = var.create_cluster ? 1 : 0

  source  = "terraform-google-modules/kubernetes-engine/google//modules/beta-autopilot-private-cluster"
  version = "~> 37.0"

  # Project and location
  project_id                             = var.project_id
  name                                   = var.cluster_name
  regional                               = var.regional
  region                                 = var.region
  zones                                  = var.zones

  network                                = data.google_compute_network.gke_network.name
  subnetwork                             = data.google_compute_subnetwork.gke_subnetwork.name
  ip_range_pods                          = local.ip_range_pods
  ip_range_services                      = local.ip_range_services
  dns_allow_external_traffic = var.dns_allow_external_traffic

  master_ipv4_cidr_block = cidrsubnet(var.gke_ipv4_control_network_cidr_base, var.gke_ipv4_control_network_cidr_newbit, var.gke_ipv4_control_network_cidr_index)
  master_authorized_networks = var.master_authorized_networks

  release_channel                        = var.release_channel

  fleet_project = var.fleet_project

  enable_vertical_pod_autoscaling        = true
  enable_private_endpoint                = false
  enable_private_nodes                   = true

  node_pools_cgroup_mode                 = "CGROUP_MODE_V2"
  deletion_protection                    = var.deletion_protection
  insecure_kubelet_readonly_port_enabled = false
} 