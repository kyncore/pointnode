require('dotenv').config();
const express = require('express');
const mainRoute = require('./dist/routes/main-route');
const util = require('./dist/util/util');

const app = express();

app.use(express.json({ inflate: true, limit: '10mb' }));
app.use(util.logFunc);
app.use('/lottery', mainRoute.default || mainRoute);



// Health check
app.get('/health', (req, res) => res.send('OK'));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Express server running at http://localhost:${PORT}`);
});
