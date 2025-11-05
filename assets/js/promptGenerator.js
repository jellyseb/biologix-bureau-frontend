function generatePerplexityPrompt(formData) {
    const {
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
    } = formData;

    const submissionDate = new Date().toLocaleString('en-GB');

    return `# Perplexity AI Research Request\n\n## Topic\n${topic}\n\n## Research Angle\n${angle}\n\n## Target Audience\n${audience}\n\n## Content Requirements\n- **Word Count**: ${wordCount}\n- **Research Depth**: ${depth}\n- **Content Style**: ${selectedStyles.join(', ')}\n- **Tone**: ${tone}\n- **Industry Focus**: ${orgType}\n\n## Research Instructions\n\nPlease conduct comprehensive research on the above topic with the following considerations:\n\n### Key Areas to Cover:\n1. Current industry trends and developments\n2. Statistical data and recent studies\n3. Regulatory considerations (UK MHRA, EMA where applicable)\n4. Best practices and expert recommendations\n4. Real-world applications and case studies\n5. Future outlook and emerging technologies\n\n### Specific Requirements:\n${requirements || 'No specific requirements provided'}\n\n### Topics/Content to Avoid:\n${limitations || 'No limitations specified'}\n\n### Additional Context:\n${notes || 'No additional notes provided'}\n\n### Output Format Needed:\n- Well-structured research findings\n- Citations and sources for all claims\n- Data points and statistics with sources\n- Industry-specific terminology appropriate for ${audience}\n- ${tone} tone throughout\n- Content suitable for ${wordCount} blog post\n\n### Regulatory Compliance:\nEnsure all information is:\n- Compliant with UK pharmaceutical and logistics regulations\n- Accurate and verifiable\n- Up-to-date with latest industry standards\n- Appropriate for publication on a B2B website\n\n---\nGenerated: ${submissionDate}\nRequested by: ${organisation || 'Unknown'}\n`;
}

module.exports = generatePerplexityPrompt;
