# Blog Submission and Review Process Flow

This document outlines the end-to-end process flow for submitting, tracking, and reviewing a blog post using the Airtable-backed system.

---

### Step 1: Blog Form Submission

1.  **User Action:** The user opens `blog-form.html` in their browser, fills out the form with all the blog requirements, and clicks the "Send Request" button.

2.  **Client-Side JavaScript (`blog-form.html`):**
    *   The JavaScript on the page intercepts the form submission.
    *   It collects all the data from the form fields.
    *   It constructs a JSON object containing this data.
    *   It sends this JSON data as the `body` of a `POST` request to the n8n webhook at `http://localhost:5678/webhook/blog-form-webhook`.

---

### Step 2: New Record Creation in Airtable

1.  **n8n Workflow (`blog Form Handler.json`):**
    *   The "Webhook" node in this workflow receives the `POST` request from the form.
    *   The data from the form is passed to the next node, an "HTTP Request" node.

2.  **HTTP Request Node (Create Record):**
    *   This node is configured to make a `POST` request to the Airtable API endpoint for creating records (`https://api.airtable.com/v0/appB1TRPiD3sXb5vg/Blog%20Submissions`).
    *   It sends the form data (from `$json[0].body`) in the request body, formatted according to the Airtable API specifications.
    *   The `Authorization` header contains your Personal Access Token.

3.  **Airtable:**
    *   Airtable receives the request and creates a new record (a new row) in your "Blog Submissions" table with the data from the form.

---

### Step 3: Viewing Submissions on the Dashboard

1.  **User Action:** The user opens the tracking dashboard by navigating to `http://localhost:8080/tracking.html`.

2.  **Client-Side JavaScript (`tracking.html`):**
    *   The `loadSubmissions` function is called when the page loads.
    *   It makes a `GET` request to the n8n webhook at `http://localhost:5678/webhook/get-all-submissions-test`.

3.  **n8n Workflow (`get-all-submissions-handler.json`):**
    *   The "Webhook" node in this workflow receives the `GET` request.
    *   It triggers an "HTTP Request" node.
    *   This node makes a `GET` request to the Airtable API to list all records in the "Blog Submissions" table.
    *   The n8n webhook returns the list of records (as a JSON array) to the `tracking.html` page.

4.  **Displaying Data (`tracking.html`):**
    *   The JavaScript on the page receives the JSON array of records.
    *   It dynamically creates a "submission card" for each record, populating it with the data. *(Note: This is the step that is currently not working as expected due to the empty `fields` object issue.)*

---

### Step 4: Accessing the Blog Review Page

1.  **User Action:** On the `tracking.html` page, the user clicks the "Review & Edit" button for a specific submission.

2.  **Client-Side JavaScript (`tracking.html`):**
    *   The link for this button is dynamically generated to include the Airtable record ID for that submission.
    *   The user is navigated to a URL like `http://localhost:8080/blog-review.html?id=RECORD_ID&edit=true`.

3.  **Client-Side JavaScript (`blog-review.html`):**
    *   When the page loads, the `verifyAccess` function is called.
    *   It extracts the `RECORD_ID` from the URL's query parameters.
    *   It makes a `GET` request to the n8n webhook at `http://localhost:5678/webhook/get-submission-details?id=RECORD_ID`.

---

### Step 5: Displaying the Blog for Review

1.  **n8n Workflow (`get-submission-details-handler.json`):**
    *   The "Webhook" node in this workflow receives the `GET` request with the record ID.
    *   It triggers an "HTTP Request" node.
    *   This node makes a `GET` request to the Airtable API to retrieve the single record matching the provided ID.
    *   The n8n webhook returns the single record's data to the `blog-review.html` page.

2.  **Displaying Data (`blog-review.html`):**
    *   The JavaScript on the page receives the JSON object for the single record.
    *   The `loadBlogContent` function is called, which populates the review page with the data from the record. *(Note: This is also affected by the empty `fields` object issue.)*

This completes the flow from submission to review. The remaining actions (Approve, Modify, etc.) on the `blog-review.html` page will trigger other n8n webhooks that you will need to configure to update the records in Airtable.
