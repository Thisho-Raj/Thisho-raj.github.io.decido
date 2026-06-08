// Color Utilities for Decision Wheel
// Generates visually harmonious, high-contrast colors dynamically in HSL space.

/**
 * Generates an array of vibrant HSL colors based on the number of segments.
 * Spreads the hue evenly around the color wheel.
 */
export const getSegmentColors = (count) => {
  if (count <= 0) return [];
  
  // Curated starting hues and step to avoid muddy colors
  const colors = [];
  for (let i = 0; i < count; i++) {
    // Distribute hues evenly
    const hue = Math.floor((i * 360) / count) % 360;
    
    // Vary lightness slightly between adjacent slices to provide high contrast
    // even if they share similar hues
    const lightness = i % 2 === 0 ? 55 : 48;
    const saturation = 85; // High saturation for neon/vibrant aesthetics
    
    colors.push({
      base: `hsl(${hue}, ${saturation}%, ${lightness}%)`,
      glow: `hsl(${hue}, ${saturation}%, 65%)`,
      text: '#ffffff', // Always white for legibility
      hue,
      saturation,
      lightness
    });
  }
  return colors;
};
