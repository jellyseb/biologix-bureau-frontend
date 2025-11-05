# BioLogix Project Overview

## Project Purpose
The BioLogix Bureau project aims to provide specialized, regulation-aware, and SEO-optimized blog content for UK logistics and life science SMEs. The core offering is a content service that combines AI speed with expert human editing to help clients generate leads, build authority, and navigate complex communication challenges in regulated supply chains.

## Technical Stack
*   **Frontend:** HTML, CSS, JavaScript.
*   **Backend:** n8n (local install) for workflow automation and handling webhook requests.

## Building and Running
This project is a static website with client-side interactivity and a backend integration via webhooks to a local n8n instance.

*   **To run the website:**
    1.  Navigate to the `personal-website` directory.
    2.  Run a local web server (e.g., `python -m http.server 8080`).
    3.  Access the website at `http://localhost:8080`.
*   **Prerequisites:**
    *   Ensure an n8n instance is running locally and is accessible at `http://localhost:5678`.
    *   Ensure all the required n8n workflows are created and activated.

## Implemented Workflows

### 1. Blog Submission & Review
*   **Form:** `blog-form.html`
*   **Review Page:** `blog-review.html`
*   **Tracking Dashboard:** `tracking.html`
*   **Functionality:**
    *   Users can request new blog posts via the `blog-form.html`.
    *   Admins can track all submissions on the `tracking.html` dashboard.
    *   The dashboard allows for viewing details, editing, and managing the approval process.
    *   A login system on `blog-review.html` allows users to access their specific blog posts using their email and a unique `blogId`.

### 2. Admin Review & Modification Loop
*   **Functionality:**
    *   Admins can access blog posts in "edit mode" directly from the tracking page.
    *   Users can submit modification requests through the `blog-review.html` page.
    *   Modification requests are stored in Airtable and trigger an email notification to the admin.
    *   Admins can view the modification request history on the `blog-review.html` page while editing.
    *   Admins can save their edits and notify the user that a new version is ready for review.

### 3. Approval & Payment Workflow
*   **Functionality:**
    *   Admins can approve a blog post from the `blog-review.html` page.
    *   On approval, the blog's status is updated to "Published" in Airtable.
    *   The admin is redirected to a placeholder payment page (`payment.html`).
    *   A "Confirm Payment" button appears on the `tracking.html` dashboard for published posts.
    *   Clicking this button triggers a final confirmation email to the user.

### 4. Prospect & Pilot Program Registration
*   **Forms:** Located on `index.html`.
*   **Functionality:**
    *   The "Join Pilot Program" form captures user applications, saves them to a dedicated Airtable table, and notifies the admin.
    *   The "Register Interest" form captures prospect information, saves it to Airtable, and notifies the admin.

### 5. Delete Functionality
*   **Functionality:**
    *   The "Delete" button on the `tracking.html` page is fully functional.
    *   It triggers an n8n workflow that deletes the corresponding record from Airtable.
