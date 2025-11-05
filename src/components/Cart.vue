<template>
  <div class="cart">
    <!-- Cart Totals (always visible when there are items) -->
    <div
      class="cart-summary"
      role="button"
      :aria-expanded="cartDetailsShown.toString()"

    >
      <p>Cart Total: € {{ priceSummary.totalPayable.toFixed(2) }}  ({{ totalQuantity }})</p>
      <!-- <small class="hint">click to {{ cartDetailsShown ? 'hide' : 'show' }} details</small> -->
    </div>

    <transition name="fade">
      <div
        v-if="cartDetailsShown"
        class="cart-details-container"
        @click.stop
      >
        <div class="fyi" v-if="cartItems.length === 0">
          Cart is empty.
        </div>

        <table v-else>
          <span class="semi-title">Items:</span>
          <thead>
            <!-- <tr>
              <th>Items</th>
              <th>Qty</th>
              <th>Price (unit)</th>
              <th>Total</th>
              <th></th>
            </tr> -->
          </thead>
          <tbody>
            <tr v-for="item in cartItems" :key="item.name">
              <td>{{ item.name }}</td>
              <td>{{ item.quantity }}</td>
              <td>€ {{ item.price.toFixed(2) }}</td>
              <td>€ {{ (item.price * item.quantity).toFixed(2) }}</td>
              <td>
                <button @click="deleteItem(item.name)" class="btn">
                  <i>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                      <path d="M232.7 69.9C237.1 56.8 249.3 48 263.1 48L377 48C390.8 48 403 56.8 407.4 69.9L416 96L512 96C529.7 96 544 110.3 544 128C544 145.7 529.7 160 512 160L128 160C110.3 160 96 145.7 96 128C96 110.3 110.3 96 128 96L224 96L232.7 69.9zM128 208L512 208L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 208zM216 272C202.7 272 192 282.7 192 296L192 488C192 501.3 202.7 512 216 512C229.3 512 240 501.3 240 488L240 296C240 282.7 229.3 272 216 272zM320 272C306.7 272 296 282.7 296 296L296 488C296 501.3 306.7 512 320 512C333.3 512 344 501.3 344 488L344 296C344 282.7 333.3 272 320 272zM424 272C410.7 272 400 282.7 400 296L400 488C400 501.3 410.7 512 424 512C437.3 512 448 501.3 448 488L448 296C448 282.7 437.3 272 424 272z"/>
                    </svg>
                  </i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Price Breakdown -->
        <div class="price-breakdown" v-if="cartItems.length != 0">
          <span class="semi-title">Price Summary:</span>
          <span><p>Subtotal:</p> <p>€ {{ priceSummary.subtotal.toFixed(2) }}</p></span>
          <span><p>Discounts:</p> <p>€ {{ priceSummary.discountsApplied.toFixed(2) }}</p></span>
          <span><p>Total after discounts:</p> <p>€ {{ priceSummary.totalAfterDiscounts.toFixed(2) }}</p></span>
          <span><p>VAT ({{ vatPercent * 100 }}%):</p> <p>€ {{ priceSummary.vatAmount.toFixed(2) }}</p></span>
          <span><p>Total payable:</p> <p>€ {{ priceSummary.totalPayable.toFixed(2) }}</p></span>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { mapState, mapGetters, mapMutations } from "vuex";

export default {
  name: "Cart",

  data() {
    return {
      cartDetailsShown: true
    };
  },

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
    toggleCartDetails() {
      this.cartDetailsShown = !this.cartDetailsShown;
    },
    deleteItem(name) {
      // remove entire product from cart
      this.SET_QUANTITY({ productName: name, quantity: 0 });
    }
  }
};
</script>

<style scoped lang="scss">
.cart {
  position: relative;
  box-shadow: 0 8px 30px rgba(0,0,0,0.10);
  border-radius: 10px;
  height: fit-content;
  overflow: hidden;

  /* keep a small width by default, parent layout can control width */
}

/* Summary (always visible when items exist) */
.cart-summary {
  display: flex;
  align-items: center;
  padding: 20px;
  width: 100%;
  height: 60px;
  background: #fff;
  user-select: none;
  border-bottom: 1px solid #fefefe;
  background-color: #ddd;

  // .hint {
  //   display: block;
  //   color: #666;
  //   font-size: 12px;
  //   margin-top: 4px;
  // }
}

/* Details panel positioned under the summary */
.cart-details-container {
  position: relative;
  // right: 0;
  // top: calc(100% + 10px);
  width: 100%;
  max-width: calc(100vh - 32px);
  background: #fff;
  padding: 20px;
  z-index: 50;
}

.fyi {
  margin: 10px 0 0 0;
  font-style: italic;
}

/* Table styles */
table {
  width: 100%;
  border-collapse: collapse;

  thead th {
    text-align: left;
    font-weight: 600;
    padding: 12px 6px;
    // border-bottom: 1px solid #eee;
  }

  tbody tr {
    border-top: 1px solid #f5f5f5;
    border-bottom: 1px solid #f5f5f5;
  }

  td {
    padding: 8px 6px;
  }

  button {
    padding: 4px 8px;
    margin-left: auto;
    border-radius: 4px;
    background: #fff;
    border: 1px solid #ddd;
    cursor: pointer;
  }
}

/* Price breakdown */
.price-breakdown {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 20px;
  padding-top: 10px;

  span {
    display: flex;
    width: 100%;
    justify-content: space-between;

    &:last-child {
      font-weight: bold;
    }
  }
}

/* Simple fade + slide */
.fade-enter-active,
.fade-leave-active {
  transition: opacity .18s ease, transform .18s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.semi-title {
  margin: 6px 0;
  display: flex;
  font-size: 18px;
  font-weight: 600;
}
</style>
