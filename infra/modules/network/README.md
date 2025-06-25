# Network Module

This module creates a Cloud NAT configuration for Google Cloud Platform.

## Resources Created

- Cloud Router
- Cloud NAT

## Usage

```hcl
module "network" {
  source = "../../modules/network"

  project_id   = "your-project-id"
  region       = "us-central1"
  network_name = "your-vpc-network-name"
}
```

## Variables

| Name | Description | Type | Required |
|------|-------------|------|----------|
| project_id | The ID of the project where the Cloud NAT will be created | string | Yes |
| region | The region where the Cloud NAT will be created | string | Yes |
| network_name | The name of the VPC network for the Cloud NAT | string | Yes |

## Outputs

| Name | Description |
|------|-------------|
| router_name | The name of the Cloud Router |
| router_self_link | The self-link of the Cloud Router |
| nat_name | The name of the Cloud NAT |
| nat_self_link | The self-link of the Cloud NAT | 