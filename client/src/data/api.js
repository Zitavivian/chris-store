
const API_URL = (
  import.meta.env.VITE_API_URL || 'https://chris-store-api.onrender.com/api'
).replace(/\/+$/, '');

export async function getProducts() {
  const response = await fetch(`${API_URL}/products`);

  if (!response.ok) {
    throw new Error('Unable to load products from the database.');
  }

  const data = await response.json();

  return data.map((product) => ({
    ...product,
    price: Number(product.price),
    category: product.category === 'handbag' ? 'Handbags' : 'Shoes'
  }));
}
