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
    source = "${get_path_to_repo_root()}//infra/modules/gke-apps"
}

inputs = {
    cluster_name = join("-", [local.account_name, local.region_vars.region, local.env_vars.env])
    region = local.region_vars.region
    project_id = local.account_vars.project_id

    namespaces = [
        "hkfr-test",
        "hkfr-staging",
        "hkfr-prod",
    ]

    helm_releases = {
        // argocd = {
        //     repository       = "https://argoproj.github.io/argo-helm"
        //     chart            = "argo-cd"
        //     namespace        = "argocd"
        //     create_namespace = true
        //     values_file      = "${get_repo_root()}/infra/helm/argocd/values-testing.yaml"
        //     version          = "8.1.1"
        // }
    }

    external_secrets = {
        enabled = true
        repository = "https://charts.external-secrets.io"
        chart = "external-secrets"
        namespace = "external-secrets"
        create_namespace = true
        values_file = "${get_repo_root()}/infra/helm/external-secrets/values.yaml"
        version = "0.18.0"
    }

    argocd = {
        enabled = true
        repository       = "https://argoproj.github.io/argo-helm"
        chart            = "argo-cd"
        namespace        = "argocd"
        create_namespace = true
        values_file      = "${get_repo_root()}/infra/helm/argocd/values-testing.yaml"
        version          = "8.1.1"
    }

    cert-manager = {
        enabled = true
        repository = "https://charts.jetstack.io"
        chart = "cert-manager"
        namespace = "cert-manager"
        create_namespace = true
        values_file = "${get_repo_root()}/infra/helm/cert-manager/values.yaml"
        version = "1.18.1"
        deploy_issuer = false
    }
}
