
const express = require('express');

const app = express();

const PORT = 3000;

app.get('/', (_req, res) => {
    res.send('Welcome to Todo Backend API');
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
