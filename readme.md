# BioLogix Bureau Website Documentation

## Overview
Complete website system for **BioLogix Bureau** - AI-powered, regulation-aware blog content service for life sciences logistics and pharmaceutical SMEs.

---

## Pages

### 1. index.html - Main Landing Page
**Purpose**: Generate leads for pilot program

**Sections**:
- Sticky header with logo, navigation, CTA button
- Hero section with value proposition
- Features: Cold Chain, Real-Time Tracking, Compliance
- Challenge/Solution comparison (red X vs green check)
- Pricing: Basic (£150/month), Expert (£300/month)
- Pilot Program signup form
- Prospect interest form
- Footer

**Features**: Smooth scrolling, form validation, mobile responsive

---

### 2. blog-form.html - Blog Request Form
**Purpose**: Collect detailed blog requirements from clients

**Form Sections**:
1. **Requestor Info**: Name, email, organization, org type
2. **Project Basics**: Topic, angle/perspective
3. **Audience**: Target audience description
4. **Content Parameters**: Word count, research depth, content styles (checkboxes)
5. **Limitations**: Topics to avoid, specific requirements
6. **Additional**: Tone, notes

**Integration**:
- Submits to n8n via `config.js`'s `ENDPOINTS.BLOG_FORM` (defaulting to `http://localhost:5678/webhook/blog-form-webhook` for local development, but configurable for production).
- Data is processed by n8n workflows and typically stored in Airtable, not `localStorage`.
- Shows success/error messages
- Email validation

---

### 3. tracking.html - Submission Dashboard
**Purpose**: Monitor and manage blog requests

**Features**:
- Statistics: Total, Today, This Week
- Search by topic, name, organization
- Submission cards with all details
- Delete individual or all submissions
- Empty state with CTA

**Data Source**: n8n via `config.js`'s `ENDPOINTS.GET_ALL_SUBMISSIONS` (data typically sourced from Airtable).

---

### 4. payment.html - Payment Confirmation Page
**Purpose**: Displays payment details after blog approval.

### 5. blog-review.html - Blog Approval Page (NEW)
**Purpose**: Clients review completed blogs and provide feedback

**Access Control**:
- Email verification required
- Blog Review ID required
- URL parameters: `?email=user@example.com&id=BLOG-001`
- Matches against localStorage

**Features**:

**Approve Button** (Green)
- Confirms approval
- Sends to n8n: `http://localhost:5678/webhook/blog-approval`
- Shows success message
- Triggers publication email

**Request Modifications Button** (Blue)
Opens comprehensive form:
- **Modification Type** (dropdown): Minor edits, Content restructure, Technical accuracy, Tone adjustment, Add/Remove info, SEO, Other
- **Urgency Level** (dropdown): Low, Medium, High, Urgent
- **Sections** (checkboxes): Title, Introduction, Body, Conclusion, Data, Regulatory
- **Details** (textarea): Specific changes requested
- **Context** (textarea): Additional resources/links
- Sends to n8n: `http://localhost:5678/webhook/blog-modifications`

---

## Design System

### Colors
```
Primary Blue: rgb(1, 23, 80)
Secondary Green: rgb(168, 246, 13)
Accent Red: rgb(131, 24, 80)
Light Gray: #f5f5f5
Dark Gray: #333
Body Text: #555
```

### Typography
- Font: Segoe UI, Tahoma, Geneva, Verdana, sans-serif
- Line height: 1.6

### Icons
- Font Awesome 6.4.0 via CDN

---

## SEO Optimization

### All Pages
- UTF-8 charset
- Mobile viewport
- IE compatibility tag
- Unique page titles
- Meta descriptions
- Keywords
- Canonical URLs
- Robots meta tags
- Favicon

### index.html (Public)
- **Open Graph tags**: Facebook/social sharing
- **Twitter Card tags**: Rich Twitter cards
- **Structured Data** (JSON-LD): Schema.org ProfessionalService with pricing offers
- **Robots**: index, follow
- **Target keywords**: life sciences logistics, pharmaceutical content, cold chain compliance, GDP, MHRA, EMA

### Other Pages (Private)
- **Robots**: noindex, nofollow

---

## Cross-Browser Compatibility

### Supported Browsers
- Chrome (latest) ✅
- Firefox (latest) ✅
- Safari (macOS & iOS) ✅
- Edge (latest) ✅
- Internet Explorer 11 ✅
- Mobile browsers ✅

### Compatibility Features
- IE=edge meta tag
- Responsive viewport
- CSS reset
- CSS Grid & Flexbox
- HTML5 form validation
- LocalStorage API
- Smooth scrolling (graceful degradation)

### Operating Systems
- Windows (7/8/10/11) ✅
- macOS (10.12+) ✅
- Linux ✅
- iOS (12+) ✅
- Android (5.0+) ✅

### Responsive Breakpoints
- Desktop: 1920x1080, 1366x768
- Tablet: 768x1024
- Mobile: 375x667, 414x896
- Media query: `@media (max-width: 768px)`

