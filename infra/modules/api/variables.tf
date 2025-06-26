variable "project_id" {
  type        = string
  description = "The ID of the project in which to enable the APIs."
}

variable "apis_to_enable" {
  type        = list(string)
  description = "List of Google Cloud APIs to enable for the project."
  default     = []

#   validation {
#     condition = alltrue([
#       for api in var.apis_to_enable : can(regex("^[a-z0-9-]+$", api))
#     ])
#     error_message = "API names must contain only lowercase letters, numbers, and hyphens."
#   }
}

variable "disable_dependent_services" {
  type        = bool
  description = "If true, services that are enabled and which depend on this service should also be disabled when this service is destroyed."
  default     = false
}

variable "disable_on_destroy" {
  type        = bool
  description = "If true, disable the service when the Terraform resource is destroyed."
  default     = false
}

variable "billing_account" {
  type        = string
  description = "The billing account to associate with the project. If not provided, billing will not be configured."
  default     = null
}

variable "timeout_create" {
  type        = string
  description = "Timeout for API enablement creation."
  default     = "10m"
}

variable "timeout_update" {
  type        = string
  description = "Timeout for API enablement updates."
  default     = "10m"
}

variable "timeout_delete" {
  type        = string
  description = "Timeout for API enablement deletion."
  default     = "10m"
} 