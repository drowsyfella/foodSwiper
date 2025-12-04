# Food Randomizer

A lightweight, minimalist web app that helps you decide what to eat using pure HTML, CSS, and vanilla JavaScript.

## Features

### Core Functionality
- **One-click randomize** - Get a random food suggestion instantly
- **Multi-select filters** - Choose multiple cuisines, diets, prices, and locations
- **Visual filter interface** - Checkbox-based filtering with clear visual feedback
- **Mobile-friendly** - Responsive design that works on all devices
- **Monochrome serif design** - Clean, classy minimalist interface

### Technical Features
- **No frameworks** - Pure vanilla JavaScript, fast and lightweight
- **CORS-free** - Works when opening HTML files directly in browser
- **Embedded data** - No external API dependencies

## Files Structure

```
food-randomizer/
├── index.html          # Main application page
├── style.css          # Monochrome serif styling
├── script.js          # Core application logic
├── foodData.js        # Embedded food data (40 items)
├── food.json          # Food data (for web server usage)
└── README.md          # This file
```

## How to Use

1. **Open the app** - Simply open `index.html` in your web browser
2. **Filter (optional)** - Select multiple options from any filter category:
   - **Cuisine**: Indonesian, Japanese, Korean, Western, Chinese, Thai, etc.
   - **Diet**: Halal, Non-Vegetarian, Vegetarian
   - **Price**: Low, Medium, High
   - **Location**: Home, Office, Mall
3. **Randomize** - Click "Find Me Food" to get a suggestion based on your filters
4. **Get another** - Click "Find Me Food" again to get a different suggestion
5. **Clear filters** - Use "Clear Filters" button to reset all selections

## Data Structure

Each food item follows this structure:
```json
{
  "id": "1",
  "name": "Nasi Goreng",
  "cuisine": "Indonesian",
  "diet": "Halal",
  "priceRange": "Medium",
  "locationTags": ["near_me"],
  "image": "placeholder",
  "preferenceScore": 0
}
```

## Technical Details

- **No build process** - Just open in browser
- **No external dependencies** - Pure vanilla JavaScript
- **Responsive design** - Mobile-first CSS approach
- **Modern JavaScript** - ES6+ features with class-based architecture
- **Serif typography** - Georgia font for elegant, readable text
- **Monochrome palette** - Clean black, white, and gray design

## Browser Compatibility

Works in all modern browsers that support:
- ES6 Classes
- CSS Grid/Flexbox

## Customization

### Adding More Foods
Edit `foodData.js` and add items to the foods array following the existing structure.

### Styling
Modify `style.css` to change colors, fonts, or layout while maintaining the minimalist aesthetic.

### Features
Extend `script.js` to add new functionality like ratings, reviews, or external API integration.

## Performance

- **Lightweight** - Total size < 30KB
- **Fast loading** - No external resources
- **Efficient** - Minimal DOM manipulation
- **Responsive** - Smooth animations and transitions

## Credits

Made by Antonio Kendrick using Windsurf AI

## License

Open source - feel free to modify and use as needed!
