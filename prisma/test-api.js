async function testRoomsAPI() {
    try {
        const response = await fetch('http://localhost:4321/api/rooms');
        const data = await response.json();
        console.log('Status Code:', response.status);
        console.log('Data Type:', typeof data);
        console.log('Is Array:', Array.isArray(data));
        console.log('Count:', data.length);
        if (data.length > 0) {
            console.log('Sample Room:', JSON.stringify(data[0], null, 2));
        }
    } catch (error) {
        console.error('API Request Failed:', error.message);
    }
}

testRoomsAPI();
