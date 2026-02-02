
// const fetch = require('node-fetch');

async function testRegister() {
  const url = 'http://localhost:3001/api/auth/register';
  const body = {
    username: `user_${Date.now()}`,
    password: 'password123'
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

testRegister();
