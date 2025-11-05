const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

// Load the HTML file to get the DOM structure
const html = fs.readFileSync(path.resolve(__dirname, '../../blog-form.html'), 'utf8');

let dom;
let document;

describe('Blog Form Submission', () => {
    beforeEach(() => {
        // Create a new JSDOM instance for each test
        dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/' });
        document = dom.window.document;

        // Mock the generatePerplexityPrompt function
        dom.window.generatePerplexityPrompt = jest.fn(() => 'Generated Prompt');
        
        // Mock fetch
        dom.window.fetch = jest.fn(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve({ success: true }),
            })
        );

        // Mock scrollIntoView
        dom.window.Element.prototype.scrollIntoView = jest.fn();
    });

    test('should submit the form and show success message', async () => {
        // Set up the document body
        dom.window.document.body.innerHTML = html;

        // Get form elements
        const form = dom.window.document.getElementById('blogForm');
        const submitBtn = dom.window.document.getElementById('submitBtn');
        const successMessage = dom.window.document.getElementById('successMessage');

        // Fill out the form
        dom.window.document.getElementById('requestorName').value = 'John Doe';
        dom.window.document.getElementById('requestorEmail').value = 'john.doe@example.com';
        dom.window.document.getElementById('organisation').value = 'Acme Corp';
        dom.window.document.getElementById('topic').value = 'Test Topic';
        dom.window.document.getElementById('angle').value = 'Test Angle';
        dom.window.document.getElementById('audience').value = 'Test Audience';
        dom.window.document.getElementById('wordCount').value = '500-750 words';
        dom.window.document.getElementById('depth').value = 'Basic';
        dom.window.document.getElementById('orgType').value = 'Pharma';
        dom.window.document.getElementById('tone').value = 'Professional';

        // Load the script file within the JSDOM context
        const scriptContent = fs.readFileSync(path.resolve(__dirname, './blog-form.js'), 'utf8');
        const scriptEl = dom.window.document.createElement('script');
        scriptEl.textContent = scriptContent;
        dom.window.document.body.appendChild(scriptEl);

        // Trigger form submission
        const submitEvent = new dom.window.Event('submit', { bubbles: true, cancelable: true });
        form.dispatchEvent(submitEvent);

        // Wait for async operations to complete
        await new Promise(resolve => setTimeout(resolve, 0));

        // Assertions
        expect(submitBtn.disabled).toBe(false);
        expect(successMessage.classList.contains('show')).toBe(true);
        expect(dom.window.fetch).toHaveBeenCalledWith('http://localhost:5678/webhook/blog-form-webhook', expect.any(Object));
    });
});