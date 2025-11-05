# BioLogix Airtable Migration - Next Steps

This document outlines the remaining steps to complete the migration from using `localStorage` to using Airtable as the database for the BioLogix website.

---

### Part 1: Finalize Airtable Data Fetching

The immediate next step is to resolve the connection issue with the Airtable API.

1.  **Fix 401 Authorization Error:**
    *   The last error we encountered was a `401 Authorization failed`. This means the Personal Access Token is incorrect or not formatted properly.
    *   **Action:** In your Airtable account, generate a **new** Personal Access Token. Ensure it has the correct scopes (`data.records:read`, `data.records:write`, `schema.bases:read`) and access to the "Blog Submissions" base.
    *   **Action:** In the `get-all-submissions-handler.json` n8n workflow, go to the **HTTP Request** node. In the `Authorization` header's **Value** field, carefully enter `Bearer ` (with a space), followed immediately by your new token.

2.  **Confirm Successful Data Fetching:**
    *   **Action:** Test the webhook URL (`http://localhost:5678/webhook/get-all-submissions-test`) in your browser. Confirm that it returns a JSON array of all your records, with each record containing a `fields` object with all your data.

---

### Part 2: Migrate the Tracking Dashboard (`tracking.html`)

Once we can successfully fetch data, we need to update the dashboard to display it.

1.  **Modify `tracking.html` JavaScript:**
    *   **Action:** I will update the `loadSubmissions` function to call the `get-all-submissions-test` webhook using `fetch()` instead of reading from `localStorage`.
    *   **Action:** I will update the code to parse the data from the Airtable API response. The structure is slightly different (e.g., `record.fields.topic` instead of `submission.topic`).
    *   **Action:** I will update the "Review & Edit" link to use the Airtable record ID (e.g., `?id=rec...`) for a more reliable way to identify records.

---

### Part 3: Migrate the Blog Review Page (`blog-review.html`)

Next, we need to update the review page to fetch its data from Airtable.

1.  **Create a New n8n Workflow (`get-submission-details-handler.json`):**
    *   **Action:** I will create a new workflow that receives a record ID from a URL parameter (e.g., `.../get-submission-details?id=rec...`).
    *   **Action:** This workflow will use an HTTP Request node to fetch only that specific record from Airtable.

2.  **Modify `blog-review.html` JavaScript:**
    *   **Action:** I will rewrite the `verifyAccess` function to call this new webhook with the record ID from the URL.
    *   **Action:** I will update the `loadBlogContent` function to populate the page with the data fetched from Airtable.

---

### Part 4: Update All Workflows to Write to Airtable

Finally, we need to update the remaining workflows to modify the records in Airtable, not just read from it.

1.  **`blog-modification-handler.json`:**
    *   **Action:** I will add a node to update the record's `Status` to "Modifications Requested" in Airtable.

2.  **`blog-repost-notify-handler.json`:**
    *   **Action:** I will add a node to update the `perplexityPrompt` field (the blog content) and the `Status` in the Airtable record.

3.  **`blog-approval-handler.json`:**
    *   **Action:** I will add a node to update the record's `Status` to "Approved" in Airtable.

---
last, let s provide me with a file that include the prompt for perplexity itself. or at least a nice format by email.



When you are ready to resume, we will start with **Part 1, Step 1** to fix the authorization error.
