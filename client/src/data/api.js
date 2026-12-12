
const API_URL = 'http://localhost:5000/api';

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
