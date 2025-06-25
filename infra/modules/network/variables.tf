variable "project_id" {
  description = "The ID of the project where the Cloud NAT will be created"
  type        = string
}

variable "regions" {
  description = "The regions where the Cloud NAT will be created"
  type        = list(string)
}

variable "network_name" {
  description = "The name of the VPC network for the Cloud NAT"
  type        = string
} 
