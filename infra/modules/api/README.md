# Google Cloud API Module

This Terraform module enables Google Cloud APIs at the project level. It provides a flexible way to enable multiple APIs with configurable settings for dependency management and lifecycle behavior.

## Features

- Enable multiple Google Cloud APIs simultaneously
- Configurable dependency management (disable dependent services)
- Optional billing account association
- Customizable timeouts for API operations
- Validation for API names
- Comprehensive outputs for integration with other modules

## Usage

### Basic Usage

```hcl
module "project_apis" {
  source = "./infra/modules/api"

  project_id = "your-project-id"
  apis_to_enable = [
    "compute.googleapis.com",
    "cloudsql.googleapis.com",
    "storage.googleapis.com",
    "container.googleapis.com"
  ]
}
```

### Advanced Usage with Billing

```hcl
module "project_apis" {
  source = "./infra/modules/api"

  project_id = "your-project-id"
  apis_to_enable = [
    "compute.googleapis.com",
    "cloudsql.googleapis.com",
    "storage.googleapis.com",
    "container.googleapis.com",
    "cloudbuild.googleapis.com",
    "run.googleapis.com"
  ]
  
  billing_account = "XXXXXX-XXXXXX-XXXXXX"
  disable_dependent_services = true
  disable_on_destroy = false
  
  timeout_create = "15m"
  timeout_update = "15m"
  timeout_delete = "15m"
}
```

## Inputs

| Name | Description | Type | Default | Required |
|------|-------------|------|---------|:--------:|
| project_id | The ID of the project in which to enable the APIs. | `string` | n/a | yes |
| apis_to_enable | List of Google Cloud APIs to enable for the project. | `list(string)` | `[]` | no |
| disable_dependent_services | If true, services that are enabled and which depend on this service should also be disabled when this service is destroyed. | `bool` | `false` | no |
| disable_on_destroy | If true, disable the service when the Terraform resource is destroyed. | `bool` | `false` | no |
| billing_account | The billing account to associate with the project. If not provided, billing will not be configured. | `string` | `null` | no |
| timeout_create | Timeout for API enablement creation. | `string` | `"10m"` | no |
| timeout_update | Timeout for API enablement updates. | `string` | `"10m"` | no |
| timeout_delete | Timeout for API enablement deletion. | `string` | `"10m"` | no |

## Outputs

| Name | Description |
|------|-------------|
| enabled_apis | List of APIs that have been enabled |
| project_id | The project ID where APIs were enabled |
| api_resources | Map of enabled API resources |
| billing_enabled | Whether billing was configured for the project |

## Common Google Cloud APIs

Here are some commonly used Google Cloud APIs you might want to enable:

### Compute & Infrastructure
- `compute.googleapis.com` - Compute Engine API
- `container.googleapis.com` - Kubernetes Engine API
- `run.googleapis.com` - Cloud Run API
- `cloudfunctions.googleapis.com` - Cloud Functions API

### Storage & Databases
- `storage.googleapis.com` - Cloud Storage API
- `cloudsql.googleapis.com` - Cloud SQL API
- `firestore.googleapis.com` - Firestore API
- `bigquery.googleapis.com` - BigQuery API

### Security & Identity
- `iam.googleapis.com` - Identity and Access Management API
- `secretmanager.googleapis.com` - Secret Manager API
- `cloudkms.googleapis.com` - Cloud KMS API

### Monitoring & Logging
- `monitoring.googleapis.com` - Cloud Monitoring API
- `logging.googleapis.com` - Cloud Logging API
- `cloudtrace.googleapis.com` - Cloud Trace API

### Development & CI/CD
- `cloudbuild.googleapis.com` - Cloud Build API
- `sourcerepo.googleapis.com` - Cloud Source Repositories API
- `artifactregistry.googleapis.com` - Artifact Registry API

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

- API enablement can take several minutes to complete
- Some APIs may have dependencies on other APIs that will be automatically enabled
- The module validates API names to ensure they follow Google Cloud naming conventions
- Billing account association is optional but recommended for production projects 
<!-- BEGIN_TF_DOCS -->
## Requirements

No requirements.

## Providers

| Name | Version |
|------|---------|
| <a name="provider_google"></a> [google](#provider\_google) | n/a |

## Modules

No modules.

## Resources

| Name | Type |
|------|------|
| [google_project_service.enabled_apis](https://registry.terraform.io/providers/hashicorp/google/latest/docs/resources/project_service) | resource |

## Inputs

| Name | Description | Type | Default | Required |
|------|-------------|------|---------|:--------:|
| <a name="input_apis_to_enable"></a> [apis\_to\_enable](#input\_apis\_to\_enable) | List of Google Cloud APIs to enable for the project. | `list(string)` | `[]` | no |
| <a name="input_billing_account"></a> [billing\_account](#input\_billing\_account) | The billing account to associate with the project. If not provided, billing will not be configured. | `string` | `null` | no |
| <a name="input_disable_dependent_services"></a> [disable\_dependent\_services](#input\_disable\_dependent\_services) | If true, services that are enabled and which depend on this service should also be disabled when this service is destroyed. | `bool` | `false` | no |
| <a name="input_disable_on_destroy"></a> [disable\_on\_destroy](#input\_disable\_on\_destroy) | If true, disable the service when the Terraform resource is destroyed. | `bool` | `false` | no |
| <a name="input_project_id"></a> [project\_id](#input\_project\_id) | The ID of the project in which to enable the APIs. | `string` | n/a | yes |
| <a name="input_timeout_create"></a> [timeout\_create](#input\_timeout\_create) | Timeout for API enablement creation. | `string` | `"10m"` | no |
| <a name="input_timeout_delete"></a> [timeout\_delete](#input\_timeout\_delete) | Timeout for API enablement deletion. | `string` | `"10m"` | no |
| <a name="input_timeout_update"></a> [timeout\_update](#input\_timeout\_update) | Timeout for API enablement updates. | `string` | `"10m"` | no |

## Outputs

| Name | Description |
|------|-------------|
| <a name="output_api_resources"></a> [api\_resources](#output\_api\_resources) | Map of enabled API resources |
| <a name="output_billing_enabled"></a> [billing\_enabled](#output\_billing\_enabled) | Whether billing was configured for the project |
| <a name="output_enabled_apis"></a> [enabled\_apis](#output\_enabled\_apis) | List of APIs that have been enabled |
| <a name="output_project_id"></a> [project\_id](#output\_project\_id) | The project ID where APIs were enabled |
<!-- END_TF_DOCS -->