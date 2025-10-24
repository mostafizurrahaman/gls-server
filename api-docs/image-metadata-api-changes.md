# API Documentation Updates - Image Metadata Changes

## Overview
The API has been updated to use image metadata objects instead of UUID references for all image fields. This provides cleaner API interfaces while maintaining proper foreign key relationships internally.

## Key Changes

### 1. Categories API

#### Create Category
**Old Format:**
```json
{
  "name": "Glass Services",
  "cardImageId": "{{imageId}}",
  "detailsImageId": "{{imageId}}"
}
```

**New Format:**
```json
{
  "name": "Glass Services",
  "cardImage": {
    "url": "https://res.cloudinary.com/example/card-image.jpg",
    "publicId": "glass_services_card",
    "folder": "app/categories/cards",
    "altText": "Glass Services Card Image",
    "width": 800,
    "height": 600,
    "format": "jpg",
    "size": 245760
  },
  "detailsImage": {
    "url": "https://res.cloudinary.com/example/details-image.jpg",
    "publicId": "glass_services_details",
    "folder": "app/categories/details",
    "altText": "Glass Services Details Image",
    "width": 1200,
    "height": 800,
    "format": "jpg",
    "size": 389120
  }
}
```

#### Update Category
Same format as create - provide full image objects to update, or omit to keep existing.

#### Response Format
**Old Response:**
```json
{
  "cardImageId": "img123456...",
  "detailsImageId": "img789012..."
}
```

**New Response:**
```json
{
  "cardImage": {
    "id": "img123456...",
    "url": "https://res.cloudinary.com/example/card-image.jpg",
    "publicId": "glass_services_card",
    "folder": "app/categories/cards",
    "altText": "Glass Services Card Image",
    "width": 800,
    "height": 600,
    "format": "jpg",
    "size": 245760
  },
  "detailsImage": {
    "id": "img789012...",
    "url": "https://res.cloudinary.com/example/details-image.jpg",
    "publicId": "glass_services_details",
    "folder": "app/categories/details",
    "altText": "Glass Services Details Image",
    "width": 1200,
    "height": 800,
    "format": "jpg",
    "size": 389120
  }
}
```

### 2. Services API

#### Create Service
**Old Format:**
```json
{
  "name": "Window Installation",
  "parentCategoryId": "{{categoryId}}",
  "imageId": "{{imageId}}"
}
```

**New Format:**
```json
{
  "name": "Window Installation",
  "parentCategoryId": "{{categoryId}}",
  "image": {
    "url": "https://res.cloudinary.com/example/window-installation.jpg",
    "publicId": "window_installation_service",
    "folder": "app/services",
    "altText": "Professional Window Installation Service",
    "width": 1000,
    "height": 750,
    "format": "jpg",
    "size": 312576
  }
}
```

#### Response Format
**Old Response:**
```json
{
  "imageId": "img987654..."
}
```

**New Response:**
```json
{
  "image": {
    "id": "img987654...",
    "url": "https://res.cloudinary.com/example/window-installation.jpg",
    "publicId": "window_installation_service",
    "folder": "app/services",
    "altText": "Professional Window Installation Service",
    "width": 1000,
    "height": 750,
    "format": "jpg",
    "size": 312576
  }
}
```

### 3. About API - Vision & Mission Blocks

#### Update Vision & Mission Blocks
**Old Format:**
```json
{
  "vision": {
    "title": "Our Vision",
    "imageId": "{{imageId}}"
  },
  "mission": {
    "title": "Our Mission", 
    "imageId": "{{imageId}}"
  }
}
```

**New Format:**
```json
{
  "vision": {
    "title": "Our Vision",
    "image": {
      "url": "https://res.cloudinary.com/example/vision-image.jpg",
      "publicId": "vision_block_image",
      "folder": "app/about",
      "altText": "Our Vision - Leading Glass Solutions"
    }
  },
  "mission": {
    "title": "Our Mission",
    "image": {
      "url": "https://res.cloudinary.com/example/mission-image.jpg",
      "publicId": "mission_block_image",
      "folder": "app/about",
      "altText": "Our Mission - Quality Installations"
    }
  }
}
```

## Image Metadata Schema

All image objects follow this schema:

```json
{
  "url": "string (required) - The Cloudinary URL",
  "publicId": "string (optional) - Cloudinary public identifier",
  "folder": "string (optional, default: 'app/uploads') - Cloudinary folder",
  "altText": "string (optional) - Alt text for accessibility",
  "width": "number (optional) - Image width in pixels",
  "height": "number (optional) - Image height in pixels", 
  "format": "string (optional) - Image format (jpg, png, etc)",
  "size": "number (optional) - File size in bytes",
  "id": "string (optional) - Image UUID for updates"
}
```

## Update Guidelines

### For creating/updating images:
1. **Create:** Provide full image metadata object without `id`
2. **Update:** Provide full image metadata object with `id` to update existing image
3. **Remove:** Provide `null` or omit image field to remove image
4. **Keep existing:** Omit image field entirely to keep existing image

### Response Changes:
- All GET endpoints now return populated image objects instead of IDs
- Image objects include all metadata plus the internal `id` for reference
- No more separate image lookups needed

## Modules Already Updated (No Changes Needed)

These modules were already using the correct image metadata approach:
- Hero Sliders (using `image` object)
- Testimonials (using `image` object) 
- Gallery (using `image` object)

## Benefits

1. **Cleaner API:** Single request for entity + image data
2. **Better Error Handling:** Image validation in single transaction
3. **Consistent Responses:** All image data populated in responses
4. **Type Safety:** Proper validation of image metadata
5. **Maintainability:** Centralized image management through Image table
