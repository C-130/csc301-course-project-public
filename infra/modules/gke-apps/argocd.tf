resource "helm_release" "argocd" {

    count = var.argocd.enabled ? 1 : 0

  name             = "argocd"
  repository       = var.argocd.repository
  chart            = var.argocd.chart
  namespace        = var.argocd.namespace
  create_namespace = var.argocd.create_namespace
  values           = [file(var.argocd.values_file)]

  version = var.argocd.version
}
