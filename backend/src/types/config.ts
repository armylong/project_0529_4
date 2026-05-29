export interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

export interface AppConfig {
  port: number;
  database: DatabaseConfig;
  cors: {
    origin: string | string[];
    credentials: boolean;
  };
}

export const config: AppConfig = {
  port: parseInt(process.env.PORT || '3001', 10),
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'dd_admin',
    password: process.env.DB_PASSWORD || 'dd_password_2024',
    database: process.env.DB_NAME || 'data_dictionary',
  },
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
};
