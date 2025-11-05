const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

// Load the HTML file to get the DOM structure
const html = fs.readFileSync(path.resolve(__dirname, '../../payment.html'), 'utf8');

let dom;
let document;

describe('Payment Page', () => {
    beforeEach(() => {
        // Create a new JSDOM instance for each test
        dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/?blogId=blog1&price=100' });
        document = dom.window.document;

        // Load the script file within the JSDOM context
        const scriptContent = fs.readFileSync(path.resolve(__dirname, './payment.js'), 'utf8');
        const scriptEl = dom.window.document.createElement('script');
        scriptEl.textContent = scriptContent;
        dom.window.document.body.appendChild(scriptEl);
    });

    test('should display blogId and price from URL parameters', async () => {

        
        expect(document.getElementById('blogId').textContent).toBe('blog1');
        expect(document.getElementById('price').textContent).toBe('100');
    });
});