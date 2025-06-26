locals {
    name = "chkl"

    credentials_path = "${get_env("GOOGLE_APPLICATION_CREDENTIALS")}"
    credentials = jsondecode(file(local.credentials_path))

    service_account = local.credentials.client_email
    project_id = local.credentials.project_id

}