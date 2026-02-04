# MicroSaver PWA Icon Setup

For the Progressive Web App (PWA) to work properly, you need to add app icons.

## Required Icons:

1. **icon-192.png** - 192x192 pixels
2. **icon-512.png** - 512x512 pixels

## How to Create Icons:

### Option 1: Use an Online Icon Generator
1. Go to https://realfavicongenerator.net/ or https://favicon.io/
2. Upload a logo or use the 🔬 microscope emoji
3. Generate icons and download
4. Place `icon-192.png` and `icon-512.png` in the root directory

### Option 2: Create Manually
1. Create a 512x512 image with:
   - Background: Teal gradient (#3d9991)
   - Icon: 🔬 microscope emoji or "MS" text
2. Resize to 192x192 for the smaller icon
3. Save both as PNG files

### Option 3: Use Placeholder
Until you create proper icons, the app will still work, but won't be installable.

## Installation Benefits:

Once icons are added, users can:
- Install MicroSaver as a desktop/mobile app
- Access it offline
- Get more reliable timer alerts
- Use it like a native app

The PWA manifest is already configured - just add the icons!
