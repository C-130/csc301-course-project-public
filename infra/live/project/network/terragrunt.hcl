include "root" {
    path = find_in_parent_folders("root.hcl")
}

locals {
    common_vars = read_terragrunt_config(find_in_parent_folders("common.hcl")).locals
    account_vars = read_terragrunt_config(find_in_parent_folders("account.hcl")).locals
    region_vars = read_terragrunt_config(find_in_parent_folders("region.hcl")).locals

    org = local.common_vars.org
    account_name = local.account_vars.name
}

terraform {
  source = "${get_path_to_repo_root()}//infra/modules/network"
}

inputs = {
  project_id   = local.account_vars.project_id
  regions      = ["us-central1"]
  network_name = "default"
} 