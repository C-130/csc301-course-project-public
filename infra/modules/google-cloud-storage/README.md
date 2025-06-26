<!-- BEGIN_TF_DOCS -->
## Requirements

No requirements.

## Providers

No providers.

## Modules

| Name | Source | Version |
|------|--------|---------|
| <a name="module_gcs_bucket"></a> [gcs\_bucket](#module\_gcs\_bucket) | terraform-google-modules/cloud-storage/google//modules/simple_bucket | ~> 11.0 |

## Resources

No resources.

## Inputs

| Name | Description | Type | Default | Required |
|------|-------------|------|---------|:--------:|
| <a name="input_bucket_policy_only"></a> [bucket\_policy\_only](#input\_bucket\_policy\_only) | Whether to enable bucket policy only (Fine-grained IAM) | `bool` | `true` | no |
| <a name="input_create_bucket"></a> [create\_bucket](#input\_create\_bucket) | Whether to create the bucket | `bool` | `true` | no |
| <a name="input_enable_force_destroy"></a> [enable\_force\_destroy](#input\_enable\_force\_destroy) | Whether to force destroy the bucket | `bool` | `false` | no |
| <a name="input_location"></a> [location](#input\_location) | The location of the bucket | `any` | n/a | yes |
| <a name="input_name"></a> [name](#input\_name) | The name of the bucket | `string` | n/a | yes |
| <a name="input_project_id"></a> [project\_id](#input\_project\_id) | The project ID | `string` | n/a | yes |

## Outputs

No outputs.
<!-- END_TF_DOCS -->