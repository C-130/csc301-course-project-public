include "root" {
    path = find_in_parent_folders("root.hcl")
}

locals {
    common_vars = read_terragrunt_config(find_in_parent_folders("common.hcl")).locals
    account_vars = read_terragrunt_config(find_in_parent_folders("account.hcl")).locals
    env_vars = read_terragrunt_config(find_in_parent_folders("env.hcl")).locals

    org = local.common_vars.org
    account_name = local.account_vars.name
}

terraform {
    source = "${get_path_to_repo_root()}//infra/modules/api"
}

inputs = {
    project_id = local.account_vars.project_id

    # Enable commonly needed APIs for the project
    apis_to_enable = [
        "compute.googleapis.com",           # Compute Engine
        "storage.googleapis.com",           # Cloud Storage
        "container.googleapis.com",         # Kubernetes Engine
        "run.googleapis.com",               # Cloud Run
        "cloudbuild.googleapis.com",        # Cloud Build
        "artifactregistry.googleapis.com",  # Artifact Registry
        "secretmanager.googleapis.com",     # Secret Manager
        "monitoring.googleapis.com",        # Cloud Monitoring
        "logging.googleapis.com",           # Cloud Logging
        "iam.googleapis.com",               # Identity and Access Management
        "firestore.googleapis.com",         # Firestore
        "bigquery.googleapis.com",          # BigQuery
        "cloudfunctions.googleapis.com",    # Cloud Function
        "cloudtrace.googleapis.com",        # Cloud Trace
        "cloudresourcemanager.googleapis.com", # Cloud Resource Manager
        "gkehub.googleapis.com" # GKE Hub
    ]


    # Keep APIs enabled when destroying resources
    disable_on_destroy = false
    
    # Don't disable dependent services when destroying
    disable_dependent_services = false

    # Timeout settings for API operations
    timeout_create = "15m"
    timeout_update = "15m"
    timeout_delete = "15m"
} 