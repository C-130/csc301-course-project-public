# HKFR (https://hkfr.live)

[![Unit Tests](https://github.com/your-username/your-repo/actions/workflows/test.yml/badge.svg)](https://github.com/your-username/your-repo/actions/workflows/test.yml)
[![CI/CD Pipeline](https://github.com/your-username/your-repo/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/your-repo/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/your-username/your-repo/branch/main/graph/badge.svg)](https://codecov.io/gh/your-username/your-repo)

> _Note:_ This document is intended to be relatively short. Be concise and precise. Assume the reader has no prior knowledge of your application and is non-technical. 
​
## Partner Intro (Work in progress)
 * Include the names, emails, titles, primary or secondary point of contact at the partner organization
 * Provide a short description about the partner organization. (2-4 lines)

## Description about the project
Our application is a smart, collaborative software platform designed to modernize and streamline the creation of financial and regulatory reports. From an end-user's perspective, it offers a centralized, efficient, and intelligent solution for reporting professionals (like those in finance, legal, ESG, and investor relations teams, initially focusing on Hong Kong listed companies) and their collaborators (such as external auditors, legal reviewers, and designers) to produce complex documents like annual reports, IPO documents, and ESG reports with greater ease, accuracy, and speed.

The core problem we're addressing is the inefficiency, complexity, and often manual nature of traditional report creation processes, which typically involve financial printers and disconnected workflows. Currently, producing these critical documents is often a cumbersome, error-prone, and time-consuming ordeal. It involves juggling multiple file versions, manually ensuring data consistency across various sections and sources, struggling with formatting for strict regulatory compliance, and coordinating feedback from numerous stakeholders. This can lead to increased costs, higher risk of errors, and significant administrative burden. Our application solves this by automating many of these tedious tasks, facilitating real-time collaboration, ensuring data integrity, and simplifying compliance, thus transforming a fragmented and labor-intensive process into a seamless and intelligent one.
​
## Key Features
Our MVP focuses on delivering core functionalities essential for collaborative report creation, management, and approval. The key features are:

1.  **Report Initiation & Structuring:**
    * **Description:** Enables Report Owners to create new reports from scratch, defining their fundamental attributes and layout.
    * **Details:**
        * Set up basic report information: Report Type & Title (e.g., Annual Report), Company Name, Fiscal Year, Stock Code.
        * Choose or customize design templates, including text styles (fonts, colors, spacing, paragraphing, headings).
        * Define the report structure by creating sections and sub-sections.

2.  **Collaborative Content Creation & Editing:**
    * **Description:** Allows multiple users (like Legal Officers and Accountants) to work on the document content simultaneously with robust editing tools.
    * **Details:**
        * Co-editing of text with rich text formatting capabilities (styles, headers, paragraphing, dividers).
        * In-document commenting and tagging of teammates for discussions and task assignment.

3.  **User and Access Management:**
    * **Description:** Provides Report Owners with control over who can access the report and what actions they can perform.
    * **Details:**
        * Assign roles (e.g., Report Owner, Content Editor, Finance Accountant, Designer, Reviewer) with predefined permissions.
        * Implement control functions like section lock, style lock, and freezing versions to prevent unauthorized edits before publication.

4.  **Financial Data Integration & Annotation (Basic):**
    * **Description:** Allows accountants to integrate financial data from spreadsheets and link it within the report, ensuring consistency.
    * **Details:**
        * Upload Excel tables.
        * Map financial data from uploaded tables to the report text.
        * Create annotations and footnotes for specific data points.

5.  **Graphic Management:**
    * **Description:** Facilitates the management and insertion of visual assets to maintain brand consistency and enhance report aesthetics.
    * **Details:**
        * A central photo/graphic library for users to upload and manage images.
        * Ability for users (especially Designers and Legal Officers) to insert images and visual dividers into the report.
        * Basic image editing and layout control.

6.  **Review, Approval & Versioning:**
    * **Description:** Streamlines the final review and approval stages, ensuring proper oversight before publication, and maintains a history of changes.
    * **Details:**
        * A dedicated review mode for users like Senior Management Reviewers, allowing them to view and comment without editing rights.
        * A formal approval mechanism for the Report Owner or designated approvers to sign off on the final version.
        * Access to version history to track changes and revert if necessary.

## Instructions (Work in progress)
 * Clear instructions for how to use the application from the end-user's perspective
 * How do you access it? For example: Are accounts pre-created or does a user register? Where do you start? etc. 
 * Provide clear steps for using each feature described in the previous section.
 * This section is critical to testing your application and must be done carefully and thoughtfully.

### Access the homepage

Link to HKFR: [https://hkfr.live](https://hkfr.live)
 


## Tech Stack

The diagram below illustrates the architecture

> The diagram below can also be viewed online at [lucidchart](https://lucid.app/lucidchart/3c9c583f-f7fd-4adf-bd7a-776f838c341b/edit?viewport_loc=-325%2C-151%2C4148%2C1469%2C0_0&invitationId=inv_c7c03b56-da0f-4dd0-805d-a6b7b02a68e6) You need a lucid account (free) to view it


![hkfr](./diagram/hkfr_highlevel.png)

Our tech stack is designed for scalability, security, and ease of collaboration, as illustrated in the architecture diagram above.

- **Frontend:** Users interact with the application via a web interface, which communicates securely through the GCP External HTTP(S) Load Balancer and API Gateway.
- **Backend:** The core application logic runs in a GKE (Google Kubernetes Engine) cluster, managed by ArgoCD for continuous deployment. The backend services are containerized using Docker and orchestrated by Kubernetes.
- **Data Storage:** We use Google Cloud SQL for relational data, Google Cloud Storage for file assets, and Secret Manager for secure management of sensitive information.
- **CI/CD & Infrastructure:** Source code is managed on GitHub. CI/CD pipelines are implemented using GitHub Actions, which build Docker images and push them to Google Container Registry. Infrastructure provisioning and management are automated with Terraform and Terragrunt, ensuring reproducible and version-controlled cloud resources.
- **Security:** All communication is secured via HTTPS, and sensitive credentials are managed using Google Secret Manager and Kubernetes secrets.

This stack enables rapid development, robust deployment, and secure, reliable operation of the HKFR application.

### Front End

### Back End

### Infrstructure

The whole hkfr application runs on **Google Cloud Platform**. We have a dedicated folder [infra](./infra/) that documents the infrastructure setup of hkfr. Please read the [Infrastructure README.md](./infra/README.md) to understand how hkfr is hosted on the cloud.

We use **Terraform** as our Infrastructure as Code (IaC) tool to manage and provision our Google Cloud Platform resources. Terraform allows us to:

* **Version Control Infrastructure:** All infrastructure configurations are stored in code, enabling version control, code review, and change tracking
* **Consistency & Reproducibility:** Infrastructure can be consistently deployed across different environments (development, staging, production)
* **Automated Resource Management:** Terraform automatically handles resource dependencies and ensures proper provisioning order
* **State Management:** Terraform maintains the current state of our infrastructure, making it easy to track changes and rollback if needed
* **Collaboration:** Team members can review infrastructure changes through pull requests before applying them

Our Terraform configurations are organized in the `infra/` directory and use Terragrunt for managing multiple environments and reducing code duplication.

### Release Engineering

We leverge **Github Actions** for automated testing and **ArgoCD** for a GitOps-based automated deployment approach. 

#### Continuous Integration (CI) - Github Actions
- **Trigger:** Pipeline runs automatically on every push to main branch and pull request
- **Build Process:** 
  - Builds Docker images for all services
  - Runs unit tests and integration tests
  - Performs code quality checks (linting, security scanning)
  - Pushes images to Google Container Registry (GCR)
- **Quality Gates:** Pipeline fails if tests fail or code quality checks don't pass

#### Continuous Deployment (CD) - ArgoCD
- **ArgoCD Integration:** After successful CI, ArgoCD automatically detects new image versions
- **Deployment Strategy:** Uses rolling updates to ensure zero-downtime deployments
- **Environment Management:** Separate ArgoCD applications for different environments (testing, staging, production)

### ArgoCD Deployment Management

**ArgoCD** serves as our GitOps deployment tool, managing application deployments in our GKE cluster:

#### Key Features
- **GitOps Workflow:** ArgoCD continuously monitors our Git repository for changes to Kubernetes manifests
- **Automatic Sync:** When new commits are pushed to the main branch, ArgoCD automatically syncs the changes to the cluster
- **Rollback Capability:** Easy rollback to previous versions if issues arise
- **Health Monitoring:** Real-time monitoring of application health and deployment status

#### Deployment Process
1. **Code Push:** Developer pushes code to main branch
2. **CI Pipeline:** GitHub Actions builds and tests the code, pushes new Docker images
3. **ArgoCD Detection:** ArgoCD detects new image tags in Kubernetes manifests
4. **Automatic Deployment:** ArgoCD applies changes to the cluster using rolling updates
5. **Health Check:** ArgoCD monitors deployment health and provides status feedback

#### Access and Management
- **Web UI:** Access ArgoCD dashboard at https://argocd.hkfr.live
- **Credentials:** Contact Zhen Yuan (@zhenyuan1001) for admin access
- **Application Management:** Create, update, and monitor applications through the web interface
- **Sync Policies:** Configure automatic or manual sync based on deployment requirements

This GitOps approach ensures consistent, auditable, and reliable deployments while maintaining full control over the deployment process.

 
## Development requirements and Github Workflow (Work in progress)

### Build and Run Application Locally

TODO: Instruction to run HKFR locally

### Build and Run Application on Google Cloud

**Please follow instruction in [develop-on-cloud.md](./develop-on-cloud.md) to understand how hkfr is deployed to cloud.**

In short, we use `terraform/terragrunt` to provision google cloud resources.

```bash
cd infra
cd live/projects
terragrunt run-all plan && terragrunt run-all apply # To deploy cluster level resources
cd ..
cd live/kubernetes/us-central1/testing
terragrunt run-all plan && terragrunt run-all apply
```

For details after resource provision, please check [develop-on-cloud.md](./develop-on-cloud.md)

We use **ArgoCD** to manage application deployment. ArgoCD is deployed in our GKE cluster and is public accessible via following link:

https://argocd.hkfr.live

To login, use `admin` as username. Ask Zhen Yuan (@zhenyuan1001) on discord for the password.

Once inside, you can create application and deploy it into our cluster.


### Github Workflow

We use **GitHub Actions** for automated testing and continuous integration. Our workflow includes:

#### Automated Testing
- **Unit Tests**: Comprehensive test suite using Vitest with 100% test success rate
- **Coverage Reports**: Automatic generation and upload to Codecov
- **Multi-Node Testing**: Tests run on Node.js 18.x and 20.x
- **Build Verification**: Ensures the application builds successfully

#### Workflow Triggers
- **Push to main/develop**: Full CI/CD pipeline runs
- **Pull Requests**: Automated testing and build verification
- **PR Comments**: Automatic test result comments on pull requests

#### Test Commands
```bash
# Run tests locally
cd hkfr
npm run test          # Watch mode
npm run test:run      # Single run
npm run test:coverage # With coverage report
```

#### GitHub Actions Workflows
- **`.github/workflows/test.yml`**: Basic unit testing workflow
- **`.github/workflows/ci.yml`**: Comprehensive CI/CD pipeline
- **`.github/workflows/pr-check.yml`**: Pull request validation
- **`.github/workflows/status-badge.yml`**: Status badge updates

## Coding Standards and Guidelines
 Keep this section brief, a maximum of 2-3 lines. You would want to read through this [article](https://www.geeksforgeeks.org/coding-standards-and-guidelines/) to get more context about what this section is for before attempting to answer.
  * These are 2 optional resources that you might want to go through: [article with High level explanation](https://blog.codacy.com/coding-standards-what-are-they-and-why-do-you-need-them/) and [this article with Detailed Explanation](https://google.github.io/styleguide/)
​
 ## Licenses 
​
 Keep this section as brief as possible. You may read this [Github article](https://help.github.com/en/github/creating-cloning-and-archiving-repositories/licensing-a-repository) for a start.
​
 * What type of license will you apply to your codebase? And why?
 * What affect does it have on the development and use of your codebase?
