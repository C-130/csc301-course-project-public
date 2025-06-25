resource "helm_release" "apps" {
  for_each = var.helm_releases

  name             = each.key
  repository       = each.value.repository
  chart            = each.value.chart
  namespace        = each.value.namespace
  create_namespace = each.value.create_namespace
  values           = [file(each.value.values_file)]

  version = each.value.version
}
