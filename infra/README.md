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

* Terraform CLI (https://developer.hashicorp.com/terraform/tutorials/aws-get-started/install-cli)
* Terragrunt (https://terragrunt.gruntwork.io/docs/getting-started/install/)

## Install (On Mac)

```bash
❯ terragrunt -v
terragrunt version 0.81.10

```

## Set up service account

The terraform uses service account to authenticate to our google cloud. Please ask Zhen Yuan for service account json and add it to your dev computer

```bash

```