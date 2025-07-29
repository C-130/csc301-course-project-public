
# HKFR Application Understanding

## High-Level Overview

The HKFR application is a collaborative, web-based platform designed to streamline the creation of financial and regulatory reports for companies, with an initial focus on those listed in Hong Kong. It aims to replace the traditional, manual, and often inefficient workflows involving multiple stakeholders (e.g., finance teams, legal reviewers, auditors, designers) with a centralized, intelligent, and collaborative solution.

The core problem it solves is the complexity, inefficiency, and error-prone nature of producing documents like annual reports, IPO prospectuses, and ESG reports. The platform provides tools for real-time collaboration, data integration, version control, and access management, ultimately aiming to reduce costs, minimize errors, and accelerate the reporting process.

## Key Features

Based on the `README.md` and the codebase, the key features of the MVP include:

*   **Report Initiation & Structuring:** Users can create new reports, define their structure (sections, sub-sections), and apply design templates.
*   **Collaborative Content Creation & Editing:** Multiple users can co-edit report content in real-time, with rich text formatting, commenting, and user tagging capabilities.
*   **User and Access Management:** Report owners can assign roles (e.g., Editor, Reviewer, Designer) with specific permissions and control access to different parts of the report.
*   **Financial Data Integration:** Users can upload financial data from Excel spreadsheets and link it to the report content, ensuring data consistency.
*   **Graphic Management:** A central library for managing and inserting images and other visual assets into the reports.
*   **Review, Approval & Versioning:** A streamlined workflow for reviewing, approving, and tracking different versions of the report.

## Technology Stack

The application is built on a modern, cloud-native technology stack:

*   **Frontend:** A Next.js application built with React, using Tailwind CSS for styling. The frontend is responsible for the user interface and interacts with the backend via a set of RESTful APIs.
*   **Backend:** The backend is built with Node.js and Express.js, running in a Docker container and orchestrated by Kubernetes. It exposes a set of APIs for user authentication, file management, and other application logic.
*   **Database:** The application uses MongoDB for storing user data and document metadata, and likely another database (potentially PostgreSQL, given the `postgres` dependency) for relational data.
*   **Infrastructure:** The entire application is deployed on Google Cloud Platform (GCP), using a variety of services:
    *   **Google Kubernetes Engine (GKE):** For running the containerized backend services.
    *   **Google Cloud SQL:** For managed relational database services.
    *   **Google Cloud Storage:** For storing file assets (e.g., uploaded documents, images).
    *   **Google Secret Manager:** For managing sensitive information like API keys and database credentials.
*   **CI/CD & DevOps:**
    *   **GitHub Actions:** For continuous integration, running tests, and building Docker images.
    *   **ArgoCD:** For continuous deployment, using a GitOps approach to manage deployments to the GKE cluster.
    *   **Terraform & Terragrunt:** For infrastructure as code (IaC), enabling automated and reproducible provisioning of cloud resources.

## Codebase Analysis (`hkfr` directory)

The `hkfr` directory contains the Next.js frontend application. Here's a breakdown of its structure and key components:

*   **`package.json`:** Defines the project's dependencies and scripts. Key dependencies include:
    *   `next`, `react`, `react-dom`: The core components of the Next.js framework.
    *   `tailwindcss`: For utility-first CSS styling.
    *   `vitest`, `@testing-library/react`: For unit and component testing.
    *   `jsonwebtoken`, `bcryptjs`: For user authentication (JWT).
    *   `mongodb`: For interacting with the MongoDB database.
    *   `postgres`: For interacting with a PostgreSQL database.
*   **`src/app/`:** The main application directory, following the Next.js App Router convention.
    *   **`layout.js` and `page.jsx`:** The root layout and home page of the application. The home page serves as a landing page with an overview of the application's features.
    *   **`api/`:** Contains the backend API routes. These are server-side routes that handle requests for user authentication, file management, and other backend logic.
        *   `auth/`: Handles user registration, login, logout, and token verification.
        *   `manage_files/`: Handles file uploads, downloads, and other file management operations.
    *   **`ui/`:** Contains the user interface components, such as buttons, popups, and pages for the dashboard, login, and registration.
*   **`public/`:** Contains static assets like images and icons.
*   **`src/utils/`:** Contains utility functions for database connections (`db.js`) and authentication (`auth.js`).
*   **`src/test/`:** Contains test setup, helpers, and integration tests.

## Overall Architecture

The application follows a classic client-server architecture:

1.  **Client (Frontend):** The Next.js frontend, running in the user's browser, provides the user interface and interacts with the backend APIs.
2.  **Backend (API):** The Node.js/Express.js backend, running on GKE, provides the core application logic, including user authentication, database operations, and file management.
3.  **Database:** MongoDB and potentially PostgreSQL store the application's data.
4.  **File Storage:** Google Cloud Storage is used for storing uploaded files.

The entire infrastructure is managed as code using Terraform and deployed automatically using a GitOps workflow with ArgoCD, which ensures a high degree of automation, consistency, and reliability.
