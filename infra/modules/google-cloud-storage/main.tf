module "gcs_bucket" {
    count = var.create_bucket ? 1 : 0

  source  = "terraform-google-modules/cloud-storage/google//modules/simple_bucket"
  version = "~> 11.0"

  name       = var.name
  project_id = var.project_id
  location   = var.location
  force_destroy = var.enable_force_destroy
  bucket_policy_only = var.bucket_policy_only
}