---

## n8n Integration

### Webhook 1: Blog Form Submission
**Endpoint**: `ENDPOINTS.BLOG_FORM`
**URL**: `${API_BASE_URL}/webhook/blog-form-webhook`
**Method**: POST
**Trigger**: Form submission on blog-form.html

**Payload**:
```json
{
  "requestorName": "string",
  "requestorEmail": "string",
  "organisation": "string",
  "orgType": "string",
  "topic": "string",
  "angle": "string",
  "audience": "string",
  "wordCount": "string",
  "depth": "string",
  "style": ["array"],
  "limitations": "string",
  "requirements": "string",
  "tone": "string",
  "notes": "string",
  "timestamp": "ISO string",
  "submissionDate": "DD/MM/YYYY"
}
```

### Webhook 2: Blog Approval
**Endpoint**: `ENDPOINTS.BLOG_APPROVAL`
**URL**: `${API_BASE_URL}/webhook/blog-approval`
**Method**: POST
**Trigger**: Approve button on blog-review.html

**Payload**:
```json
{
  "email": "string",
  "blogId": "string",
  "action": "approved",
  "timestamp": "ISO string"
}
```
**Action**: Send confirmation email with publication date

### Webhook 3: Modification Request
**Endpoint**: `ENDPOINTS.BLOG_MODIFICATIONS`
**URL**: `${API_BASE_URL}/webhook/blog-modifications`
**Method**: POST
**Trigger**: Submit modifications on blog-review.html

**Payload**:
```json
{
  "email": "string",
  "blogId": "string",
  "modificationType": "string",
  "urgencyLevel": "string",
  "sections": ["array"],
  "details": "string",
  "additionalContext": "string",
  "timestamp": "ISO string"
}
```
**Action**: Notify team, send acknowledgment email, create revision task

### Webhook 4: Get All Submissions
**Endpoint**: `ENDPOINTS.GET_ALL_SUBMISSIONS`
**URL**: `${API_BASE_URL}/webhook/get-all-submissions-test`
**Method**: GET
**Trigger**: Page load on `tracking.html`
**Action**: Fetches all blog submissions for display in the dashboard.

### Webhook 5: Delete Submission
**Endpoint**: `ENDPOINTS.DELETE_SUBMISSION`
**URL**: `${API_BASE_URL}/webhook/delete-submission`
**Method**: POST
**Trigger**: Delete button click on `tracking.html`
**Payload**:
```json
{
  "id": "string"
}
```
**Action**: Deletes a specific blog submission.

### Webhook 6: Payment Confirmation
**Endpoint**: `ENDPOINTS.PAYMENT_CONFIRMATION`
**URL**: `${API_BASE_URL}/webhook/payment-confirmation-handler`
**Method**: POST
**Trigger**: Confirm Payment & Send Email button click on `tracking.html`
**Payload**:
```json
{
  "recordId": "string"
}
```
**Action**: Sends a payment confirmation email to the client.

### Webhook 7: Get Submission Details
**Endpoint**: `ENDPOINTS.GET_SUBMISSION_DETAILS`
**URL**: `${API_BASE_URL}/webhook/get-submission-details`
**Method**: GET
**Trigger**: Page load on `blog-review.html`
**Action**: Fetches details for a specific blog submission.

### Webhook 8: Blog Repost Notify
**Endpoint**: `ENDPOINTS.BLOG_REPOST_NOTIFY`
**URL**: `${API_BASE_URL}/webhook/blog-repost-notify`
**Method**: POST
**Trigger**: Save & Notify User button click on `blog-review.html`
**Payload**:
```json
{
  "id": "string",
  "action": "updated",
  "perplexityPrompt": "string",
  "email": "string",
  "blogId": "string",
  "timestamp": "ISO string"
}
```
**Action**: Saves updated blog content and notifies the user.



## File Structure

```
BioLogix/
├── src/
│   ├── index.html           # Main Landing Page
│   ├── blog-form.html       # Blog Request Form
│   ├── blog-review.html     # Blog Approval Page
│   ├── payment.html         # Payment Confirmation Page
│   ├── tracking.html        # Submission Dashboard
│   └── assets/
│       ├── css/
│       ├── img/             # Images
│       └── js/              # JavaScript files
│           ├── blog-form.js
│           ├── blog-form.test.js
│           ├── blog-review.js
│           ├── blog-review.test.js
│           ├── config.js
│           ├── main.js
│           ├── main.test.js
│           ├── payment.js
│           ├── payment.test.js
│           ├── promptGenerator.js
│           ├── promptGenerator.test.js
│           ├── tracking.js
│           └── tracking.test.js
├── n8n-workflows/       # n8n workflow JSON files
│   └── ...
├── Form_Requests/       # Generated prompts (e.g., perplexity_prompt.md)
│   └── ...
├── docs/                # Project documentation
│   └── ...
├── package.json         # Node.js project metadata
├── package-lock.json    # Node.js dependency lock file
├── jest.config.js       # Jest test runner configuration
└── GEMINI.md            # Project overview for Gemini
```

