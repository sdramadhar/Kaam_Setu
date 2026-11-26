import { createApp } from './app';

const PORT = process.env.PORT || 4000;
const app = createApp();

app.listen(PORT, () => {
  console.log(`[ShramSetu API Gateway] Running on port ${PORT}`);
  console.log(`[Health Endpoint] http://localhost:${PORT}/api/v1/health`);
});
