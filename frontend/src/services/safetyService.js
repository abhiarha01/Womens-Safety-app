export const safetyService = {
  // Get safety tips (mock data for demo)
  async getSafetyTips() {
    return {
      personal_safety: [
        {
          id: 'ps1',
          title: 'Trust Your Instincts',
          description: 'If something feels wrong, it probably is. Trust your gut feeling.',
          category: 'awareness'
        },
        {
          id: 'ps2',
          title: 'Stay Alert',
          description: 'Avoid distractions when walking alone, especially at night.',
          category: 'awareness'
        }
      ]
    };
  },

  // Get emergency helplines (mock data for demo)
  async getHelplines(country = 'in') {
    const helplines = {
      in: {
        emergency: [
          { name: 'Emergency Services', number: '112', description: 'All-in-one emergency' },
          { name: 'Women Helpline', number: '1091', description: '24x7 women helpline' }
        ]
      }
    };
    
    return helplines[country] || helplines.in;
  }
};