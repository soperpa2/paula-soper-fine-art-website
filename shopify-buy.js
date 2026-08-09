(function () {
  const scriptURL = 'https://sdks.shopifycdn.com/buy-button/latest/buy-button-storefront.min.js';

  function loadScript() {
    const script = document.createElement('script');
    script.async = true;
    script.src = scriptURL;
    script.onload = initializeShop;
    document.head.appendChild(script);
  }

  function initializeShop() {
    const client = ShopifyBuy.buildClient({
      domain: 'yjn0dd-ht.myshopify.com',
      storefrontAccessToken: '7dac9ec63c05444025924ebebde463f5'
    });

    ShopifyBuy.UI.onReady(client).then((ui) => {
      ui.createComponent('collection', {
        id: '684974473376',
        node: document.getElementById('collection-component-1785960852884'),
        moneyFormat: '${{amount}}',
        options: {
          product: {
            styles: {
              product: {
                'font-family': 'Inter, Arial, sans-serif',
                'text-align': 'left',
                '@media (min-width: 720px)': {
                  'max-width': 'calc(33.333% - 24px)',
                  'margin-left': '24px',
                  'margin-bottom': '52px',
                  'width': 'calc(33.333% - 24px)'
                }
              },
              img: {
                'height': 'calc(100% - 15px)',
                'position': 'absolute',
                'left': '0',
                'right': '0',
                'top': '0',
                'object-fit': 'contain'
              },
              imgWrapper: {
                'padding-top': 'calc(100% + 15px)',
                'position': 'relative',
                'height': '0'
              },
              title: {
                'font-family': 'Cormorant, Georgia, serif',
                'font-size': '24px',
                'font-weight': '500',
                'color': '#172826'
              },
              price: { 'font-size': '14px', 'color': '#67706e' },
              button: {
                'font-family': 'Inter, Arial, sans-serif',
                'font-size': '12px',
                'font-weight': '600',
                'letter-spacing': '1px',
                'text-transform': 'uppercase',
                'background-color': '#172826',
                ':hover': { 'background-color': '#0a7777' },
                ':focus': { 'background-color': '#0a7777' },
                'border-radius': '0px',
                'padding-left': '20px',
                'padding-right': '20px'
              }
            },
            buttonDestination: 'modal',
            text: { button: 'View painting' }
          },
          productSet: {
            styles: { products: { '@media (min-width: 720px)': { 'margin-left': '-24px' } } }
          },
          modalProduct: {
            contents: { img: false, imgWithCarousel: true, button: false, buttonWithQuantity: true },
            styles: {
              product: {
                '@media (min-width: 601px)': {
                  'max-width': '100%',
                  'margin-left': '0px',
                  'margin-bottom': '0px'
                }
              },
              button: {
                'font-family': 'Inter, Arial, sans-serif',
                'background-color': '#172826',
                ':hover': { 'background-color': '#0a7777' },
                ':focus': { 'background-color': '#0a7777' },
                'border-radius': '0px'
              }
            },
            text: { button: 'Add to cart' }
          },
          cart: {
            styles: {
              button: {
                'font-family': 'Inter, Arial, sans-serif',
                'background-color': '#172826',
                ':hover': { 'background-color': '#0a7777' },
                ':focus': { 'background-color': '#0a7777' },
                'border-radius': '0px'
              }
            },
            text: { total: 'Subtotal', button: 'Secure checkout' }
          },
          toggle: {
            styles: {
              toggle: {
                'font-family': 'Inter, Arial, sans-serif',
                'background-color': '#172826',
                ':hover': { 'background-color': '#0a7777' },
                ':focus': { 'background-color': '#0a7777' }
              }
            }
          }
        }
      });
    });
  }

  if (window.ShopifyBuy?.UI) initializeShop();
  else loadScript();
})();



