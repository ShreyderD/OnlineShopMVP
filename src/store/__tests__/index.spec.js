import { createStore } from 'vuex'

// Create a fresh store configuration for testing
const createTestStore = () => {
  return createStore({
    state: {
      user: {
        name: "John Doe",
        cart: {}
      },
      products: [
        { name: "HP EliteBook 12", price: 1200, category: "electronics" },
        { name: "Coffee Beans", price: 20, category: "groceries" },
        { name: "Harry Potter 1", price: 15, category: "books" }
      ],
      discountRules: {
        electronicsDiscount: 0.10,
        bulkDiscountThreshold: 50,
        bulkDiscountAmount: 10,
        vatPercent: 0.20
      },
      priceSummary: {
        subtotal: 0,
        discountsApplied: 0,
        totalAfterDiscounts: 0,
        vatAmount: 0,
        totalPayable: 0
      }
    },

    mutations: {
      ADD_TO_CART(state, productName) {
        if (!state.user.cart[productName]) {
          const product = state.products.find(p => p.name === productName)
          state.user.cart[productName] = { quantity: 1, price: product.price }
        } else {
          state.user.cart[productName].quantity++
        }
        this.commit('RECALCULATE_PRICE')
      },

      SET_QUANTITY(state, { productName, quantity }) {
        const product = state.products.find(p => p.name === productName)

        if (!product) {
          console.warn(`[SET_QUANTITY] Product "${productName}" not found in product list.`)
          return
        }

        if (quantity <= 0) {
          delete state.user.cart[productName]
        } else {
          state.user.cart[productName] = {
            quantity,
            price: product.price
          }
        }
        this.commit('RECALCULATE_PRICE')
      },

      RECALCULATE_PRICE(state) {
        const cart = state.user.cart
        const rules = state.discountRules

        let subtotal = 0
        let discountsApplied = 0

        // 1️⃣ Subtotal & electronics discount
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

        // 2️⃣ Bulk discount
        if (totalAfterDiscounts > rules.bulkDiscountThreshold) {
          totalAfterDiscounts -= rules.bulkDiscountAmount
          discountsApplied += rules.bulkDiscountAmount
        }

        // 3️⃣ VAT
        const vatAmount = totalAfterDiscounts * rules.vatPercent
        const totalPayable = totalAfterDiscounts + vatAmount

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
}

describe('Vuex Store - Price Calculation Logic', () => {
  let store

  beforeEach(() => {
    store = createTestStore()
  })

  describe('Scenario 1: Cart WITHOUT bulk discount', () => {
    test('should calculate prices correctly for non-electronics items under threshold', () => {
      // Add items that total €35 (under €50 threshold)
      store.commit('SET_QUANTITY', { productName: 'Coffee Beans', quantity: 1 }) // €20
      store.commit('SET_QUANTITY', { productName: 'Harry Potter 1', quantity: 1 }) // €15
      // Total: €35

      const priceSummary = store.getters.getPriceSummary
      
      // Expected calculations:
      // Subtotal: 20 + 15 = €35
      // No electronics discount
      // No bulk discount (35 < 50)
      // VAT: 35 × 0.20 = €7
      // Total: 35 + 7 = €42
      
      expect(priceSummary.subtotal).toBe(35)
      expect(priceSummary.discountsApplied).toBe(0)
      expect(priceSummary.totalAfterDiscounts).toBe(35)
      expect(priceSummary.vatAmount).toBe(7)
      expect(priceSummary.totalPayable).toBe(42)
    })
  })

  describe('Scenario 2: Cart WITH bulk discount', () => {
    test('should apply bulk discount when total exceeds threshold', () => {
      // Add items that total €70 (over €50 threshold)
      store.commit('SET_QUANTITY', { productName: 'Coffee Beans', quantity: 2 }) // €40
      store.commit('SET_QUANTITY', { productName: 'Harry Potter 1', quantity: 2 }) // €30
      // Total: €70

      const priceSummary = store.getters.getPriceSummary
      
      // Expected calculations:
      // Subtotal: 40 + 30 = €70
      // No electronics discount
      // Bulk discount: APPLIED (€10) because 70 > 50
      // Total after discounts: 70 - 10 = €60
      // VAT: 60 × 0.20 = €12
      // Total: 60 + 12 = €72
      // Discounts applied: €10
      
      expect(priceSummary.subtotal).toBe(70)
      expect(priceSummary.discountsApplied).toBe(10)
      expect(priceSummary.totalAfterDiscounts).toBe(60)
      expect(priceSummary.vatAmount).toBe(12)
      expect(priceSummary.totalPayable).toBe(72)
    })
  })

  describe('Scenario 3: Electronics with discount', () => {
    test('should apply electronics discount and bulk discount', () => {
      // Add electronics item
      store.commit('SET_QUANTITY', { productName: 'HP EliteBook 12', quantity: 1 }) // €1200

      const priceSummary = store.getters.getPriceSummary
      
      // Expected calculations:
      // Subtotal: €1200
      // Electronics discount: 1200 × 0.10 = €120
      // Total after electronics discount: 1200 - 120 = €1080
      // Bulk discount: APPLIED (€10) because 1080 > 50
      // Total after all discounts: 1080 - 10 = €1070
      // VAT: 1070 × 0.20 = €214
      // Total: 1070 + 214 = €1284
      // Total discounts: 120 + 10 = €130
      
      expect(priceSummary.subtotal).toBe(1200)
      expect(priceSummary.discountsApplied).toBe(130)
      expect(priceSummary.totalAfterDiscounts).toBe(1070)
      expect(priceSummary.vatAmount).toBe(214)
      expect(priceSummary.totalPayable).toBe(1284)
    })
  })

  describe('Scenario 4: Edge case at threshold', () => {
    test('should NOT apply bulk discount when total exactly equals threshold', () => {
      // Create exact €50 scenario
      store.commit('SET_QUANTITY', { productName: 'Coffee Beans', quantity: 1 }) // €20
      store.commit('SET_QUANTITY', { productName: 'Harry Potter 1', quantity: 2 }) // €30
      // Total: €50

      const priceSummary = store.getters.getPriceSummary
      
      // Bulk discount should NOT apply because threshold is > €50, not >= €50
      expect(priceSummary.subtotal).toBe(50)
      expect(priceSummary.discountsApplied).toBe(0) // No bulk discount
      expect(priceSummary.totalAfterDiscounts).toBe(50)
    })
  })

  describe('Scenario 5: Mixed cart', () => {
    test('should handle mixed electronics and non-electronics correctly', () => {
      store.commit('SET_QUANTITY', { productName: 'HP EliteBook 12', quantity: 1 }) // €1200 (electronics)
      store.commit('SET_QUANTITY', { productName: 'Coffee Beans', quantity: 1 }) // €20 (groceries)

      const priceSummary = store.getters.getPriceSummary
      
      // Expected:
      // Subtotal: 1200 + 20 = €1220
      // Electronics discount: 1200 × 0.10 = €120
      // Total after electronics discount: 1220 - 120 = €1100
      // Bulk discount: APPLIED (€10)
      // Total after all discounts: 1100 - 10 = €1090
      // VAT: 1090 × 0.20 = €218
      // Total: 1090 + 218 = €1308
      // Discounts: 120 + 10 = €130
      
      expect(priceSummary.subtotal).toBe(1220)
      expect(priceSummary.discountsApplied).toBe(130)
      expect(priceSummary.totalAfterDiscounts).toBe(1090)
      expect(priceSummary.vatAmount).toBe(218)
      expect(priceSummary.totalPayable).toBe(1308)
    })
  })
})