const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

// Load the HTML file to get the DOM structure
const html = fs.readFileSync(path.resolve(__dirname, '../../blog-review.html'), 'utf8');

let dom;
let document;

// Mock data for a blog post
const mockBlog = {
    records: [
        {
            id: 'rec1',
            fields: {
                blogId: 'blog1',
                requestorEmail: 'john@example.com',
                topic: 'Test Topic',
                submissionDate: '05/11/2025',
                tone: 'Professional',
                wordCount: '1000',
                perplexityPrompt: 'This is the blog content.'
            }
        }
    ]
};

describe('Blog Review Page', () => {
    beforeEach(() => {
        // Create a new JSDOM instance for each test
        dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/?email=john@example.com&blogId=blog1' });
        document = dom.window.document;

        // Mock fetch
        dom.window.fetch = jest.fn((url) => {
            if (url.includes('get-submission-details')) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockBlog), // Return a single record
                });
            }
            return Promise.resolve({
                ok: true,
                json: () => Promise.resolve({ success: true }),
            });
        });
        
        // Mock alert and confirm
        dom.window.alert = jest.fn();
        dom.window.confirm = jest.fn(() => true);
        
        // Mock scrollIntoView
        dom.window.Element.prototype.scrollIntoView = jest.fn();

        // Load the script file within the JSDOM context
        const scriptContent = fs.readFileSync(path.resolve(__dirname, './blog-review.js'), 'utf8');
        const scriptEl = dom.window.document.createElement('script');
        scriptEl.textContent = scriptContent;
        dom.window.document.body.appendChild(scriptEl);
    });

    test('should verify access and load blog content on page load', async () => {
        // Wait for async operations to complete
        await new Promise(resolve => setTimeout(resolve, 0));

        expect(dom.window.fetch).toHaveBeenCalledWith('http://localhost:5678/webhook/get-submission-details?id=blog1');
        expect(document.getElementById('blogTitle').textContent).toBe('Test Topic');
        expect(document.getElementById('blogTextContent').value).toBe('This is the blog content.');
    });

    test('should approve blog and redirect to payment page', async () => {
        // Wait for async operations to complete
        await new Promise(resolve => setTimeout(resolve, 0));

        const approveButton = document.querySelector('.action-buttons .approve-button');
        approveButton.click();
        
        // Wait for async operations to complete
        await new Promise(resolve => setTimeout(resolve, 0));

        expect(dom.window.confirm).toHaveBeenCalledWith('Are you sure you want to approve this blog post? It will be scheduled for publication.');
        expect(dom.window.fetch).toHaveBeenCalledWith('http://localhost:5678/webhook/blog-approval', expect.any(Object));
    });

    test('should toggle modification form', async () => {
        // Wait for async operations to complete
        await new Promise(resolve => setTimeout(resolve, 0));

        const modifyButton = document.querySelector('.modify-button');
        modifyButton.click();

        const modificationForm = document.getElementById('modificationForm');
        expect(modificationForm.classList.contains('show')).toBe(true);

        modifyButton.click();
        expect(modificationForm.classList.contains('show')).toBe(false);
    });
});