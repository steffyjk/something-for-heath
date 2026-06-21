// Run this with: node generate-icons.js
// Generates simple placeholder icons for the extension

const fs = require('fs')
const path = require('path')

// Minimal PNG headers for simple colored squares
// These are valid 1-color PNGs that will work as placeholders

const sizes = [16, 48, 128]

// Create a simple PNG with a teal (#5EEAD4) circle on dark (#0B0F14) background
function createSimplePNG(size) {
  // For simplicity, create a minimal valid PNG
  // This creates a simple solid color PNG

  const { createCanvas } = require('canvas')
  const canvas = createCanvas(size, size)
  const ctx = canvas.getContext('2d')

  // Background
  ctx.fillStyle = '#0B0F14'
  ctx.fillRect(0, 0, size, size)

  // Circle
  ctx.fillStyle = '#5EEAD4'
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 3, 0, Math.PI * 2)
  ctx.fill()

  return canvas.toBuffer('image/png')
}

// Check if canvas module is available
try {
  require('canvas')

  sizes.forEach(size => {
    const buffer = createSimplePNG(size)
    const filePath = path.join(__dirname, 'icons', `icon${size}.png`)
    fs.writeFileSync(filePath, buffer)
    console.log(`Created ${filePath}`)
  })

  console.log('Icons generated successfully!')
} catch (e) {
  console.log('The "canvas" package is not installed.')
  console.log('Install it with: npm install canvas')
  console.log('')
  console.log('Or manually create icons:')
  console.log('1. Use website/public/favicon.svg as base')
  console.log('2. Export to PNG at 16x16, 48x48, 128x128')
  console.log('3. Save as extension/icons/icon16.png, icon48.png, icon128.png')
}
