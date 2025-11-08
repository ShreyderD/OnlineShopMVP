import { createStore } from 'vuex'

// Initial mock products
const products = [
  { name: "HP EliteBook 12", price: 1200, category: "electronics" },
  { name: "Coffee Beans", price: 20, category: "groceries" },
  { name: "Harry Potter 1", price: 15, category: "books" }
]

// Discount and VAT rules
const discountRules = {
  electronicsDiscount: 0.10, // 10% on electronics
  bulkDiscountThreshold: 50, // apply €10 discount if total > 50
  bulkDiscountAmount: 10,
  vatPercent: 0.20 // 20% VAT
}

const store = createStore({
  state: {
    user: {
      name: "John Doe",
      cart: {} // { productName: { quantity, price } }
    },
    products,
    discountRules,
    priceSummary: {
      subtotal: 0,
      discountsApplied: 0,
      totalAfterDiscounts: 0,
      vatAmount: 0,
      totalPayable: 0
    }
  },

  mutations: {
    // --- CART MUTATIONS ---
    ADD_TO_CART(state, productName) {
      if (!state.user.cart[productName]) {
        const product = state.products.find(p => p.name === productName)
        state.user.cart[productName] = { quantity: 1, price: product.price }
      } else {
        state.user.cart[productName].quantity++
      }
      this.commit('RECALCULATE_PRICE')
    },

    REMOVE_FROM_CART(state, productName) {
      if (state.user.cart[productName]) {
        state.user.cart[productName].quantity--
        if (state.user.cart[productName].quantity <= 0) {
          delete state.user.cart[productName]
        }
      }
      this.commit('RECALCULATE_PRICE')
    },

    SET_QUANTITY(state, { productName, quantity }) {
      const product = state.products.find(p => p.name === productName)

      // ✅ If product doesn't exist in product list — stop gracefully
      if (!product) {
        console.warn(`[SET_QUANTITY] Product "${productName}" not found in product list.`)
        return
      }

      // ✅ If quantity <= 0 remove item from cart
      if (quantity <= 0) {
        delete state.user.cart[productName]
      } else {
        // ✅ Create or update cart entry
        state.user.cart[productName] = {
          quantity,
          price: product.price
        }
      }

      // ✅ Always recalculate pricing
      this.commit('RECALCULATE_PRICE')
    },

    // --- PRICE CALCULATION ---
    RECALCULATE_PRICE(state) {
      const cart = state.user.cart
      const rules = state.discountRules

      let subtotal = 0
      let discountsApplied = 0

      // 1️⃣ Subtotal & Rule A
      Object.keys(cart).forEach(productName => {
        const product = state.products.find(p => p.name === productName)
        const quantity = cart[productName].quantity
        let itemTotal = product.price * quantity
        let itemDiscount = 0

        if (product.category === 'electronics') {
          itemDiscount = itemTotal * rules.electronicsDiscount
          itemTotal -= itemDiscount
        }

        subtotal += product.price * quantity
        discountsApplied += itemDiscount
      })

      let totalAfterDiscounts = subtotal - discountsApplied

      // 2️⃣ Rule B: bulk discount
      if (totalAfterDiscounts > rules.bulkDiscountThreshold) {
        totalAfterDiscounts -= rules.bulkDiscountAmount
        discountsApplied += rules.bulkDiscountAmount
      }

      // 3️⃣ Rule C: VAT
      const vatAmount = totalAfterDiscounts * rules.vatPercent
      const totalPayable = totalAfterDiscounts + vatAmount

      // update state
      state.priceSummary = {
        subtotal,
        discountsApplied,
        totalAfterDiscounts,
        vatAmount,
        totalPayable
      }
    }
  },

  getters: {
    getCartItems: (state) => {
      return Object.keys(state.user.cart).map(key => {
        const product = state.products.find(p => p.name === key)
        return {
          ...product,
          quantity: state.user.cart[key].quantity
        }
      })
    },
    getPriceSummary: (state) => state.priceSummary
  }
})

export default store