import { Component } from '@theme/component';
import { QuantitySelectorUpdateEvent } from '@theme/events';

window.variantQuantities = window.variantQuantities || {};

/**
 * A custom element that allows the user to select a quantity.
 */
class QuantitySelectorComponent extends Component {
  increaseQuantity(event) {
    event.preventDefault();
    this.refs.quantityInput.stepUp();
    this.#onQuantityChange();
    updateVariantUI();
  }

  decreaseQuantity(event) {
    event.preventDefault();
    this.refs.quantityInput.stepDown();
    this.#onQuantityChange();
    updateVariantUI();

  }

  selectInputValue(event) {
    if (document.activeElement === this.refs.quantityInput) {
      this.refs.quantityInput.select();
    }
  }

  setQuantity(event) {
    if (event.target instanceof HTMLInputElement) {
      this.refs.quantityInput.value = event.target.value;
    }
    this.#onQuantityChange();
    updateVariantUI();
  }

  #onQuantityChange() {
    if (window.isRestoringQuantity) return;
    const { quantityInput } = this.refs;
    this.#checkQuantityRules();
    const newValue = parseInt(quantityInput.value);
    const variantId = quantityInput.dataset.variantId;

    if (variantId) {
    const quantities = JSON.parse(localStorage.getItem('variantQuantities') || '{}');
    quantities[variantId] = newValue;
    localStorage.setItem('variantQuantities', JSON.stringify(quantities));
  }

    quantityInput.dispatchEvent(
      new QuantitySelectorUpdateEvent(newValue, Number(quantityInput.dataset.cartLine))
    );
    updateVariantUI();
  }

  #checkQuantityRules() {
    const { quantityInput } = this.refs;
    const { min, max, value } = quantityInput;

    if (value < min && min) quantityInput.value = min;
    if (value > max && max) quantityInput.value = max;
    updateVariantUI();
  }

  get quantityInput() {
    if (!this.refs.quantityInput) {
      throw new Error('Missing <input ref="quantityInput" /> inside <quantity-selector-component />');
    }
    return this.refs.quantityInput;
  }
}

/**
 * Restore quantity for selected variant
 */
window.restoreVariantQuantity = function () {
  window.isRestoringQuantity = true;

  const storedQuantities = JSON.parse(
    localStorage.getItem('variantQuantities') || '{}'
  );

  document
    .querySelectorAll('.variant-option__button-label-property')
    .forEach((variantBlock) => {

      const variantInput = variantBlock.querySelector(
        'input[type="radio"][data-variant-id]'
      );

      const quantityInput = variantBlock.querySelector(
        'quantity-selector-component input[type="number"]'
      );
      if (!variantInput || !quantityInput) return;

      const variantId = variantInput.dataset.variantId;
      if (!variantId) return;

      quantityInput.value = storedQuantities[variantId] ?? 0;

      console.log("hello==>", quantityInput.value, variantId)
    });

  window.isRestoringQuantity = false;
};
if (!customElements.get('quantity-selector-component')) {
  customElements.define('quantity-selector-component', QuantitySelectorComponent);
}

document.addEventListener('DOMContentLoaded', function () {
  updateVariantUI();
});

window.updateVariantUI = function () {
  document
    .querySelectorAll('quantity-selector-component input[type="number"]')
    .forEach((input) => {
      const variantBlock = input.closest('.variant-option__button-label-property');
      if (!variantBlock) return;
      const quantity = Number(input.value);
      variantBlock.classList.toggle('has-quantity', quantity > 0);
    });
}