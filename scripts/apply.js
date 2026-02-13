/* eslint-disable no-undef */

// To run this file:
// ```sh
// node scripts/apply.js
// ```

const API_URL = 'https://apply.company.com/careers/apply';

import applicationData from './data.json' with { type: 'json' };

async function submitApplication() {
  console.log('🚀 Submitting application to Company...');

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(applicationData),
    });

    const result = await response.json();

    if (response.ok) {
      console.log('✅ Application submitted successfully!');
      console.log('Response:', result);
    } else {
      console.error('❌ Submission failed.');
      console.error('Status:', response.status);
      console.error('Details:', result);
    }
  } catch (error) {
    console.error('🔥 An error occurred:', error.message);
  }
}

submitApplication();
