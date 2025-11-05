### **Deployment Project Plan: BioLogix Bureau Live Deployment (Revised)**

**Goal:** Deploy the static frontend and n8n backend to make the BioLogix Bureau website fully functional on the public internet, addressing critical gaps in the initial plan.

---

#### **Phase 1: Prepare Your Codebase**

1.  **Create Dedicated GitHub Repositories:**
    *   **Frontend Repository:** This repository should contain all your static frontend code (HTML, CSS, and JavaScript files from `src/`, including `assets/js/`).
    *   **n8n Workflows Repository:** This repository should contain your n8n workflow JSON files (`n8n-workflows/`). This separation is crucial for independent deployment and management.
    *   *Action:* If not already separated, create new GitHub repositories and move the respective codebases.
        *   *Note on Frontend Repository:* Exclude development-related files like `package.json`, `package-lock.json`, `jest.config.js`, and the `node_modules` directory if they are not essential for the deployed static site. These are typically for local development and testing, not for the production build.

2.  **Export n8n Workflows:**
    *   From your local n8n instance, export all necessary workflows (e.g., `blog Form Handler.json`, `Blog Research Prompt Generator.json`, etc.) as JSON files into your `n8n-workflows` GitHub repository. This ensures your deployed n8n instance has the correct logic.

3.  **Centralize Webhook Base URL in Frontend:**
    *   Create a new JavaScript file, e.g., `src/assets/js/config.js`.
    *   Add a variable to this file to hold the base URL for your n8n webhooks:
        ```javascript
        // src/assets/js/config.js
        const N8N_WEBHOOK_BASE_URL = 'http://localhost:5678'; // Default for local development
        // In production, this will be updated to your Railway n8n URL
        ```
    *   Include this `config.js` file in your HTML pages *before* any other scripts that use `N8N_WEBHOOK_BASE_URL`.
    *   Modify `blog-form.js`, `blog-review.js`, and `tracking.js` to use `N8N_WEBHOOK_BASE_URL` instead of hardcoded `http://localhost:5678`.
        *   **Example:** `fetch(`${N8N_WEBHOOK_BASE_URL}/webhook/blog-form-webhook`, { ... });`

---

#### **Phase 2: Deploy the Static Frontend (using Netlify)**

1.  **Address Frontend Relative Paths:**
    *   **Review Image Paths:** Your current HTML uses relative paths like `../img/BLB Logo.png`. Ensure that when your frontend repository is deployed, these paths correctly resolve. If your `src` directory is the base for Netlify, then `img/BLB Logo.png` might be correct. If your `Web page` directory is the base, then `img/BLB Logo.png` might need to be adjusted to `assets/img/BLB Logo.png` or similar, depending on your final repository structure.
    *   **Review Script Paths:** Confirm that script paths like `./assets/js/config.js`, `./assets/js/promptGenerator.js`, `./assets/js/blog-form.js` are correct relative to your HTML files in the deployed environment.

