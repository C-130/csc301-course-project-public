# output "cluster_name" {
#   description = "The name of the GKE cluster"
#   value       = var.create_cluster ? module.gke_autopilot[0].name : null
# }

# output "cluster_id" {
#   description = "The ID of the GKE cluster"
#   value       = var.create_cluster ? module.gke_autopilot[0].cluster_id : null
# }

# output "cluster_endpoint" {
#   description = "The IP address of the cluster master"
#   value       = var.create_cluster ? module.gke_autopilot[0].endpoint : null
# }

# output "cluster_ca_certificate" {
#   description = "The cluster CA certificate (base64 encoded)"
#   value       = var.create_cluster ? module.gke_autopilot[0].ca_certificate : null
#   sensitive   = true
# }

# output "cluster_location" {
#   description = "The location of the GKE cluster"
#   value       = var.create_cluster ? module.gke_autopilot[0].location : null
# }

# output "cluster_region" {
#   description = "The region of the GKE cluster"
#   value       = var.region
# }

# output "cluster_project_id" {
#   description = "The project ID of the GKE cluster"
#   value       = var.project_id
# }

# output "cluster_network" {
#   description = "The network of the GKE cluster"
#   value       = var.network
# }

# output "cluster_subnetwork" {
#   description = "The subnetwork of the GKE cluster"
#   value       = var.subnetwork
# }

# output "cluster_master_version" {
#   description = "The Kubernetes master version"
#   value       = var.create_cluster ? module.gke_autopilot[0].master_version : null
# }

# output "cluster_node_pools" {
#   description = "List of node pools in the cluster"
#   value       = var.create_cluster ? module.gke_autopilot[0].node_pools : null
# }

# output "cluster_workload_identity_config" {
#   description = "Workload identity configuration"
#   value       = var.create_cluster ? module.gke_autopilot[0].workload_identity_config : null
# }

# output "cluster_network_policy" {
#   description = "Network policy configuration"
#   value       = var.create_cluster ? module.gke_autopilot[0].network_policy : null
# }

# output "cluster_master_authorized_networks_config" {
#   description = "Master authorized networks configuration"
#   value       = var.create_cluster ? module.gke_autopilot[0].master_authorized_networks_config : null
# }

# output "cluster_logging_config" {
#   description = "Logging configuration"
#   value       = var.create_cluster ? module.gke_autopilot[0].logging_config : null
# }

# output "cluster_monitoring_config" {
#   description = "Monitoring configuration"
#   value       = var.create_cluster ? module.gke_autopilot[0].monitoring_config : null
# }

# output "cluster_resource_labels" {
#   description = "Resource labels applied to the cluster"
#   value       = var.labels
# }

# output "cluster_autopilot_enabled" {
#   description = "Whether Autopilot is enabled"
#   value       = true
# }

# output "cluster_private_cluster_config" {
#   description = "Private cluster configuration"
#   value       = var.create_cluster ? module.gke_autopilot[0].private_cluster_config : null
# } 