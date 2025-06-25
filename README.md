# CHKL​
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
 
## Development requirements (Work in progress)

### Tech Stack

### Build and Run Application Locally
 
 
## Deployment and Github Workflow (Work in progress)
​
### Infrstructure

The whole hkfr application runs on **Google Cloud Platform**. We have a dedicated folder [infra](./infra/) that documents the infrastructure setup of hkfr. Please read the [README.md](./infra/README.md) to understand how hkfr is hosted on the cloud.

## Develop on cloud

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

### Github Workflow

### Deployment Instructions

We use **ArgoCD** to manage application deployment. ArgoCD is deployed in our GKE cluster and is public accessible via following link:

https://argocd.hkfr.live

To login, use `admin` as username. Ask Zhen Yuan (@zhenyuan1001) on discord for the password.

Once inside, you can create application and deploy it into our cluster.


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
