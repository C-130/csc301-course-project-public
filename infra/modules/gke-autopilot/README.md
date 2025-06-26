# GKE Autopilot Cluster Module

This Terraform module creates a Google Kubernetes Engine (GKE) Autopilot cluster using the official [terraform-google-kubernetes-engine](https://github.com/terraform-google-modules/terraform-google-kubernetes-engine) module. GKE Autopilot is a fully managed Kubernetes service that automatically handles node management, scaling, and security.

## Features

- **Fully Managed**: Google handles node provisioning, scaling, and management
- **Private Cluster**: Secure by default with private nodes and optional private endpoint
- **Workload Identity**: Native integration with Google Cloud IAM
- **Network Policy**: Optional Calico network policy support
- **Monitoring & Logging**: Integrated with Cloud Monitoring and Cloud Logging
- **Security**: Configurable security posture and binary authorization
- **Release Channels**: Support for different update channels (RAPID, REGULAR, STABLE)

## Usage

### Basic Usage

```hcl
module "gke_autopilot" {
  source = "./infra/modules/gke-autopilot"

  project_id   = "your-project-id"
  cluster_name = "my-autopilot-cluster"
  region       = "us-central1"

  # Network configuration
  network    = "default"
  subnetwork = "default"

  # IP ranges
  cluster_ipv4_cidr_block  = "10.0.0.0/16"
  services_ipv4_cidr_block = "10.1.0.0/16"
  master_ipv4_cidr_block   = "172.16.0.0/28"
}
```

### Advanced Usage with Security Features

```hcl
module "gke_autopilot" {
  source = "./infra/modules/gke-autopilot"

  project_id   = "your-project-id"
  cluster_name = "secure-autopilot-cluster"
  region       = "us-central1"

  # Network configuration
  network    = "vpc-network"
  subnetwork = "vpc-subnet"

  # IP ranges
  cluster_ipv4_cidr_block  = "10.0.0.0/16"
  services_ipv4_cidr_block = "10.1.0.0/16"
  master_ipv4_cidr_block   = "172.16.0.0/28"

  # Security features
  enable_network_policy = true
  security_posture_mode = "ENTERPRISE"
  binary_authorization_evaluation_mode = "PROJECT_SINGLETON_POLICY_ENFORCE"

  # Master authorized networks
  master_authorized_networks = [
    {
      cidr_block   = "10.0.0.0/8"
      display_name = "Corporate Network"
    },
    {
      cidr_block   = "192.168.1.0/24"
      display_name = "VPN Network"
    }
  ]

  # Monitoring and logging
  enable_managed_prometheus = true
  logging_components        = ["SYSTEM_COMPONENTS", "WORKLOADS"]
  monitoring_components     = ["SYSTEM_COMPONENTS", "WORKLOADS"]

  # Labels
  labels = {
    environment = "production"
    team        = "platform"
    managed-by  = "terraform"
  }

  # Timeouts
  timeout_create = "45m"
  timeout_update = "45m"
  timeout_delete = "45m"
}
```

## Inputs

| Name | Description | Type | Default | Required |
|------|-------------|------|---------|:--------:|
| project_id | The ID of the project in which to create the GKE cluster. | `string` | n/a | yes |
| cluster_name | The name of the GKE cluster. | `string` | n/a | yes |
| region | The region where the cluster will be created. | `string` | n/a | yes |
| create_cluster | Whether to create the GKE cluster. | `bool` | `true` | no |
| network | The VPC network to host the cluster. | `string` | `"default"` | no |
| subnetwork | The subnetwork to host the cluster. | `string` | `"default"` | no |
| cluster_ipv4_cidr_block | The IP address range for pods in the cluster. | `string` | `"10.0.0.0/16"` | no |
| services_ipv4_cidr_block | The IP address range for services in the cluster. | `string` | `"10.1.0.0/16"` | no |
| master_ipv4_cidr_block | The IP range in CIDR notation to use for the hosted master network. | `string` | `"172.16.0.0/28"` | no |
| release_channel | The release channel of the cluster. | `string` | `"REGULAR"` | no |
| enable_network_policy | Whether to enable network policy for the cluster. | `bool` | `false` | no |
| master_authorized_networks | List of master authorized networks. | `list(object)` | `[]` | no |
| maintenance_policy | Maintenance policy for the cluster. | `object` | `null` | no |
| enable_resource_usage_export | Whether to enable resource usage export. | `bool` | `false` | no |
| enable_network_egress_metering | Whether to enable network egress metering. | `bool` | `false` | no |
| enable_resource_consumption_metering | Whether to enable resource consumption metering. | `bool` | `true` | no |
| resource_usage_dataset_id | The dataset ID for resource usage export. | `string` | `"gke_resource_usage"` | no |
| logging_components | List of logging components to enable. | `list(string)` | `["SYSTEM_COMPONENTS", "WORKLOADS"]` | no |
| monitoring_components | List of monitoring components to enable. | `list(string)` | `["SYSTEM_COMPONENTS"]` | no |
| enable_managed_prometheus | Whether to enable managed Prometheus. | `bool` | `false` | no |
| security_posture_mode | Security posture mode for the cluster. | `string` | `null` | no |
| binary_authorization_evaluation_mode | Binary authorization evaluation mode. | `string` | `null` | no |
| labels | Labels to apply to the cluster. | `map(string)` | `{}` | no |
| timeout_create | Timeout for cluster creation. | `string` | `"30m"` | no |
| timeout_update | Timeout for cluster updates. | `string` | `"30m"` | no |
| timeout_delete | Timeout for cluster deletion. | `string` | `"30m"` | no |

## Outputs

| Name | Description |
|------|-------------|
| cluster_name | The name of the GKE cluster |
| cluster_id | The ID of the GKE cluster |
| cluster_endpoint | The IP address of the cluster master |
| cluster_ca_certificate | The cluster CA certificate (base64 encoded) |
| cluster_location | The location of the GKE cluster |
| cluster_region | The region of the GKE cluster |
| cluster_project_id | The project ID of the GKE cluster |
| cluster_network | The network of the GKE cluster |
| cluster_subnetwork | The subnetwork of the GKE cluster |
| cluster_master_version | The Kubernetes master version |
| cluster_node_pools | List of node pools in the cluster |
| cluster_workload_identity_config | Workload identity configuration |
| cluster_network_policy | Network policy configuration |
| cluster_master_authorized_networks_config | Master authorized networks configuration |
| cluster_logging_config | Logging configuration |
| cluster_monitoring_config | Monitoring configuration |
| cluster_resource_labels | Resource labels applied to the cluster |
| cluster_autopilot_enabled | Whether Autopilot is enabled |
| cluster_private_cluster_config | Private cluster configuration |

## GKE Autopilot Benefits

### Automatic Management
- **Node Provisioning**: Google automatically creates and manages nodes
- **Scaling**: Automatic scaling based on workload demands
- **Updates**: Automatic node and cluster updates
- **Security**: Built-in security features and compliance

### Cost Optimization
- **Pay-per-pod**: Only pay for the resources your pods actually use
- **No idle nodes**: No charges for unused node capacity
- **Automatic scaling**: Scale to zero when not needed

### Security Features
- **Private by default**: Nodes run in private subnets
- **Workload Identity**: Native IAM integration
- **Binary Authorization**: Container image verification
- **Security Posture**: Advanced security controls

## Requirements

| Name | Version |
|------|---------|
| terraform | >= 1.0 |
| google | >= 4.0 |

## Providers

| Name | Version |
|------|---------|
| google | >= 4.0 |

## Notes

- GKE Autopilot clusters are always private by default
- Node management is handled automatically by Google
- Custom node pools are not supported in Autopilot mode
- The cluster uses VPC-native networking by default
- Workload Identity is enabled by default for secure pod-to-service authentication
- Resource usage export requires a BigQuery dataset to be created separately

## References

- [GKE Autopilot Documentation](https://cloud.google.com/kubernetes-engine/docs/concepts/autopilot-overview)
- [terraform-google-kubernetes-engine Module](https://github.com/terraform-google-modules/terraform-google-kubernetes-engine)
- [GKE Autopilot Best Practices](https://cloud.google.com/kubernetes-engine/docs/best-practices/autopilot) 
<!-- BEGIN_TF_DOCS -->
## Requirements

No requirements.

## Providers

No providers.

## Modules

| Name | Source | Version |
|------|--------|---------|
| <a name="module_gke_autopilot"></a> [gke\_autopilot](#module\_gke\_autopilot) | terraform-google-modules/kubernetes-engine/google//modules/beta-autopilot-private-cluster | ~> 37.0 |

## Resources

No resources.

## Inputs

| Name | Description | Type | Default | Required |
|------|-------------|------|---------|:--------:|
| <a name="input_binary_authorization_evaluation_mode"></a> [binary\_authorization\_evaluation\_mode](#input\_binary\_authorization\_evaluation\_mode) | Binary authorization evaluation mode. | `string` | `null` | no |
| <a name="input_cluster_ipv4_cidr_block"></a> [cluster\_ipv4\_cidr\_block](#input\_cluster\_ipv4\_cidr\_block) | The IP address range for pods in the cluster. | `string` | `"10.0.0.0/16"` | no |
| <a name="input_cluster_name"></a> [cluster\_name](#input\_cluster\_name) | The name of the GKE cluster. | `string` | n/a | yes |
| <a name="input_create_cluster"></a> [create\_cluster](#input\_create\_cluster) | Whether to create the GKE cluster. | `bool` | `true` | no |
| <a name="input_enable_managed_prometheus"></a> [enable\_managed\_prometheus](#input\_enable\_managed\_prometheus) | Whether to enable managed Prometheus. | `bool` | `false` | no |
| <a name="input_enable_network_egress_metering"></a> [enable\_network\_egress\_metering](#input\_enable\_network\_egress\_metering) | Whether to enable network egress metering. | `bool` | `false` | no |
| <a name="input_enable_network_policy"></a> [enable\_network\_policy](#input\_enable\_network\_policy) | Whether to enable network policy for the cluster. | `bool` | `false` | no |
| <a name="input_enable_resource_consumption_metering"></a> [enable\_resource\_consumption\_metering](#input\_enable\_resource\_consumption\_metering) | Whether to enable resource consumption metering. | `bool` | `true` | no |
| <a name="input_enable_resource_usage_export"></a> [enable\_resource\_usage\_export](#input\_enable\_resource\_usage\_export) | Whether to enable resource usage export. | `bool` | `false` | no |
| <a name="input_labels"></a> [labels](#input\_labels) | Labels to apply to the cluster. | `map(string)` | `{}` | no |
| <a name="input_logging_components"></a> [logging\_components](#input\_logging\_components) | List of logging components to enable. | `list(string)` | <pre>[<br/>  "SYSTEM_COMPONENTS",<br/>  "WORKLOADS"<br/>]</pre> | no |
| <a name="input_maintenance_policy"></a> [maintenance\_policy](#input\_maintenance\_policy) | Maintenance policy for the cluster. | <pre>object({<br/>    daily_maintenance_window = optional(object({<br/>      start_time = string<br/>    }))<br/>  })</pre> | `null` | no |
| <a name="input_master_authorized_networks"></a> [master\_authorized\_networks](#input\_master\_authorized\_networks) | List of master authorized networks. | <pre>list(object({<br/>    cidr_block   = string<br/>    display_name = string<br/>  }))</pre> | `[]` | no |
| <a name="input_master_ipv4_cidr_block"></a> [master\_ipv4\_cidr\_block](#input\_master\_ipv4\_cidr\_block) | The IP range in CIDR notation to use for the hosted master network. | `string` | `"172.16.0.0/28"` | no |
| <a name="input_monitoring_components"></a> [monitoring\_components](#input\_monitoring\_components) | List of monitoring components to enable. | `list(string)` | <pre>[<br/>  "SYSTEM_COMPONENTS"<br/>]</pre> | no |
| <a name="input_network"></a> [network](#input\_network) | The VPC network to host the cluster. | `string` | `"default"` | no |
| <a name="input_project_id"></a> [project\_id](#input\_project\_id) | The ID of the project in which to create the GKE cluster. | `string` | n/a | yes |
| <a name="input_region"></a> [region](#input\_region) | The region where the cluster will be created. | `string` | n/a | yes |
| <a name="input_release_channel"></a> [release\_channel](#input\_release\_channel) | The release channel of the cluster. | `string` | `"REGULAR"` | no |
| <a name="input_resource_usage_dataset_id"></a> [resource\_usage\_dataset\_id](#input\_resource\_usage\_dataset\_id) | The dataset ID for resource usage export. | `string` | `"gke_resource_usage"` | no |
| <a name="input_security_posture_mode"></a> [security\_posture\_mode](#input\_security\_posture\_mode) | Security posture mode for the cluster. | `string` | `null` | no |
| <a name="input_services_ipv4_cidr_block"></a> [services\_ipv4\_cidr\_block](#input\_services\_ipv4\_cidr\_block) | The IP address range for services in the cluster. | `string` | `"10.1.0.0/16"` | no |
| <a name="input_subnetwork"></a> [subnetwork](#input\_subnetwork) | The subnetwork to host the cluster. | `string` | `"default"` | no |
| <a name="input_timeout_create"></a> [timeout\_create](#input\_timeout\_create) | Timeout for cluster creation. | `string` | `"30m"` | no |
| <a name="input_timeout_delete"></a> [timeout\_delete](#input\_timeout\_delete) | Timeout for cluster deletion. | `string` | `"30m"` | no |
| <a name="input_timeout_update"></a> [timeout\_update](#input\_timeout\_update) | Timeout for cluster updates. | `string` | `"30m"` | no |

## Outputs

| Name | Description |
|------|-------------|
| <a name="output_cluster_autopilot_enabled"></a> [cluster\_autopilot\_enabled](#output\_cluster\_autopilot\_enabled) | Whether Autopilot is enabled |
| <a name="output_cluster_ca_certificate"></a> [cluster\_ca\_certificate](#output\_cluster\_ca\_certificate) | The cluster CA certificate (base64 encoded) |
| <a name="output_cluster_endpoint"></a> [cluster\_endpoint](#output\_cluster\_endpoint) | The IP address of the cluster master |
| <a name="output_cluster_id"></a> [cluster\_id](#output\_cluster\_id) | The ID of the GKE cluster |
| <a name="output_cluster_location"></a> [cluster\_location](#output\_cluster\_location) | The location of the GKE cluster |
| <a name="output_cluster_logging_config"></a> [cluster\_logging\_config](#output\_cluster\_logging\_config) | Logging configuration |
| <a name="output_cluster_master_authorized_networks_config"></a> [cluster\_master\_authorized\_networks\_config](#output\_cluster\_master\_authorized\_networks\_config) | Master authorized networks configuration |
| <a name="output_cluster_master_version"></a> [cluster\_master\_version](#output\_cluster\_master\_version) | The Kubernetes master version |
| <a name="output_cluster_monitoring_config"></a> [cluster\_monitoring\_config](#output\_cluster\_monitoring\_config) | Monitoring configuration |
| <a name="output_cluster_name"></a> [cluster\_name](#output\_cluster\_name) | The name of the GKE cluster |
| <a name="output_cluster_network"></a> [cluster\_network](#output\_cluster\_network) | The network of the GKE cluster |
| <a name="output_cluster_network_policy"></a> [cluster\_network\_policy](#output\_cluster\_network\_policy) | Network policy configuration |
| <a name="output_cluster_node_pools"></a> [cluster\_node\_pools](#output\_cluster\_node\_pools) | List of node pools in the cluster |
| <a name="output_cluster_private_cluster_config"></a> [cluster\_private\_cluster\_config](#output\_cluster\_private\_cluster\_config) | Private cluster configuration |
| <a name="output_cluster_project_id"></a> [cluster\_project\_id](#output\_cluster\_project\_id) | The project ID of the GKE cluster |
| <a name="output_cluster_region"></a> [cluster\_region](#output\_cluster\_region) | The region of the GKE cluster |
| <a name="output_cluster_resource_labels"></a> [cluster\_resource\_labels](#output\_cluster\_resource\_labels) | Resource labels applied to the cluster |
| <a name="output_cluster_subnetwork"></a> [cluster\_subnetwork](#output\_cluster\_subnetwork) | The subnetwork of the GKE cluster |
| <a name="output_cluster_workload_identity_config"></a> [cluster\_workload\_identity\_config](#output\_cluster\_workload\_identity\_config) | Workload identity configuration |
<!-- END_TF_DOCS -->