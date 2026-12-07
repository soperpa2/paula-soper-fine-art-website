const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const galleryGrid = document.querySelector('#gallery-grid');
const filters = [...document.querySelectorAll('.filter')];
const lightbox = document.querySelector('.lightbox');
const contactForm = document.querySelector('#contact-form');

function categoryMatchesFilter(itemCategory, filter) {
  if (filter === 'all') return true;
  if (filter === 'florals-still-life') return itemCategory === 'florals' || itemCategory === 'still-life';
  return itemCategory === filter;
}

document.querySelectorAll('a[href="#top"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  });
});

function scrollToContact(behavior = 'smooth') {
  if (!contactForm) return;
  contactForm.scrollIntoView({ behavior, block: 'start' });
}

document.querySelectorAll('a[href="#contact-form"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    window.history.pushState(null, '', '#contact-form');
    window.requestAnimationFrame(() => scrollToContact());
  });
});

if (contactForm && ['#contact', '#contact-form'].includes(window.location.hash)) {
  const realignContact = () => scrollToContact('auto');
  window.requestAnimationFrame(realignContact);
  window.addEventListener('load', () => {
    realignContact();
    window.setTimeout(realignContact, 400);
    window.setTimeout(realignContact, 1400);
  }, { once: true });
}

function normalizeTitle(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

const categoryOrder = ['seascape', 'birds', 'landscape', 'florals', 'still-life', 'portraits'];
const groupOrder = ['Waves & Open Water', 'Coastal Light', 'Lighthouses', 'Birds & Owls', 'Shorebirds', 'Autumn', 'Winter', 'Mountains & Rivers', 'Grand Canyon', 'Desert', 'Open Skies', 'Architecture', 'Sacred Places', 'Water Gardens', 'Garden Flowers', 'Harvest & Table', 'Holiday', 'Figures', 'Animal Portraits'];

function galleryGroup(item) {
  if (item.subgroup) return item.subgroup;
  const file = item.image.split('/').pop().toLowerCase();
  if (item.category === 'seascape') {
    if (file.includes('lighthouse') || /beacon|keeper|lighthouse/i.test(item.title)) return 'Lighthouses';
    if (/wave|crashing/.test(file)) return 'Waves & Open Water';
    return 'Coastal Light';
  }
  if (item.category === 'birds') return file.includes('seagull') ? 'Shorebirds' : 'Birds & Owls';
  if (item.category === 'landscape') {
    if (file === 'canyon-sunset-pink.jpg') return 'Winter';
    if (file.startsWith('canyon-') || ['mountain-stream.jpg', 'marsh-sunset.jpg', 'persimmons-pitcher.jpg'].includes(file)) return 'Grand Canyon';
    if (file.startsWith('desert-') || [
      'autumn-pond-reflection.jpg',
      'golden-open-sky.jpg',
      'sagebrush-under-purple-sky.jpg',
      'winter-sunset-over-sagebrush.jpg'
    ].includes(file)) return 'Desert';
    if (/autumn|aspen|larch/.test(file)) return 'Autumn';
    if (/winter|snow/.test(file) || file === 'portrait-man-yellow.jpg') return 'Winter';
    if (/mountain|river|creek|waterfall|rapids/.test(file)) return 'Mountains & Rivers';
    if (file.includes('church')) return 'Sacred Places';
    return 'Open Skies';
  }
  if (item.category === 'florals') return file.includes('lily') || file === 'purple-sunset-reeds.jpg' ? 'Water Gardens' : 'Garden Flowers';
  if (item.category === 'still-life') return 'Harvest & Table';
  return /cat|dog|chihuahua|saluki/.test(file) ? 'Animal Portraits' : 'Figures';
}

function createGalleryCard(item, index) {
  const card = document.createElement('button');
  const shape = index % 9 === 0 ? ' tall' : index % 7 === 0 ? ' wide' : '';
  card.className = `art-card${shape}`;
  const riverSeriesPosition = {
    'mountain-waterfalls.jpg': 'river-series-one',
    'turquoise-river-canyon.jpg': 'river-series-two',
    'river-rapids-pines.jpg': 'river-series-three',
  }[item.image.split('/').pop()];
  if (riverSeriesPosition) card.classList.add('river-series', riverSeriesPosition);
  card.type = 'button';
  card.dataset.category = item.category;
  card.dataset.title = item.title;
  card.dataset.medium = [item.support ? `${item.medium} on ${item.support}` : item.medium, item.dimensions].filter(Boolean).join(' · ');
  card.dataset.image = item.image;
  const image = document.createElement('img');
  image.src = item.image;
  image.alt = `${item.title}, ${item.medium.toLowerCase()} painting`;
  image.loading = 'lazy';
  const caption = document.createElement('span');
  const title = document.createElement('strong');
  title.textContent = item.title;
  const medium = document.createElement('em');
  medium.textContent = card.dataset.medium;
  caption.append(title, medium);
  card.append(image, caption);
  return card;
}

function renderGalleryItems(items, grouped = false) {
  if (!galleryGrid) return;
  const fragment = document.createDocumentFragment();
  const ordered = grouped ? [...items].sort((a, b) => {
    const categoryDifference = categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
    if (categoryDifference) return categoryDifference;
    return groupOrder.indexOf(galleryGroup(a)) - groupOrder.indexOf(galleryGroup(b));
  }) : items;
  let previousGroup = '';
  ordered.forEach((item, index) => {
    const group = galleryGroup(item);
    if (grouped && group !== previousGroup) {
      const heading = document.createElement('h3');
      heading.className = 'gallery-group-heading';
      heading.dataset.category = item.category;
      heading.textContent = group;
      fragment.append(heading);
      previousGroup = group;
    }
    fragment.append(createGalleryCard(item, galleryGrid.children.length + index));
  });
  galleryGrid.append(fragment);
}

function categoryFromProduct(product) {
  const words = `${product.title} ${product.productType} ${product.tags.join(' ')}`.toLowerCase();
  if (/sea|ocean|beach|shore|wave|maritime|lighthouse|sailboat/.test(words)) return 'seascape';
  if (/bird|wildlife|cardinal|gull|woodpecker|chickadee/.test(words)) return 'birds';
  if (/flower|floral|hydrangea|peony|geranium|lily/.test(words)) return 'florals';
  if (/still life|fruit|lemon|orange|tomato|pitcher|bowl|vase/.test(words)) return 'still-life';
  if (/portrait|figure|ballerina|cat|dog|chihuahua|saluki/.test(words)) return 'portraits';
  return 'landscape';
}

function mediumFromProduct(product) {
  const words = `${product.productType} ${product.tags.join(' ')}`.toLowerCase();
  const medium = ['Oil', 'Acrylic', 'Pastel', 'Watercolor', 'Gouache', 'Charcoal']
    .find((name) => words.includes(name.toLowerCase()));
  return medium || 'Original Painting';
}

async function addShopifyGalleryItems() {
  if (!galleryGrid) return;
  const query = `query GalleryCollection($id: ID!) {
    collection(id: $id) {
      products(first: 100) {
        nodes { title productType tags images(first: 1) { nodes { url altText } } }
      }
    }
  }`;
  try {
    const response = await fetch('https://yjn0dd-ht.myshopify.com/api/2026-07/graphql.json', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': '7dac9ec63c05444025924ebebde463f5'
      },
      body: JSON.stringify({ query, variables: { id: 'gid://shopify/Collection/684974473376' } })
    });
    if (!response.ok) throw new Error(`Shopify returned ${response.status}`);
    const payload = await response.json();
    const products = payload.data?.collection?.products?.nodes || [];
    const existing = new Set([...galleryGrid.querySelectorAll('.art-card')].map((card) => normalizeTitle(card.dataset.title)));
    const additions = products
      .filter((product) => product.images.nodes[0] && !existing.has(normalizeTitle(product.title)))
      .map((product) => ({
        title: product.title,
        medium: mediumFromProduct(product),
        category: categoryFromProduct(product),
        image: product.images.nodes[0].url
      }));
    renderGalleryItems(additions);
    const activeCategory = document.querySelector('.filter.active')?.dataset.filter || 'all';
    galleryGrid.querySelectorAll('.art-card').forEach((card) => {
      card.hidden = !categoryMatchesFilter(card.dataset.category, activeCategory);
    });
    galleryGrid.dataset.shopifySync = 'complete';
    galleryGrid.dataset.shopifyAdded = String(additions.length);
    if (['#contact', '#contact-form'].includes(window.location.hash)) scrollToContact('auto');
  } catch (error) {
    galleryGrid.dataset.shopifySync = 'unavailable';
    console.warn('The Shopify gallery could not be refreshed.', error);
  }
}

