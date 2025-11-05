const generatePerplexityPrompt = require('./promptGenerator');

describe('generatePerplexityPrompt', () => {
    // Mock the Date object to ensure consistent output for toLocaleString
    const MOCK_DATE = new Date('2025-11-05T10:00:00.000Z');
    const realDate = Date;

    beforeAll(() => {
        global.Date = jest.fn(() => MOCK_DATE);
        global.Date.toLocaleString = realDate.toLocaleString;
        global.Date.now = realDate.now;
    });

    afterAll(() => {
        global.Date = realDate;
    });

    test('should generate a correct prompt with all fields filled', () => {
        const formData = {
            topic: 'Cold Chain Logistics',
            angle: 'IoT in temperature monitoring',
            audience: 'Supply Chain Managers',
            wordCount: '1000-1500 words',
            depth: 'Comprehensive',
            selectedStyles: ['Educational', 'Technical'],
            tone: 'Authoritative',
            orgType: 'Pharma',
            requirements: 'Must include MHRA guidelines',
            limitations: 'Avoid specific competitors',
            notes: 'Focus on UK market',
            organisation: 'BioLogix Corp'
        };

        const expectedPrompt = `# Perplexity AI Research Request\n\n## Topic\nCold Chain Logistics\n\n## Research Angle\nIoT in temperature monitoring\n\n## Target Audience\nSupply Chain Managers\n\n## Content Requirements\n- **Word Count**: 1000-1500 words\n- **Research Depth**: Comprehensive\n- **Content Style**: Educational, Technical\n- **Tone**: Authoritative\n- **Industry Focus**: Pharma\n\n## Research Instructions\n\nPlease conduct comprehensive research on the above topic with the following considerations:\n\n### Key Areas to Cover:\n1. Current industry trends and developments\n2. Statistical data and recent studies\n3. Regulatory considerations (UK MHRA, EMA where applicable)\n4. Best practices and expert recommendations\n4. Real-world applications and case studies\n5. Future outlook and emerging technologies\n\n### Specific Requirements:\nMust include MHRA guidelines\n\n### Topics/Content to Avoid:\nAvoid specific competitors\n\n### Additional Context:\nFocus on UK market\n\n### Output Format Needed:\n- Well-structured research findings\n- Citations and sources for all claims\n- Data points and statistics with sources\n- Industry-specific terminology appropriate for Supply Chain Managers\n- Authoritative tone throughout\n- Content suitable for 1000-1500 words blog post\n\n### Regulatory Compliance:\nEnsure all information is:\n- Compliant with UK pharmaceutical and logistics regulations\n- Accurate and verifiable\n- Up-to-date with latest industry standards\n- Appropriate for publication on a B2B website\n\n---\nGenerated: ${MOCK_DATE.toLocaleString('en-GB')}\nRequested by: BioLogix Corp\n`;

        const generatedPrompt = generatePerplexityPrompt(formData);
        expect(generatedPrompt).toEqual(expectedPrompt);
    });

    test('should handle empty optional fields gracefully', () => {
        const formData = {
            topic: 'Test Topic',
            angle: 'Test Angle',
            audience: 'Test Audience',
            wordCount: '500-750 words',
            depth: 'Basic',
            selectedStyles: ['Educational'],
            tone: 'Professional',
            orgType: 'Other',
            requirements: '',
            limitations: '',
            notes: '',
            organisation: 'Test Org'
        };

        const expectedPrompt = `# Perplexity AI Research Request\n\n## Topic\nTest Topic\n\n## Research Angle\nTest Angle\n\n## Target Audience\nTest Audience\n\n## Content Requirements\n- **Word Count**: 500-750 words\n- **Research Depth**: Basic\n- **Content Style**: Educational\n- **Tone**: Professional\n- **Industry Focus**: Other\n\n## Research Instructions\n\nPlease conduct comprehensive research on the above topic with the following considerations:\n\n### Key Areas to Cover:\n1. Current industry trends and developments\n2. Statistical data and recent studies\n3. Regulatory considerations (UK MHRA, EMA where applicable)\n4. Best practices and expert recommendations\n4. Real-world applications and case studies\n5. Future outlook and emerging technologies\n\n### Specific Requirements:\nNo specific requirements provided\n\n### Topics/Content to Avoid:\nNo limitations specified\n\n### Additional Context:\nNo additional notes provided\n\n### Output Format Needed:\n- Well-structured research findings\n- Citations and sources for all claims\n- Data points and statistics with sources\n- Industry-specific terminology appropriate for Test Audience\n- Professional tone throughout\n- Content suitable for 500-750 words blog post\n\n### Regulatory Compliance:\nEnsure all information is:\n- Compliant with UK pharmaceutical and logistics regulations\n- Accurate and verifiable\n- Up-to-date with latest industry standards\n- Appropriate for publication on a B2B website\n\n---\nGenerated: ${MOCK_DATE.toLocaleString('en-GB')}\nRequested by: Test Org\n`;

        const generatedPrompt = generatePerplexityPrompt(formData);
        expect(generatedPrompt).toEqual(expectedPrompt);
    });
});
