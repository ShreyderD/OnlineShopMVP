<template>
  <header>
    <h1 class="long-title">Welcome to our Shop</h1>
    <h1 class="short-title">Shop</h1>
  </header>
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

<style scoped lang="scss">
header {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.10);
  
  .long-title {
    @include respond-to(display, (
      xxs: none,
      m:  flex
    ));
  }
  .short-title {
    @include respond-to(display, (
      xxs: flex,
      m:  none
    ));
  }
}
.shop-page {
  display: grid;
  grid-template-columns: 12fr;
  gap: 40px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  gap: 20px;
  height: 100dvh;
  @include respond-to(grid-template-columns, (
    xxs: 12fr,
    xl:  7fr 6fr
  ));
}
</style>
