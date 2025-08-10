# Image Management Setup Guide

This system automatically displays product images based on the `image_code` field using a simple file naming convention.

## Directory Structure

Create an `images` directory in your `public` folder:

```
public/
  └── images/
      ├── ASF-136.jpg          <- Main image for image_code "ASF-136"
      ├── ASF-136-1.jpg        <- Additional image 1
      ├── ASF-136-2.jpg        <- Additional image 2
      ├── ASF-138.png          <- Main image (different format)
      ├── FND-85.jpg
      ├── FND-85-1.jpg
      └── ...
```

## File Naming Convention

For a product with `image_code` = "**ASF-136**":

### Single Image:
- `ASF-136.jpg` (or .jpeg, .png, .webp, .gif)

### Multiple Images:
- `ASF-136.jpg` - Main image (shown first)
- `ASF-136-1.jpg` - Additional image 1  
- `ASF-136-2.jpg` - Additional image 2
- `ASF-136-3.jpg` - Additional image 3
- etc.

## Supported Formats
- **JPG** (.jpg)
- **JPEG** (.jpeg) 
- **PNG** (.png)
- **WebP** (.webp)
- **GIF** (.gif)

## How It Works

1. **Automatic Detection**: The system automatically searches for images matching the `image_code`
2. **Format Flexible**: Checks multiple formats (jpg, jpeg, png, webp, gif) automatically
3. **Sequential Loading**: Looks for numbered variants (`-1`, `-2`, `-3`, etc.) until no more images are found
4. **Smart Fallback**: Shows placeholder if no images are found

## Features

### In Product List:
- Shows thumbnail of main image (64x64px)
- Displays placeholder icon if no image found

### In Product Form:
- **Real-time preview** as you type the image code
- Shows all available images with navigation
- **Live updates** when you change the image code field

### Image Viewer:
- **Navigate between multiple images** with arrow buttons
- **Thumbnail strip** for quick selection (if multiple images)
- **Full-screen zoom** by clicking the zoom icon
- **Image counter** showing current image number

## Setup Steps

1. **Create the directory**:
   ```bash
   mkdir public/images
   ```

2. **Add your images** using the naming convention above

3. **Configure path** (if needed):
   - Default path is `/images`
   - To change, edit `imagePath` in `src/components/ProductImages.tsx`

## Example Setup

If you have products with these image codes:
- `ASF-136` (3 images)
- `ASF-138` (1 image) 
- `FND-85` (2 images)

Your folder should look like:
```
public/images/
├── ASF-136.jpg
├── ASF-136-1.jpg  
├── ASF-136-2.jpg
├── ASF-138.png
├── FND-85.jpg
└── FND-85-1.jpg
```

## Tips

- **Image Quality**: Use consistent image sizes for better appearance
- **File Naming**: Keep image codes consistent with your product database
- **Performance**: WebP format provides better compression than JPG/PNG
- **Organization**: Consider creating subdirectories by collection if you have many images

The system will automatically display these images throughout your application!