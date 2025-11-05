let currentRejectionData = null;

let allSubmissions = []; // Global variable to hold all submissions

async function loadSubmissions(searchTerm = '') {
    const submissionsList = document.getElementById('submissionsList');
    submissionsList.innerHTML = '<div class="empty-state"><i class="fas fa-spinner fa-spin"></i><h3>Loading submissions...</h3></div>';

    try {
        const response = await fetchAPI(ENDPOINTS.GET_ALL_SUBMISSIONS);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('API Response:', data);
        
        // Handle both array and object with records property
        const submissions = Array.isArray(data) ? data : (data.records || []);
        
        if (!submissions || submissions.length === 0) {
            submissionsList.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><h3>No submissions yet</h3></div>';
            updateStats([]);
            return;
        }

        const filteredSubmissions = submissions.filter(record => {
            if (!searchTerm) return true;
            const searchLower = searchTerm.toLowerCase();
            const fields = record.fields || record;
            return (
                fields.topic?.toLowerCase().includes(searchLower) ||
                fields.requestorName?.toLowerCase().includes(searchLower) ||
                fields.organisation?.toLowerCase().includes(searchLower) ||
                fields.angle?.toLowerCase().includes(searchLower)
            );
        });

        updateStats(submissions);

        if (filteredSubmissions.length === 0) {
            submissionsList.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><h3>No matching submissions</h3></div>';
        } else {
            submissionsList.innerHTML = filteredSubmissions.reverse().map((record, index) => {
                const sub = record.fields || record;
                const recordId = record.id || index;
                return `
                <div class="submission-card">
                    <div class="submission-header">
                        <div>
                            <div class="submission-topic">${sub.topic || 'Untitled'}</div>
                            <div class="submission-meta">
                                <div class="meta-item"><i class="fas fa-user"></i> ${sub.requestorName || 'N/A'}</div>
                                <div class="meta-item"><i class="fas fa-building"></i> ${sub.organisation || 'N/A'}</div>
                                <div class="meta-item"><i class="fas fa-envelope"></i> ${sub.requestorEmail || 'N/A'}</div>
                            </div>
                        </div>
                        <div class="submission-date"><i class="fas fa-calendar"></i> ${sub.submissionDate || new Date(sub.timestamp).toLocaleDateString('en-GB')}</div>
                    </div>
                    <div class="submission-main-content">
                        <div class="submission-notes">
                            <h4>Specific Requirements</h4>
                            <p>${sub.requirements || 'None provided'}</p>
                        </div>
                        <div class="submission-notes">
                            <h4>Other Notes</h4>
                            <p>${sub.notes || 'None provided'}</p>
                        </div>
                        <div class="submission-notes">
                            <h4>Topics to Avoid</h4>
                            <p>${sub.limitations || 'None provided'}</p>
                        </div>
                    </div>
                    <div class="submission-footer-details">
                        <div class="footer-detail-item"><i class="fas fa-bullseye"></i><strong>Angle:</strong> ${sub.angle || 'N/A'}</div>
                        <div class="footer-detail-item"><i class="fas fa-users"></i><strong>Audience:</strong> ${sub.audience || 'N/A'}</div>
                        <div class="footer-detail-item"><i class="fas fa-file-word"></i><strong>Word Count:</strong> ${sub.wordCount || 'N/A'}</div>
                        <div class="footer-detail-item"><i class="fas fa-pen-nib"></i><strong>Tone:</strong> ${sub.tone || 'N/A'}</div>
                    </div>
                    <div class="action-buttons">
                        <button class="btn-validate" onclick="validateSubmission('${recordId}')">
                            <i class="fas fa-check"></i> Validate
                        </button>
                        <button class="btn-reject" onclick="openRejectionModal('${recordId}')">
                            <i class="fas fa-times"></i> Reject
                        </button>
                        <a href="blog-review.html?email=${sub.requestorEmail}&id=${recordId}&edit=true" class="btn-review-edit" target="_blank">
                            <i class="fas fa-edit"></i> Review & Edit
                        </a>
                        <button class="btn-delete" onclick="deleteSubmission('${recordId}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                        ${sub.Status === 'Published' ? `
                            <button class="btn-validate" onclick="confirmPayment('${recordId}')">
                                <i class="fas fa-paper-plane"></i> Confirm Payment & Send Email
                            </button>
                        ` : ''}
                    </div>
                </div>
            `}).join('');
        }
    } catch (error) {
        console.error('Error fetching submissions:', error);
        submissionsList.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><h3>Error loading submissions</h3><p>${error.message}</p></div>`;
    }
}

function openRejectionModal(recordId) {
    const record = allSubmissions.find(r => r.id === recordId);
    if (!record) {
        alert('Error: Could not find submission data.');
        return;
    }
    currentRejectionData = record;
    document.getElementById('rejectionReason').value = '';
    document.getElementById('rejectionModal').classList.add('show');
}

function closeRejectionModal() {
    document.getElementById('rejectionModal').classList.remove('show');
    currentRejectionData = null;
}

async function submitRejection() {
    const reason = document.getElementById('rejectionReason').value.trim();
    if (!reason) {
        alert('Please provide a rejection reason.');
        return;
    }

    const payload = {
        ...currentRejectionData.fields,
        id: currentRejectionData.id,
        action: 'reject',
        rejectionReason: reason
    };

    try {
        const response = await fetchAPI(ENDPOINTS.BLOG_APPROVAL, {
    method: 'POST',
    body: JSON.stringify(payload)
});

        if (response.ok) {
            alert(`✓ Rejection email sent to ${currentRejectionData.fields.requestorEmail}`);
            closeRejectionModal();
        } else {
            alert('Error: Could not send rejection. Check workflow.');
        }
    } catch (err) {
        alert('Error: Webhook not available. Is n8n running?');
        console.error(err);
    }
}

function updateStats(submissions) {
    allSubmissions = submissions; // Store submissions globally
    const today = new Date().toLocaleDateString('en-GB');
    const todayCount = submissions.filter(record => record.fields.submissionDate === today).length;
    
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const weekStart = new Date(now.setDate(diff));
    weekStart.setHours(0, 0, 0, 0);
    
    const weekCount = submissions.filter(record => {
        const subDate = new Date(record.fields.timestamp);
        return subDate >= weekStart;
    }).length;

    document.getElementById('totalSubmissions').textContent = submissions.length;
    document.getElementById('todaySubmissions').textContent = todayCount;
    document.getElementById('weekSubmissions').textContent = weekCount;
}

async function deleteSubmission(recordId) {
    if (confirm('Delete this submission?')) {
        try {
            const response = await fetchAPI(ENDPOINTS.DELETE_SUBMISSION, {
    method: 'POST',
    body: JSON.stringify({ id: recordId })
});

            if (response.ok) {
                alert('Submission deleted.');
                loadSubmissions(document.getElementById('searchBox').value);
            } else {
                alert('Error: Could not delete submission. Check workflow.');
            }
        } catch (err) {
            alert('Error: Webhook not available. Is n8n running?');
            console.error(err);
        }
    }
}

document.getElementById('searchBox').addEventListener('input', function(e) {
    loadSubmissions(e.target.value);
});

loadSubmissions();

async function validateSubmission(recordId) {
    const record = allSubmissions.find(r => r.id === recordId);
    if (!record) {
        alert('Error: Could not find submission data.');
        return;
    }

    const payload = {
        ...record.fields,
        id: record.id,
        action: 'approve'
    };

    try {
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
        alert('Error: Webhook not available. Is n8n running?');
        console.error(err);
    }
}
async function confirmPayment(recordId) {
    if (confirm('Are you sure you want to send the payment confirmation email for this post?')) {
        try {
            const response = await fetchAPI(ENDPOINTS.PAYMENT_CONFIRMATION, {
    method: 'POST',
    body: JSON.stringify({ recordId: recordId })
});

            if (response.ok) {
                alert('✓ Payment confirmation email sent successfully!');
            } else {
                alert('Error: Could not send payment confirmation email. Check the n8n workflow.');
            }
        } catch (err) {
            alert('Error: Could not connect to the n8n workflow.');
            console.error(err);
        }
    }
}
