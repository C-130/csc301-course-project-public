variable "cluster_name" {
  type        = string
  description = "The name of the cluster."
}

variable "region" {
  type        = string
  description = "The region of the cluster."
}

variable "project_id" {
  type        = string
  description = "The project ID of the cluster."
}


variable "helm_releases" {
  description = "Map of Helm releases to deploy. Each entry should contain repository, chart, namespace, create_namespace, and values_file."
  type = map(object({
    repository       = string
    chart            = string
    namespace        = string
    create_namespace = bool
    values_file      = string
    version          = optional(string)
  }))
}