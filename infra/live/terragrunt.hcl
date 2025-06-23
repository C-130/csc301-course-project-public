locals {
    common_vars = read_terragrunt_config(find_in_parent_folders("common.hcl")).locals
    account_vars = read_terragrunt_config(find_in_parent_folders("account.hcl")).locals
    env_vars = read_terragrunt_config(find_in_parent_folders("env.hcl")).locals
    region_vars = read_terragrunt_config(find_in_parent_folders("region.hcl")).locals
    

    org = local.common_vars.org
    account_name = local.account_vars.name
    env_name = local.env_vars.env
    region_alias = lookup(local.common_vars.alias_region_map, local.region_vars.region, local.region_vars.region)
}

remote_state {
    backend = "gcs"

    config = {
        bucket = join("-", [local.org, local.account_name, local.region_alias, local.env_name, "terragrunt-state"])
        project = local.account_vars.project_id
        prefix = "${path_relative_to_include()}"
        credentials = local.account_vars.credentials_path
        location = local.region_alias
    }

    generate = {
        path = "backend.tf"
        if_exists = "overwrite_terragrunt"
    }
}

generate "provider" {
    path = "provider.tf"
    if_exists = "overwrite_terragrunt"
    contents = <<EOF
terraform{
    required_providers {
        google = {
            source = "hashicorp/google"
            version = "~> 6"
        }
    }
}

provider "google" {
    credentials = "${local.account_vars.credentials_path}"
    project = "${local.account_name}"
    region = "${local.region_vars.region}"
}

provider "google-beta" {
    credentials = "${local.account_vars.credentials_path}"
    project = "${local.account_name}"
    region = "${local.region_vars.region}"
}
    EOF
}

inputs = merge(
    local.common_vars,
    local.account_vars,
    local.env_vars,
    local.region_vars
)