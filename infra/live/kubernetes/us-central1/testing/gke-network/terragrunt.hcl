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
    source = "${get_path_to_repo_root()}//infra/modules/gke-network"
}

inputs = {
    cluster_name = join("-", [local.account_name, local.region_vars.region, local.env_vars.env])
    region = local.region_vars.region
    project_id = local.account_vars.project_id

    deploy_issuer = true
    generate_wildcard_cert = true
    wildcard_cert = {
        enabled = true
        cert_name = "hkfr-live-wildcard-cert"
        secret_name = "hkfr-live-wildcard-cert"
        secret_namespace = "cert-manager"
    }
    deploy_gateway_ip = true
    domain = "hkfr.live"
}
