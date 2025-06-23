locals {
    name = "chkl"
    
    credentials_path = "${get_env("GOOGLE_APPLICATION_CREDENTIALS")}"
    credentials = jsondecode(file(local.credentials_path))

    service_account = local.credentials.client_email
    project_id = local.credentials.project_id

    gke_ipv4_control_network_cidr_base = "172.32.0.0/20"
    gke_ipv4_control_network_cidr_new_bits = 8
}