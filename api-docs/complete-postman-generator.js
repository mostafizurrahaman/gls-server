const fs = require('fs');

// Helper to create a request object with proper format
const createRequest = (method, urlPath, body = null, headers = []) => {
  const request = {
    method: method,
    header: headers,
    url: {
      raw: `{{baseUrl}}/api/v1${urlPath}`,
      host: ["{{baseUrl}}"],
      path: ["api", "v1", ...urlPath.split('/').filter(Boolean)]
    }
  };

  if (body) {
    request.body = {
      mode: "raw",
      raw: JSON.stringify(body, null, 2),
      options: {
        raw: {
          language: "json"
        }
      }
    };
  }

  return request;
};

// Helper to create a response object
const createResponse = (name, status, code, body) => {
  return {
    name: name,
    status: status,
    code: code,
    header: [
      {
        key: "Content-Type",
        value: "application/json"
      }
    ],
    body: JSON.stringify(body, null, 2)
  };
};

// Complete Postman Collection with ALL endpoints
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
      name: "Authentication",
      item: [
        {
          name: "User Login",
          request: createRequest("POST", "/auth/login", {
            email: "admin@example.com",
            password: "password123"
          }),
          response: [
            createResponse("Login Success", "OK", 200, {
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
            })
          ]
        },
        {
          name: "User Registration",
          request: createRequest("POST", "/auth/register", {
            name: "John Doe",
            email: "john@example.com",
            password: "password123",
            role: "admin"
          }),
          response: [
            createResponse("Registration Success", "Created", 201, {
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
            })
          ]
        }
      ]
    },

    // Users Management Endpoints
    {
      name: "Users",
      item: [
        {
          name: "Get All Users",
          request: createRequest("GET", "/users?page=1&limit=10", null, [
            { key: "Authorization", value: "Bearer {{accessToken}}" }
          ]),
          response: [
            createResponse("Users Retrieved", "OK", 200, {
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
            })
          ]
        },
        {
          name: "Create User",
          request: createRequest("POST", "/users", {
            name: "Jane Smith",
            email: "jane@example.com",
            password: "password123",
            role: "user"
          }, [
            { key: "Authorization", value: "Bearer {{accessToken}}" },
            { key: "Content-Type", value: "application/json" }
          ]),
          response: [
            createResponse("User Created", "Created", 201, {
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
            })
          ]
        },
        {
          name: "Get User Details",
          request: createRequest("GET", "/users/{{userId}}", null, [
            { key: "Authorization", value: "Bearer {{accessToken}}" }
          ]),
          response: [
            createResponse("User Details Retrieved", "OK", 200, {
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
            })
          ]
        },
        {
          name: "Update User",
          request: createRequest("PUT", "/users/{{userId}}", {
            name: "Updated Name",
            userStatus: "active"
          }, [
            { key: "Authorization", value: "Bearer {{accessToken}}" },
            { key: "content-type", value: "application/json" }
          ]),
          response: [
            createResponse("User Updated", "OK", 200, {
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
            })
          ]
        },
        {
          name: "Delete User",
          request: createRequest("DELETE", "/users/{{userId}}", null, [
            { key: "Authorization", value: "Bearer {{accessToken}}" }
          ]),
          response: [
            createResponse("User Deleted", "OK", 200, {
              success: true,
              status: 200,
              message: "User deleted successfully",
              data: {
                id: "87654321-fedc-9876-5432-10fe-dcba987654321",
                deletedAt: "2023-10-24T12:00:00.000Z"
              }
            })
          ]
        },
        {
          name: "Get Current User",
          request: createRequest("POST", "/users/me", {}, [
            { key: "Authorization", value: "Bearer {{accessToken}}" }
          ]),
          response: [
            createResponse("Current User Retrieved", "OK", 200, {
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
            })
          ]
        }
      ]
    },

    // Categories Management Endpoints
    {
      name: "Categories",
      item: [
        {
          name: "Get All Categories",
          request: createRequest("GET", "/categories?page=1&limit=10"),
          response: [
            createResponse("Categories Retrieved", "OK", 200, {
              success: true,
              status: 200,
              message: "Categories retrieved successfully",
              data: {
                categories: [
                  {
                    id: "cat123456-abcd-1234-5678-90ab-cdef12345678",
                    name: "Glass Services",
                    tagline: "Premium Glass Solutions",
                    description: "Professional glass installation and repair services",
                    cardImageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                    detailsImageId: "img789012-fedc-9876-5432-10fe-dcba987654321",
                    isPremium: false,
                    isRepairingService: true,
                    isShowHome: true,
                    isActive: true,
                    sortOrder: 1,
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
            })
          ]
        },
        {
          name: "Create Category",
          request: createRequest("POST", "/categories", {
            name: "Glass Services",
            tagline: "Premium Glass Solutions",
            description: "Professional glass installation and repair services",
            cardImageId: "{{imageId}}",
            isPremium: false,
            isActive: true
          }, [
            { key: "Authorization", value: "Bearer {{accessToken}}" },
            { key: "Content-Type", value: "application/json" }
          ]),
          response: [
            createResponse("Category Created", "Created", 201, {
              success: true,
              status: 201,
              message: "Category created successfully",
              data: {
                id: "cat123456-abcd-1234-5678-90ab-cdef12345678",
                name: "Glass Services",
                tagline: "Premium Glass Solutions",
                description: "Professional glass installation and repair services",
                cardImageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                detailsImageId: null,
                isPremium: false,
                isRepairingService: false,
                isShowHome: false,
                isActive: true,
                sortOrder: 0,
                userId: "12345678-abcd-1234-5678-90ab-cdef12345678",
                addons: [],
                createdAt: "2023-10-24T11:00:00.000Z",
                updatedAt: "2023-10-24T11:00:00.000Z"
              }
            })
          ]
        },
        {
          name: "Get Category Details",
          request: createRequest("GET", "/categories/{{categoryId}}"),
          response: [
            createResponse("Category Details Retrieved", "OK", 200, {
              success: true,
              status: 200,
              message: "Category details retrieved successfully",
              data: {
                id: "cat123456-abcd-1234-5678-90ab-cdef12345678",
                name: "Glass Services",
                tagline: "Premium Glass Solutions",
                description: "Professional glass installation and repair services",
                cardImageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                detailsImageId: "img789012-fedc-9876-5432-10fe-dcba987654321",
                isPremium: false,
                isRepairingService: true,
                isShowHome: true,
                isActive: true,
                sortOrder: 1,
                services: [
                  {
                    id: "svc123456-abcd-1234-5678-90ab-cdef12345678",
                    name: "Window Installation",
                    price: 299.99,
                    isActive: true
                  }
                ],
                createdAt: "2023-10-24T10:00:00.000Z",
                updatedAt: "2023-10-24T10:00:00.000Z"
              }
            })
          ]
        },
        {
          name: "Update Category",
          request: createRequest("PUT", "/categories/{{categoryId}}", {
            name: "Updated Glass Services",
            isActive: true
          }, [
            { key: "Authorization", value: "Bearer {{accessToken}}" },
            { key: "Content-Type", value: "application/json" }
          ]),
          response: [
            createResponse("Category Updated", "OK", 200, {
              success: true,
              status: 200,
              message: "Category updated successfully",
              data: {
                id: "cat123456-abcd-1234-5678-90ab-cdef12345678",
                name: "Updated Glass Services",
                tagline: "Premium Glass Solutions",
                description: "Professional glass installation and repair services",
                cardImageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                detailsImageId: "img789012-fedc-9876-5432-10fe-dcba987654321",
                isPremium: false,
                isRepairingService: true,
                isShowHome: true,
                isActive: true,
                sortOrder: 1,
                createdAt: "2023-10-24T10:00:00.000Z",
                updatedAt: "2023-10-24T11:30:00.000Z"
              }
            })
          ]
        },
        {
          name: "Delete Category",
          request: createRequest("DELETE", "/categories/{{categoryId}}", null, [
            { key: "Authorization", value: "Bearer {{accessToken}}" }
          ]),
          response: [
            createResponse("Category Deleted", "OK", 200, {
              success: true,
              status: 200,
              message: "Category deleted successfully",
              data: {
                id: "cat789012-fedc-9876-5432-10fe-dcba987654321",
                deletedAt: "2023-10-24T12:00:00.000Z"
              }
            })
          ]
        }
      ]
    },

    // Services Management Endpoints
    {
      name: "Services",
      item: [
        {
          name: "Get All Services",
          request: createRequest("GET", "/services?page=1&limit=10"),
          response: [
            createResponse("Services Retrieved", "OK", 200, {
              success: true,
              status: 200,
              message: "Services retrieved successfully",
              data: {
                services: [
                  {
                    id: "svc123456-abcd-1234-5678-90ab-cdef12345678",
                    name: "Window Installation",
                    parentCategoryId: "cat123456-abcd-1234-5678-90ab-cdef12345678",
                    tagline: "Professional Window Installation",
                    description: "Complete window installation service",
                    imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                    price: 299.99,
                    isPremium: false,
                    isActive: true,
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
            })
          ]
        },
        {
          name: "Create Service",
          request: createRequest("POST", "/services", {
            name: "Window Installation",
            parentCategoryId: "{{categoryId}}",
            tagline: "Professional Window Installation",
            description: "Complete window installation service",
            imageId: "{{imageId}}",
            price: 299.99,
            isPremium: false,
            isActive: true
          }, [
            { key: "Authorization", value: "Bearer {{accessToken}}" },
            { key: "Content-Type", value: "application/json" }
          ]),
          response: [
            createResponse("Service Created", "Created", 201, {
              success: true,
              status: 201,
              message: "Service created successfully",
              data: {
                id: "svc123456-abcd-1234-5678-90ab-cdef12345678",
                name: "Window Installation",
                parentCategoryId: "cat123456-abcd-1234-5678-90ab-cdef12345678",
                tagline: "Professional Window Installation",
                description: "Complete window installation service",
                imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                price: 299.99,
                isPremium: false,
                isActive: true,
                createdAt: "2023-10-24T11:00:00.000Z",
                updatedAt: "2023-10-24T11:00:00.000Z"
              }
            })
          ]
        },
        {
          name: "Get Service Details",
          request: createRequest("GET", "/services/{{serviceId}}"),
          response: [
            createResponse("Service Details Retrieved", "OK", 200, {
              success: true,
              status: 200,
              message: "Service details retrieved successfully",
              data: {
                id: "svc123456-abcd-1234-5678-90ab-cdef12345678",
                name: "Window Installation",
                parentCategoryId: "cat123456-abcd-1234-5678-90ab-cdef12345678",
                tagline: "Professional Window Installation",
                description: "Complete window installation service",
                imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                price: 299.99,
                isPremium: false,
                isActive: true,
                createdAt: "2023-10-24T10:00:00.000Z",
                updatedAt: "2023-10-24T10:00:00.000Z"
              }
            })
          ]
        },
        {
          name: "Update Service",
          request: createRequest("PUT", "/services/{{serviceId}}", {
            name: "Updated Window Installation",
            price: 399.99,
            isActive: true
          }, [
            { key: "Authorization", value: "Bearer {{accessToken}}" },
            { key: "Content-Type", value: "application/json" }
          ]),
          response: [
            createResponse("Service Updated", "OK", 200, {
              success: true,
              status: 200,
              message: "Service updated successfully",
              data: {
                id: "svc123456-abcd-1234-5678-90ab-cdef12345678",
                name: "Updated Window Installation",
                parentCategoryId: "cat123456-abcd-1234-5678-90ab-cdef12345678",
                tagline: "Professional Window Installation",
                description: "Complete window installation service",
                imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                price: 399.99,
                isPremium: false,
                isActive: true,
                createdAt: "2023-10-24T10:00:00.000Z",
                updatedAt: "2023-10-24T11:30:00.000Z"
              }
            })
          ]
        },
        {
          name: "Delete Service",
          request: createRequest("DELETE", "/services/{{serviceId}}", null, [
            { key: "Authorization", value: "Bearer {{accessToken}}" }
          ]),
          response: [
            createResponse("Service Deleted", "OK", 200, {
              success: true,
              status: 200,
              message: "Service deleted successfully",
              data: {
                id: "svc789012-fedc-9876-5432-10fe-dcba987654321",
                deletedAt: "2023-10-24T12:00:00.000Z"
              }
            })
          ]
        }
      ]
    },

    // Hero Sliders Endpoints
    {
      name: "Hero Sliders",
      item: [
        {
          name: "Get All Sliders",
          request: createRequest("GET", "/sliders"),
          response: [
            createResponse("Sliders Retrieved", "OK", 200, {
              success: true,
              status: 200,
              message: "Sliders retrieved successfully",
              data: [
                {
                  id: 1,
                  title: "Transform Your Space",
                  subtitle: "Premium Glass Solutions",
                  buttonText: "Get Quote",
                  buttonUrl: "/contact-us",
                  imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                  orderNumber: 1,
                  isActive: true,
                  createdAt: "2023-10-24T10:00:00.000Z",
                  updatedAt: "2023-10-24T10:00:00.000Z"
                }
              ]
            })
          ]
        },
        {
          name: "Create Slider",
          request: createRequest("POST", "/sliders", {
            title: "Transform Your Space",
            subtitle: "Premium Glass Solutions",
            buttonText: "Get Quote",
            buttonUrl: "/contact-us",
            imageId: "{{imageId}}",
            orderNumber: 1,
            isActive: true
          }, [
            { key: "Authorization", value: "Bearer {{accessToken}}" },
            { key: "Content-Type", value: "application/json" }
          ]),
          response: [
            createResponse("Slider Created", "Created", 201, {
              success: true,
              status: 201,
              message: "Slider created successfully",
              data: {
                id: 1,
                title: "Transform Your Space",
                subtitle: "Premium Glass Solutions",
                buttonText: "Get Quote",
                buttonUrl: "/contact-us",
                imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                orderNumber: 1,
                isActive: true,
                createdAt: "2023-10-24T11:00:00.000Z",
                updatedAt: "2023-10-24T11:00:00.000Z"
              }
            })
          ]
        },
        {
          name: "Get Slider Details",
          request: createRequest("GET", "/sliders/{{sliderId}}"),
          response: [
            createResponse("Slider Details Retrieved", "OK", 200, {
              success: true,
              status: 200,
              message: "Slider details retrieved successfully",
              data: {
                id: 1,
                title: "Transform Your Space",
                subtitle: "Premium Glass Solutions",
                buttonText: "Get Quote",
                buttonUrl: "/contact-us",
                imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                orderNumber: 1,
                isActive: true,
                createdAt: "2023-10-24T10:00:00.000Z",
                updatedAt: "2023-10-24T10:00:00.000Z"
              }
            })
          ]
        },
        {
          name: "Update Slider",
          request: createRequest("PUT", "/sliders/{{sliderId}}", {
            title: "Updated Transform Your Space",
            isActive: true
          }, [
            { key: "Authorization", value: "Bearer {{accessToken}}" },
            { key: "Content-Type", value: "application/json" }
          ]),
          response: [
            createResponse("Slider Updated", "OK", 200, {
              success: true,
              status: 200,
              message: "Slider updated successfully",
              data: {
                id: 1,
                title: "Updated Transform Your Space",
                subtitle: "Premium Glass Solutions",
                buttonText: "Get Quote",
                buttonUrl: "/contact-us",
                imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                orderNumber: 1,
                isActive: true,
                createdAt: "2023-10-24T10:00:00.000Z",
                updatedAt: "2023-10-24T11:30:00.000Z"
              }
            })
          ]
        },
        {
          name: "Delete Slider",
          request: createRequest("DELETE", "/sliders/{{sliderId}}", null, [
            { key: "Authorization", value: "Bearer {{accessToken}}" }
          ]),
          response: [
            createResponse("Slider Deleted", "OK", 200, {
              success: true,
              status: 200,
              message: "Slider deleted successfully",
              data: {
                id: 1,
                deletedAt: "2023-10-24T12:00:00.000Z"
              }
            })
          ]
        }
      ]
    }
  ],

  // Event scripts for environment setup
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

  // Environment variables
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

// Add remaining endpoint categories
const remainingEndpoints = [
  // Contact Us Endpoints
  {
    name: "Contact Us",
    item: [
      {
        name: "Get All Contact Submissions",
        request: createRequest("GET", "/contact-us?page=1&limit=10", null, [
          { key: "Authorization", value: "Bearer {{accessToken}}" }
        ]),
        response: [
          createResponse("Contact Submissions Retrieved", "OK", 200, {
            success: true,
            status: 200,
            message: "Contact submissions retrieved successfully",
            data: {
              contacts: [
                {
                  id: "cont123456-abcd-1234-5678-90ab-cdef12345678",
                  fullName: "John Customer",
                  phoneNumber: "+1-234-567-8900",
                  email: "john@example.com",
                  address: "123 Main Street, City, State 12345",
                  parentCategoryId: "{{categoryId}}",
                  serviceId: "{{serviceId}}",
                  message: "I am interested in your glass installation services.",
                  images: [],
                  status: "PENDING",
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
          })
        ]
      },
      {
        name: "Create Contact Submission",
        request: createRequest("POST", "/contact-us", {
          fullName: "John Customer",
          phoneNumber: "+1-234-567-8900",
          email: "john@example.com",
          address: "123 Main Street, City, State 12345",
          parentCategoryId: "{{categoryId}}",
          serviceId: "{{serviceId}}",
          message: "I am interested in your glass installation services.",
          images: []
        }, [
          { key: "Content-Type", value: "application/json" }
        ]),
        response: [
          createResponse("Contact Submission Created", "Created", 201, {
            success: true,
            status: 201,
            message: "Contact submission created successfully",
            data: {
              id: "cont123456-abcd-1234-5678-90ab-cdef12345678",
              fullName: "John Customer",
              phoneNumber: "+1-234-567-8900",
              email: "john@example.com",
              address: "123 Main Street, City, State 12345",
              parentCategoryId: "{{categoryId}}",
              serviceId: "{{serviceId}}",
              message: "I am interested in your glass installation services.",
              images: [],
              status: "PENDING",
              createdAt: "2023-10-24T11:00:00.000Z",
              updatedAt: "2023-10-24T11:00:00.000Z"
            }
          })
        ]
      },
      {
        name: "Get Contact Details",
        request: createRequest("GET", "/contact-us/{{contactId}}"),
        response: [
          createResponse("Contact Details Retrieved", "OK", 200, {
            success: true,
            status: 200,
            message: "Contact submission details retrieved successfully",
            data: {
              id: "cont123456-abcd-1234-5678-90ab-cdef12345678",
              fullName: "John Customer",
              phoneNumber: "+1-234-567-8900",
              email: "john@example.com",
              address: "123 Main Street, City, State 12345",
              parentCategoryId: "{{categoryId}}",
              serviceId: "{{serviceId}}",
              message: "I am interested in your glass installation services.",
              images: [],
              status: "PENDING",
              createdAt: "2023-10-24T10:00:00.000Z",
              updatedAt: "2023-10-24T10:00:00.000Z"
            }
          })
        ]
      },
      {
        name: "Update Contact Status",
        request: createRequest("PUT", "/contact-us/{{contactId}}/status", {
          status: "APPROVED"
        }, [
          { key: "Authorization", value: "Bearer {{accessToken}}" },
          { key: "Content-Type", value: "application/json" }
        ]),
        response: [
          createResponse("Contact Status Updated", "OK", 200, {
            success: true,
            status: 200,
            message: "Contact submission status updated successfully",
            data: {
              id: "cont123456-abcd-1234-5678-90ab-cdef12345678",
              fullName: "John Customer",
              phoneNumber: "+1-234-567-8900",
              email: "john@example.com",
              address: "123 Main Street, City, State 12345",
              parentCategoryId: "{{categoryId}}",
              serviceId: "{{serviceId}}",
              message: "I am interested in your glass installation services.",
              images: [],
              status: "APPROVED",
              createdAt: "2023-10-24T10:00:00.000Z",
              updatedAt: "2023-10-24T11:30:00.000Z"
            }
          })
        ]
      },
      {
        name: "Delete Contact Submission",
        request: createRequest("DELETE", "/contact-us/{{contactId}}", null, [
          { key: "Authorization", value: "Bearer {{accessToken}}" }
        ]),
        response: [
          createResponse("Contact Submission Deleted", "OK", 200, {
            success: true,
            status: 200,
            message: "Contact submission deleted successfully",
            data: {
              id: "cont123456-abcd-1234-5678-90ab-cdef12345678",
              deletedAt: "2023-10-24T12:00:00.000Z"
            }
          })
        ]
      }
    ]
  },

  // Testimonials Endpoints
  {
    name: "Testimonials",
    item: [
      {
        name: "Get All Testimonials",
        request: createRequest("GET", "/testimonials?page=1&limit=10"),
        response: [
          createResponse("Testimonials Retrieved", "OK", 200, {
            success: true,
            status: 200,
            message: "Testimonials retrieved successfully",
            data: {
              testimonials: [
                {
                  id: "test123456-abcd-1234-5678-90ab-cdef12345678",
                  name: "Sarah Customer",
                  message: "Excellent service! The team was professional and efficient.",
                  rating: 5,
                  position: "Homeowner",
                  company: "Tech Corp",
                  imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                  isActive: true,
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
          })
        ]
      },
      {
        name: "Create Testimonial",
        request: createRequest("POST", "/testimonials", {
          name: "Sarah Customer",
          message: "Excellent service! The team was professional and efficient.",
          rating: 5,
          position: "Homeowner",
          company: "Tech Corp",
          imageId: "{{imageId}}",
          isActive: true
        }, [
          { key: "Authorization", value: "Bearer {{accessToken}}" },
          { key: "Content-Type", value: "application/json" }
        ]),
        response: [
          createResponse("Testimonial Created", "Created", 201, {
            success: true,
            status: 201,
            message: "Testimonial created successfully",
            data: {
              id: "test123456-abcd-1234-5678-90ab-cdef12345678",
              name: "Sarah Customer",
              message: "Excellent service! The team was professional and efficient.",
              rating: 5,
              position: "Homeowner",
              company: "Tech Corp",
              imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
              isActive: true,
              createdAt: "2023-10-24T11:00:00.000Z",
              updatedAt: "2023-10-24T11:00:00.000Z"
            }
          })
        ]
      },
      {
        name: "Get Testimonial Details",
        request: createRequest("GET", "/testimonials/{{testimonialId}}"),
        response: [
          createResponse("Testimonial Details Retrieved", "OK", 200, {
            success: true,
            status: 200,
            message: "Testimonial details retrieved successfully",
            data: {
              id: "test123456-abcd-1234-5678-90ab-cdef12345678",
              name: "Sarah Customer",
              message: "Excellent service! The team was professional and efficient.",
              rating: 5,
              position: "Homeowner",
              company: "Tech Corp",
              imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
              isActive: true,
              createdAt: "2023-10-24T10:00:00.000Z",
              updatedAt: "2023-10-24T10:00:00.000Z"
            }
          })
        ]
      },
      {
        name: "Update Testimonial",
        request: createRequest("PUT", "/testimonials/{{testimonialId}}", {
          message: "Updated testimonial message about the great service.",
          rating: 5,
          isActive: true
        }, [
          { key: "Authorization", value: "Bearer {{accessToken}}" },
          { key: "Content-Type", value: "application/json" }
        ]),
        response: [
          createResponse("Testimonial Updated", "OK", 200, {
            success: true,
            status: 200,
            message: "Testimonial updated successfully",
            data: {
              id: "test123456-abcd-1234-5678-90ab-cdef12345678",
              name: "Sarah Customer",
              message: "Updated testimonial message about the great service.",
              rating: 5,
              position: "Homeowner",
              company: "Tech Corp",
              imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
              isActive: true,
              createdAt: "2023-10-24T10:00:00.000Z",
              updatedAt: "2023-10-24T11:30:00.000Z"
            }
          })
        ]
      },
      {
        name: "Delete Testimonial",
        request: createRequest("DELETE", "/testimonials/{{testimonialId}}", null, [
          { key: "Authorization", value: "Bearer {{accessToken}}" }
        ]),
        response: [
          createResponse("Testimonial Deleted", "OK", 200, {
            success: true,
            status: 200,
            message: "Testimonial deleted successfully",
            data: {
              id: "test123456-abcd-1234-5678-90ab-cdef12345678",
              deletedAt: "2023-10-24T12:00:00.000Z"
            }
          })
        ]
      }
    ]
  },

  // Gallery Endpoints
  {
    name: "Gallery",
    item: [
      {
        name: "Get All Gallery Items",
        request: createRequest("GET", "/gallery?page=1&limit=10"),
        response: [
          createResponse("Gallery Items Retrieved", "OK", 200, {
            success: true,
            status: 200,
            message: "Gallery items retrieved successfully",
            data: {
              gallery: [
                {
                  id: "gal123456-abcd-1234-5678-90ab-cdef12345678",
                  imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
                  categoryId: "{{categoryId}}",
                  caption: "Beautiful glass installation project",
                  isActive: true,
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
          })
        ]
      },
      {
        name: "Create Gallery Item",
        request: createRequest("POST", "/gallery", {
          imageId: "{{imageId}}",
          categoryId: "{{categoryId}}",
          caption: "Beautiful glass installation project",
          isActive: true
        }, [
          { key: "Authorization", value: "Bearer {{accessToken}}" },
          { key: "Content-Type", value: "application/json" }
        ]),
        response: [
          createResponse("Gallery Item Created", "Created", 201, {
            success: true,
            status: 201,
            message: "Gallery item created successfully",
            data: {
              id: "gal123456-abcd-1234-5678-90ab-cdef12345678",
              imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
              categoryId: "{{categoryId}}",
              caption: "Beautiful glass installation project",
              isActive: true,
              createdAt: "2023-10-24T11:00:00.000Z",
              updatedAt: "2023-10-24T11:00:00.000Z"
            }
          })
        ]
      },
      {
        name: "Get Gallery Item Details",
        request: createRequest("GET", "/gallery/{{galleryId}}"),
        response: [
          createResponse("Gallery Item Details Retrieved", "OK", 200, {
            success: true,
            status: 200,
            message: "Gallery item details retrieved successfully",
            data: {
              id: "gal123456-abcd-1234-5678-90ab-cdef12345678",
              imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
              categoryId: "{{categoryId}}",
              caption: "Beautiful glass installation project",
              isActive: true,
              createdAt: "2023-10-24T10:00:00.000Z",
              updatedAt: "2023-10-24T10:00:00.000Z"
            }
          })
        ]
      },
      {
        name: "Update Gallery Item",
        request: createRequest("PUT", "/gallery/{{galleryId}}", {
          caption: "Updated gallery caption for this project",
          isActive: true
        }, [
          { key: "Authorization", value: "Bearer {{accessToken}}" },
          { key: "Content-Type", value: "application/json" }
        ]),
        response: [
          createResponse("Gallery Item Updated", "OK", 200, {
            success: true,
            status: 200,
            message: "Gallery item updated successfully",
            data: {
              id: "gal123456-abcd-1234-5678-90ab-cdef12345678",
              imageId: "img123456-abcd-1234-5678-90ab-cdef12345678",
              categoryId: "{{categoryId}}",
              caption: "Updated gallery caption for this project",
              isActive: true,
              createdAt: "2023-10-24T10:00:00.000Z",
              updatedAt: "2023-10-24T11:30:00.000Z"
            }
          })
        ]
      },
      {
        name: "Delete Gallery Item",
        request: createRequest("DELETE", "/gallery/{{galleryId}}", null, [
          { key: "Authorization", value: "Bearer {{accessToken}}" }
        ]),
        response: [
          createResponse("Gallery Item Deleted", "OK", 200, {
            success: true,
            status: 200,
            message: "Gallery item deleted successfully",
            data: {
              id: "gal123456-abcd-1234-5678-90ab-cdef12345678",
              deletedAt: "2023-10-24T12:00:00.000Z"
            }
          })
        ]
      }
    ]
  },

  // Settings Endpoints
  {
    name: "Settings",
    item: [
      {
        name: "Get Global Settings",
        request: createRequest("GET", "/settings"),
        response: [
          createResponse("Settings Retrieved", "OK", 200, {
            success: true,
            status: 200,
            message: "Settings retrieved successfully",
            data: {
              id: "settings123",
              siteTitle: "Professional Glass & Aluminium",
              siteDescription: "Transform your space with premium glass, aluminium & UPVC solutions.",
              logoImage: {
                url: "https://res.cloudinary.com/example/logo.png",
                publicId: "logo_main",
                folder: "logos",
                altText: "Company Logo"
              },
              faviconImage: {
                url: "https://res.cloudinary.com/example/favicon.ico",
                publicId: "favicon_main",
                folder: "favicons",
                altText: "Favicon"
              },
              contactEmail: "info@professionalglass.com",
              contactPhone: "+1-234-567-8900",
              officeAddress: "123 Main Street, City, State 12345",
              siteMetaTitle: "Professional Glass & Aluminium - Premium Solutions",
              siteMetaDescription: "Transform your space with premium glass, aluminium & UPVC solutions.",
              isActive: true,
              createdAt: "2023-10-24T10:00:00.000Z",
              updatedAt: "2023-10-24T10:00:00.000Z"
            }
          })
        ]
      },
      {
        name: "Update Global Settings",
        request: createRequest("PUT", "/settings", {
          siteTitle: "Professional Glass & Aluminium",
          siteDescription: "Transform your space with premium glass, aluminium & UPVC solutions.",
          contactEmail: "info@professionalglass.com",
          contactPhone: "+1-234-567-8900",
          officeAddress: "123 Main Street, City, State 12345",
          siteMetaTitle: "Professional Glass & Aluminium - Premium Solutions",
          siteMetaDescription: "Transform your space with premium glass, aluminium & UPVC solutions.",
          isActive: true
        }, [
          { key: "Authorization", value: "Bearer {{accessToken}}" },
          { key: "Content-Type", value: "application/json" }
        ]),
        response: [
          createResponse("Settings Updated", "OK", 200, {
            success: true,
            status: 200,
            message: "Settings updated successfully",
            data: {
              id: "settings123",
              siteTitle: "Professional Glass & Aluminium",
              siteDescription: "Transform your space with premium glass, aluminium & UPVC solutions.",
              logoImage: {
                url: "https://res.cloudinary.com/example/logo.png",
                publicId: "logo_main",
                folder: "logos",
                altText: "Company Logo"
              },
              faviconImage: {
                url: "https://res.cloudinary.com/example/favicon.ico",
                publicId: "favicon_main",
                folder: "favicons",
                altText: "Favicon"
              },
              contactEmail: "info@professionalglass.com",
              contactPhone: "+1-234-567-8900",
              officeAddress: "123 Main Street, City, State 12345",
              siteMetaTitle: "Professional Glass & Aluminium - Premium Solutions",
              siteMetaDescription: "Transform your space with premium glass, aluminium & UPVC solutions.",
              isActive: true,
              createdAt: "2023-10-24T10:00:00.000Z",
              updatedAt: "2023-10-24T11:30:00.000Z"
            }
          })
        ]
      }
    ]
  },

  // About Endpoints
  {
    name: "About",
    item: [
      {
        name: "Get About Page Content",
        request: createRequest("GET", "/about"),
        response: [
          createResponse("About Content Retrieved", "OK", 200, {
            success: true,
            status: 200,
            message: "About content retrieved successfully",
            data: {
              id: "about123",
              introTitle: "About Our Company",
              introSubtitle: "Professional Glass & Aluminium Solutions",
              heroText: "We are a professional installation team dedicated to quality craftsmanship.",
              isActive: true,
              createdAt: "2023-10-24T10:00:00.000Z",
              updatedAt: "2023-10-24T10:00:00.000Z"
            }
          })
        ]
      },
      {
        name: "Update About Page",
        request: createRequest("PUT", "/about", {
          introTitle: "About Our Company",
          introSubtitle: "Professional Glass & Aluminium Solutions",
          heroText: "We are a professional installation team dedicated to quality craftsmanship.",
          isActive: true
        }, [
          { key: "Authorization", value: "Bearer {{accessToken}}" },
          { key: "Content-Type", value: "application/json" }
        ]),
        response: [
          createResponse("About Page Updated", "OK", 200, {
            success: true,
            status: 200,
            message: "About page updated successfully",
            data: {
              id: "about123",
              introTitle: "About Our Company",
              introSubtitle: "Professional Glass & Aluminium Solutions",
              heroText: "We are a professional installation team dedicated to quality craftsmanship.",
              isActive: true,
              createdAt: "2023-10-24T10:00:00.000Z",
              updatedAt: "2023-10-24T11:30:00.000Z"
            }
          })
        ]
      },
      {
        name: "Get Company Story",
        request: createRequest("GET", "/about/story"),
        response: [
          createResponse("Company Story Retrieved", "OK", 200, {
            success: true,
            status: 200,
            message: "Company story retrieved successfully",
            data: {
              id: "story123",
              title: "Our Story",
              content: "Founded with a vision to transform spaces with premium glass and aluminium solutions.",
              isActive: true,
              createdAt: "2023-10-24T10:00:00.000Z",
              updatedAt: "2023-10-24T10:00:00.000Z"
            }
          })
        ]
      },
      {
        name: "Update Company Story",
        request: createRequest("PUT", "/about/story", {
          title: "Our Story",
          content: "Founded with a vision to transform spaces with premium glass and aluminium solutions.",
          isActive: true
        }, [
          { key: "Authorization", value: "Bearer {{accessToken}}" },
          { key: "Content-Type", value: "application/json" }
        ]),
        response: [
          createResponse("Company Story Updated", "OK", 200, {
            success: true,
            status: 200,
            message: "Company story updated successfully",
            data: {
              id: "story123",
              title: "Our Story",
              content: "Founded with a vision to transform spaces with premium glass and aluminium solutions.",
              isActive: true,
              createdAt: "2023-10-24T10:00:00.000Z",
              updatedAt: "2023-10-24T11:30:00.000Z"
            }
          })
        ]
      },
      {
        name: "Get Vision & Mission Blocks",
        request: createRequest("GET", "/about/blocks"),
        response: [
          createResponse("Vision & Mission Retrieved", "OK", 200, {
            success: true,
            status: 200,
            message: "Vision & mission blocks retrieved successfully",
            data: {
              vision: {
                title: "Our Vision",
                content: "To be the leading provider of innovative glass and aluminium solutions.",
                isActive: true
              },
              mission: {
                title: "Our Mission",
                content: "To deliver superior quality glass and aluminium installations.",
                isActive: true
              }
            }
          })
        ]
      },
      {
        name: "Update Vision & Mission Blocks",
        request: createRequest("PUT", "/about/blocks", {
          vision: {
            title: "Our Vision",
            content: "To be the leading provider of innovative glass and aluminium solutions.",
            isActive: true
          },
          mission: {
            title: "Our Mission",
            content: "To deliver superior quality glass and aluminium installations.",
            isActive: true
          }
        }, [
          { key: "Authorization", value: "Bearer {{accessToken}}" },
          { key: "Content-Type", value: "application/json" }
        ]),
        response: [
          createResponse("Vision & Mission Updated", "OK", 200, {
            success: true,
            status: 200,
            message: "Vision & mission blocks updated successfully",
            data: {
              vision: {
                title: "Our Vision",
                content: "To be the leading provider of innovative glass and aluminium solutions.",
                isActive: true
              },
              mission: {
                title: "Our Mission",
                content: "To deliver superior quality glass and aluminium installations.",
                isActive: true
              }
            }
          })
        ]
      }
    ]
  }
];

// Add all remaining endpoints to the collection
postmanCollection.item.push(...remainingEndpoints);

// Write the complete collection to file
fs.writeFileSync('D:\\MOP\\backend\\api-docs\\postman-collection-complete.json', JSON.stringify(postmanCollection, null, 2));
console.log('Complete Postman collection with ALL endpoints created successfully!');
console.log('Total endpoint groups:', postmanCollection.item.length);
