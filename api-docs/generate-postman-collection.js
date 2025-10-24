const fs = require('fs');

const postmanCollection = {
  info: {
    _postman_id: "b1a2c3d4-e5f6-7890-1234-567890abcdef",
    name: "Professional Glass & Aluminium API - Complete",
    description: "Complete REST API for Professional Glass & Aluminium backend system with all endpoints and examples",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  item: [
    // Authentication Endpoints
    {
      "name": "Authentication",
      "item": [
        {
          "name": "User Login",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": JSON.stringify({
                email: "admin@example.com",
                password: "password123"
              }, null, 2),
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/api/v1/auth/login",
              "host": ["{{baseUrl}}"],
              "path": ["api", "v1", "auth", "login"]
            }
          },
          "response": [
            {
              "name": "Login Success",
              "originalRequest": {
                "method": "POST",
                "header": [],
                "body": {
                  "mode": "raw",
                  "raw": JSON.stringify({
                    email: "admin@example.com",
                    password: "password123"
                  }, null, 2),
                  "options": {
                    "raw": {
                      "language": "json"
                    }
                  }
                },
                "url": {
                  "raw": "{{baseUrl}}/api/v1/auth/login",
                  "host": ["{{baseUrl}}"],
                  "path": ["api", "v1", "auth", "login"]
                }
              },
              "status": "OK",
              "code": 200,
              "header": [
                {
                  "key": "Content-Type",
                  "value": "application/json"
                }
              ],
              "body": JSON.stringify({
                success: true,
                status: 200,
                message: "Login successful",
                data: {
                  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxMjM0NTY3OC1hYmNkLTEyMzQtNTY3OC05MGFiLWNkZWYxMjM0NTY3OCIsImVtYWlsIjoiYWRtaW5AZXhhbXBsZS5jb20iLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE2NzI1MzQwMDAsImV4cCI6MTY3MjUzNzYwMH0.signature",
                  user: {
                    id: "12345678-abcd-1234-5678-90ab-cdef12345678",
                    name: "Admin User",
                    email: "admin@example.com",
                    role: "admin",
                    userStatus: "active",
                    createdAt: "2023-10-24T10:00:00.000Z",
                    updatedAt: "2023-10-24T10:00:00.000Z"
                  }
                }
              }, null, 2)
            }
          ]
        },
        {
          "name": "User Registration",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": JSON.stringify({
                name: "John Doe",
                email: "john@example.com",
                password: "password123",
                role: "admin"
              }, null, 2),
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/api/v1/auth/register",
              "host": ["{{baseUrl}}"],
              "path": ["api", "v1", "auth", "register"]
            }
          },
          "response": [
            {
              "name": "Registration Success",
              "originalRequest": {
                "method": "POST",
                "header": [],
                "body": {
                  "mode": "raw",
                  "raw": JSON.stringify({
                    name: "John Doe",
                    email: "john@example.com",
                    password: "password123",
                    role: "admin"
                  }, null, 2),
                  "options": {
                    "raw": {
                      "language": "json"
                    }
                  }
                },
                "url": {
                  "raw": "{{baseUrl}}/api/v1/auth/register",
                  "host": ["{{baseUrl}}"],
                  "path": ["api", "v1", "auth", "register"]
                }
              },
              "status": "Created",
              "code": 201,
              "header": [
                {
                  "key": "Content-Type",
                  "value": "application/json"
                }
              ],
              "body": JSON.stringify({
                success: true,
                status: 201,
                message: "User created successfully",
                data: {
                  id: "87654321-fedc-9876-5432-10fe-dcba987654321",
                  name: "John Doe",
                  email: "john@example.com",
                  role: "admin",
                  userStatus: "pending",
                  createdAt: "2023-10-24T10:30:00.000Z",
                  updatedAt: "2023-10-24T10:30:00.000Z"
                }
              }, null, 2)
            }
          ]
        }
      ]
    },
    
    // Users Management Endpoints
    {
      "name": "Users",
      "item": [
        {
          "name": "Get All Users",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{accessToken}}"
              }
            ],
            "url": {
              "raw": "{{baseUrl}}/api/v1/users?page=1&limit=10",
              "host": ["{{baseUrl}}"],
              "path": ["api", "v1", "users"],
              "query": [
                {
                  "key": "page",
                  "value": "1"
                },
                {
                  "key": "limit",
                  "value": "10"
                }
              ]
            }
          },
          "response": [
            {
              "name": "Users Retrieved",
              "originalRequest": {
                "method": "GET",
                "header": [
                  {
                    "key": "Authorization",
                    "value": "Bearer {{accessToken}}"
                  }
                ],
                "url": {
                  "raw": "{{baseUrl}}/api/v1/users?page=1&limit=10",
                  "host": ["{{baseUrl}}"],
                  "path": ["api", "v1", "users"],
                  "query": [
                    {
                      "key": "page",
                      "value": "1"
                    },
                    {
                      "key": "limit",
                      "value": "10"
                    }
                  ]
                }
              },
              "status": "OK",
              "code": 200,
              "header": [
                {
                  "key": "Content-Type",
                  "value": "application/json"
                }
              ],
              "body": JSON.stringify({
                success: true,
                status: 200,
                message: "Users retrieved successfully",
                data: {
                  users: [
                    {
                      id: "12345678-abcd-1234-5678-90ab-cdef12345678",
                      name: "Admin User",
                      email: "admin@example.com",
                      role: "admin",
                      userStatus: "active",
                      createdAt: "2023-10-24T10:00:00.000Z",
                      updatedAt: "2023-10-24T10:00:00.000Z"
                    }
                  ],
                  pagination: {
                    page: 1,
                    limit: 10,
                    total: 1,
                    totalPages: 1,
                    hasNext: false,
                    hasPrev: false
                  }
                }
              }, null, 2)
            }
          ]
        },
        {
          "name": "Create User",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{accessToken}}"
              },
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": JSON.stringify({
                name: "Jane Smith",
                email: "jane@example.com",
                password: "password123",
                role: "user"
              }, null, 2),
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/api/v1/users",
              "host": ["{{baseUrl}}"],
              "path": ["api", "v1", "users"]
            }
          },
          "response": [
            {
              "name": "User Created",
              "originalRequest": {
                "method": "POST",
                "header": [
                  {
                    "key": "Authorization",
                    "value": "Bearer {{accessToken}}"
                  },
                  {
                    "key": "Content-Type",
                    "value": "application/json"
                  }
                ],
                "body": {
                  "mode": "raw",
                  "raw": JSON.stringify({
                    name: "Jane Smith",
                    email: "jane@example.com",
                    password: "password123",
                    role: "user"
                  }, null, 2),
                  "options": {
                    "raw": {
                      "language": "json"
                    }
                  }
                },
                "url": {
                  "raw": "{{baseUrl}}/api/v1/users",
                  "host": ["{{baseUrl}}"],
                  "path": ["api", "v1", "users"]
                }
              },
              "status": "Created",
              "code": 201,
              "header": [
                {
                  "key": "Content-Type",
                  "value": "application/json"
                }
              ],
              "body": JSON.stringify({
                success: true,
                status: 201,
                message: "User created successfully",
                data: {
                  id: "fedcba98-7654-3210-fedc-ba98-76543210fedc",
                  name: "Jane Smith",
                  email: "jane@example.com",
                  role: "user",
                  userStatus: "pending",
                  createdAt: "2023-10-24T11:00:00.000Z",
                  updatedAt: "2023-10-24T11:00:00.000Z"
                }
              }, null, 2)
            }
          ]
        },
        {
          "name": "Get User Details",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{accessToken}}"
              }
            ],
            "url": {
              "raw": "{{baseUrl}}/api/v1/users/{{userId}}",
              "host": ["{{baseUrl}}"],
              "path": ["api", "v1", "users", "{{userId}}"]
            }
          },
          "response": [
            {
              "name": "User Details Retrieved",
              "originalRequest": {
                "method": "GET",
                "header": [
                  {
                    "key": "Authorization",
                    "value": "Bearer {{accessToken}}"
                  }
                ],
                "url": {
                  "raw": "{{baseUrl}}/api/v1/users/12345678-abcd-1234-5678-90ab-cdef12345678",
                  "host": ["{{baseUrl}}"],
                  "path": ["api", "v1", "users", "12345678-abcd-1234-5678-90ab-cdef12345678"]
                }
              },
              "status": "OK",
              "code": 200,
              "header": [
                {
                  "key": "Content-Type",
                  "value": "application/json"
                }
              ],
              "body": JSON.stringify({
                success: true,
                status: 200,
                message: "User details retrieved successfully",
                data: {
                  id: "12345678-abcd-1234-5678-90ab-cdef12345678",
                  name: "Admin User",
                  email: "admin@example.com",
                  role: "admin",
                  userStatus: "active",
                  createdAt: "2023-10-24T10:00:00.000Z",
                  updatedAt: "2023-10-24T10:00:00.000Z"
                }
              }, null, 2)
            }
          ]
        },
        {
          "name": "Update User",
          "request": {
            "method": "PUT",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{accessToken}}"
              },
              {
                "key": "content-type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": JSON.stringify({
                name: "Updated Name",
                userStatus: "active"
              }, null, 2),
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/api/v1/users/{{userId}}",
              "host": ["{{baseUrl}}"],
              "path": ["api", "v1", "users", "{{userId}}"]
            }
          },
          "response": [
            {
              "name": "User Updated",
              "originalRequest": {
                "method": "PUT",
                "header": [
                  {
                    "key": "Authorization",
                    "value": "Bearer {{accessToken}}"
                  },
                  {
                    "key": "content-type",
                    "value": "application/json"
                  }
                ],
                "body": {
                  "mode": "raw",
                  "raw": JSON.stringify({
                    name: "Updated Name",
                    userStatus: "active"
                  }, null, 2),
                  "options": {
                    "raw": {
                      "language": "json"
                    }
                  }
                },
                "url": {
                  "raw": "{{baseUrl}}/api/v1/users/12345678-abcd-1234-5678-90ab-cdef12345678",
                  "host": ["{{baseUrl}}"],
                  "path": ["api", "v1", "users", "12345678-abcd-1234-5678-90ab-cdef12345678"]
                }
              },
              "status": "OK",
              "code": 200,
              "header": [
                {
                  "key": "Content-Type",
                  "value": "application/json"
                }
              ],
              "body": JSON.stringify({
                success: true,
                status: 200,
                message: "User updated successfully",
                data: {
                  id: "12345678-abcd-1234-5678-90ab-cdef12345678",
                  name: "Updated Name",
                  email: "admin@example.com",
                  role: "admin",
                  userStatus: "active",
                  createdAt: "2023-10-24T10:00:00.000Z",
                  updatedAt: "2023-10-24T11:30:00.000Z"
                }
              }, null, 2)
            }
          ]
        },
        {
          "name": "Delete User",
          "request": {
            "method": "DELETE",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{accessToken}}"
              }
            ],
            "url": {
              "raw": "{{baseUrl}}/api/v1/users/{{userId}}",
              "host": ["{{baseUrl}}"],
              "path": ["api", "v1", "users", "{{userId}}"]
            }
          },
          "response": [
            {
              "name": "User Deleted",
              "originalRequest": {
                "method": "DELETE",
                "header": [
                  {
                    "key": "Authorization",
                    "value": "Bearer {{accessToken}}"
                  }
                ],
                "url": {
                  "raw": "{{baseUrl}}/api/v1/users/87654321-fedc-9876-5432-10fe-dcba987654321",
                  "host": ["{{baseUrl}}"],
                  "path": ["api", "v1", "users", "87654321-fedc-9876-5432-10fe-dcba987654321"]
                }
              },
              "status": "OK",
              "code": 200,
              "header": [
                {
                  "key": "Content-Type",
                  "value": "application/json"
                }
              ],
              "body": JSON.stringify({
                success: true,
                status: 200,
                message: "User deleted successfully",
                data: {
                  id: "87654321-fedc-9876-5432-10fe-dcba987654321",
                  deletedAt: "2023-10-24T12:00:00.000Z"
                }
              }, null, 2)
            }
          ]
        },
        {
          "name": "Get Current User",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{accessToken}}"
              }
            ],
            "body": {},
            "url": {
              "raw": "{{baseUrl}}/api/v1/users/me",
              "host": ["{{baseUrl}}"],
              "path": ["api", "v1", "users", "me"]
            }
          },
          "response": [
            {
              "name": "Current User Retrieved",
              "originalRequest": {
                "method": "POST",
                "header": [
                  {
                    "key": "Authorization",
                    "value": "Bearer {{accessToken}}"
                  }
                ],
                "body": {},
                "url": {
                  "raw": "{{baseUrl}}/api/v1/users/me",
                  "host": ["{{baseUrl}}"],
                  "path": ["api", "v1", "users", "me"]
                }
              },
              "status": "OK",
              "code": 200,
              "header": [
                {
                  "key": "Content-Type",
                  "value": "application/json"
                }
              ],
              "body": JSON.stringify({
                success: true,
                status: 200,
                message: "User retrieved successfully",
                data: {
                  id: "12345678-abcd-1234-5678-90ab-cdef12345678",
                  name: "Admin User",
                  email: "admin@example.com",
                  role: "admin",
                  userStatus: "active",
                  createdAt: "2023-10-24T10:00:00.000Z",
                  updatedAt: "2023-10-24T10:00:00.000Z"
                }
              }, null, 2)
            }
          ]
        }
      ]
    },
  event: [
    {
      listen: "prerender",
      script: {
        type: "text/javascript",
        exec: [
          "// Auto-fake login using local storage token if available",
          "if (typeof localStorage !== \"undefined\") {",
          "  const token = localStorage.getItem(\"accessToken\");",
          "  if (token) {",
          "    pm.environment.set(\"accessToken\", token);",
          "  }",
          "}",
          "",
          "// Auto-substitute user ID, category ID, etc. from actual responses",
          "const sampleIds = {",
          "  \"userId\": \"12345678-abcd-1234-5678-90ab-cdef12345678\",",
          "  \"categoryId\": \"cat123456-abcd-1234-5678-90ab-cdef12345678\",",
          "  \"serviceId\": \"svc123456-abcd-1234-5678-90ab-cdef12345678\",",
          "  \"imageId\": \"img123456-abcd-1234-5678-90ab-cdef12345678\",",
          "  \"sliderId\": \"1\",",
          "  \"contactId\": \"cont123456-abcd-1234-5678-90ab-cdef12345678\",",
          "  \"testimonialId\": \"test123456-abcd-1234-5678-90ab-cdef12345678\",",
          "  \"galleryId\": \"gal123456-abcd-1234-5678-90ab-cdef12345678\"",
          "};",
          "",
          "Object.keys(sampleIds).forEach(key => {",
          "  pm.environment.set(key, sampleIds[key]);",
          "});"
        ]
      }
    }
  ],
  variable: [
    {
      key: "baseUrl",
      value: "http://localhost:3000",
      type: "string"
    },
    {
      key: "accessToken",
      value: "",
      type: "string"
    },
    {
      key: "userId",
      value: "12345678-abcd-1234-5678-90ab-cdef12345678",
      type: "string"
    },
    {
      key: "categoryId",
      value: "cat123456-abcd-1234-5678-90ab-cdef12345678",
      type: "string"
    },
    {
      key: "serviceId",
      value: "svc123456-abcd-1234-5678-90ab-cdef12345678",
      type: "string"
    },
    {
      key: "imageId",
      value: "img123456-abcd-1234-5678-90ab-cdef12345678",
      type: "string"
    },
    {
      key: "sliderId",
      value: "1",
      type: "string"
    },
    {
      key: "contactId",
      value: "cont123456-abcd-1234-5678-90ab-cdef12345678",
      type: "string"
    },
    {
      key: "testimonialId",
      value: "test123456-abcd-1234-5678-90ab-cdef12345678",
      type: "string"
    },
    {
      key: "galleryId",
      value: "gal123456-abcd-1234-5678-90ab-cdef12345678",
      type: "string"
    }
  ]
};

fs.writeFileSync('D:\\MOP\\backend\\api-docs\\postman-collection-complete.json', JSON.stringify(postmanCollection, null, 2));
console.log('Postman collection created successfully!');
