variable "project_id" {
  type        = string
  description = "The project ID of the cluster."
}

variable "deploy_issuer" {
  type        = bool
  description = "Whether to deploy the cert-manager cluster issuer."
  default     = false
}

variable "cluster_name" {
  type        = string
  description = "The name of the cluster."
}

variable "region" {
  type        = string
  description = "The region of the cluster."
}

variable "wildcard_cert" {
  type        = object({
    enabled = bool
    cert_name = string
    secret_name = string
    secret_namespace = string
  })
}

variable "domain" {
  type        = string
  description = "The domain of the application."
}

variable "deploy_gateway_ip" {
  type        = bool
  description = "Whether to deploy a static IP for the gateway."
  default     = false
}