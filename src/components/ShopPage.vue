<template>
  <div class="shop-page">
    <ProductList />
    <Cart />
  </div>
</template>

<script>
import ProductList from "./ProductList.vue";
import Cart from "./Cart.vue";

export default {
  name: "ShopPage",
  components: { ProductList, Cart }
};
</script>

<style scoped>
.shop-page {
  display: flex;
  gap: 40px;
  max-width: 900px;
  margin: auto;
}
</style>
