export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'CalenderApp API',
    version: '0.1.0',
    description: 'Authentication endpoints for the Project Online Calendar.',
  },
  servers: [{ url: '/', description: 'Current host' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      RegisterRequest: {
        type: 'object',
        required: ['username', 'firstName', 'lastName', 'email', 'password', 'confirmPassword'],
        properties: {
          username: { type: 'string', example: 'hussein' },
          firstName: { type: 'string', example: 'Hussein' },
          lastName: { type: 'string', example: 'Hadidy' },
          email: { type: 'string', format: 'email', example: 'hussein@example.com' },
          password: { type: 'string', minLength: 8, maxLength: 15, example: 'Pass1234' },
          confirmPassword: { type: 'string', minLength: 8, maxLength: 15, example: 'Pass1234' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string', example: 'hussein' },
          password: { type: 'string', example: 'Pass1234' },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          userId: { type: 'string' },
          email: { type: 'string', format: 'email' },
          token: { type: 'string' },
        },
      },
      MessageResponse: {
        type: 'object',
        properties: { message: { type: 'string' } },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          message: { type: 'string' },
          errors: {
            type: 'object',
            additionalProperties: { type: 'string' },
          },
        },
      },
      UserResponse: {
        type: 'object',
        properties: {
          userId: { type: 'string' },
          username: { type: 'string' },
          email: { type: 'string', format: 'email' },
        },
      },
      UserWithAvailability: {
        type: 'object',
        properties: {
          userId: { type: 'string' },
          username: { type: 'string' },
          email: { type: 'string', format: 'email' },
          isAvailable: { type: 'boolean' },
        },
      },
      CreateEventRequest: {
        type: 'object',
        required: ['description', 'date', 'time'],
        properties: {
          description: { type: 'string', example: 'Q2 Planning Meeting' },
          date: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$', example: '2026-04-16' },
          time: { type: 'string', pattern: '^\\d{2}:\\d{2}$', example: '09:00' },
          invitedUserIDs: {
            type: 'array',
            items: { type: 'string' },
            example: ['65fd0a1b2c3d4e5f67890abc'],
          },
          allAvailableUsers: { type: 'boolean', default: false },
        },
      },
      EventResponse: {
        type: 'object',
        properties: {
          eventId: { type: 'string' },
          description: { type: 'string' },
          date: { type: 'string' },
          time: { type: 'string' },
          createdBy: { type: 'string' },
          invitedUsers: {
            type: 'array',
            items: { $ref: '#/components/schemas/UserResponse' },
          },
        },
      },
      AddCommentRequest: {
        type: 'object',
        required: ['eventId', 'userId', 'text'],
        properties: {
          eventId: { type: 'string', example: '65fd0a1b2c3d4e5f67890abc' },
          userId: { type: 'string', example: '65fd0a1b2c3d4e5f67890abd' },
          text: { type: 'string', example: 'LGTM' },
        },
      },
      CommentResponse: {
        type: 'object',
        properties: {
          commentId: { type: 'string' },
          text: { type: 'string' },
          eventId: { type: 'string' },
          createdBy: { type: 'string', description: 'Username of the comment author' },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check',
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { status: { type: 'string', example: 'ok' } },
                },
              },
            },
          },
        },
      },
    },
    '/api/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } },
          },
        },
        responses: {
          '201': {
            description: 'User created',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } },
            },
          },
          '400': {
            description: 'Validation error',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '409': {
            description: 'Username or email already in use',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
    },
    '/api/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in and receive a JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } },
          },
        },
        responses: {
          '200': {
            description: 'Authenticated',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } },
            },
          },
          '401': {
            description: 'Invalid credentials',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
    },
    '/api/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Log out the current user',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Logged out',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } },
            },
          },
          '401': {
            description: 'Missing or invalid token',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
    },
    '/api/users': {
      get: {
        tags: ['Users'],
        summary: 'List all standard users (admin only)',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'List of users',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/UserResponse' },
                },
              },
            },
          },
          '401': {
            description: 'Missing or invalid token',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '403': {
            description: 'Admin access required',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
    },
    '/api/users/availability': {
      get: {
        tags: ['Users'],
        summary: 'List users with availability at a given date and time',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'date',
            in: 'query',
            required: true,
            schema: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
            example: '2026-04-16',
          },
          {
            name: 'time',
            in: 'query',
            required: true,
            schema: { type: 'string', pattern: '^\\d{2}:\\d{2}$' },
            example: '09:00',
          },
        ],
        responses: {
          '200': {
            description: 'List of users with availability flag',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/UserWithAvailability' },
                },
              },
            },
          },
          '400': {
            description: 'Invalid query parameters',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '401': {
            description: 'Missing or invalid token',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '403': {
            description: 'Admin access required',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
    },
    '/api/events': {
      get: {
        tags: ['Events'],
        summary: 'List events. Admin sees all; standard user sees only events they are invited to.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'date',
            in: 'query',
            required: false,
            schema: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
            example: '2026-04-16',
          },
          {
            name: 'time',
            in: 'query',
            required: false,
            schema: { type: 'string', pattern: '^\\d{2}:\\d{2}$' },
            example: '09:00',
          },
          {
            name: 'users',
            in: 'query',
            required: false,
            description: 'Comma-separated list of user IDs. Ignored for standard users.',
            schema: { type: 'string' },
            example: '65fd0a1b2c3d4e5f67890abc,65fd0a1b2c3d4e5f67890abd',
          },
        ],
        responses: {
          '200': {
            description: 'List of events with invited users populated',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/EventResponse' },
                },
              },
            },
          },
          '400': {
            description: 'Invalid query parameters',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '401': {
            description: 'Missing or invalid token',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
      post: {
        tags: ['Events'],
        summary: 'Create a new event (admin only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/CreateEventRequest' } },
          },
        },
        responses: {
          '201': {
            description: 'Event created',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/EventResponse' } },
            },
          },
          '400': {
            description: 'Validation error',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '401': {
            description: 'Missing or invalid token',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '403': {
            description: 'Admin access required',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '409': {
            description: 'One or more users are not available at this time',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
    },
    '/api/comments': {
      post: {
        tags: ['Comments'],
        summary: 'Add a comment on an event',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/AddCommentRequest' } },
          },
        },
        responses: {
          '201': {
            description: 'Comment created',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/CommentResponse' } },
            },
          },
          '400': {
            description: 'Validation error',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '401': {
            description: 'Missing or invalid token',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '403': {
            description: 'Not invited to this event',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '404': {
            description: 'Event not found',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
      get: {
        tags: ['Comments'],
        summary: 'List comments on an event',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'eventId',
            in: 'query',
            required: true,
            schema: { type: 'string' },
            example: '65fd0a1b2c3d4e5f67890abc',
          },
        ],
        responses: {
          '200': {
            description: 'List of comments sorted by creation time ascending',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/CommentResponse' },
                },
              },
            },
          },
          '400': {
            description: 'Missing or invalid eventId',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '401': {
            description: 'Missing or invalid token',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '403': {
            description: 'Not invited to this event',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
          '404': {
            description: 'Event not found',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
    },
  },
};
