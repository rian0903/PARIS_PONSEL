// useCart.js - Global Shopping Cart Composable
import { ref, computed, watch } from 'vue'

// State bertahan antar komponen (global singleton)
const cartItems = ref(JSON.parse(localStorage.getItem('pariscelluler_cart') || '[]'))

// Sync ke localStorage setiap kali data berubah
watch(cartItems, (val) => {
    localStorage.setItem('pariscelluler_cart', JSON.stringify(val))
}, { deep: true })

export function useCart() {
    const addToCart = (product, selectedVariant = null, customPrice = null) => {
        const cartId = selectedVariant ? `${product.id}-${selectedVariant.id}` : product.id
        const existing = cartItems.value.find(i => i.id === cartId)
        if (existing) {
            existing.qty++
        } else {
            const price = customPrice !== null ? customPrice : (selectedVariant && selectedVariant.price ? selectedVariant.price : product.price)
            const name = selectedVariant ? `${product.name} (${selectedVariant.name})` : product.name
            const imageUrl = (selectedVariant && selectedVariant.imageUrl) ? selectedVariant.imageUrl : product.imageUrl
            cartItems.value.push({ 
                ...product, 
                id: cartId, 
                productId: product.id,
                variantId: selectedVariant ? selectedVariant.id : null,
                name,
                price: Number(price),
                imageUrl,
                qty: 1 
            })
        }
    }

    const removeFromCart = (productId) => {
        cartItems.value = cartItems.value.filter(i => i.id !== productId)
    }

    const decreaseQty = (productId) => {
        const item = cartItems.value.find(i => i.id === productId)
        if (item) {
            if (item.qty <= 1) {
                removeFromCart(productId)
            } else {
                item.qty--
            }
        }
    }

    const clearCart = () => {
        cartItems.value = []
        localStorage.removeItem('paris_ponsel_cart_activity_id')
    }

    const cartTotal = computed(() =>
        cartItems.value.reduce((sum, item) => sum + item.price * item.qty, 0)
    )

    const cartCount = computed(() =>
        cartItems.value.reduce((sum, item) => sum + item.qty, 0)
    )

    return {
        cartItems,
        cartTotal,
        cartCount,
        addToCart,
        removeFromCart,
        decreaseQty,
        clearCart
    }
}
