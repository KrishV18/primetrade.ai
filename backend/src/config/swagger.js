import swaggerJsdoc from 'swagger-jsdoc';
import env from './env.js';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PrimeTrade API',
      version: '1.0.0',
      description:
        'A scalable REST API with JWT Authentication, Role-Based Access Control, and CRUD operations for task management.',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token obtained from /api/v1/auth/login',
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Authentication & registration endpoints' },
      { name: 'Tasks', description: 'Task CRUD operations (requires authentication)' },
      { name: 'Admin', description: 'Admin-only management endpoints' },
    ],
  },
  apis: [
    './src/controllers/*.js',
    './src/models/*.js',
  ],
};

const swaggerSpec = swaggerJsdoc(options);
export default swaggerSpec;
