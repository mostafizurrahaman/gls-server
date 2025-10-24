# Professional Glass & Aluminium API Documentation

This documentation provides comprehensive information about the Professional Glass & Aluminium REST API, including endpoints, authentication, and how to import into Postman.

## Table of Contents

- [Overview](#overview)
- [Base URL](#base-url)
- [Authentication](#authentication)
- [Response Format](#response-format)
- [Status Codes](#status-codes)
- [API Endpoints](#api-endpoints)
  - [Authentication](#authentication-endpoints)
  - [Users Management](#users-management)
  - [Categories](#categories)
  - [Services](#services)
  - [Hero Sliders](#hero-sliders)
  - [Contact Us](#contact-us)
  - [Testimonials](#testimonials)
  - [Gallery](#gallery)
  - [Settings](#settings)
  - [About Page](#about-page)
- [Postman Import](#postman-import)
- [Rate Limiting](#rate-limiting)
- [Error Handling](#error-handling)

## Overview

The Professional Glass & Aluminium API provides a complete backend solution for managing glass, aluminium, and UPVC services. The API follows RESTful principles and includes comprehensive user management, content management, and administrative features.

## Base URL

```
http://localhost:3000                # Development
https://api.professionalglass.com     # Production
```

## Authentication

The API uses JWT (JSON Web Token) based authentication. Include the token in the Authorization header:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Getting an Access Token

1. **Login**: Send credentials to `/auth/login`
2. **Registration**: Create a new account via `/auth/register`
3. **Use Token**: Include the returned token in subsequent requests

## Response Format

All API responses follow a consistent JSON structure:

```json
{
  "success": true,
  "status": 200,
  "message": "Operation successful",
  "data": {
    // Response data here
  }
}
```

### Error Responses

```json
{
  "success": false,
  "status": 400,
  "message": "Validation error",
  "error": {
    "message": "Detailed error information"
  }
}
```

## Status Codes

| Status Code | Description |
|-------------|-------------|
| `200` | Success |
| `201` | Resource Created |
| `400` | Bad Request - Invalid input data |
| `401` | Unauthorized - Authentication required |
| `403` | Forbidden - Insufficient permissions |
| `404` | Not Found - Resource does not exist |
| `409` | Conflict - Resource already exists |
| `500` | Internal Server Error |

## API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| POST | `/auth/login` | User login | No |
| POST | `/auth/register` | User registration | No |

### Users Management

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| GET | `/users` | Get all users (paginated) | Super Admin |
| POST | `/users` | Create user | Admin/Super Admin |
| GET | `/users/{id}` | Get user details | Admin/Super Admin |
| PUT | `/users/{id}` | Update user | Admin/Super Admin |
| DELETE | `/users/{id}` | Delete user | Admin/Super Admin |
| POST | `/users/me` | Get current user info | Authenticated User |

### Categories

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| GET | `/categories` | Get all categories (paginated) | No |
| POST | `/categories` | Create category | Admin/Super Admin |
| GET | `/categories/{id}` | Get category details | No |
| PUT | `/categories/{id}` | Update category | Admin/Super Admin |
| DELETE | `/categories/{id}` | Delete category | Admin/Super Admin |

### Services

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| GET | `/services` | Get all services (paginated) | No |
| POST | `/services` | Create service | Admin/Super Admin |
| GET | `/services/{id}` | Get service details | No |
| PUT | `/services/{id}` | Update service | Admin/Super Admin |
| DELETE | `/services/{id}` | Delete service | Admin/Super Admin |

### Hero Sliders

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| GET | `/sliders` | Get all sliders | No |
| POST | `/sliders` | Create slider | Admin/Super Admin |
| GET | `/sliders/{id}` | Get slider details | No |
| PUT | `/sliders/{id}` | Update slider | Admin/Super Admin |
| DELETE | `/sliders/{id}` | Delete slider | Admin/Super Admin |

### Contact Us

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| GET | `/contact-us` | Get all contact submissions (paginated) | No |
| POST | `/contact-us` | Create contact submission | No |
| GET | `/contact-us/{id}` | Get contact details | No |
| PUT | `/contact-us/{id}/status` | Update contact status | Admin/Super Admin |
| DELETE | `/contact-us/{id}` | Delete contact submission | Admin/Super Admin |

### Testimonials

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| GET | `/testimonials` | Get all testimonials (paginated) | No |
| POST | `/testimonials` | Create testimonial | Admin/Super Admin |
| GET | `/testimonials/{id}` | Get testimonial details | No |
| PUT | `/testimonials/{id}` | Update testimonial | Admin/Super Admin |
| DELETE | `/testimonials/{id}` | Delete testimonial | Admin/Super Admin |

### Gallery

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| GET | `/gallery` | Get all gallery items (paginated) | No |
| POST | `/gallery` | Create gallery item | Admin/Super Admin |
| GET | `/gallery/{id}` | Get gallery item details | No |
| PUT | `/gallery/{id}` | Update gallery item | Admin/Super Admin |
| DELETE | `/gallery/{id}` | Delete gallery item | Admin/Super Admin |

### Settings

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| GET | `/settings` | Get global settings | No |
| PUT | `/settings` | Update global settings | Admin/Super Admin |

### About Page

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| GET | `/about` | Get about page content | No |
| PUT | `/about` | Update about page | Admin/Super Admin |
| GET | `/about/story` | Get company story | No |
| PUT | `/about/story` | Update company story | Admin/Super Admin |
| GET | `/about/blocks` | Get vision & mission blocks | No |
| PUT | `/about/blocks` | Update vision & mission blocks | Admin/Super Admin |

## Pagination

 paginated endpoints support the following query parameters:

| Parameter | Default | Description |
|-----------|---------|-------------|
| `page` | 1 | Page number |
| `limit` | 10 | Items per page (max 100) |
| `sortBy` | varies | Sort field (depends on resource) |
| `sortOrder` | desc | Sort order: asc or desc |

Example:
```
GET /categories?page=2&limit=5&sortBy=name&sortOrder=asc
```

## Search & Filtering

Many endpoints support filtering through query parameters:

### General Patterns

- `search` - Search by text fields
- `isActive` - Filter by active status (boolean)
- `isPremium` - Filter by premium status (boolean)

### Specific Filters

**Categories:**
- `isRepairingService`
- `isShowHome`

**Contact Us:**
- `status` - PENDING, APPROVED, REJECTED

**Testimonials:**
- `rating` - 1-5 star rating

### Example Search

```http
GET /categories?search=glass&isActive=true&isPremium=false
```

## Rate Limiting

The API implements rate limiting to prevent abuse. Current limits:

Standard rate limits apply to:
- 100 requests per minute per IP
- 200 requests per minute per authenticated user
- 10 requests per second for endpoints with high resource usage

Rate limit headers are included in responses:
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 2025-01-01T00:00:00Z
```

## Error Handling

All errors include detailed information in the error response:

```json
{
  "success": false,
  "status": 400,
  "message": "Validation error",
  "error": {
    "message": "The 'name' field is required and cannot be empty",
    "field": "name",
    "code": "VALIDATION_ERROR"
  }
}
```

## Data Types

### User Object
```json
{
  "id": "uuid-string",
  "name": "string (1-255 chars)",
  "email": "email address",
  "profileUrl": "uri (nullable)",
  "role": "user|admin|superadmin",
  "userStatus": "active|blocked|pending",
  "createdAt": "datetime",
  "updatedAt": "datetime"
}
```

### Category Object
```json
{
  "id": "uuid-string",
  "name": "string (1-100 chars)",
  "tagline": "string (nullable)",
  "description": "string (nullable)",
  "cardImage": "image-object",
  "detailsImage": "image-object",
  "isPremium": "boolean",
  "isRepairingService": "boolean",
  "isShowHome": "boolean",
  "isActive": "boolean",
  "sortOrder": "integer",
  "createdAt": "datetime",
  "updatedAt": "datetime",
  "services": ["service-array"],
  "categoryAddons": ["addon-array"],
  "createdBy": "user-object"
}
```

## Postman Import

### Method 1: Import from Collection File

1. Download the Postman collection file: `api-docs/postman-collection.json`
2. Open Postman
3. Click **Import** → **Choose File**
4. Select the downloaded file
5. Import the collection

### Method 2: Import from OpenAPI Specification

1. Download the OpenAPI file: `api-docs/openapi.yaml`
2. Open Postman
3. Click **Import** → **Link**
4. Paste the file URL or paste the content
5. Click **Follow authentication** and **Import**

### Method 3: Auto-generate from URL

1. Open Postman
2. Click **Import** → **Link**
3. Enter: `http://localhost:3000/api-docs/openapi.yaml`
4. Click **Continue**
5. Choose authentication method (if applicable)
6. Import

### Environment Variables

Postman collection includes the following environment variables:

| Variable | Value | Description |
|----------|-------|-------------|
| `baseUrl` | `http://localhost:3000` | API base URL |
| `accessToken` | `{token}` | JWT authentication token |
| `userId` | `{uuid}` | Sample user ID |
| `categoryId` | `{uuid}` | Sample category ID |
| `serviceId` | `{uuid}` | Sample service ID |
| `imageId` | `{uuid}` | Sample image ID |
| `sliderId` | `1` | Sample slider ID |
| `contactId` | `{uuid}` | Sample contact ID |
| `testimonialId` | `{uuid}` | Sample testimonial ID |
| `galleryId` | `{uuid}` | Sample gallery ID |

## Environment Setup

### Development Server Setup

1. **Install dependencies:**
   ```bash
   npm install
   npm run db:generate
   npm run db:migrate
   ```

2. **Start the server:**
   ```bash
   npm run dev
   ```

3. **Import required sample data** (recommended):
   ```bash
   npm run db:seed
   npm run db:seed:superadmin
   ```

### Environment Variables

The application requires a `.env` file in the project root with the following configuration types:

- Database connection string
- JWT authentication configuration  
- Server environment settings
- Image upload service configuration

**Important**: Refer to the development documentation for detailed setup instructions and required environment variables.

## Testing with Postman

### 1. Authentication Flow

1. Register a user:
   ```bash
   POST /auth/register
   Content-Type: application/json
   
   {
     "name": "John Doe",
     "email": "john@example.com",
     "password": "your-secure-password",
     "role": "admin"
   }
   ```

2. Login to get token:
   ```bash
   POST /auth/login
   Content-Type: application/json
   
   {
     "email": "john@example.com",
     "password": "your-secure-password"
   }
   ```

3. Use the token in headers:
   - Go to Authorization → Bearer Token
   - Enter your JWT token

### 2. Sample API Call

After authentication, you can test endpoints:

**Create a category:**
```bash
POST /categories
Authorization: Bearer {your-token}
Content-Type: application/json

{
  "name": "Glass Services",
  "tagline": "Premium Glass Solutions",
  "description": "Professional glass installation",
  "cardImageId": "uuid-of-image",
  "isActive": true
}
```

**Get categories:**
```bash
GET /categories?page=1&limit=5
```

### 3. Testing with Sample Data

The collection includes pre-populated sample IDs for easy testing. You'll need to create actual resources first to get real IDs.

## API Documentation Standards

### HTTP Methods

- **GET**: Retrieve data (safe, idempotent)
- **POST**: Create new resources
- **PUT**: Update existing resources (use full or partial updates)
- **DELETE**: Remove resources

### URL Structure

RESTful URL patterns:
- `/resource` - List or create
- `/resource/{id}` - Specific resource operations
- `/resource/{id}/action` - Specific sub-resource actions

### Response Consistency

All responses maintain the same structure:
```json
{
  "success": true|false,
  "status": HTTP status code,
  "message": "Descriptive message",
  "data": { } | [] | null,
  "error": {} (only on errors)
}
```

## Support

For API support:
- Email: api@professionalglass.com
- Documentation: Refer to `openapi.yaml`
- Issues: Report via GitHub issues in the backend repository

---

**Note**: This API is under active development. Breaking changes may occur with proper versioning and advance notice.
