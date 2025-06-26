resource "helm_release" "cert-manager" {

    count = var.cert-manager.enabled ? 1 : 0

  name             = "cert-manager"
  repository       = var.cert-manager.repository
  chart            = var.cert-manager.chart
  namespace        = kubernetes_namespace.cert-manager.metadata[0].name
  create_namespace = var.cert-manager.create_namespace
  values           = [file(var.cert-manager.values_file)]

  set = [
    {
        name = "serviceAccount.create"
        value = "false"
    },
    {
        name = "serviceAccount.name"
        value = module.cert-manager-workload-identity[0].k8s_service_account_name
    },
    {
        name = "crds.enabled"
        value = "true"
    },
    {
        name = "global.leaderElection.namespace"
        value = kubernetes_namespace.cert-manager.metadata[0].name
    }
  ]

  version = var.cert-manager.version
}

resource "kubernetes_namespace" "cert-manager" {
  metadata {
    name = var.cert-manager.namespace
  }
}

module "cert-manager-workload-identity" {
    count = var.cert-manager.enabled ? 1 : 0
  source     = "terraform-google-modules/kubernetes-engine/google//modules/workload-identity"
  version = "37.0.0"

  name       = "cert-manager"
  namespace  = kubernetes_namespace.cert-manager.metadata[0].name
  project_id = var.project_id
  automount_service_account_token = true

  roles = [
    "roles/dns.admin"
  ]
}

