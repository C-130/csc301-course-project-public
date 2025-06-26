resource "helm_release" "external-secrets" {

    count = var.external_secrets.enabled ? 1 : 0

  name             = "external-secrets"
  repository       = var.external_secrets.repository
  chart            = var.external_secrets.chart
  namespace        = var.external_secrets.namespace
  create_namespace = var.external_secrets.create_namespace
  

  version = var.external_secrets.version

  values           = [file(var.external_secrets.values_file)]
  set = [
    {
        name = "serviceAccount.create"
        value = "false"
    },
    {
        name = "serviceAccount.name"
        value = module.external-secrets-workload-identity[0].k8s_service_account_name
    }
  ]

  depends_on = [ module.external-secrets-workload-identity ]
}

module "external-secrets-workload-identity" {
    count = var.external_secrets.enabled ? 1 : 0
  source     = "terraform-google-modules/kubernetes-engine/google//modules/workload-identity"
  version = "37.0.0"

  name       = "external-secrets"
  namespace  = var.external_secrets.namespace
  project_id = var.project_id

  roles = [
    "roles/secretmanager.secretAccessor"
  ]
}

resource "kubernetes_manifest" "external-secrets-cluster-secret-store" {

  count = var.external_secrets.enabled ? 1 : 0

  manifest = {
    "apiVersion" = "external-secrets.io/v1"
    "kind"       = "ClusterSecretStore"
    "metadata" = {
      "name"      = "google-secretmanager-store"
    }
    "spec" = {
      "provider" = {
        "gcpsm" = {
            "projectID" = var.project_id
        }
      }
    }
  }

  depends_on = [ helm_release.external-secrets ]
}