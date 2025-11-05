<template>
  <div class="products">
    <h2>Products</h2>
    <div
      v-for="product in products"
      :key="product.name"
      class="product-item"
    >
      <div>
        <strong>{{ product.name }}</strong>
        <small>({{ product.category }})</small><br>
        <span>€ {{ product.price }}</span>
      </div>

      <div class="actions">
        <button @click="addItem(product.name)">+</button>
        <button @click="removeItem(product.name)">-</button>

        <span v-if="cart[product.name]">
          Qty: {{ cart[product.name].quantity }}
        </span>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapMutations } from "vuex";

export default {
  name: "ProductList",
  computed: {
    ...mapState(["products", "user"]),
    cart() {
      return this.user.cart;
    }
  },
  methods: {
    ...mapMutations(["ADD_TO_CART", "REMOVE_FROM_CART"]),
    addItem(name) {
      this.ADD_TO_CART(name);
    },
    removeItem(name) {
      this.REMOVE_FROM_CART(name);
    }
  }
};
</script>

<style scoped>
.product-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}
.actions button {
  margin: 0 3px;
}
</style>
