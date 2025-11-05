const form = document.getElementById('blogForm');
const submitBtn = document.getElementById('submitBtn');
const successMessage = document.getElementById('successMessage');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');

form.addEventListener('submit', async function(e) {
    e.preventDefault();

    // Disable submit button
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';

    // Get selected content styles
    const styleCheckboxes = document.querySelectorAll('input[name="style"]:checked');
    const selectedStyles = Array.from(styleCheckboxes).map(cb => cb.value);

    // Collect form data
    const requestorName = document.getElementById('requestorName').value;
    const requestorEmail = document.getElementById('requestorEmail').value;
    const organisation = document.getElementById('organisation').value;
    const topic = document.getElementById('topic').value;
    const angle = document.getElementById('angle').value;
    const audience = document.getElementById('audience').value;
    const wordCount = document.getElementById('wordCount').value;
    const depth = document.getElementById('depth').value;
    const orgType = document.getElementById('orgType').value;
    const limitations = document.getElementById('limitations').value;
    const requirements = document.getElementById('requirements').value;
    const tone = document.getElementById('tone').value;
    const notes = document.getElementById('notes').value;
    const submissionDate = new Date().toLocaleDateString('en-GB');

    // Generate Perplexity AI research prompt
    const perplexityPrompt = window.generatePerplexityPrompt({
        topic,
        angle,
        audience,
        wordCount,
        depth,
        selectedStyles,
        tone,
        orgType,
        requirements,
        limitations,
        notes,
        organisation
    });

    // Prepare form data for n8n
    const formData = {
        requestorName: requestorName,
        requestorEmail: requestorEmail,
        organisation: organisation,
        orgType: orgType,
        topic: topic,
        angle: angle,
        audience: audience,
        wordCount: wordCount,
        depth: depth,
        style: selectedStyles.length > 0 ? selectedStyles.join(', ') : '',
        limitations: limitations,
        requirements: requirements,
        tone: tone,
        notes: notes,
        timestamp: new Date().toISOString(),
        submissionDate: submissionDate,
        perplexityPrompt: perplexityPrompt,
        fileName: `perplexity_prompt_${Date.now()}.md`
    };

    try {
        const response = await fetchAPI(ENDPOINTS.BLOG_FORM, {
    method: 'POST',
    body: JSON.stringify(formData)
});

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        // Show success message
        successMessage.classList.add('show');
        errorMessage.classList.remove('show');
        form.reset();

        // Scroll to success message
        successMessage.scrollIntoView({ behavior: 'smooth', block: 'start' });

    } catch (error) {
        console.error('Error:', error);
        errorText.textContent = 'There was an error submitting your request. Please check if n8n is running and try again.';
        errorMessage.classList.add('show');
        successMessage.classList.remove('show');
        
        // Scroll to error message
        errorMessage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Request';
    }
});