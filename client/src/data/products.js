
// Load all handbag images
const bagImages = import.meta.glob(
  '../assets/images/bags/*.{png,jpg,jpeg}',
  {
    eager: true,
    import: 'default'
  }
);

// Load all shoe images
const shoeImages = import.meta.glob(
  '../assets/images/shoes/*.{jpg,jpeg,png}',
  {
    eager: true,
    import: 'default'
  }
);

// Arrange images in numerical order
const sortImages = (images) => {
  return Object.entries(images).sort((a, b) => {
    const numberA = Number(a[0].match(/\d+/)?.[0] || 0);
    const numberB = Number(b[0].match(/\d+/)?.[0] || 0);

    return numberA - numberB;
  });
};

// Handbag product names
const handbagNames = [
  'The Isabella Classic',
  'The Aurora Luxe',
  'The Victoria Charm',
  'The Bella Grace',
  'The Sophia Tote',
  'The Milano Elegance',
  'The Florence Mini',
  'The Arabella Chic',
  'The Gabriella Muse',
  'The Verona Luxe',
  'The Amara Elegance',
  'The Celeste Bag',
  'The Vivienne Classic',
  'The Roselle Tote',
  'The Camille Grace',
  'The Monique Satchel',
  'The Valencia Chic',
  'The Alessia Mini',
  'The Estelle Luxe',
  'The Bianca Charm',
  'The Duchess Tote',
  'The Serena Classic',
  'The Ophelia Bag',
  'The Parisian Muse',
  'The Elora Chic',
  'The Adriana Luxe',
  'The Jacqueline Grace',
  'The Marbella Mini',
  'The Genevieve Tote',
  'The Anastasia Classic',
  'The Royal Amethyst',
  'The Empress Collection'
];

// Shoe product names
const shoeNames = [
  'The Royal Step',
  'The Bella Heels',
  'The Milano Stride',
  'The Sophia Pumps',
  'The Paris Elegance',
  'The Victoria Heels',
  'The Golden Muse',
  'The Florence Walk',
  'The Amara Pumps',
  'The Velvet Step',
  'The Isabella Heels',
  'The Celeste Stride',
  'The Duchess Pumps',
  'The Verona Classic',
  'The Gabriella Heels',
  'The Crystal Walk',
  'The Serena Pumps',
  'The Luxe Avenue',
  'The Arabella Stride',
  'The Roselle Heels',
  'The Divine Step',
  'The Bianca Pumps',
  'The Ophelia Classic',
  'The Marbella Heels',
  'The Aurora Stride',
  'The Monique Pumps',
  'The Royal Avenue',
  'The Vivienne Heels',
  'The Golden Touch',
  'The Estelle Pumps',
  'The Empress Heel',
  'The Signature Walk'
];

// Handbag descriptions
const handbagDescriptions = [
  'A timeless handbag designed to bring elegance to your everyday look.',
  'A luxurious accessory that adds a refined touch to your outfit.',
  'A charming handbag for stylish everyday moments.',
  'A graceful design for the woman who appreciates classic style.',
  'A versatile tote for work, outings and everyday essentials.',
  'An elegant statement piece inspired by timeless fashion.',
  'A compact handbag for carrying your essentials in style.',
  'A chic accessory that complements both casual and formal outfits.'
];

// Shoe descriptions
const shoeDescriptions = [
  'A stylish pair designed to add elegance to your outfit.',
  'A beautiful footwear choice for special occasions.',
  'A fashionable design that brings sophistication to your steps.',
  'A versatile pair for occasions when style matters.',
  'An elegant footwear choice for a polished look.',
  'A statement pair for a confident and stylish appearance.',
  'A classic design that complements your wardrobe.',
  'A fashionable pair for adding a refined finishing touch.'
];

// Handbag prices in Nigerian naira
const handbagPrices = [
  95000, 180000, 125000, 85000,
  220000, 275000, 110000, 165000,
  195000, 300000, 145000, 115000,
  250000, 200000, 135000, 175000,
  230000, 90000, 320000, 155000,
  350000, 185000, 210000, 280000,
  120000, 380000, 240000, 105000,
  290000, 265000, 420000, 500000
];

// Shoe prices in Nigerian naira
const shoePrices = [
  85000, 65000, 120000, 95000,
  175000, 110000, 150000, 55000,
  90000, 135000, 100000, 75000,
  185000, 115000, 140000, 160000,
  80000, 220000, 105000, 125000,
  195000, 70000, 155000, 130000,
  145000, 95000, 250000, 165000,
  180000, 115000, 300000, 350000
];

// Create handbag products
export const handbags = sortImages(bagImages).map(
  ([path, image], index) => ({
    id: index + 1,
    name: handbagNames[index] || `Handbag ${index + 1}`,
    category: 'Handbags',
    image,
    description: handbagDescriptions[index % handbagDescriptions.length],
    price: handbagPrices[index] || 95000
  })
);

// Create shoe products
export const shoes = sortImages(shoeImages).map(
  ([path, image], index) => ({
    id: index + 33,
    name: shoeNames[index] || `Shoe ${index + 1}`,
    category: 'Shoes',
    image,
    description: shoeDescriptions[index % shoeDescriptions.length],
    price: shoePrices[index] || 45000
  })
);

// Combine all products
export const products = [...handbags, ...shoes];

console.log('Total handbags:', handbags.length);
console.log('Total shoes:', shoes.length);
console.log('Total products:', products.length);
