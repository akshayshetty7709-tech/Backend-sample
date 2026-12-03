const { createServer } = require('./app');

const port = Number(process.env.PORT) || 3000;
createServer().listen(port, () => console.log(`HRMS backend listening on ${port}`));
