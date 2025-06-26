# Cloud NAT Configuration for us-central1 Region

This directory contains the Terragrunt configuration for deploying Cloud NAT in the us-central1 region.

## What is Cloud NAT?

Cloud NAT (Network Address Translation) enables instances in a private subnet to connect to the internet for outbound traffic while preventing inbound traffic from the internet.

## Resources Created

- **Cloud Router**: Manages BGP sessions for Cloud VPN and Cloud Interconnect
- **Cloud NAT**: Provides outbound internet access for private instances

## Configuration Details

- **Region**: us-central1
- **Project**: chkl
- **Network**: default (VPC)
- **NAT Type**: Auto-allocated IP addresses
- **Logging**: Enabled for errors only

## Why Regional Level?

Cloud NAT is a regional resource that can be shared across multiple environments (testing, staging, production) within the same region. This configuration is deployed at the regional level rather than environment level for better resource sharing and cost optimization.

## Deployment

To deploy the Cloud NAT configuration:

```bash
cd infra/live/kubernetes/us-central1/network
terragrunt plan
terragrunt apply
```

## Verification

After deployment, you can verify the Cloud NAT is working by:

1. Checking the Google Cloud Console > VPC network > Cloud NAT
2. Verifying the router and NAT gateway are created in us-central1
3. Testing outbound connectivity from private instances

## Cleanup

To destroy the Cloud NAT resources:

```bash
terragrunt destroy
```

**Note**: Ensure no instances are currently using the NAT gateway before destroying it. 