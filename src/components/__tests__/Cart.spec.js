import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createStore } from 'vuex'
import Cart from '../Cart.vue'

const createTestStore = (stateOverrides = {}) => {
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
      },
      ...stateOverrides
    },
    mutations: {
      SET_QUANTITY(state, { productName, quantity }) {
        if (quantity <= 0) {
          delete state.user.cart[productName]
        } else {
          const product = state.products.find(p => p.name === productName)
          if (product) {
            state.user.cart[productName] = {
              quantity,
              price: product.price
            }
          }
        }
        // Simulate price recalc
        state.priceSummary.totalPayable = 100 // mock value
      }
    },
    getters: {
      getCartItems: (state) => {
        return Object.keys(state.user.cart).map(key => {
          const product = state.products.find(p => p.name === key)
          return product ? { ...product, quantity: state.user.cart[key].quantity } : null
        }).filter(Boolean)
      },
      getPriceSummary: (state) => state.priceSummary
    }
  })
}

describe('Cart Component', () => {
  it('displays empty cart message when no items', () => {
    const store = createTestStore()
    const wrapper = mount(Cart, {
      global: {
        plugins: [store]
      }
    })

    expect(wrapper.text()).toContain('Cart is empty')
  })

  it('displays cart items and price summary when items are present', () => {
    const store = createTestStore({
      user: {
        name: "John Doe",
        cart: {
          'Coffee Beans': { quantity: 2, price: 20 },
          'Harry Potter 1': { quantity: 1, price: 15 }
        }
      },
      priceSummary: {
        subtotal: 55,
        discountsApplied: 0,
        totalAfterDiscounts: 55,
        vatAmount: 11,
        totalPayable: 66
      }
    })
    
    const wrapper = mount(Cart, {
      global: {
        plugins: [store]
      }
    })

    expect(wrapper.text()).toContain('Coffee Beans')
    expect(wrapper.text()).toContain('Harry Potter 1')
    expect(wrapper.text()).toContain('Price Summary')
    expect(wrapper.text()).toContain('€ 66.00') // total payable
  })

  it('calculates correct total quantity', () => {
    const store = createTestStore({
      user: {
        name: "John Doe",
        cart: {
          'Coffee Beans': { quantity: 3, price: 20 },
          'Harry Potter 1': { quantity: 2, price: 15 }
        }
      },
      priceSummary: {
        subtotal: 90,
        discountsApplied: 0,
        totalAfterDiscounts: 90,
        vatAmount: 18,
        totalPayable: 108
      }
    })
    
    const wrapper = mount(Cart, {
      global: {
        plugins: [store]
      }
    })

    expect(wrapper.vm.totalQuantity).toBe(5)
    expect(wrapper.find('.cart-summary').text()).toContain('(5)')
  })
})