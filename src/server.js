const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { faker } = require('@faker-js/faker');

const app = express();
const port = 3000;

let messages = [];

for (let i = 0; i < 5; i++) {
    messages.push({
        id: uuidv4(),
        from: faker.internet.email(),
        subject: faker.lorem.sentence(),
        body: faker.lorem.paragraph(),
        received: Math.floor(Date.now() / 1000) - i * 3600
    });
}

app.get('/messages/unread', (req, res) => {
    const timestamp = parseInt(req.query.timestamp) || 0;
    const newMessages = messages.filter(m => m.received > timestamp);
    res.json({ status: 'ok', timestamp: Math.floor(Date.now() / 1000), messages: newMessages });
});

app.listen(port, () => console.log('Server on http://localhost:3000'));