import { products } from './products';

let syncPromise = null;

export function syncProductsToDatabase() {
  if (syncPromise) {
    return syncPromise;
  }

  syncPromise = (async () => {
    try {
      const response = await fetch('http://localhost:5000/api/products');

      if (!response.ok) {
        throw new Error('Unable to check database products');
      }

      const existingProducts = await response.json();

      if (existingProducts.length > 0) {
        console.log('Products already exist in the database.');
        return;
      }

      for (const product of products) {
        const productData = {
          name: product.name,
          description: product.description,
          price: product.price,
          category: product.category === 'Handbags' ? 'handbag' : 'shoe',
          image: product.image,
          stock: 10
        };

        const addResponse = await fetch('http://localhost:5000/api/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(productData)
        });

        if (!addResponse.ok) {
          throw new Error(`Could not add ${product.name}`);
        }
      }

      console.log(`${products.length} products added successfully!`);

    } catch (error) {
      console.error('Product synchronization failed:', error.message);
      syncPromise = null;
    }
  })();

  return syncPromise;
}