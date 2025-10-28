const express = require('express');

const router = express.Router();

// Get safety tips
router.get('/tips', (req, res) => {
  const safetyTips = {
    personal_safety: [
      {
        id: 'ps1',
        title: 'Trust Your Instincts',
        description: 'If something feels wrong, it probably is. Trust your gut feeling and remove yourself from the situation.',
        category: 'awareness'
      },
      {
        id: 'ps2',
        title: 'Stay Alert',
        description: 'Avoid distractions like headphones or phone screens when walking alone, especially at night.',
        category: 'awareness'
      },
      {
        id: 'ps3',
        title: 'Inform Others',
        description: 'Always let someone know where you\'re going, who you\'re with, and when you expect to return.',
        category: 'communication'
      },
      {
        id: 'ps4',
        title: 'Carry Emergency Items',
        description: 'Keep a whistle, pepper spray (where legal), and a charged phone with you at all times.',
        category: 'preparation'
      },
      {
        id: 'ps5',
        title: 'Learn Basic Self-Defense',
        description: 'Take a self-defense class to learn basic techniques for protecting yourself.',
        category: 'skills'
      }
    ],
    digital_safety: [
      {
        id: 'ds1',
        title: 'Privacy Settings',
        description: 'Check and update privacy settings on all social media platforms regularly.',
        category: 'privacy'
      },
      {
        id: 'ds2',
        title: 'Location Sharing',
        description: 'Be cautious about sharing your location publicly. Only share with trusted contacts.',
        category: 'privacy'
      },
      {
        id: 'ds3',
        title: 'Strong Passwords',
        description: 'Use strong, unique passwords for all accounts and enable two-factor authentication.',
        category: 'security'
      },
      {
        id: 'ds4',
        title: 'Suspicious Messages',
        description: 'Don\'t click on suspicious links or download attachments from unknown sources.',
        category: 'security'
      }
    ],
    emergency_procedures: [
      {
        id: 'ep1',
        title: 'Emergency Numbers',
        description: 'Memorize important emergency numbers and have them easily accessible on your phone.',
        category: 'preparation'
      },
      {
        id: 'ep2',
        title: 'Safe Words',
        description: 'Establish a safe word or code with family/friends to signal you need help without alerting others.',
        category: 'communication'
      },
      {
        id: 'ep3',
        title: 'Escape Routes',
        description: 'Always be aware of exits and escape routes in any location you visit.',
        category: 'awareness'
      },
      {
        id: 'ep4',
        title: 'Documentation',
        description: 'Take photos of injuries and keep records of any harassment or threats.',
        category: 'legal'
      }
    ]
  };

  res.json({
    message: 'Safety tips retrieved successfully',
    tips: safetyTips,
    lastUpdated: '2024-01-01'
  });
});

// Get emergency contacts/helplines
router.get('/helplines', (req, res) => {
  const { country = 'in' } = req.query; // Default to India

  const helplines = {
    in: {
      country: 'India',
      emergency: [
        { name: 'Emergency Services', number: '112', description: 'All-in-one emergency number' },
        { name: 'Police', number: '100', description: 'Police emergency' },
        { name: 'Fire', number: '101', description: 'Fire emergency' },
        { name: 'Ambulance', number: '108', description: 'Medical emergency' }
      ],
      women_helplines: [
        { name: 'Women Helpline', number: '1091', description: '24x7 women helpline' },
        { name: 'Women in Distress', number: '181', description: 'Women in distress helpline' },
        { name: 'Domestic Violence', number: '181', description: 'Domestic violence helpline' },
        { name: 'Student/Child Helpline', number: '1098', description: 'For students and children' }
      ],
      crisis_support: [
        { name: 'Vandrevala Foundation', number: '9999666555', description: '24x7 mental health support' },
        { name: 'Sneha India', number: '044-24640050', description: 'Suicide prevention' },
        { name: 'AASRA', number: '91-22-27546669', description: 'Crisis intervention' }
      ]
    },
    us: {
      country: 'United States',
      emergency: [
        { name: 'Emergency Services', number: '911', description: 'All-in-one emergency number' }
      ],
      women_helplines: [
        { name: 'National Domestic Violence Hotline', number: '1-800-799-7233', description: '24x7 domestic violence support' },
        { name: 'RAINN National Sexual Assault Hotline', number: '1-800-656-4673', description: 'Sexual assault support' }
      ],
      crisis_support: [
        { name: 'National Suicide Prevention Lifeline', number: '988', description: 'Suicide prevention and crisis support' },
        { name: 'Crisis Text Line', number: 'Text HOME to 741741', description: 'Text-based crisis support' }
      ]
    }
  };

  const countryHelplines = helplines[country] || helplines.in;

  res.json({
    message: 'Emergency helplines retrieved successfully',
    country: countryHelplines.country,
    helplines: countryHelplines,
    lastUpdated: '2024-01-01'
  });
});

