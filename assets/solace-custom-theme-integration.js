// solace-custom-theme-integration.js
// Production-ready Solace Shipping Protection widget for Shopify
(function() {
  "use strict";

  // --- HELPER: Load config from window.solaceConfig or fallback ---
  const config = window.solaceConfig || {
    appName: "Solace Shipping Protection",
    siteName: "Danireon Cards & Games",
    cartProductTitle: "Solace Shipping Protection",
    options: { hideCartProduct: true, enableScript: true },
    update: {
      protectionLabel: "Danireon Cards & Games is not responsible for lost, stolen, or damaged items if Solace Shipping Protection is not selected.",
      toggleColors: { on: "#ff0708", off: "#062143" },
      toggleBorder: "1px solid #888"
    }
  };

  const { appName, siteName, cartProductTitle, options, update } = config;

  // --- DOM SELECTORS & STYLES ---
  const selectors = {
    mainRow: '.app-protect-widget-cart-page-title > .app-protect-widget-checkbox .box > div:first-child',
    titleWrapper: '.app-protect-widget-checkbox .box div span',
    protectionWrapper: '#protection-text',
    checkboxWrapper: '.app-protect-widget-checkbox',
    toggleWrapper: '.switch .slider',
    toggleInput: '#order-protection-mini-cart',
    cartDrawerItems: '.cart-item',
    cartDrawerTitle: '.product-title',
    cartDrawerContainer: '.cart-drawer-content',
    cartPageItems: '.cart-details-item',
    cartPageTitle: '.cart-item-details .product-title',
    cartFormWrapper: '.cart-form-wrapper'
  };

  const styles = {
    mainRow: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', width: '100%' },
    shipText: { color: '#062143', fontWeight: '600' },
    protectionLabel: { color: '#062143', textAlign: 'right', display: 'block', marginLeft: 'auto', marginTop: '0.25rem' },
    checkboxWrapper: { display: 'flex', justifyContent: 'flex-end' },
    toggle: { transition: '0.4s' },
    cartPageWrapper: { marginTop: '1rem', marginBottom: '1rem' }
  };

  let lastCartState = '';

  // --- HELPER: Query selector shortcut ---
  const $ = (root, selector) => (root ? root.querySelector(selector) : null);

  // --- LOGGING ---
  const log = msg => console.log(`[${appName}] ${msg}`);

  // --- TOGGLE STYLING ---
  function styleToggle(slider, input) {
    if (!slider || !input) return;
    slider.style.transition = styles.toggle.transition;
    slider.style.border = update.toggleBorder;

    // Dynamic ::before circle color
    let toggleStyle = document.getElementById('solace-toggle-style');
    if (!toggleStyle) {
      toggleStyle = document.createElement('style');
      toggleStyle.id = 'solace-toggle-style';
      document.head.appendChild(toggleStyle);
    }

    function updateColor() {
      const bgColor = input.checked ? update.toggleColors.on : update.toggleColors.off;
      slider.style.backgroundColor = bgColor;
      const circleColor = input.checked ? '#ffffff' : '#062143';
      toggleStyle.textContent = `
        #${slider.id}.slider::before {
          background-color: ${circleColor} !important;
        }
      `;
    }

    updateColor();
    input.addEventListener('change', updateColor);
  }

  // --- HIDE SOLACE PRODUCT IN CART OR DRAWER ---
  function hideProduct(container, itemSelector, titleSelector) {
    if (!options.hideCartProduct) return;

    container.querySelectorAll(itemSelector).forEach(item => {
      try {
        const productTitle = $(item, titleSelector);
        if (productTitle?.textContent.toLowerCase().includes(cartProductTitle.toLowerCase())) {
          item.style.display = 'none';
        }
      } catch (e) {
        console.warn('[Solace] Error hiding product', e);
      }
    });
  }

  // --- HIDE THE WIDGET CONTAINER CROSS-BROWSER ---
  function hideSolaceWidget() {
    try {
      const elements = document.querySelectorAll('[id*="solace_shipping_protection_star_rating"]');
      elements.forEach(el => {
        const container = el.closest('.cart-details-item') || el.closest('.cart-item') || el.closest('div');
        if (container) container.style.display = 'none';
      });
    } catch (e) {
      console.warn('[Solace] Error hiding widget container', e);
    }
  }

  // --- SETUP WIDGET ---
  function setupWidget() {
    if (!options.enableScript) return;

    const widget = document.querySelector('[id*="solace_shipping_protection_star_rating"] span');
    if (!widget || widget.dataset.processed === 'true') return;

    // Detect cart page by existence of cart form wrapper
    const cartPageContainer = document.querySelector(selectors.cartFormWrapper);
    const isCartPage = !!cartPageContainer;

    try {
      if (isCartPage) {
        const cartTotalBox = document.querySelector('.cart-total-box');
        const cartFormWrapper = document.querySelector(selectors.cartFormWrapper);


        // Ensure wrapper exists
        let wrapper = document.querySelector('.cart-solace-shipping');
        if (!wrapper) {
            wrapper = document.createElement('div');
            wrapper.className = 'cart-solace-shipping';
            Object.assign(wrapper.style, styles.cartPageWrapper);

            if (cartTotalBox && cartTotalBox.parentNode) {
            // Insert above the cart total box
            cartTotalBox.insertAdjacentElement('beforebegin', wrapper);
            } else if (cartFormWrapper && cartFormWrapper.parentNode) {
            // Fallback: after cart form wrapper
            cartFormWrapper.insertAdjacentElement('afterend', wrapper);
            } else {
            // Fallback: append to body
            document.body.appendChild(wrapper);
            }
        }

  // Append the widget into the wrapper
  wrapper.appendChild(widget);

        // Apply styles
        const mainRow = $(widget, selectors.mainRow);
        if (mainRow) Object.assign(mainRow.style, styles.mainRow);

        const shipText = $(widget, selectors.titleWrapper);
        if (shipText) Object.assign(shipText.style, styles.shipText);

        const protectionLabel = $(widget, selectors.protectionWrapper);
        if (protectionLabel && mainRow) {
          protectionLabel.textContent = update.protectionLabel;
          Object.assign(protectionLabel.style, styles.protectionLabel);
        }

        const checkboxWrapper = $(widget, selectors.checkboxWrapper);
        if (checkboxWrapper) Object.assign(checkboxWrapper.style, styles.checkboxWrapper);

        styleToggle($(widget, selectors.toggleWrapper), $(widget, selectors.toggleInput));

        // Hide Solace product and widget
        hideProduct(document, selectors.cartPageItems, selectors.cartPageTitle);
        hideSolaceWidget();

        // Observe cart changes
        if (cartPageContainer) {
          new MutationObserver(() => {
            hideProduct(document, selectors.cartPageItems, selectors.cartPageTitle);
            hideSolaceWidget();
          }).observe(cartPageContainer, { childList: true, subtree: true });
        }
      } else {
        // Drawer logic
        const drawerTarget = document.querySelector('.cart-drawer-content-footer-inner');
        if (drawerTarget && !drawerTarget.contains(widget)) drawerTarget.prepend(widget);

        const mainRow = $(widget, selectors.mainRow);
        if (mainRow) Object.assign(mainRow.style, styles.mainRow);

        const shipText = $(widget, selectors.titleWrapper);
        if (shipText) Object.assign(shipText.style, styles.shipText);

        const protectionLabel = $(widget, selectors.protectionWrapper);
        if (protectionLabel && mainRow) {
          protectionLabel.textContent = update.protectionLabel;
          Object.assign(protectionLabel.style, styles.protectionLabel);
        }

        const checkboxWrapper = $(widget, selectors.checkboxWrapper);
        if (checkboxWrapper) Object.assign(checkboxWrapper.style, styles.checkboxWrapper);

        styleToggle($(widget, selectors.toggleWrapper), $(widget, selectors.toggleInput));

        // Hide product and widget
        hideProduct(document, selectors.cartDrawerItems, selectors.cartDrawerTitle);
        hideSolaceWidget();

        // Observe drawer changes
        const cartContainer = document.querySelector(selectors.cartDrawerContainer);
        if (cartContainer) {
          new MutationObserver(() => {
            const currentState = cartContainer.innerHTML;
            if (currentState !== lastCartState) {
              lastCartState = currentState;
              widget.dataset.processed = 'false';
              setupWidget();
              hideSolaceWidget();
            }
          }).observe(cartContainer, { childList: true, subtree: true });
        }
      }

      widget.dataset.processed = 'true';
    } catch (e) {
      console.error('[Solace] Error in setupWidget', e);
    }
  }

  // --- INITIALIZATION ---
  function init() {
    setTimeout(setupWidget, 500); // initial delay for ajax-loaded elements

    // Observe entire body for dynamic content
    const observer = new MutationObserver(setupWidget);
    observer.observe(document.body, { childList: true, subtree: true });

    // Handle cart drawer toggle reopening
    const toggle = document.getElementById('order-protection-mini-cart');
    if (toggle) {
      let toggleTriggered = false;
      toggle.addEventListener('change', () => { toggleTriggered = true; });
      document.addEventListener('cart:updated', () => {
        if (toggleTriggered) {
          const cartButton = document.querySelector('a[data-side-drawer-open]');
          if (cartButton) cartButton.click();
          toggleTriggered = false;
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
