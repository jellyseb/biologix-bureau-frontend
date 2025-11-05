let currentBlog = null;
let currentUserEmail = null;

async function verifyAccess(isAdmin = false) {
    const email = document.getElementById('verifyEmail').value.trim();
    const blogId = document.getElementById('blogId').value.trim();
    const errorMsg = document.getElementById('accessError');

    if (!email || !blogId) {
        errorMsg.textContent = 'Please enter both email and blog review ID.';
        errorMsg.classList.add('show');
        return;
    }

    try {
        const response = await fetchAPI(`${ENDPOINTS.GET_SUBMISSION_DETAILS}?id=${blogId}`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();
        const record = data.records && data.records.length > 0 ? data.records[0] : null;

        if (record && (isAdmin || record.fields.requestorEmail === email)) {
            currentUserEmail = email;
            currentBlog = record;
            document.getElementById('accessSection').style.display = 'none';
            document.getElementById('reviewContainer').classList.add('show');
            document.getElementById('userInfo').style.display = 'block';
            document.getElementById('userEmail').textContent = email;
            loadBlogContent();
        } else {
            errorMsg.textContent = 'Invalid email or blog ID. Please check your details.';
            errorMsg.classList.add('show');
        }
    } catch (error) {
        console.error('Error fetching submission details:', error);
        errorMsg.textContent = 'Error: Could not fetch submission details. Check n8n workflow.';
        errorMsg.classList.add('show');
    }
}

function loadBlogContent() {
    if (currentBlog && currentBlog.fields) { // Ensure fields object exists
        const fields = currentBlog.fields;
        document.getElementById('blogTitle').textContent = fields.topic || 'Your Blog Post';
        document.getElementById('blogDate').textContent = fields.submissionDate || new Date().toLocaleDateString('en-GB');
        document.getElementById('blogTone').textContent = fields.tone || 'Professional';
        document.getElementById('blogWordCount').textContent = fields.wordCount || '1,250 words';
        document.getElementById('blogTextContent').value = fields.perplexityPrompt || 'No blog content available.';

        // Display modification requests
        const modRequestsList = document.getElementById('modificationRequestsList');
        if (fields.ModificationReq) {
            try {
                const requests = JSON.parse(fields.ModificationReq);
                if (Array.isArray(requests) && requests.length > 0) {
                    modRequestsList.innerHTML = requests.reverse().map(req => `
                        <div class="request-card">
                            <div class="request-header">
                                <span class="request-timestamp"><strong>Requested on:</strong> ${new Date(req.timestamp).toLocaleString('en-GB')}</span>
                            </div>
                            <div class="request-details-grid">
                                <div class="request-detail-item"><strong>Type:</strong> ${req.type}</div>
                                <div class="request-detail-item"><strong>Urgency:</strong> ${req.urgency}</div>
                            </div>
                            <div class="request-detail-item" style="margin-top: 1rem;"><strong>Sections:</strong> ${req.sections.join(', ')}</div>
                            <div class="request-detail-item" style="margin-top: 1rem;"><strong>Details:</strong><br>${req.details}</div>
                            ${req.additionalContext ? `<div class="request-detail-item" style="margin-top: 1rem;"><strong>Context:</strong><br>${req.additionalContext}</div>` : ''}
                        </div>
                    `).join('');
                } else {
                    modRequestsList.innerHTML = '<p>No modification requests found.</p>';
                }
            } catch (e) {
                console.error('Error parsing modification requests:', e);
                modRequestsList.innerHTML = '<p>Could not display modification requests due to a data error.</p>';
            }
        } else {
            modRequestsList.innerHTML = '<p>No modification requests found.</p>';
        }

    } else if (currentBlog) {
        // Fallback if fields are empty (due to API issue)
        document.getElementById('blogTitle').textContent = 'Record ID: ' + currentBlog.id;
        document.getElementById('blogDate').textContent = currentBlog.createdTime ? new Date(currentBlog.createdTime).toLocaleDateString('en-GB') : 'N/A';
        document.getElementById('blogTone').textContent = 'N/A';
        document.getElementById('blogWordCount').textContent = 'N/A';
        document.getElementById('blogTextContent').value = 'No detailed content available (API issue).';
    }
}

async function approveBlog() {
    if (confirm('Are you sure you want to approve this blog post? It will be scheduled for publication.')) {
        if (!currentBlog || !currentBlog.id) {
            alert('Error: No blog loaded or missing ID.');
            return;
        }

        const payload = {
            id: currentBlog.id,
            action: 'approved',
            email: currentUserEmail,
            blogId: currentBlog.fields?.blogId || '', // Correctly use blogId
            timestamp: new Date().toISOString()
        };

        try {
            const response = await fetchAPI(ENDPOINTS.BLOG_APPROVAL, {
    method: 'POST',
    body: JSON.stringify(payload)
});

            if (response.ok) {
                // On success, redirect to the payment page
                const price = currentBlog.fields?.Price || '0';
                const blogId = currentBlog.fields?.blogId || '';
                window.location.href = `payment.html?blogId=${blogId}&price=${price}`;
            } else {
                alert('Error: Could not send approval. Check workflow.');
            }
        } catch (err) {
            alert('Error: Webhook not available. Is n8n running?');
            console.error(err);
        }
    }
}

function toggleModificationForm() {
    const form = document.getElementById('modificationForm');
    form.classList.toggle('show');
    if (form.classList.contains('show')) {
        form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

async function saveAndNotifyUser() {
    if (!currentBlog || !currentBlog.id) {
        alert('No blog loaded or missing ID to save.');
        return;
    }

    const blogText = document.getElementById('blogTextContent').value;
    
    const payload = {
        id: currentBlog.id,
        action: 'updated',
        perplexityPrompt: blogText,
        email: currentUserEmail,
        blogId: currentBlog.fields?.blogId || '', // Use the correct blogId field
        timestamp: new Date().toISOString()
    };

    try {
        const response = await fetchAPI(ENDPOINTS.BLOG_REPOST_NOTIFY, {
    method: 'POST',
    body: JSON.stringify(payload)
});

        if (response.ok) {
            alert('Blog content saved and user notified!');
        } else {
            alert('Error: Could not save content or notify user. Check workflow.');
        }
    } catch (err) {
        alert('Error: Webhook not available. Is n8n running?');
        console.error(err);
    }
}

async function submitModifications() {
    if (!currentBlog || !currentBlog.id) {
        alert('Error: No blog loaded or missing ID to submit modifications.');
        return;
    }

    const modificationType = document.getElementById('modificationType').value;
    const urgencyLevel = document.getElementById('urgencyLevel').value;
    const modificationDetails = document.getElementById('modificationDetails').value;
    const additionalContext = document.getElementById('additionalContext').value;
    const sectionCheckboxes = document.querySelectorAll('input[name="sections"]:checked');
    const selectedSections = Array.from(sectionCheckboxes).map(cb => cb.value);
    const currentBlogContent = document.getElementById('blogTextContent').value; // Get current content

    if (!modificationType || !urgencyLevel || !modificationDetails) {
        alert('Please fill in all required fields marked with *');
        return;
    }

    const modificationRequest = {
        id: currentBlog.id,
        email: currentUserEmail,
        blogId: currentBlog.fields?.blogId || '', // Use the correct blogId field
        modificationType: modificationType,
        urgencyLevel: urgencyLevel,
        sections: selectedSections,
        details: modificationDetails,
        additionalContext: additionalContext,
        currentBlogContent: currentBlogContent, // Include current content
        timestamp: new Date().toISOString()
    };

    try {
        const response = await fetchAPI(ENDPOINTS.BLOG_MODIFICATIONS, {
    method: 'POST',
    body: JSON.stringify(modificationRequest)
});

        if (response.ok) {
            const successMsg = document.getElementById('successMessage');
            const successText = document.getElementById('successText');
            const timeframe = urgencyLevel === 'Urgent' || urgencyLevel === 'High' ? '24 hours' : urgencyLevel === 'Medium' ? '48 hours' : 'a few days';
            successText.textContent = `Your modification request has been submitted successfully! We\'ll review your feedback and send you the revised blog post within ${timeframe}. You\'ll receive an email notification once the revisions are ready.`;
            successMsg.classList.add('show');
            document.querySelector('.action-section').style.display = 'none';
            successMsg.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            alert('Error: Could not send modification request. Check workflow.');
        }
    } catch (err) {
        alert('Error: Webhook not available. Is n8n running?');
        console.error(err);
    }
}

// Auto-fill from URL parameters (for email links)
window.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get('email');
    // Check for 'blogId' first, and fall back to 'id' for backward compatibility
    const blogId = params.get('blogId') || params.get('id');
    const editMode = params.get('edit') === 'true';

    if (email) document.getElementById('verifyEmail').value = email;
    if (blogId) document.getElementById('blogId').value = blogId;

                if (email && blogId) {
                    verifyAccess(editMode);
                }
    if (editMode) {
        document.getElementById('blogTextContent').removeAttribute('readonly');
        document.querySelector('.post-button').style.display = 'block'; // Show the Save & Notify User button
        document.getElementById('modificationRequestsSection').style.display = 'block'; // Show modification requests
    } else {
        document.querySelector('.post-button').style.display = 'none'; // Hide for regular users
    }
});

async function validateSubmission(recordId) {
    try {
        // Fetch full record from Airtable
        const recordResponse = await fetchAPI(`${ENDPOINTS.GET_SUBMISSION_DETAILS}?id=${recordId}`);
        if (!recordResponse.ok) throw new Error('Could not fetch record');
        const record = await recordResponse.json();

        const payload = {
            ...record.fields,
            id: record.id,
            action: 'approve'
        };

        const response = await fetchAPI(ENDPOINTS.BLOG_APPROVAL, {
            method: 'POST',
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            alert(`✓ Approval email sent to ${record.fields.requestorEmail}`);
            loadSubmissions(document.getElementById('searchBox').value);
        } else {
            alert('Error: Could not send approval. Check workflow.');
        }
    } catch (err) {
        alert('Error: ' + err.message);
        console.error(err);
    }
}
