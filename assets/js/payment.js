window.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const blogId = params.get('blogId');
    const price = params.get('price');

    document.getElementById('blogId').textContent = blogId || 'N/A';
    document.getElementById('price').textContent = price || 'N/A';
});