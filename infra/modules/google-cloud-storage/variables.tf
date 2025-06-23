variable "name" {
    type = string
    description = "The name of the bucket"
}

variable "project_id" {
    type = string
    description = "The project ID"
}

variable "location" {
    description = "The location of the bucket"
}

variable "enable_force_destroy" {
    type = bool
    description = "Whether to force destroy the bucket"
    default = false
}

variable "create_bucket" {
    type = bool
    description = "Whether to create the bucket"
    default = true
}

variable "bucket_policy_only" {
    type = bool
    description = "Whether to enable bucket policy only (Fine-grained IAM)"
    default = true
}