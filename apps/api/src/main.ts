import { createApp } from './app.ts';

const PORT = process.env.PORT || 4000;
const app = createApp();

app.listen(PORT, () => {
  console.log(`[Kaam Setu API Gateway] Running on port ${PORT}`);
  console.log(`[Health Endpoint] http://localhost:${PORT}/api/v1/health`);
});