2.  **Sign Up for Netlify:**
    *   Go to [netlify.com](https://www.netlify.com/) and sign up using your GitHub account.

3.  **Create a New Site from Git:**
    *   In Netlify, click on **"Add new site"** -> **"Import an existing project"**.
    *   Select **"GitHub"** and authorize Netlify to access your repositories.
    *   Choose your **frontend GitHub repository**.

4.  **Configure Build Settings:**
    *   **Owner:** Your GitHub username.
    *   **Repository:** Select your frontend repository.
    *   **Base directory:** Specify the root directory of your static files (e.g., `src` if your HTML files are inside `src`).
        *   *Note:* In your local development environment, your project might be nested within a `Web page` directory (e.g., `C:\Users\spagn\Documents\Phoenix Code\BioLogix\Web page\Windsurf\CascadeProjects`). When deploying to Netlify, ensure that the `src` directory is treated as the root of your site.
    *   **Build command:** Leave this blank (your project is static HTML/CSS/JS, no build step needed).
    *   **Publish directory:** Leave this blank (Netlify will automatically detect your static files).
    *   Click **"Deploy site"**.

5.  **Verify Frontend Deployment:**
    *   Netlify will provide a temporary URL (e.g., `your-site-name.netlify.app`).
    *   Visit this URL to ensure your frontend pages load correctly, paying close attention to images and script loading.

6.  **Set up Custom Domain (Optional but Recommended):**
    *   In Netlify, navigate to **"Site settings"** -> **"Domain management"** -> **"Add custom domain"**.
    *   Follow Netlify's instructions to configure your DNS records (typically CNAME and A records) with your domain registrar.

---

#### **Phase 3: Deploy the n8n Backend (using Railway)**

1.  **Sign Up for Railway:**
    *   Go to [railway.app](https://railway.app/) and sign up using your GitHub account.

2.  **Create a New Project:**
    *   Click **"New Project"**.

3.  **Provision a PostgreSQL Database:**
    *   Within your new Railway project, click **"Add"** -> **"Database"** -> **"PostgreSQL"**.
    *   This will provision a PostgreSQL database instance for n8n to store its data. Railway will provide connection details (host, port, user, password, database name). Keep these safe.

4.  **Deploy n8n Service:**
    *   Within the same Railway project, click **"Add"** -> **"Deploy from GitHub Repo"** (or "New Empty Service" if you're using a Docker image directly).
    *   **Option A (Using n8n Docker Image - Recommended for simplicity):**
        *   Choose "Deploy from Docker Image".
        *   Image: `n8nio/n8n:1.113.3` (It's recommended to use a specific stable version to avoid unexpected breaking changes. Check n8n's Docker Hub for the latest stable release.)
        *   **Environment Variables:** Configure the following:
            *   `N8N_HOST`: This will be the public URL Railway assigns to your n8n instance (e.g., `https://your-n8n-instance.railway.app`).
            *   `WEBHOOK_URL`: Same as `N8N_HOST`.
            *   `N8N_BASIC_AUTH_USER`: Choose a strong username for n8n UI access.
            *   `N8N_BASIC_AUTH_PASSWORD`: Choose a strong password for n8n UI access.
            *   *Security Note:* For production environments, consider implementing more robust security measures such as limiting access to the n8n UI, using a reverse proxy with additional authentication layers, and regularly updating n8n to the latest stable version.
            *   `DB_TYPE`: `postgres`
            *   `DB_POSTGRES_HOST`: (From your provisioned PostgreSQL database)
            *   `DB_POSTGRES_PORT`: (From your provisioned PostgreSQL database)
            *   `DB_POSTGRES_DATABASE`: (From your provisioned PostgreSQL database)
            *   `DB_POSTGRES_USER`: (From your provisioned PostgreSQL database)
            *   `DB_POSTGRES_PASSWORD`: (From your provisioned PostgreSQL database)
            *   `GENERIC_TIMEZONE`: `Europe/London` (or your preferred timezone).
            *   `N8N_EDITOR_BASE_URL`: `https://your-n8n-instance.railway.app/`
            *   `N8N_PROTOCOL`: `https`
            *   `N8N_PORT`: `443` (or the port Railway assigns for HTTPS)
            *   `N8N_PATH`: `/`
            *   `N8N_PUSH_WEBHOOKS_ON_STARTUP`: `true` (ensures webhooks are registered)
    *   **Option B (Deploy from GitHub Repo with Dockerfile):**
        *   If you have a `Dockerfile` in your `n8n-workflows` repository that builds and runs n8n, select that repository.
        *   Configure the same environment variables as in Option A.

5.  **Deploy n8n:** Railway will build and deploy your n8n instance.

6.  **Import n8n Workflows:**
    *   Once your n8n instance is running on Railway, access its UI via the `N8N_HOST` URL.
    *   Log in using your `N8N_BASIC_AUTH_USER` and `N8N_BASIC_AUTH_PASSWORD`.
    *   Import your exported n8n workflow JSON files (`n8n-workflows/`) into this new n8n instance.

7.  **Reconfigure Airtable Credentials in Deployed n8n:**
    *   In your deployed n8n UI, go to **"Credentials"**.
    *   Create new Airtable credentials using the **Personal Access Token** you generated in Airtable (ensuring it has `data.records:read`, `data.records:write`, `schema.bases:read` scopes and access to your "Blog Submissions" base).
    *   Update all your imported workflows to use these new credentials.

8.  **Activate Workflows:**
    *   Activate all your imported workflows in the deployed n8n instance.

9.  **Get Public n8n Webhook URLs:**
    *   For each active webhook in n8n, you will find its public URL (e.g., `https://your-n8n-instance.railway.app/webhook/blog-form-webhook`). These are the URLs your frontend will call.

---

#### **Phase 4: Connect Frontend to Backend & Address CORS**

1.  **Retrieve Public n8n Base URL:**
    *   Copy the public URL provided by Railway for your deployed n8n instance (e.g., `https://your-n8n-instance.railway.app`).

2.  **Configure CORS in n8n:**
    *   In your Railway n8n service's environment variables, add:
        *   `WEBHOOK_CORS_ALLOW_ORIGINS`: `https://your-netlify-site.netlify.app` (or your custom domain, e.g., `https://www.yourdomain.com`). This tells n8n to accept requests from your frontend domain. If you have multiple origins, separate them with commas.
        *   `N8N_CORS_OPTIONS`: `true` (or `https://your-netlify-site.netlify.app` if you want to be more specific).

3.  **Update Frontend JavaScript Files:**
    *   Go back to your **frontend GitHub repository**.
    *   Edit the `src/assets/js/config.js` file.
    *   Replace `http://localhost:5678` with your new public n8n base URL.
        ```javascript
        // src/assets/js/config.js
        const N8N_WEBHOOK_BASE_URL = 'https://your-n8n-instance.railway.app'; // Updated for production
        ```
    *   **Ensure `mode: 'cors'` is used in all `fetch` calls:**
        *   Review `blog-form.js`, `blog-review.js`, and `tracking.js`.
        *   Add `mode: 'cors'` to the `fetch` options for every call to an n8n webhook.
        *   **Example:**
            ```javascript
            const response = await fetch(`${N8N_WEBHOOK_BASE_URL}/webhook/blog-form-webhook`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                mode: 'cors', // Add this line
                body: JSON.stringify(formData)
            });
            ```

4.  **Implement Defensive Checks for Airtable Data Structure:**
    *   Review `blog-review.js` and `tracking.js` where Airtable data is consumed.
    *   Add optional chaining (`?.`) or explicit checks for `record.fields` and its properties to prevent errors if data is missing or malformed.
    *   **Example:** Change `record.fields.topic` to `record.fields?.topic || 'N/A'`.
    *   **Consider Comprehensive Error Handling:** Beyond defensive checks for data structure, implement more comprehensive error handling for `fetch` calls. This includes catching network errors, checking for non-200 HTTP responses, and providing user-friendly feedback (e.g., displaying an error message to the user if a submission fails or data cannot be loaded).

5.  **Consider Timeout & Retry Logic (Advanced):**
    *   For production-grade reliability, consider implementing timeout and retry mechanisms for your `fetch` calls. This can prevent silent failures if the backend is slow or temporarily unavailable.
    *   This is an advanced topic and might involve custom `fetch` wrappers or libraries.

6.  **Commit and Push Changes:**
    *   Commit these changes to your frontend GitHub repository.
    *   Push the changes to GitHub.
    *   Netlify (or Vercel) will automatically detect these changes and redeploy your frontend with the updated webhook URLs.

---

#### **Phase 5: Final End-to-End Testing**

1.  **Test Live Frontend:**
    *   Access your live frontend site (via its Netlify URL or custom domain).
    *   Verify that all pages load correctly, including images and scripts.

2.  **Test Form Submission:**
    *   Go to your live `blog-form.html` page.
    *   Submit a new blog request.
    *   Verify that the submission is processed by your live n8n instance and recorded in Airtable. Check your Airtable base.

3.  **Test Tracking and Review:**
    *   Access your live `tracking.html` dashboard.
    *   Verify that it fetches and displays submissions from Airtable via your live n8n.
    *   Click on a "Review & Edit" link and ensure the `blog-review.html` page loads the content correctly from your live n8n.
    *   Test approving, modifying, and rejecting a blog post to ensure all n8n workflows are functioning as expected.

---