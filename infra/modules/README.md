# Terraform modules

This folder stores all the terraform modules we use to privsion our google cloud

# Lint and validation

```
tflint --format junit --chdir .
terraform fmt
terraform-docs markdown . --output-file README.md
terraform validate
```