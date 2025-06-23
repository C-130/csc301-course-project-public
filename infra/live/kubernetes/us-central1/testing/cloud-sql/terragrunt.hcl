include "root" {
    path = find_in_parent_folders("root.hcl")
}

locals {
    common_vars = read_terragrunt_config(find_in_parent_folders("common.hcl")).locals
    account_vars = read_terragrunt_config(find_in_parent_folders("account.hcl")).locals
    env_vars = read_terragrunt_config(find_in_parent_folders("env.hcl")).locals
    region_vars = read_terragrunt_config(find_in_parent_folders("region.hcl")).locals

    org = local.common_vars.org
    account_name = local.account_vars.name
}

terraform {
    source = "${get_path_to_repo_root()}//infra/modules/cloud-sql"
}

inputs = {
    create_db = true

    project_id = local.account_vars.project_id

    cloud_sql_vpc_name = "default"
    cloud_sql_instance_name = join("-", [local.account_name, local.region_vars.region, local.env_vars.env])
    db_name = join("-", ["db", local.account_name, local.region_vars.region, local.env_vars.env])
    db_version = "POSTGRES_16"
    availability_type = "ZONAL"
    
    region = local.region_vars.region
    zone = local.env_vars.zone
    tier = "db-custom-1-3840"

    ipv4_enabled = true

    disk_size = 10
    disk_autoresize = false

    deletion_protection = false

    db_user = "chkl"

    query_insights_enabled = false

    additional_databases = [
        {
            name = "chkl_test"
            charset = "utf8"
            collation = "en_US.UTF8"

        },
        {
            name = "chkl_staging"
            charset = "utf8"
            collation = "en_US.UTF8"
        },
        {
            name = "chkl_prod"
            charset = "utf8"
            collation = "en_US.UTF8"
        },
        {
            name = "playground"
            charset = "utf8"
            collation = "en_US.UTF8"
        },
    ]
}