# Infrastructure

This is the codespace to code Infrastructure code (IaC) for hkfr.

## Introduction 

HKFR application is hosted on Google Cloud. Currently, we used google cloud project `csc301-chkl` as our project.

Infrastructure as Code (IaC) is a modern approach to managing and provisioning cloud resources using machine-readable configuration files, rather than manual processes. This enables teams to automate, version, and reliably reproduce infrastructure environments.

We use **Terraform** as our primary IaC tool. Terraform allows us to define our cloud infrastructure (such as databases, storage, and networking) in simple, declarative configuration files. These files can be version-controlled, reviewed, and reused, ensuring consistency and transparency across all environments.

By leveraging Terraform, we can:
- Automate the creation, update, and deletion of cloud resources.
- Track infrastructure changes over time using version control.
- Reduce manual errors and improve deployment speed.
- Enable collaboration among team members through shared configuration.

All infrastructure code for HKFR is located in this directory and is designed to be modular, reusable, and easy to maintain.


## Cloud Resources Used

We'll use google cloud as the cloud platform to host all of our application. Following Google Cloud Services are used:

* Goolge Cloud Storage
* Google Cloud SQL
* Google Cloud Container Registry
* Google Kubernetes Engine

## Requirements

Please ensure you have following tools installed on your computer

* Google Cloud SDK (https://cloud.google.com/sdk/docs/install)
* Terraform CLI (https://developer.hashicorp.com/terraform/tutorials/aws-get-started/install-cli)
* Terragrunt (https://terragrunt.gruntwork.io/docs/getting-started/install/)

### Install (On Mac)

```bash
brew install terragrunt
```

```bash
❯ terragrunt -v
terragrunt version 0.81.10
❯ terraform -v
Terraform v1.12.2
on darwin_arm64
```

## Set up service account

The terraform uses service account to authenticate to our google cloud. Please ask Zhen Yuan(zhen.yuan@mail.utoronto.ca) for service account json and add it to your dev computer

```bash
cp ~/Dwonloads/csc301-chkl-6e567298ec64.json ~/.config/gcloud/csc301-chkl-6e567298ec64.json
gcloud auth activate-service-account --key-file=~/.config/gcloud/gcloud/csc301-chkl-6e567298ec64.json
```

## Run terraform (terragrunt)

We use a tool called terragrunt to keep our iac code modularized. Terragrunt(https://terragrunt.gruntwork.io/) keeps our code DRY.

To create or update resources:

### Working with Infrastructure as Code (IaC) in this Repository

This repository follows a modular approach for Infrastructure as Code using [Terraform](https://www.terraform.io/) and [Terragrunt](https://terragrunt.gruntwork.io/).

#### Folder Structure

- `modules/`  
  Contains reusable Terraform modules for different Google Cloud resources (e.g., Cloud SQL, GKE, Storage).
- `live/`  
  Contains environment-specific configurations (e.g., `dev`, `testing`, `prod`). These reference the modules and provide values for variables.

#### How to Add or Modify Infrastructure

1. **Create or Update a Module**  
   - Add new modules in the `modules/` directory (e.g., `modules/cloud-sql`).
   - Each module should be self-contained and reusable.

2. **Reference Modules in the Live Folder**  
   - In the `live/` directory, navigate to the environment and region you want to work with (e.g., `live/kubernetes/us-central1/testing/`).
   - Use a `terragrunt.hcl` file to reference the appropriate module and provide environment-specific variables.

   Example `terragrunt.hcl`:
   ```hcl
   terraform {
     source = "../../../modules/cloud-sql"
   }

   include {
     path = find_in_parent_folders()
   }

   inputs = {
     db_name     = "mydb"
     db_user     = "myuser"
     region      = "us-central1"
     # ...other variables
   }
   ```

3. **Apply Changes with Terragrunt**  
   - Initialize and apply the configuration using Terragrunt:
     ```bash
     cd live/kubernetes/us-central1/testing/cloud-sql
     terragrunt run plan
     terragrunt run apply
     ```
   - This will provision or update resources in Google Cloud using the specified module and variables.

#### Best Practices

- **Keep modules generic** so they can be reused across environments.
- **Use the live folder** only for environment-specific configuration and secrets.
- **Never commit secrets** (such as service account keys) to the repository.

For more details, see the README in each module's folder and the [Terragrunt documentation](https://terragrunt.gruntwork.io/docs/).

### Bootstrap Order:

Please use following order to bootstrap clusters:

* project
* cloud-sql
* gke-autopilot
* gke-apps
* gke-autopilot