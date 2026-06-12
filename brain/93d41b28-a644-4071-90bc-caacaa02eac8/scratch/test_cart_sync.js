const API_URL = 'http://localhost:3000/api';

async function testCartGraduation() {
  console.log('🚀 Starting Cart Graduation Integration Test...');

  // 1. Log cart activity as a guest (no userEmail, no cartActivityId)
  console.log('\nStep 1: Logging cart activity as Guest...');
  const guestRes = await fetch(`${API_URL}/analytics/cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: [
        { productId: 'test-product-1', quantity: 2, price: 150000 }
      ]
    })
  });

  if (!guestRes.ok) {
    throw new Error(`Failed to log guest cart: ${await guestRes.text()}`);
  }

  const guestCart = await guestRes.json();
  console.log('✅ Guest Cart Logged:', guestCart);
  if (guestCart.userEmail !== null) {
    throw new Error('Guest cart email should be null!');
  }
  const cartId = guestCart.id;

  // 2. Log cart activity again, this time mimicking user logging in
  console.log('\nStep 2: Syncing cart with cartActivityId and userEmail (Logging in)...');
  const userRes = await fetch(`${API_URL}/analytics/cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cartActivityId: cartId,
      userEmail: 'test-graduated@parisponsel.com',
      items: [
        { productId: 'test-product-1', quantity: 2, price: 150000 }
      ]
    })
  });

  if (!userRes.ok) {
    throw new Error(`Failed to graduate cart: ${await userRes.text()}`);
  }

  const userCart = await userRes.json();
  console.log('✅ Graduated Cart Logged:', userCart);
  if (userCart.id !== cartId) {
    throw new Error('Graduated cart ID should match original guest cart ID!');
  }
  if (userCart.userEmail !== 'test-graduated@parisponsel.com') {
    throw new Error('Graduated cart email was not updated correctly!');
  }

  console.log('\n🎉 Integration Test Succeeded! Cart graduation logic is working perfectly.');
}

testCartGraduation().catch(err => {
  console.error('\n❌ Integration Test Failed:', err);
  process.exit(1);
});