---

## Setup

### Prerequisites
1. n8n instance running (locally or deployed, configured as per `deploy-plan.md`).
2. Modern web browser.
3. Node.js and npm/yarn (for development dependencies and testing).

### Installation (Local Development)
1. Clone the repository.
2. Navigate to the project root: `cd BioLogix/`
3. Install dependencies: `npm install` (if `package.json` is used for dev dependencies).
4. Ensure n8n workflows are imported into your local n8n instance.
5. Open `src/index.html` in your web browser to view the main website.
6. Open `src/blog-form.html` to use the blog writing service form.

---

## User Workflows

### New Blog Request
1. Visit landing page
2. Navigate to Blog Request
3. Fill form → Submit
4. Data sent to n8n + localStorage
5. Receive confirmation

### Blog Review
1. Receive email with link: `blog-review.html?email=...&id=...`
2. Page auto-loads with credentials
3. Review content
4. **Option A**: Approve → Redirects to `payment.html` for confirmation.
5. **Option B**: Request modifications → Fill form → Team notified

### Payment Confirmation
1. After blog approval, redirected to `payment.html`.
2. Displays blog ID and price.
3. User confirms payment, triggering n8n workflow for payment confirmation email.

### Track Submissions (Internal)
1. Open tracking.html
2. View statistics and submissions
3. Search/filter as needed
4. Manage submissions

---

## Configuration

### Change Webhook URLs
Edit `src/assets/js/config.js`:
```javascript
const API_BASE_URL = window.API_BASE_URL || 'http://localhost:5678';
```
Update `http://localhost:5678` to your deployed n8n instance URL.

### Change Colors
Edit CSS `:root` variables:
```css
:root {
    --primary-blue: rgb(1, 23, 80);
    --secondary-green: rgb(168, 246, 13);
    --accent-red: rgb(131, 24, 80);
}
```

### Update Pricing
Search and edit in index.html:
```html
<div class="price">£150</div>
```

---

## Security

### Implemented
- Client-side validation
- Email verification (blog review)
- Blog ID requirement
- CORS for CDN
- Localhost webhooks only

### Production Recommendations
- [ ] HTTPS/SSL certificate
- [ ] Server-side validation
- [ ] Rate limiting
- [ ] User authentication
- [ ] Database (Airtable is currently used, but consider a dedicated database for larger scale)
- [ ] Encrypt sensitive data
- [ ] Security headers (CSP, HSTS)
- [ ] Environment variables (already implemented via `config.js` and n8n environment variables)
- [ ] Monitoring/logging

---

## Testing Checklist

### Browsers
- [ ] Chrome, Firefox, Safari, Edge
- [ ] Mobile browsers
- [ ] IE11 (if required)

### Functionality
- [ ] Navigation links
- [ ] Forms submit correctly
- [ ] Validation works
- [ ] Success/error messages
- [ ] LocalStorage saves
- [ ] Tracking displays data
- [ ] Search/filter works
- [ ] Delete functions work
- [ ] Email verification works
- [ ] Webhooks receive data

### Responsive
- [ ] Desktop (multiple resolutions)
- [ ] Tablet (portrait/landscape)
- [ ] Mobile (various sizes)

### SEO
- [ ] Meta tags present
- [ ] Structured data validates
- [ ] Open Graph validates
- [ ] Twitter Card validates

---

## Production Deployment

Refer to `deploy-plan.md` for a detailed, step-by-step guide on deploying the frontend to Netlify and the n8n backend to Railway.

### Key Deployment Considerations
- **Frontend (Netlify):**
    - Ensure `src` directory is set as the base directory.
    - Configure custom domains and SSL.
    - Update `API_BASE_URL` in `src/assets/js/config.js` to point to the deployed n8n instance.
- **Backend (Railway/n8n):**
    - Provision a PostgreSQL database for n8n.
    - Deploy n8n using a Docker image (e.g., `n8nio/n8n:1.113.3`).
    - Configure environment variables for n8n (e.g., `N8N_HOST`, `WEBHOOK_URL`, database credentials, `WEBHOOK_CORS_ALLOW_ORIGINS`).
    - Import n8n workflows and reconfigure Airtable credentials.
    - Activate all workflows.
- **General:**
    - Update all URLs to production domains.
    - Implement comprehensive end-to-end testing.
    - Consider creating `robots.txt` and `sitemap.xml` for SEO.
    - Configure analytics and email services.

---

## Version History

### v1.0.0 (November 2024)
✅ Initial release
- Landing page with forms
- Blog request form
- Tracking dashboard
- Blog review & approval page
- Full SEO optimization
- Cross-browser compatibility
- n8n integration
- Email verification
- Modification request system

---

## Support

**Email**: info@biologixbureau.com

---

## License

© 2024 BioLogix Bureau. All rights reserved.