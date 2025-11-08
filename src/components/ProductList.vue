<template>
  <div class="products">
    <div
      v-for="product in products"
      :key="product.name"
      class="product-item"
    >
      <div class="product-details">
        <div class="product-pic">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="70 70 500 500">
            <path d="M160 96C124.7 96 96 124.7 96 160L96 480C96 515.3 124.7 544 160 544L480 544C515.3 544 544 515.3 544 480L544 160C544 124.7 515.3 96 480 96L160 96zM224 176C250.5 176 272 197.5 272 224C272 250.5 250.5 272 224 272C197.5 272 176 250.5 176 224C176 197.5 197.5 176 224 176zM368 288C376.4 288 384.1 292.4 388.5 299.5L476.5 443.5C481 450.9 481.2 460.2 477 467.8C472.8 475.4 464.7 480 456 480L184 480C175.1 480 166.8 475 162.7 467.1C158.6 459.2 159.2 449.6 164.3 442.3L220.3 362.3C224.8 355.9 232.1 352.1 240 352.1C247.9 352.1 255.2 355.9 259.7 362.3L286.1 400.1L347.5 299.6C351.9 292.5 359.6 288.1 368 288.1z"/>
          </svg>
        </div>
        <div class="product-info">
          <strong>{{ product.name }}</strong>
          <small>({{ product.category }})</small><br>
          <span>€ {{ product.price }}</span>
        </div>
        
        <div class="actions">
          <button @click="addItem(product.name)" class="btn">
            <i>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                <path d="M0 72C0 58.7 10.7 48 24 48L69.3 48C96.4 48 119.6 67.4 124.4 94L124.8 96L312 96L312 198.1L281 167.1C271.6 157.7 256.4 157.7 247.1 167.1C237.8 176.5 237.7 191.7 247.1 201L319.1 273C328.5 282.4 343.7 282.4 353 273L425 201C434.4 191.6 434.4 176.4 425 167.1C415.6 157.8 400.4 157.7 391.1 167.1L360.1 198.1L360.1 96L537.5 96C557.5 96 572.6 114.2 568.9 133.9L537.8 299.8C532.1 330.1 505.7 352 474.9 352L171.3 352L176.4 380.3C178.5 391.7 188.4 400 200 400L456 400C469.3 400 480 410.7 480 424C480 437.3 469.3 448 456 448L200.1 448C165.3 448 135.5 423.1 129.3 388.9L77.2 102.6C76.5 98.8 73.2 96 69.3 96L24 96C10.7 96 0 85.3 0 72zM160 528C160 501.5 181.5 480 208 480C234.5 480 256 501.5 256 528C256 554.5 234.5 576 208 576C181.5 576 160 554.5 160 528zM384 528C384 501.5 405.5 480 432 480C458.5 480 480 501.5 480 528C480 554.5 458.5 576 432 576C405.5 576 384 554.5 384 528z"/>
              </svg>
            </i>
            <span class="quantity" v-if="cart[product.name]">
              {{ cart[product.name].quantity }}
            </span>
          </button>
      </div>
        <!-- <button @click="removeItem(product.name)" class="btn">-</button> -->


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

<style scoped lang="scss">
.product-item {
  box-shadow: 0 8px 30px rgba(0,0,0,0.10);
  border-radius: 10px;

  &:nth-child(2n) {
    margin: 20px 0;
  }
  
  .product-details {
    display: flex;
    gap: 10px;

    .product-pic {
      display: flex;
      align-items: start;
      justify-content: start;
      width: 140px;
      aspect-ratio: 1;
      border-radius: 20px;
      padding: 10px;

      svg {
        fill: darken($zink, 60%);
      }
    }
  
    .product-info {
      display: flex;
      flex-direction: column;
      display: flex;
      justify-content: center;
    }
    
    .actions {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: end;
      margin-right: 20px;
      margin-left: auto;

    
      button {
        &:hover {
          .quantity {
            scale: 1.1;
            background-color: lighten(#e3a806, 40%);
            border: 1px solid lighten(#e3a806, 10%);
          }
        }

        i {      
          svg {
            max-width: 26px;
            max-height: 26px;
          }
        }

        .quantity {
          position: absolute;
          top: 0;
          left: 100%;
          transform: translate(-50%, -50%);
          display: flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          aspect-ratio: 1;
          border: 1px solid lighten($zink, 80%);
          border-radius: 100%;
          background-color: $zink;
          font-size: 12px;
          transform-origin: 0% 50%;
          transition: $transition;
        }
      }
    }
  }
}
</style>