// Get legal information
router.get('/legal', (req, res) => {
  const legalInfo = {
    rights: [
      {
        id: 'r1',
        title: 'Right to Safety',
        description: 'Every woman has the fundamental right to safety and security.',
        details: 'You have the right to live free from violence, harassment, and abuse. This includes physical, emotional, sexual, and economic abuse.'
      },
      {
        id: 'r2',
        title: 'Right to Report',
        description: 'You have the right to report crimes and seek justice.',
        details: 'You can file complaints with police, approach courts, and seek legal remedies. No one can prevent you from reporting crimes.'
      },
      {
        id: 'r3',
        title: 'Right to Privacy',
        description: 'Your privacy must be respected during investigations.',
        details: 'Your identity should be protected in cases of sexual assault, domestic violence, and other sensitive matters.'
      }
    ],
    laws: [
      {
        id: 'l1',
        title: 'Domestic Violence Act',
        description: 'Protection against domestic violence and abuse.',
        details: 'The Protection of Women from Domestic Violence Act, 2005 provides protection to women from domestic violence.'
      },
      {
        id: 'l2',
        title: 'Sexual Harassment at Workplace',
        description: 'Protection against workplace harassment.',
        details: 'The Sexual Harassment of Women at Workplace Act, 2013 provides protection against sexual harassment at workplace.'
      },
      {
        id: 'l3',
        title: 'Dowry Prohibition Act',
        description: 'Protection against dowry-related violence.',
        details: 'The Dowry Prohibition Act, 1961 makes giving or receiving dowry illegal and punishable.'
      }
    ],
    legal_steps: [
      {
        id: 'ls1',
        title: 'Document Everything',
        description: 'Keep records of incidents, threats, and communications.',
        steps: [
          'Take photographs of injuries or property damage',
          'Save threatening messages, emails, or calls',
          'Maintain a journal of incidents with dates and times',
          'Collect witness information if available'
        ]
      },
      {
        id: 'ls2',
        title: 'File a Police Complaint',
        description: 'Report the incident to local police.',
        steps: [
          'Visit the nearest police station',
          'Provide a detailed written complaint',
          'Request a copy of the FIR',
          'Follow up on the investigation'
        ]
      },
      {
        id: 'ls3',
        title: 'Seek Legal Help',
        description: 'Consult with a lawyer for legal advice.',
        steps: [
          'Contact a lawyer specializing in women\'s rights',
          'Understand your legal options',
          'File appropriate legal cases if needed',
          'Attend court proceedings as required'
        ]
      }
    ]
  };

  res.json({
    message: 'Legal information retrieved successfully',
    legal: legalInfo,
    disclaimer: 'This information is for general guidance only. Please consult with a qualified lawyer for specific legal advice.',
    lastUpdated: '2024-01-01'
  });
});

// Get self-defense tips
router.get('/self-defense', (req, res) => {
  const selfDefenseTips = {
    basic_techniques: [
      {
        id: 'bt1',
        title: 'Palm Strike',
        description: 'Use the heel of your palm to strike upward at an attacker\'s nose.',
        technique: 'Keep your fingers back and strike with the hard part of your palm.',
        target: 'Nose, chin, solar plexus'
      },
      {
        id: 'bt2',
        title: 'Knee Strike',
        description: 'Drive your knee upward into an attacker\'s groin or stomach.',
        technique: 'Grab the attacker and pull them toward you while driving your knee up.',
        target: 'Groin, stomach, thigh'
      },
      {
        id: 'bt3',
        title: 'Elbow Strike',
        description: 'Use your elbow to strike backward or to the side.',
        technique: 'Keep your elbow bent and strike with the pointed bone.',
        target: 'Face, ribs, stomach'
      },
      {
        id: 'bt4',
        title: 'Eye Gouge',
        description: 'Use your fingers to target the attacker\'s eyes.',
        technique: 'Use your thumb and index finger to press into the eye sockets.',
        target: 'Eyes'
      }
    ],
    escape_techniques: [
      {
        id: 'et1',
        title: 'Wrist Grab Escape',
        description: 'Break free from a wrist grab.',
        steps: [
          'Rotate your wrist toward the attacker\'s thumb',
          'Pull your arm back sharply',
          'Use your free hand to strike',
          'Run away immediately'
        ]
      },
      {
        id: 'et2',
        title: 'Bear Hug Escape',
        description: 'Escape from a bear hug from behind.',
        steps: [
          'Lower your center of gravity',
          'Step on the attacker\'s foot',
          'Elbow strike backward',
          'Turn and run'
        ]
      }
    ],
    mental_preparation: [
      {
        id: 'mp1',
        title: 'Stay Alert',
        description: 'Always be aware of your surroundings and trust your instincts.'
      },
      {
        id: 'mp2',
        title: 'Confident Posture',
        description: 'Walk confidently with your head up and shoulders back.'
      },
      {
        id: 'mp3',
        title: 'Escape Mindset',
        description: 'Your primary goal should always be to escape and get to safety.'
      },
      {
        id: 'mp4',
        title: 'Practice Regularly',
        description: 'Regular practice builds muscle memory and confidence.'
      }
    ]
  };

  res.json({
    message: 'Self-defense information retrieved successfully',
    selfDefense: selfDefenseTips,
    disclaimer: 'These are basic self-defense tips. Consider taking a professional self-defense class for proper training.',
    lastUpdated: '2024-01-01'
  });
});

module.exports = router;