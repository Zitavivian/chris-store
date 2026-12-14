
const API_URL = (
  import.meta.env.VITE_API_URL || 'https://chris-store-api.onrender.com/api'
).replace(/\/+$/, '');

// Load local product images through Vite so they work after deployment.
const handbagImages = import.meta.glob(
  '../assets/images/bags/*.{png,jpg,jpeg}',
  {
    eager: true,
    query: '?url',
    import: 'default'
  }
);

const shoeImages = import.meta.glob(
  '../assets/images/shoes/*.{png,jpg,jpeg}',
  {
    eager: true,
    query: '?url',
    import: 'default'
  }
);

function getProductImage(image, category) {
  if (!image) return '';

  // Keep externally hosted images working.
  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  const filename = image.split('?')[0].split('/').pop().toLowerCase();

  const imageCollection =
    category === 'handbag' ? handbagImages : shoeImages;

  const matchingImage = Object.entries(imageCollection).find(
    ([path]) => path.split('/').pop().toLowerCase() === filename
  );

  return matchingImage ? matchingImage[1] : image;
}

export async function getProducts() {
  const response = await fetch(`${API_URL}/products`);

  if (!response.ok) {
    throw new Error('Unable to load products from the database.');
  }

  const data = await response.json();

  return data.map((product) => ({
    ...product,
    price: Number(product.price),
    category: product.category === 'handbag' ? 'Handbags' : 'Shoes',
    image: getProductImage(product.image, product.category)
  }));
}
