# BioLogix Project Overview

## Project Purpose
The BioLogix Bureau project aims to provide specialized, regulation-aware, and SEO-optimized blog content for UK logistics and life science SMEs. The core offering is a content service that combines AI speed with expert human editing to help clients generate leads, build authority, and navigate complex communication challenges in regulated supply chains.

## Technical Stack
*   **Frontend:** HTML, CSS (primarily Tailwind CSS via CDN and inline styles, with some custom CSS), JavaScript.
*   **Backend:** Python, Node.js (as indicated by the user, likely for backend processing or automation).
*   **Automation/Integration:** n8n (local install), used for handling form submissions and potentially triggering content generation workflows.

## Building and Running
This project appears to be a static website with client-side interactivity and a backend integration via webhooks.

*   **To view the main website:** Open `index.html` in a web browser.
*   **To use the blog writing service form:** Open `Form.html` in a web browser.
    *   **Prerequisite:** Ensure an n8n instance is running locally and configured to listen for POST requests at `http://localhost:5678/webhook/blog-form-webhook`. The form data will be sent to this webhook, and a success message indicates that a prompt will be generated and saved to the `Form_Requests` directory.

## Development Conventions
*   **Styling:** Primarily uses Tailwind CSS for utility-first styling, supplemented by inline styles and a minimal `styles.css` file.
*   **Form Handling:** Client-side JavaScript handles form submissions, sending data to a local n8n webhook.
*   **Content Generation Workflow:** The `Form.html` suggests an automated workflow where form submissions trigger prompt generation, likely orchestrated by n8n.
*   **Project Structure:** The project includes a main landing page (`index.html`), a dedicated form (`Form.html`), and directories for `Form_Requests` (where generated prompts are saved) and `Info` (containing project brief). The `Web page` directory is present but its specific contents were not explored in detail.
