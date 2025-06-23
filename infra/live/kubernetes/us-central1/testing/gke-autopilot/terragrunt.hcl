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
    source = "${get_path_to_repo_root()}//infra/modules/gke-autopilot"
}

inputs = {
    create_cluster = true

    project_id = local.account_vars.project_id
    fleet_project = local.account_vars.project_id
    cluster_name = join("-", [local.account_name, local.region_vars.region, local.env_vars.env])
    regional = false
    region = local.region_vars.region
    zones = local.env_vars.zones

    # Network configuration
    network    = "default"
    subnetwork = "default"

    gke_ipv4_control_network_cidr_base = local.account_vars.gke_ipv4_control_network_cidr_base
    gke_ipv4_control_network_cidr_newbit = local.account_vars.gke_ipv4_control_network_cidr_newbit
    gke_ipv4_control_network_cidr_index = 0
    dns_allow_external_traffic = true

    # Release channel
    release_channel = "REGULAR"

    deletion_protection = false

    # Master authorized networks (allow access from anywhere for testing)
    # In production, restrict this to specific CIDR blocks
    master_authorized_networks = [
        {
            cidr_block   = "8.8.8.8/32"
            display_name = "Only Allow Google"
        }
    ]
} 