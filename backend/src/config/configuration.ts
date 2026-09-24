export default () => ({
  port: parseInt(process.env.PORT || '3001', 10),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    name: process.env.DB_NAME || 'usecase_studio',
    sync: process.env.DB_SYNC === 'true',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.LLM_MODEL || 'gpt-4o-mini',
  },
  research: {
    provider: (process.env.RESEARCH_PROVIDER || 'tavily') as
      | 'tavily'
      | 'serper'
      | 'scrape',
    tavilyApiKey: process.env.TAVILY_API_KEY || '',
    serperApiKey: process.env.SERPER_API_KEY || '',
  },
  defaults: {
    currency: process.env.DEFAULT_CURRENCY || 'USD',
    hourlyRate: parseFloat(process.env.DEFAULT_HOURLY_RATE || '75'),
    // AI TOKEN USAGE (disabled): starting AI credit grant per user
    // initialUserCredit: parseFloat(process.env.INITIAL_USER_CREDIT || '1.00'),
  },
});
