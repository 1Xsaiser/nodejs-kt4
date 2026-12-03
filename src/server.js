const { port, prisma } = require('./config');
const createApp = require('./app');

async function start() {
  const app = createApp();
  await prisma.$connect();
  app.listen(port, () => console.log(`API: http://localhost:${port}/api-docs/`));
}

start().catch(async error => {
  console.error(error.message);
  await prisma.$disconnect();
  process.exitCode = 1;
});