if (galleryGrid && Array.isArray(window.galleryItems)) renderGalleryItems(window.galleryItems, true);
addShopifyGalleryItems();

function updateHeader() {
  if (!header || document.body.classList.contains('landing-page')) return;
  header.classList.toggle('scrolled', window.scrollY > 40);
}

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

menuButton?.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  nav.classList.toggle('open', open);
  header.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Close' : 'Menu';
});

nav?.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  nav.classList.remove('open');
  header.classList.remove('menu-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.textContent = 'Menu';
});

filters.forEach((filterButton) => {
  filterButton.addEventListener('click', () => {
    const category = filterButton.dataset.filter;
    filters.forEach((button) => {
      const active = button === filterButton;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    galleryGrid?.querySelectorAll('.art-card').forEach((card) => {
      card.hidden = !categoryMatchesFilter(card.dataset.category, category);
    });
    galleryGrid?.querySelectorAll('.gallery-group-heading').forEach((heading) => {
      heading.hidden = !categoryMatchesFilter(heading.dataset.category, category);
    });
  });
});

galleryGrid?.addEventListener('click', (event) => {
  const card = event.target.closest('.art-card');
  if (card) {
    const image = lightbox.querySelector('img');
    image.src = card.dataset.image;
    image.alt = card.querySelector('img').alt;
    lightbox.querySelector('strong').textContent = card.dataset.title;
    lightbox.querySelector('span').textContent = card.dataset.medium;
    lightbox.showModal();
  }
});

lightbox?.querySelector('.lightbox-close')?.addEventListener('click', () => lightbox.close());
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const rawRequestedCategory = new URLSearchParams(window.location.search).get('category');
const requestedCategory = ['florals', 'still-life'].includes(rawRequestedCategory) ? 'florals-still-life' : rawRequestedCategory;
if (requestedCategory && filters.length) {
  const matchingFilter = filters.find((button) => button.dataset.filter === requestedCategory);
  matchingFilter?.click();
}




