variable "project_id" {
  type        = string
  description = "The ID of the project in which to create the GKE cluster."
}

variable "cluster_name" {
  type        = string
  description = "The name of the GKE cluster."
}

variable "regional" {
  type        = bool
  description = "Whether the cluster is regional or zonal."
  default     = true
}

variable "zones" {
  type        = list(string)
  description = "The zones where the cluster will be created."
}

variable "region" {
  type        = string
  description = "The region where the cluster will be created."
}

variable "create_cluster" {
  type        = bool
  description = "Whether to create the GKE cluster."
  default     = true
}

# Network Configuration
variable "network" {
  type        = string
  description = "The VPC network to host the cluster."
  default     = "default"
}

variable "subnetwork" {
  type        = string
  description = "The subnetwork to host the cluster."
  default     = "default"
}

variable "cluster_ipv4_cidr_block" {
  type        = string
  description = "The IP address range for pods in the cluster."
  default     = "10.0.0.0/16"
}

variable "services_ipv4_cidr_block" {
  type        = string
  description = "The IP address range for services in the cluster."
  default     = "10.1.0.0/16"
}

variable "gke_ipv4_control_network_cidr_base" {
  type        = string
  description = "The base IP address range for the control network."
  default     = "172.16.0.0"
}
variable "gke_ipv4_control_network_cidr_newbit" {
  type        = number
  description = "The new bit for the control network."
  default     = 28
}

variable "gke_ipv4_control_network_cidr_index" {
  type        = number
  description = "The index for the control network."
  default     = 0
}

# Release Channel
variable "release_channel" {
  type        = string
  description = "The release channel of the cluster."
  default     = "REGULAR"
  validation {
    condition     = contains(["UNSPECIFIED", "RAPID", "REGULAR", "STABLE"], var.release_channel)
    error_message = "Release channel must be one of: UNSPECIFIED, RAPID, REGULAR, STABLE."
  }
}

# Network Policy
variable "enable_network_policy" {
  type        = bool
  description = "Whether to enable network policy for the cluster."
  default     = false
}

# Master Authorized Networks
variable "master_authorized_networks" {
  type = list(object({
    cidr_block   = string
    display_name = string
  }))
  description = "List of master authorized networks."
  default     = []
}

# Maintenance Policy
variable "maintenance_policy" {
  type = object({
    daily_maintenance_window = optional(object({
      start_time = string
    }))
  })
  description = "Maintenance policy for the cluster."
  default     = null
}

# Resource Usage Export
variable "enable_resource_usage_export" {
  type        = bool
  description = "Whether to enable resource usage export."
  default     = false
}

variable "enable_network_egress_metering" {
  type        = bool
  description = "Whether to enable network egress metering."
  default     = false
}

variable "enable_resource_consumption_metering" {
  type        = bool
  description = "Whether to enable resource consumption metering."
  default     = true
}

variable "resource_usage_dataset_id" {
  type        = string
  description = "The dataset ID for resource usage export."
  default     = "gke_resource_usage"
}

# Logging Configuration
variable "logging_components" {
  type        = list(string)
  description = "List of logging components to enable."
  default     = ["SYSTEM_COMPONENTS", "WORKLOADS"]
  validation {
    condition = alltrue([
      for component in var.logging_components : contains(["SYSTEM_COMPONENTS", "WORKLOADS"], component)
    ])
    error_message = "Logging components must be one of: SYSTEM_COMPONENTS, WORKLOADS."
  }
}

# Monitoring Configuration
variable "monitoring_components" {
  type        = list(string)
  description = "List of monitoring components to enable."
  default     = ["SYSTEM_COMPONENTS"]
  validation {
    condition = alltrue([
      for component in var.monitoring_components : contains(["SYSTEM_COMPONENTS", "WORKLOADS"], component)
    ])
    error_message = "Monitoring components must be one of: SYSTEM_COMPONENTS, WORKLOADS."
  }
}

variable "enable_managed_prometheus" {
  type        = bool
  description = "Whether to enable managed Prometheus."
  default     = false
}

# Security Configuration
variable "security_posture_mode" {
  type        = string
  description = "Security posture mode for the cluster."
  default     = null
  validation {
    condition     = var.security_posture_mode == null || contains(["STANDARD", "ENTERPRISE"], var.security_posture_mode)
    error_message = "Security posture mode must be one of: STANDARD, ENTERPRISE."
  }
}

# Binary Authorization
variable "binary_authorization_evaluation_mode" {
  type        = string
  description = "Binary authorization evaluation mode."
  default     = null
  validation {
    condition     = var.binary_authorization_evaluation_mode == null || contains(["DISABLED", "PROJECT_SINGLETON_POLICY_ENFORCE"], var.binary_authorization_evaluation_mode)
    error_message = "Binary authorization evaluation mode must be one of: DISABLED, PROJECT_SINGLETON_POLICY_ENFORCE."
  }
}

# Labels
variable "labels" {
  type        = map(string)
  description = "Labels to apply to the cluster."
  default     = {}
}

# Timeouts
variable "timeout_create" {
  type        = string
  description = "Timeout for cluster creation."
  default     = "30m"
}

variable "timeout_update" {
  type        = string
  description = "Timeout for cluster updates."
  default     = "30m"
}

variable "timeout_delete" {
  type        = string
  description = "Timeout for cluster deletion."
  default     = "30m"
} 

variable "deletion_protection" {
  type        = bool
  description = "Whether to enable deletion protection for the cluster."
  default     = false
}

variable "dns_allow_external_traffic" {
  type        = bool
  description = "Whether to allow external traffic to the cluster."
  default     = true
}

variable "fleet_project" {
  type        = string
  description = "The project ID of the fleet project."
  default     = null
}
