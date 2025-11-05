// config.js
// Set API base URL from environment or default to localhost for development
const API_BASE_URL = window.API_BASE_URL || 'http://localhost:5678';

const ENDPOINTS = {
    GET_ALL_SUBMISSIONS: `${API_BASE_URL}/webhook/get-all-submissions-test`,
    BLOG_FORM: `${API_BASE_URL}/webhook/blog-form-webhook`,
    BLOG_APPROVAL: `${API_BASE_URL}/webhook/blog-approval`,
    DELETE_SUBMISSION: `${API_BASE_URL}/webhook/delete-submission`,
    PAYMENT_CONFIRMATION: `${API_BASE_URL}/webhook/payment-confirmation-handler`,
    GET_SUBMISSION_DETAILS: `${API_BASE_URL}/webhook/get-submission-details`,
    BLOG_MODIFICATIONS: `${API_BASE_URL}/webhook/blog-modifications`,
    BLOG_REPOST_NOTIFY: `${API_BASE_URL}/webhook/blog-repost-notify`,
    PILOT_PROGRAM: `${API_BASE_URL}/webhook/pilot-program-handler`,
    PROSPECT_INTEREST: `${API_BASE_URL}/webhook/prospect-interest`
};

// Helper fetch function with CORS and error handling
async function fetchAPI(endpoint, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        mode: 'cors',
        ...options
    };

    try {
        const response = await fetch(endpoint, defaultOptions);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}