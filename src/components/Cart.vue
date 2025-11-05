<template>
  <div class="cart">
    <!-- Cart Totals -->
    <div v-if="cartItems.length" class="cart-summary">
      <p>Cart Total ({{ totalQuantity }}): € {{ priceSummary.totalPayable.toFixed(2) }}</p>
    </div>

    <div class="cart-details">

      <h2>Cart</h2>
      <div v-if="cartItems.length === 0">
        Cart is empty.
      </div>
  
      <table v-else>
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Price (unit)</th>
            <th>Total</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in cartItems" :key="item.name">
            <td>{{ item.name }}</td>
            <td>{{ item.quantity }}</td>
            <td>€ {{ item.price.toFixed(2) }}</td>
            <td>€ {{ (item.price * item.quantity).toFixed(2) }}</td>
            <td>
              <button @click="deleteItem(item.name)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
  
      <!-- Price Breakdown -->
      <div v-if="cartItems.length" class="price-breakdown">
        <h3>Price Summary</h3>
        <p>Subtotal: € {{ priceSummary.subtotal.toFixed(2) }}</p>
        <p>Discounts: € {{ priceSummary.discountsApplied.toFixed(2) }}</p>
        <p>Total after discounts: € {{ priceSummary.totalAfterDiscounts.toFixed(2) }}</p>
        <p>VAT ({{ vatPercent * 100 }}%): € {{ priceSummary.vatAmount.toFixed(2) }}</p>
        <p><strong>Total payable: € {{ priceSummary.totalPayable.toFixed(2) }}</strong></p>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapGetters, mapMutations } from "vuex";

export default {
  name: "Cart",

  computed: {
    ...mapState(["user", "discountRules"]),
    ...mapGetters(["getCartItems", "getPriceSummary"]),
    cartItems() {
      return this.getCartItems;
    },
    cart() {
      return this.user.cart;
    },
    priceSummary() {
      return this.getPriceSummary;
    },
    vatPercent() {
      return this.discountRules.vatPercent;
    },
    totalQuantity() {
      return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
    }
  },

  methods: {
    ...mapMutations(["SET_QUANTITY"]),
    deleteItem(name) {
      this.SET_QUANTITY({ productName: name, quantity: 0 });
    }
  }
};
</script>

<style scoped lang="scss">
table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 12px;
  
  th, td {
    padding: 6px;
    border-bottom: 1px solid #ddd;
    text-align: left;
  }
  button {
    padding: 2px 6px;
    cursor: pointer;
  }
  .cart-summary {
    margin-top: 10px;
    font-weight: bold;
  }
  .price-breakdown {
    margin-top: 15px;
    border-top: 1px solid #ccc;
    padding-top: 10px;
  }
}
</style>
