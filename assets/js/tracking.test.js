const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

// Load the HTML file to get the DOM structure
const html = fs.readFileSync(path.resolve(__dirname, '../../tracking.html'), 'utf8');

let dom;
let document;

// Mock data for submissions
const mockSubmissions = [
  {
    id: 'rec1',
    fields: {
      topic: 'Topic 1',
      requestorName: 'John Doe',
      organisation: 'Org 1',
      requestorEmail: 'john@example.com',
      submissionDate: '05/11/2025',
      requirements: 'Req 1',
      notes: 'Note 1',
      limitations: 'Limit 1',
      angle: 'Angle 1',
      audience: 'Audience 1',
      wordCount: '1000',
      tone: 'Professional',
      blogId: 'blog1',
      Status: 'Pending'
    },
    createdTime: '2025-11-05T10:00:00.000Z'
  },
  {
    id: 'rec2',
    fields: {
      topic: 'Topic 2',
      requestorName: 'Jane Smith',
      organisation: 'Org 2',
      requestorEmail: 'jane@example.com',
      submissionDate: '04/11/2025',
      requirements: 'Req 2',
      notes: 'Note 2',
      limitations: 'Limit 2',
      angle: 'Angle 2',
      audience: 'Audience 2',
      wordCount: '2000',
      tone: 'Friendly',
      blogId: 'blog2',
      Status: 'Published'
    },
    createdTime: '2025-11-04T10:00:00.000Z'
  }
];

describe('Submission Tracking Dashboard', () => {
  beforeEach(() => {
    // Create a new JSDOM instance for each test
    dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/' });
    document = dom.window.document;

    // Mock fetch
    dom.window.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ records: mockSubmissions }),
      })
    );
    
    // Mock alert and confirm
    dom.window.alert = jest.fn();
    dom.window.confirm = jest.fn(() => true);

    // Load the script file within the JSDOM context
    const scriptContent = fs.readFileSync(path.resolve(__dirname, './tracking.js'), 'utf8');
    const scriptEl = dom.window.document.createElement('script');
    scriptEl.textContent = scriptContent;
    dom.window.document.body.appendChild(scriptEl);
  });

  test('should load submissions and update stats on page load', async () => {
    // Wait for async operations to complete
    await new Promise(resolve => setTimeout(resolve, 0));

    const submissionsList = document.getElementById('submissionsList');
    expect(submissionsList.children.length).toBe(2);
    expect(document.getElementById('totalSubmissions').textContent).toBe('2');
  });

  test('should filter submissions based on search term', async () => {
    // Wait for async operations to complete
    await new Promise(resolve => setTimeout(resolve, 0));

    const searchBox = document.getElementById('searchBox');
    searchBox.value = 'Topic 1';
    const inputEvent = new dom.window.Event('input', { bubbles: true, cancelable: true });
    searchBox.dispatchEvent(inputEvent);

    // Wait for async operations to complete
    await new Promise(resolve => setTimeout(resolve, 0));

    const submissionsList = document.getElementById('submissionsList');
    expect(submissionsList.children.length).toBe(1);
    expect(submissionsList.textContent).toContain('Topic 1');
  });

  test('should open rejection modal', async () => {
    // Wait for async operations to complete
    await new Promise(resolve => setTimeout(resolve, 0));

    const rejectButton = document.querySelector('.btn-reject');
    rejectButton.click();

    const rejectionModal = document.getElementById('rejectionModal');
    expect(rejectionModal.classList.contains('show')).toBe(true);
  });

  test('should delete a submission', async () => {
    // Wait for async operations to complete
    await new Promise(resolve => setTimeout(resolve, 0));

    const deleteButton = document.querySelector('.btn-delete');
    deleteButton.click();

    expect(dom.window.confirm).toHaveBeenCalledWith('Delete this submission?');
    expect(dom.window.fetch).toHaveBeenCalledWith('http://localhost:5678/webhook/delete-submission', expect.any(Object));
  });
});