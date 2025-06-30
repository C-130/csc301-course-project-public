resource "kubernetes_manifest" "cert-manager-cluster-issuer" {
    count = var.deploy_issuer ? 1 : 0
  manifest = {
    "apiVersion" = "cert-manager.io/v1"
    "kind"       = "ClusterIssuer"
    "metadata" = {
      "name"      = "letsencrypt-issuer"
    }
    "spec" = {
      "acme" = {
        "server" = "https://acme-v02.api.letsencrypt.org/directory"
        "email" = "zhen.yuan@mail.utoronto.ca"
        "privateKeySecretRef" = {
          "name" = "letsencrypt-issuer"
        },
        "solvers" = [
            {
            "dns01" = {
                "cloudDNS" = {
                "project" = var.project_id
                }
            }
            }
        ]
      },
    }
  }
}

resource "kubernetes_manifest" "certificate" {
    count = var.wildcard_cert.enabled ? 1 : 0
  manifest = {
    "apiVersion" = "cert-manager.io/v1"
    "kind"       = "Certificate"
    "metadata" = {
      "name"      = var.wildcard_cert.cert_name
      "namespace" = var.wildcard_cert.secret_namespace
    }
    "spec" = {
      "secretName" = var.wildcard_cert.secret_name
      "duration" = "2160h",
      "renewBefore" = "360h",
      "dnsNames" = [
        "*.${var.domain}",
        "hkfr.live"
      ],
      "commonName" = "*.${var.domain}",
      "issuerRef" = {
        "name" = "letsencrypt-issuer",
        "kind" = "ClusterIssuer"
      }
    }
  }
}