# Intranet Marketplace

## Overview

The Intranet Marketplace is a full-stack SharePoint Online application built using the SharePoint Framework (SPFx), React, and TypeScript. Developed for the Calgary Drop-In Centre Donation Centre, the solution provides an internal marketplace where staff can browse available resale items, view item details, submit purchase requests, and track reservations through a secure Microsoft 365 environment.

Donation Centre staff and authorized volunteers manage inventory through a simple, low-effort workflow designed to minimize additional labour while improving visibility and inventory accuracy.

The platform leverages SharePoint Online, Microsoft Entra ID, and Role-Based Access Control (RBAC) to provide a secure, scalable, and maintainable internal marketplace.

The application supports the complete lifecycle from inventory intake and listing management to reservation approval, pickup scheduling, transaction tracking, analytics, and administrative reporting.

---

## Version History

### Current version: 4.1.0.0

| Version | Phase                                       | Comments                                                                                            |
| ------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 5.1.0.0 | Documentation (Code Refactoring & Cleanup)  | Updated README and reorganized the codebase for improved maintainability and readability.           |
| 5.0.0.0 | Documentation Setup                         | Finalized project documentation, user guides, technical documentation, and deployment instructions. |
| 4.1.0.0 | Client Approval                             | Final client approval and project sign-off.                                                         |
| 4.0.0.0 | Final Client Review and Revisions           | Completed final project demonstration and client review.                                            |
| 3.3.0.0 | Non-Functional Requirements Revisions       | Applied updates based on stakeholder feedback.                                                      |
| 3.2.0.0 | Client Review (Non-Functional Requirements) | Presented non-functional requirements for stakeholder review and feedback.                          |
| 3.1.0.0 | Non-Functional Requirements Testing         | Tested performance, security, reliability, and usability requirements.                              |
| 3.0.0.0 | Non-Functional Requirements Development     | Implemented non-functional requirements and supporting enhancements.                                |
| 2.3.0.0 | Functional Requirements Revisions           | Applied changes based on client feedback.                                                           |
| 2.2.0.0 | Client Review (Functional Requirements)     | Presented functional requirements for stakeholder review and approval.                              |
| 2.1.0.0 | Functional Requirements Testing             | Tested and validated completed functional requirements.                                             |
| 2.0.0.0 | Functional Requirements Development         | Developed and implemented project functional requirements.                                          |
| 1.0.0.0 | Environment Setup                           | Configured development environment, repositories, and deployment prerequisites.                     |

---

## Minimal Path to Awesome

### Clone Repository

```bash
git clone <repository-url>
cd marketplace
```

### Install Dependencies

Ensure that you are in the solution folder.

```bash
npm install -g @rushstack/heft
npm install
```

### Run the Solution

```bash
heft start
```

### Alternative SPFx Commands

Serve the solution locally:

```bash
gulp serve
```

Create a production bundle:

```bash
gulp bundle --ship
```

Package the solution for deployment:

```bash
gulp package-solution --ship
```

---

## Deploy to SharePoint Online

1. Upload the generated `.sppkg` file to the SharePoint App Catalog.
2. Deploy the solution.
3. Run the PnP PowerShell provisioning script.
4. Create and configure the required groups:
   - Marketplace Customers
   - Marketplace Staff
   - Marketplace Managers

5. Seed demonstration data (optional).
6. Assign users to the appropriate groups.

---

## Additional Commands

Display available Heft commands:

```bash
heft --help
```

Display available Gulp commands:

```bash
gulp --help
```

## Team

- Aashish Arun
- Daniel Pena Guzman
- Safa Nathani
- Anderson Neves

---

## Acknowledgements

Special thanks to:

- Shawn Simlik — Instructor & Capstone Advisor
- Ryan O'Neill — Donation Centre Operations
- Nick Bateman — Senior IT Manager / Client Liaison
- Calgary Drop-In Centre Donation Centre Team

for their guidance, collaboration, and support in this project.
