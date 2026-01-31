// const fetch = require('node-fetch');

async function testUpdate() {
  const url = 'http://localhost:3001/api/pets/c0dfc3cc-f0d6-4665-8bc2-a4fde521b1d1';
  const data = {
    name: "Test Update",
    type: "dog",
    breed: "Test",
    age: "2",
    gender: "Male",
    weight: "10",
    color: "Brown",
    energy: "High",
    tags: ["cute"],
    description: "Test",
    image_url: "https://example.com/img.jpg",
    thumbnails: [],
    location: "Shanghai",
    shelter: "None",
    health_records: ["vaccinated"],
    requirements: ["love"]
  };

  try {
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': 'df499b3d-32cd-44da-9217-a602047940f6'
      },
      body: JSON.stringify(data)
    });

    console.log('Status:', response.status);
    const text = await response.text();
    console.log('Body:', text);

    if (response.ok) {
        try {
            console.log('JSON:', JSON.parse(text));
        } catch(e) {
            console.log('JSON Parse Error:', e.message);
        }
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

testUpdate();