# Cloud SQL
This repor pvision a cloud sql database
<!-- BEGIN_TF_DOCS -->
## Requirements

No requirements.

## Providers

| Name | Version |
|------|---------|
| <a name="provider_google"></a> [google](#provider\_google) | n/a |

## Modules

| Name | Source | Version |
|------|--------|---------|
| <a name="module_postgresql-db"></a> [postgresql-db](#module\_postgresql-db) | terraform-google-modules/sql-db/google//modules/postgresql | ~> 25.2 |

## Resources

| Name | Type |
|------|------|
| [google_secret_manager_secret.db_password_secret](https://registry.terraform.io/providers/hashicorp/google/latest/docs/resources/secret_manager_secret) | resource |
| [google_secret_manager_secret_version.db_password_secret_version](https://registry.terraform.io/providers/hashicorp/google/latest/docs/resources/secret_manager_secret_version) | resource |

## Inputs

| Name | Description | Type | Default | Required |
|------|-------------|------|---------|:--------:|
| <a name="input_additional_databases"></a> [additional\_databases](#input\_additional\_databases) | List of additional databases to create. | <pre>list(object({<br/>    name      = string<br/>    charset   = string<br/>    collation = string<br/>  }))</pre> | `[]` | no |
| <a name="input_authorized_networks"></a> [authorized\_networks](#input\_authorized\_networks) | List of authorized networks (CIDR) that can connect to the instance. | <pre>list(object({<br/>    name  = string<br/>    value = string<br/>  }))</pre> | `[]` | no |
| <a name="input_availability_type"></a> [availability\_type](#input\_availability\_type) | The availability type to use for the Cloud SQL instance. | `string` | `"ZONAL"` | no |
| <a name="input_backup_enabled"></a> [backup\_enabled](#input\_backup\_enabled) | Whether or not to enable backup configuration. | `bool` | `true` | no |
| <a name="input_backup_location"></a> [backup\_location](#input\_backup\_location) | Location for backup storage. | `string` | `null` | no |
| <a name="input_backup_start_time"></a> [backup\_start\_time](#input\_backup\_start\_time) | Start time for daily backup, in HH:MM format. | `string` | `"03:00"` | no |
| <a name="input_cloud_sql_instance_name"></a> [cloud\_sql\_instance\_name](#input\_cloud\_sql\_instance\_name) | The name of the cloud sql instance | `string` | n/a | yes |
| <a name="input_cloud_sql_vpc_name"></a> [cloud\_sql\_vpc\_name](#input\_cloud\_sql\_vpc\_name) | The name of the VPC to deploy the cloud sql instance to | `string` | n/a | yes |
| <a name="input_create_db"></a> [create\_db](#input\_create\_db) | Whether to create the Cloud SQL instance. | `bool` | `true` | no |
| <a name="input_database_flags"></a> [database\_flags](#input\_database\_flags) | List of database flags to set on the instance. | <pre>list(object({<br/>    name  = string<br/>    value = string<br/>  }))</pre> | `[]` | no |
| <a name="input_db_name"></a> [db\_name](#input\_db\_name) | The name of the database | `string` | n/a | yes |
| <a name="input_db_user"></a> [db\_user](#input\_db\_user) | The name of the default user. | `string` | n/a | yes |
| <a name="input_db_version"></a> [db\_version](#input\_db\_version) | The version of the database | `string` | `"POSTGRES_15"` | no |
| <a name="input_deletion_protection"></a> [deletion\_protection](#input\_deletion\_protection) | Whether or not to enable deletion protection on the Cloud SQL instance. | `bool` | `true` | no |
| <a name="input_disk_autoresize"></a> [disk\_autoresize](#input\_disk\_autoresize) | Configuration to increase storage size automatically. | `bool` | `true` | no |
| <a name="input_disk_size"></a> [disk\_size](#input\_disk\_size) | The size of data disk, in GB. | `number` | `10` | no |
| <a name="input_disk_type"></a> [disk\_type](#input\_disk\_type) | The type of data disk: PD\_SSD or PD\_HDD. | `string` | `"PD_SSD"` | no |
| <a name="input_edition"></a> [edition](#input\_edition) | The edition of the database | `string` | `"ENTERPRISE"` | no |
| <a name="input_ipv4_enabled"></a> [ipv4\_enabled](#input\_ipv4\_enabled) | Whether or not to enable public (IPv4) address on the instance. | `bool` | `false` | no |
| <a name="input_labels"></a> [labels](#input\_labels) | A set of key/value label pairs to assign to the instance. | `map(string)` | `{}` | no |
| <a name="input_maintenance_window_day"></a> [maintenance\_window\_day](#input\_maintenance\_window\_day) | Day of week (1-7) for maintenance window. | `number` | `7` | no |
| <a name="input_maintenance_window_hour"></a> [maintenance\_window\_hour](#input\_maintenance\_window\_hour) | Hour of day (0-23) for maintenance window. | `number` | `0` | no |
| <a name="input_maintenance_window_update_track"></a> [maintenance\_window\_update\_track](#input\_maintenance\_window\_update\_track) | Update track for maintenance window (canary or stable). | `string` | `"stable"` | no |
| <a name="input_point_in_time_recovery_enabled"></a> [point\_in\_time\_recovery\_enabled](#input\_point\_in\_time\_recovery\_enabled) | Whether point in time recovery is enabled. | `bool` | `false` | no |
| <a name="input_project_id"></a> [project\_id](#input\_project\_id) | The ID of the project in which to create the Cloud SQL instance. | `string` | n/a | yes |
| <a name="input_query_insights_enabled"></a> [query\_insights\_enabled](#input\_query\_insights\_enabled) | Whether to enable query insights. | `bool` | `false` | no |
| <a name="input_record_application_tags"></a> [record\_application\_tags](#input\_record\_application\_tags) | Whether to record application tags in query insights. | `bool` | `false` | no |
| <a name="input_record_client_address"></a> [record\_client\_address](#input\_record\_client\_address) | Whether to record client address in query insights. | `bool` | `false` | no |
| <a name="input_region"></a> [region](#input\_region) | The region to deploy the Cloud SQL instance. | `string` | n/a | yes |
| <a name="input_require_ssl"></a> [require\_ssl](#input\_require\_ssl) | Whether or not SSL connections are required. | `bool` | `true` | no |
| <a name="input_tier"></a> [tier](#input\_tier) | The machine type to use for the Cloud SQL instance. | `string` | n/a | yes |
| <a name="input_transaction_log_retention_days"></a> [transaction\_log\_retention\_days](#input\_transaction\_log\_retention\_days) | Number of days to retain transaction logs for PITR. | `number` | `null` | no |
| <a name="input_zone"></a> [zone](#input\_zone) | The zone to deploy the Cloud SQL instance. | `string` | `null` | no |

## Outputs

| Name | Description |
|------|-------------|
| <a name="output_db_password"></a> [db\_password](#output\_db\_password) | n/a |
<!-- END_TF_DOCS -->