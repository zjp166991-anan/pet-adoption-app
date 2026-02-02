
// const fetch = require('node-fetch');

async function testLogin() {
  const url = 'http://localhost:3001/api/auth/login';
  const body = {
    username: 'check',
    password: 'check'
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    console.log('Status:', response.status);
    const text = await response.text();
    console.log('Body:', text);

    try {
        console.log('JSON:', JSON.parse(text));
    } catch(e) {
        console.log('JSON Parse Error:', e.message);
    }

  } catch (error) {
    console.error('Fetch Error:', error);
  }
}

testLogin();
