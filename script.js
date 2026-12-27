const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menu?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => {
  nav?.classList.remove('open'); menu?.setAttribute('aria-expanded','false');
}));
let activeCategory = 'all';
let activeSubcategory = 'all';
function applyFilters() {
  document.querySelectorAll('.filter').forEach(b => b.classList.toggle('active', b.dataset.filter === activeCategory));
  document.querySelectorAll('.subfilter').forEach(b => b.classList.toggle('active', b.dataset.subfilter === activeSubcategory));
  document.querySelectorAll('.category-card').forEach(card => {
    card.hidden = activeSubcategory !== 'all' || (activeCategory !== 'all' && card.dataset.category !== activeCategory);
  });
  document.querySelectorAll('.product-card').forEach(card => {
    const categoryMatch = activeCategory === 'all' || card.dataset.category === activeCategory;
    const subcategoryMatch = activeSubcategory === 'all' || card.dataset.subcategory === activeSubcategory || (activeSubcategory === 'parts' && card.dataset.category === 'parts');
    card.hidden = !(categoryMatch && subcategoryMatch);
  });
}
document.querySelectorAll('.filter').forEach(btn => btn.addEventListener('click', () => {
  activeCategory = btn.dataset.filter;
  activeSubcategory = 'all';
  applyFilters();
}));
document.querySelectorAll('.subfilter').forEach(btn => btn.addEventListener('click', () => {
  activeSubcategory = btn.dataset.subfilter;
  activeCategory = 'all';
  applyFilters();
  document.getElementById('stock-heading').scrollIntoView({behavior:'smooth',block:'start'});
}));
document.querySelectorAll('[data-shop-subcategory]').forEach(link => link.addEventListener('click', () => {
  activeSubcategory = link.dataset.shopSubcategory;
  activeCategory = 'all';
  applyFilters();
}));
document.querySelectorAll('[data-enquiry]').forEach(link => link.addEventListener('click', () => {
  const select = document.querySelector('select[name="interest"]');
  const message = document.querySelector('textarea[name="message"]');
  const enquiry = link.dataset.enquiry || '';
  if (select) {
    const option = [...select.options].find(o => o.text === enquiry);
    if (option) select.value = option.value;
    else if (/spare|part|chain|axle|brake|bolt|fitting/i.test(enquiry)) select.value = 'Spare parts and accessories';
    else if (/\bRC\b|radio control|monster truck|truggy/i.test(enquiry)) select.value = 'RC cars and hobbies';
    else if (/quad/i.test(enquiry)) select.value = /adult|commander/i.test(enquiry) ? 'Adult quad bikes' : "Kids' electric quad bikes";
    else if (/dirt bike|pit bike|motorcycle/i.test(enquiry)) select.value = /kids|junior/i.test(enquiry) ? "Kids' riding clothing" : 'Adult riding equipment';
  }
  if (message) message.value = enquiry;
}));
// Preserve the chosen product when following an availability enquiry link.
const requestedProduct = new URLSearchParams(window.location.search).get('enquiry');
if (requestedProduct) {
  const message = document.querySelector('#enquiry-form textarea[name="message"]');
  const interest = document.querySelector('#enquiry-form select[name="interest"]');
  if (message && !message.value) message.value = 'Please confirm current availability, UK delivery and ordering details for: ' + requestedProduct;
  if (interest && [...interest.options].some(option => option.text === 'General enquiry')) interest.value = 'General enquiry';
}
const enquiryForm = document.getElementById('enquiry-form');
if (enquiryForm) enquiryForm.addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const subject = encodeURIComponent('Essex Moto enquiry — ' + data.get('interest'));
  const body = encodeURIComponent(
    'Name: ' + data.get('name') + '\nEmail: ' + data.get('email') +
    '\nInterested in: ' + data.get('interest') + '\n\n' + data.get('message')
  );
  const businessEmail = e.currentTarget.dataset.businessEmail || 'contact@essex-moto.co.uk';
  window.location.href = `mailto:${businessEmail}?subject=${subject}&body=${body}`;
});
const yearElement = document.getElementById('year');
if (yearElement) yearElement.textContent = new Date().getFullYear();

// Essex Moto catalogue structure: keep every listed item in one of the five agreed ranges.
(() => {
  const removeUnrelated = () => {
    document.querySelectorAll('.nav a[href="#rc-hobbies"], #rc-hobbies').forEach(el => el.remove());
    document.querySelectorAll('select[name="interest"] option').forEach(option => {
      if (/\bRC cars|hobbies/i.test(option.text)) option.remove();
    });
    document.querySelectorAll('.product-card, .category-card, .package-card').forEach(card => {
      if (card.dataset.category !== 'parts' && !/parts/.test(card.dataset.subcategory || '') && /\bbugg(?:y|ies)\b|go[- ]?karts?/i.test(card.textContent)) card.remove();
    });
    document.querySelectorAll('[data-enquiry]').forEach(link => {
      if (/\bRC\b|radio control|monster truck|truggy/i.test(link.dataset.enquiry || '')) link.remove();
    });
  };

  const categoryFor = card => {
    const sub = card.dataset.subcategory || '';
    const original = card.dataset.category || '';
    const text = card.textContent || '';
    if (original === 'parts' || /parts/.test(sub)) return 'parts';
    if (original === 'gear' || /gear|helmet|boots|clothing|bundle/.test(sub)) return 'clothing';
    if (sub === 'kids-electric-quads' || sub === 'kids-petrol-quads' || sub === 'adult-quads' || original === 'quads') return 'quads';
    if (sub === 'balance-bikes' || /kids|junior|child/i.test(text) && /dirt bike|off-road bike|balance bike/i.test(text)) return 'kids-motorbikes';
    if (original === 'dirt' || /dirt|pit bike|motorbike|motorcycle/i.test(text)) return 'dirt';
    return original || 'dirt';
  };

  const applyAgreedCategories = () => {
    removeUnrelated();

    document.querySelectorAll('.category-card[data-category], .product-card').forEach(card => {
      card.dataset.category = categoryFor(card);
    });

    const filters = document.querySelector('.filters');
    if (filters) {
      filters.setAttribute('aria-label', 'Filter Essex Moto product categories');
      filters.innerHTML = [
        ['all', 'All categories'],
        ['quads', 'Quad bikes'],
        ['kids-motorbikes', "Kids’ motorbikes"],
        ['dirt', 'Dirt bikes'],
        ['clothing', 'Clothing'],
        ['parts', 'Spare parts']
      ].map(([key, label], i) => '<button class="filter' + (i === 0 ? ' active' : '') + '" data-filter="' + key + '">' + label + '</button>').join('');
      filters.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
        const selected = button.dataset.filter;
        filters.querySelectorAll('.filter').forEach(item => item.classList.toggle('active', item === button));
        document.querySelectorAll('.category-card[data-category], .product-card').forEach(card => {
          card.hidden = selected !== 'all' && card.dataset.category !== selected;
        });
        const subfilters = document.querySelector('.subfilters');
        if (subfilters) subfilters.hidden = true;
      }));
    }

    const subfilters = document.querySelector('.subfilters');
    if (subfilters) subfilters.hidden = true;

    document.querySelectorAll('.category-card[data-category], .product-card').forEach(card => {
      card.hidden = false;
    });

    const parts = document.querySelector('#spare-parts');
    const partsHeading = parts && parts.querySelector('.stock-heading');
    if (partsHeading) partsHeading.setAttribute('aria-label', 'Essex Moto spare parts catalogue');
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyAgreedCategories, { once: true });
  } else {
    applyAgreedCategories();
  }
})();


// Essex Moto basket: local basket with multi-item enquiry (no payment is taken here).
(() => {
  const STORAGE_KEY = 'essexMotoBasketV1';
  // Essex Moto customer charges, not published Storm Buggies wholesale tariffs.
  // Charge per vehicle and one combined parcel tier for smaller products.
  const SHIPPING_RATES = Object.freeze({ gloves: 3.95, helmet: 10.95, small: 10, medium: 20, bike: 102 });
  const SIZE_OPTIONS_BY_ID = Object.freeze({"2026-wulfsport-adults-astral-helmet-green":["XS – 54 cm","Small – 56 cm","Medium – 58 cm","Large – 60 cm","XL – 62 cm","XXL – 64 cm"],"2026-wulfsport-adults-astral-helmet-orange":["XS – 54 cm","Small – 56 cm","Medium – 58 cm","Large – 60 cm","XL – 62 cm","XXL – 64 cm"],"2026-wulfsport-adults-astral-helmet-yellow":["XS – 54 cm","Small – 56 cm","Medium – 58 cm","Large – 60 cm","XL – 62 cm","XXL – 64 cm"],"wulfsport-adults-iconic-helmet-black-xl-62cm":["XL – 62 cm"],"wulfsport-adults-attack-gloves-green":["Small","Medium","Large","XL","XXL"],"wulfsport-adults-attack-gloves-grey":["Small","Medium","Large","XL","XXL"],"wulfsport-adults-attack-gloves-orange":["Small","Medium","Large","XL","XXL"],"wulfsport-adults-attack-gloves-pink":["Small","Medium","Large","XL","XXL"],"wulfsport-adults-attack-gloves-red":["Small","Medium","Large","XL","XXL"],"wulfsport-adults-attack-gloves-white":["Small","Medium","Large","XL","XXL"],"wulfsport-zipped-neoprene-gloves-black":["Small","Medium","Large","XL","XXL"],"wulfsport-zipped-neoprene-gloves-blue":["Small","Medium","Large","XL","XXL"],"wulfsport-zipped-neoprene-gloves-grey":["Small","Medium","Large","XL","XXL"],"wulfsport-zipped-neoprene-gloves-pink":["Small","Medium","Large","XL","XXL"],"wulfsport-zipped-neoprene-gloves-red":["Small","Medium","Large","XL","XXL"],"wulfsport-zipped-neoprene-gloves-white":["Small","Medium","Large","XL"],"wulfsport-cub-racing-suit-blue":["XS – 3–4 years","S – 5–6 years","M – 7–8 years","L – 9–10 years","XL – 11–12 years"],"wulfsport-kids-attack-gloves-blue":["XXXS","XXS","XS"],"2024-wulfsport-corsair-kids-race-pants-blue":["20 inch","22 inch","24 inch","26 inch","28 inch"],"wulfsport-cub-racing-suit-black":["XS – 3–4 years","S – 5–6 years","M – 7–8 years","L – 9–10 years","XL – 11–12 years"],"2026-wulfsport-adults-astral-helmet-red":["XS – 54 cm","Small – 56 cm","Medium – 58 cm","Large – 60 cm","XL – 62 cm","XXL – 64 cm"],"wulfsport-adults-attack-gloves-yellow":["Small","Medium","Large","XL","XXL"],"wulfsport-kids-air-x-helmet-pink":["Small – 48 cm","Medium – 50 cm","Large – 52 cm","XL – 54 cm"],"wulfsport-cub-racing-suit-pink":["XS – 3–4 years","S – 5–6 years","M – 7–8 years","L – 9–10 years","XL – 11–12 years"],"wulfsport-kids-attack-gloves-pink":["XXXS – 3–4 years","XXS – 5–7 years","XS – 8–12 years"],"2026-wulfsport-adults-astral-helmet-blue":["XS - 54cm","Small - 56cm","Medium - 58cm","Large - 60cm","XL - 62cm","XXL - 64cm"],"wulfsport-cub-youth-armoured-jacket":["128cm (approx 3-4 yrs)","146cm (approx 5-7 yrs)","164cm (approx 8-10 yrs)","176cm (approx 11-13 yrs)"],"wulfsport-trackstar-adult-boots-black":["UK 5.5 - EU39","UK 6.5 - EU40","UK 7 - EU41","UK 8 - EU 42","UK 9 - EU43","UK 9.5 - EU44","UK 10.5 - EU45","UK 11 - EU46","UK 12 - EU47","UK 13 - EU48"],"blue-wulfsport-kids-helmet-clothing-bundle":["Helmet Size: S - 48cm / Race Suit Size: XS - 3-4yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: S - 48cm / Race Suit Size: XS - 3-4yrs / Glove Size: XXS - 5-7yrs","Helmet Size: S - 48cm / Race Suit Size: XS - 3-4yrs / Glove Size: XS - 8-12yrs","Helmet Size: S - 48cm / Race Suit Size: S - 5-6yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: S - 48cm / Race Suit Size: S - 5-6yrs / Glove Size: XXS - 5-7yrs","Helmet Size: S - 48cm / Race Suit Size: S - 5-6yrs / Glove Size: XS - 8-12yrs","Helmet Size: S - 48cm / Race Suit Size: M - 7-8yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: S - 48cm / Race Suit Size: M - 7-8yrs / Glove Size: XXS - 5-7yrs","Helmet Size: S - 48cm / Race Suit Size: M - 7-8yrs / Glove Size: XS - 8-12yrs","Helmet Size: S - 48cm / Race Suit Size: L - 9-10yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: S - 48cm / Race Suit Size: L - 9-10yrs / Glove Size: XXS - 5-7yrs","Helmet Size: S - 48cm / Race Suit Size: L - 9-10yrs / Glove Size: XS - 8-12yrs","Helmet Size: S - 48cm / Race Suit Size: XL - 11-12yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: S - 48cm / Race Suit Size: XL - 11-12yrs / Glove Size: XXS - 5-7yrs","Helmet Size: S - 48cm / Race Suit Size: XL - 11-12yrs / Glove Size: XS - 8-12yrs","Helmet Size: M - 50cm / Race Suit Size: XS - 3-4yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: M - 50cm / Race Suit Size: XS - 3-4yrs / Glove Size: XXS - 5-7yrs","Helmet Size: M - 50cm / Race Suit Size: XS - 3-4yrs / Glove Size: XS - 8-12yrs","Helmet Size: M - 50cm / Race Suit Size: S - 5-6yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: M - 50cm / Race Suit Size: S - 5-6yrs / Glove Size: XXS - 5-7yrs","Helmet Size: M - 50cm / Race Suit Size: S - 5-6yrs / Glove Size: XS - 8-12yrs","Helmet Size: M - 50cm / Race Suit Size: M - 7-8yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: M - 50cm / Race Suit Size: M - 7-8yrs / Glove Size: XXS - 5-7yrs","Helmet Size: M - 50cm / Race Suit Size: M - 7-8yrs / Glove Size: XS - 8-12yrs","Helmet Size: M - 50cm / Race Suit Size: L - 9-10yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: M - 50cm / Race Suit Size: L - 9-10yrs / Glove Size: XXS - 5-7yrs","Helmet Size: M - 50cm / Race Suit Size: L - 9-10yrs / Glove Size: XS - 8-12yrs","Helmet Size: M - 50cm / Race Suit Size: XL - 11-12yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: M - 50cm / Race Suit Size: XL - 11-12yrs / Glove Size: XXS - 5-7yrs","Helmet Size: M - 50cm / Race Suit Size: XL - 11-12yrs / Glove Size: XS - 8-12yrs","Helmet Size: L - 52cm / Race Suit Size: XS - 3-4yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: L - 52cm / Race Suit Size: XS - 3-4yrs / Glove Size: XXS - 5-7yrs","Helmet Size: L - 52cm / Race Suit Size: XS - 3-4yrs / Glove Size: XS - 8-12yrs","Helmet Size: L - 52cm / Race Suit Size: S - 5-6yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: L - 52cm / Race Suit Size: S - 5-6yrs / Glove Size: XXS - 5-7yrs","Helmet Size: L - 52cm / Race Suit Size: S - 5-6yrs / Glove Size: XS - 8-12yrs","Helmet Size: L - 52cm / Race Suit Size: M - 7-8yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: L - 52cm / Race Suit Size: M - 7-8yrs / Glove Size: XXS - 5-7yrs","Helmet Size: L - 52cm / Race Suit Size: M - 7-8yrs / Glove Size: XS - 8-12yrs","Helmet Size: L - 52cm / Race Suit Size: L - 9-10yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: L - 52cm / Race Suit Size: L - 9-10yrs / Glove Size: XXS - 5-7yrs","Helmet Size: L - 52cm / Race Suit Size: L - 9-10yrs / Glove Size: XS - 8-12yrs","Helmet Size: L - 52cm / Race Suit Size: XL - 11-12yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: L - 52cm / Race Suit Size: XL - 11-12yrs / Glove Size: XXS - 5-7yrs","Helmet Size: L - 52cm / Race Suit Size: XL - 11-12yrs / Glove Size: XS - 8-12yrs","Helmet Size: XL - 54cm / Race Suit Size: XS - 3-4yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: XL - 54cm / Race Suit Size: XS - 3-4yrs / Glove Size: XXS - 5-7yrs","Helmet Size: XL - 54cm / Race Suit Size: XS - 3-4yrs / Glove Size: XS - 8-12yrs","Helmet Size: XL - 54cm / Race Suit Size: S - 5-6yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: XL - 54cm / Race Suit Size: S - 5-6yrs / Glove Size: XXS - 5-7yrs","Helmet Size: XL - 54cm / Race Suit Size: S - 5-6yrs / Glove Size: XS - 8-12yrs","Helmet Size: XL - 54cm / Race Suit Size: M - 7-8yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: XL - 54cm / Race Suit Size: M - 7-8yrs / Glove Size: XXS - 5-7yrs","Helmet Size: XL - 54cm / Race Suit Size: M - 7-8yrs / Glove Size: XS - 8-12yrs","Helmet Size: XL - 54cm / Race Suit Size: L - 9-10yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: XL - 54cm / Race Suit Size: L - 9-10yrs / Glove Size: XXS - 5-7yrs","Helmet Size: XL - 54cm / Race Suit Size: L - 9-10yrs / Glove Size: XS - 8-12yrs","Helmet Size: XL - 54cm / Race Suit Size: XL - 11-12yrs / Glove Size: XXXS - 3-4yrs","Helmet Size: XL - 54cm / Race Suit Size: XL - 11-12yrs / Glove Size: XXS - 5-7yrs","Helmet Size: XL - 54cm / Race Suit Size: XL - 11-12yrs / Glove Size: XS - 8-12yrs"],"wulfsport-kids-air-x-helmet-blue":["Small - 48cm","Medium - 50cm","Large - 52cm","XL - 54cm"],"wulfsport-kids-air-x-helmet-green":["Small - 48cm","Medium - 50cm","Large - 52cm","XL - 54cm"],"wulfsport-adults-astral-helmet-black":["XS - 54cm","Small - 56cm","Medium - 58cm","Large - 60cm","XL - 62cm","XXL - 64cm"],"wulfsport-adults-attack-gloves-blue":["Small","Medium","Large","XL","XXL"],"wulfsport-proban-racing-suit":["Size: Small / Colour: Black / White","Size: Small / Colour: Blue / Yellow","Size: Small / Colour: Grey / Red","Size: Small / Colour: Grey / Yellow","Size: Small / Colour: Orange / Black","Size: Medium / Colour: Black / White","Size: Medium / Colour: Blue / Yellow","Size: Medium / Colour: Grey / Red","Size: Medium / Colour: Grey / Yellow","Size: Medium / Colour: Orange / Black","Size: Large / Colour: Black / White","Size: Large / Colour: Blue / Yellow","Size: Large / Colour: Grey / Red","Size: Large / Colour: Grey / Yellow","Size: Large / Colour: Orange / Black","Size: XL / Colour: Black / White","Size: XL / Colour: Blue / Yellow","Size: XL / Colour: Grey / Red","Size: XL / Colour: Grey / Yellow","Size: XL / Colour: Orange / Black","Size: XXL / Colour: Black / White","Size: XXL / Colour: Blue / Yellow","Size: XXL / Colour: Grey / Red","Size: XXL / Colour: Grey / Yellow","Size: XXL / Colour: Orange / Black","Size: XXXL / Colour: Black / White","Size: XXXL / Colour: Blue / Yellow","Size: XXXL / Colour: Grey / Red","Size: XXXL / Colour: Grey / Yellow","Size: XXXL / Colour: Orange / Black"],"wulfsport-super-boot-la":["Euro 39   UK 5.5 - White","Euro 39   UK 5.5 - Black","Euro 40   UK 6.5 - White","Euro 40  UK 6.5 - Black","Euro 41   UK 7 - White","Euro 41   UK 7 - Black","Euro 42   UK 8  - White","Euro 42   UK  8 - Black","Euro 43   UK 9 - White","Euro 43    UK  9 - Black","Euro 44   UK 9.5 - White","Euro 44   UK 9.5 - Black","Euro 45   UK 10.5 - White","Euro 45   UK 10.5 - Black","Euro 46  UK 11 - White","Euro 46   UK 11- Black","Euro 47  UK 12 - Black","Euro 47   UK 12 - White","Euro 48   UK 13 - Black","Euro 48  UK 13 - White"],"wulfsport-trackstar-boots-black":["UK 5.5 - EU39","UK 6.5 - EU40","UK 7 - EU41","UK 8 - EU 42","UK 9 - EU43","UK 9.5 - EU44","UK 10.5 - EU45","UK 11 - EU46","UK 12 - EU47","UK 13 - EU48"],"wulfsport-trackstar-boots-white":["UK 5.5 - EU39","UK 6.5 - EU40","UK 7 - EU41","UK 8 - EU 42","UK 9 - EU43","UK 9.5 - EU44","UK 10.5 - EU45","UK 11 - EU46","UK 12 - EU47","UK 13 - EU48"],"wulfsport-cub-max-kids-off-road-boots":["UK 9 - EU 27","UK 10 - EU 28","UK 11 - EU 29","UK 12 - EU 30","UK 12.5 - EU 31","UK 13 - EU 32","UK 1 - EU 33","UK 2 - EU 34","UK 2.5 - EU 35","UK 3 - EU 36","UK 4 - EU 37","UK 5 - EU 38","UK 6 - EU 39"],"wulfsport-cub-racing-camo-suit-blue":["XS 3-4yrs","S 5-6yrs","M 7-8yrs","L 9-10yrs","XL 11-12yrs"],"2026-wulfsport-warhammer-kids-race-shirt-blue":["3-4 Years","5-7 Years","8-10 Years","11-13 Years"],"wulfsport-cub-youth-protective-jacket":["128cm (approx 3-4 yrs)","146cm (approx 5-7 yrs)","164cm (approx 8-10 yrs)","176cm (approx 11-13 yrs)"],"wulfsport-pro-series-adult-deflector":["Colour: Black / Yellow","Colour: Black / Silver"],"wulfsport-corsair-adults-race-shirt-blue":["Small - 40\"","Medium - 42\"","Large - 44\"","XL - 46\"","XXL - 48\"","XXXL - 50\""],"wulfsport-matrix-adults-race-jacket-blue":["Small - 40\"","Medium - 42\"","Large - 44\"","XL - 46\"","XXL - 48\"","XXXL - 50\""],"wulfsport-waterproof-jacket-over-trousers-set":["Colour: Blue - XS","Colour: Blue - Small","Colour: Blue - Medium","Colour: Blue - Large","Colour: Blue - XL","Colour: Blue - XXL","Colour: Black - XS","Colour: Black - Small","Colour: Black - Medium","Colour: Black - Large","Colour: Black - XL","Colour: Black - XXL","Colour: Red - XS","Colour: Red - Small","Colour: Red - Medium","Colour: Red - Large","Colour: Red - XL","Colour: Red - XXL"],"wulfsport-matrix-adults-race-jacket-orange":["Small - 40\"","Medium - 42\"","Large - 44\"","XL - 46\"","XXL - 48\""],"wulfsport-corsair-adults-race-shirt-pink-blue":["Small - 40\"","Medium - 42\"","Large - 44\"","XL - 46\"","XXL - 48\"","XXXL - 50\""],"2024-wulfsport-corsair-adults-race-pants-blue":["30 Inch","32 Inch","34 Inch","36 Inch","38 Inch","40 Inch","42 Inch","44 Inch","46 Inch"],"2024-wulfsport-corsair-adults-race-pants-green":["30 Inch","32 Inch","34 Inch","36 Inch","38 Inch","40 Inch"],"2024-wulfsport-corsair-adults-race-pants-grey":["30 Inch","32 Inch","34 Inch","36 Inch","38 Inch","40 Inch","42 Inch","44 Inch","46 Inch"],"2024-wulfsport-corsair-adults-race-pants-orange":["30 Inch","32 Inch","34 Inch","36 Inch","38 Inch","40 Inch"],"2024-wulfsport-corsair-adults-race-pants-pink-blue":["30 Inch","32 Inch","34 Inch","36 Inch","38 Inch","40 Inch","42 Inch","44 Inch","46 Inch"],"2024-wulfsport-corsair-adults-race-pants-red":["30 Inch","32 Inch","34 Inch","36 Inch","38 Inch","40 Inch","42 Inch","44 Inch","46 Inch"],"2024-wulfsport-corsair-adults-race-pants-yellow":["30 Inch","32 Inch","34 Inch","36 Inch","38 Inch","40 Inch"],"2024-wulfsport-corsair-adults-race-shirt-green":["Small - 40\"","Medium - 42\"","Large - 44\"","XL - 46\"","XXL - 48\"","XXXL - 50\""],"2024-wulfsport-corsair-adults-race-shirt-grey":["Small - 40\"","Medium - 42\"","Large - 44\"","XL - 46\"","XXL - 48\"","XXXL - 50\""],"2024-wulfsport-corsair-adults-race-shirt-orange":["Small - 40\"","Medium - 42\"","Large - 44\"","XL - 46\"","XXL - 48\"","XXXL - 50\""],"2024-wulfsport-corsair-adults-race-shirt-red":["Small - 40\"","Medium - 42\"","Large - 44\"","XL - 46\"","XXL - 48\"","XXXL - 50\""],"2024-wulfsport-corsair-adults-race-shirt-yellow":["Small - 40\"","Medium - 42\"","Large - 44\"","XL - 46\"","XXL - 48\"","XXXL - 50\""],"2024-wulfsport-corsair-kids-race-pants-green":["20 Inch","22 Inch","24 Inch","26 Inch","28 Inch"],"2024-wulfsport-corsair-kids-race-pants-grey":["20 Inch","22 Inch","24 Inch","26 Inch","28 Inch"],"2024-wulfsport-corsair-kids-race-pants-orange":["20 Inch","22 Inch","24 Inch","26 Inch","28 Inch"],"2024-wulfsport-corsair-kids-race-pants-pink":["20 Inch","22 Inch","24 Inch","26 Inch","28 Inch"],"2024-wulfsport-corsair-kids-race-pants-red":["20 Inch","22 Inch","24 Inch","26 Inch","28 Inch"],"2024-wulfsport-corsair-kids-race-pants-yellow":["20 Inch","22 Inch","24 Inch","26 Inch","28 Inch"],"2024-wulfsport-corsair-kids-race-shirt-green":["3-4 Years","5-7 Years","8-10 Years","11-13 Years"],"2024-wulfsport-corsair-kids-race-shirt-grey":["3-4 Years","5-7 Years","8-10 Years","11-13 Years"],"2024-wulfsport-corsair-kids-race-shirt-orange":["3-4 Years","5-7 Years","8-10 Years","11-13 Years"],"2024-wulfsport-corsair-kids-race-shirt-pink":["3-4 Years","5-7 Years","8-10 Years","11-13 Years"],"2024-wulfsport-corsair-kids-race-shirt-red":["3-4 Years","5-7 Years","8-10 Years","11-13 Years"],"2024-wulfsport-corsair-kids-race-shirt-yellow":["3-4 Years","5-7 Years","8-10 Years","11-13 Years"],"new-wulfsport-kids-mud-stomper-boots-black":["UK 9 - EU 27","UK 10 - EU 28","UK 11 - EU 29","UK 12 - EU 30","UK 12.5 - EU 31","UK 13 - EU 32","UK 1 - EU 33","UK 2 - EU 34","UK 2.5 - EU 35","UK 3 - EU 36","UK 4 - EU 37","UK 5 - EU 38"],"new-wulfsport-kids-mud-stomper-boots-pink":["UK 9 - EU 27","UK 10 - EU 28","UK 11 - EU 29","UK 12 - EU 30","UK 12.5 - EU 31","UK 13 - EU 32","UK 1 - EU 33","UK 2 - EU 34","UK 2.5 - EU 35","UK 3 - EU 36","UK 4 - EU 37","UK 5 - EU 38"],"wulfsport-kids-attack-gloves-green":["XXXS","XXS","XS"],"wulfsport-kids-attack-gloves-orange":["XXXS","XXS","XS"],"wulfsport-kids-attack-gloves-red":["XXXS","XXS","XS"],"wulfsport-kids-attack-gloves-white":["XXXS","XXS","XS"],"wulfsport-kids-attack-gloves-yellow":["XXXS","XXS","XS"],"wulfsport-body-belt":["Red","Blue","White"],"wulfsport-cub-body-belt":["Red","Blue","Black"],"wulfsport-cub-boot-la":["UK 9 - EU 27","UK 10 - EU 28","UK 11 - EU 29","UK 12 - EU 30","UK 12.5 - EU 31","UK 13 - EU 32","UK 1 - EU 33","UK 2 - EU 34","UK 2.5 - EU 35","UK 3 - EU 36","UK 4 - EU 37","UK 5 - EU 38","UK 6 - EU 39"],"wulfsport-cub-boot-la-white":["UK 9 - EU 27","UK 10 - EU 28","UK 11 - EU 29","UK 12 - EU 30","UK 12.5 - EU 31","UK 13 - EU 32","UK 1 - EU 33","UK 2 - EU 34","UK 2.5 - EU 35","UK 3 - EU 36","UK 4 - EU 37","UK 5 - EU 38","UK 6 - EU 39"],"wulfsport-cub-max-off-road-boots-2024-version":["UK 9 - EU 27","UK 10 - EU 28","UK 11 - EU 29","UK 12 - EU 30","UK 12.5 - EU 31","UK 13 - EU 32","UK 1 - EU 33","UK 2 - EU 34","UK 2.5 - EU 35","UK 3 - EU 36","UK 4 - EU 37","UK 5 - EU 38","UK 6 - EU 39"],"wulfsport-cub-racing-camo-suit-grey":["XS 3-4yrs","S 5-6yrs","M 7-8yrs","L 9-10yrs","XL 11-12yrs"],"wulfsport-cub-racing-camo-suit-orange":["XS 3-4yrs","S 5-6yrs","M 7-8yrs","L 9-10yrs","XL 11-12yrs"],"wulfsport-cub-racing-camo-suit-pink":["XS 3-4yrs","S 5-6yrs","M 7-8yrs","L 9-10yrs","XL 11-12yrs"],"wulfsport-cub-racing-camo-suit-red":["XS 3-4yrs","S 5-6yrs","M 7-8yrs","L 9-10yrs","XL 11-12yrs"],"wulfsport-cub-racing-suit-black-green-1":["XS 3-4yrs","S 5-6yrs","M 7-8yrs","L 9-10yrs","XL 11-12yrs"],"wulfsport-cub-racing-suit-black-orange":["XS 3-4yrs","S 5-6yrs","M 7-8yrs","L 9-10yrs","XL 11-12yrs"],"wulfsport-cub-racing-suit-black-yellow":["XS 3-4yrs","S 5-6yrs","M 7-8yrs","L 9-10yrs","XL 11-12yrs"],"wulfsport-cub-racing-suit-orange":["XS 3-4yrs","S 5-6yrs","M 7-8yrs","L 9-10yrs","XL 11-12yrs"],"wulfsport-cub-racing-suit-red":["XS 3-4yrs","S 5-6yrs","M 7-8yrs","L 9-10yrs","XL 11-12yrs"],"wulfsport-full-deflector":["Small","Medium","Large","XL","XXL","XXXL"],"wulfsport-kids-air-x-helmet-black-new-2025":["Small - 48cm","Medium - 50cm","Large - 52cm","XL - 54cm"],"wulfsport-kids-air-x-helmet-grey-orange-new-2025":["Small - 48cm","Medium - 50cm","Large - 52cm","XL - 54cm"],"wulfsport-kids-air-x-helmet-red-new-2025":["Small - 48cm","Medium - 50cm","Large - 52cm","XL - 54cm"],"wulfsport-kids-air-x-helmet-yellow-new-2025":["Small - 48cm","Medium - 50cm","Large - 52cm","XL - 54cm"],"wulfsport-kids-attack-gloves-grey":["XXXS","XXS","XS"],"wulfsport-storm-coat":["Small","Medium","Large","XL","XXL"]});
  // Supplier stock check, 21 December 2026: block checkout for unavailable and unconfirmed-price listings.
  const STOCK_HOLD_IDS = new Set(["renegade-ranger-1100w-48v-kids-quad-pink","renegade-ranger-1200w-48v-kids-quad-red","panther-110cc-kids-petrol-quad-black","sniper-pro-120cc-junior-quad-blue","sniper-pro-120cc-junior-quad-yellow","sniper-pro-120cc-junior-quad-grey","sniper-pro-120cc-junior-quad-multiple-colours","rfn-thunder-70cc-kids-automatic-pit-bike","apollo-commander-200-adults-quad-black","revvi-24-1500w-48v-kids-electric-off-road-bike-black","apollo-commander-200-adult-quad-bike-black","engine-gasket-set"]);
  const UPDATED_PRICES = Object.freeze({"2000w-60v-electric-dirt-bike-14-12-pink":999,"2000w-60v-electric-dirt-bike-14-12-green":999,"storm-2000w-60v-electric-dirt-bike-14-12-red":999,"2000w-60v-electric-dirt-bike-14-12-grey":999,"2000w-60v-electric-dirt-bike-14-12-yellow":999,"2000w-60v-electric-dirt-bike-14-12-blue":999,"storm-3000w-48v-electric-dirt-bike-14-12":1099,"storm-5000w-72v-electric-dirt-bike-17-14":1599,"rfn-thunder-140cc-xl-dirt-bike-19-16":1099,"38mm-air-filter-assembly-sniper-pro-120cc":16.49,"2026-wulfsport-warhammer-kids-race-shirt-blue":24.99,"wulfsport-pro-series-adult-deflector":69.99});
  const basketItemKey = item => item.id + "|" + (item.size || "");
  const SHIPPING_CLASS_BY_ID = Object.freeze({"2026-wulfsport-adults-astral-helmet-green":"helmet","2026-wulfsport-adults-astral-helmet-orange":"helmet","2026-wulfsport-adults-astral-helmet-yellow":"helmet","wulfsport-adults-iconic-helmet-black-xl-62cm":"helmet","wulfsport-adults-attack-gloves-green":"gloves","wulfsport-adults-attack-gloves-grey":"gloves","wulfsport-adults-attack-gloves-orange":"gloves","wulfsport-adults-attack-gloves-pink":"gloves","wulfsport-adults-attack-gloves-red":"gloves","wulfsport-adults-attack-gloves-white":"gloves","wulfsport-zipped-neoprene-gloves-black":"gloves","wulfsport-zipped-neoprene-gloves-blue":"gloves","wulfsport-zipped-neoprene-gloves-grey":"gloves","wulfsport-zipped-neoprene-gloves-pink":"gloves","wulfsport-zipped-neoprene-gloves-red":"gloves","wulfsport-zipped-neoprene-gloves-white":"gloves","wulfsport-helmet-race-suit-and-gloves-bundle-deal-black-white":"medium","wulfsport-helmet-race-suit-and-gloves-bundle-deal-blue-camo":"medium","wulfsport-helmet-race-suit-and-gloves-bundle-deal-green":"medium","wulfsport-helmet-race-suit-and-gloves-bundle-deal-grey-camo":"medium","wulfsport-helmet-race-suit-and-gloves-bundle-deal-orange-camo":"medium","wulfsport-helmet-race-suit-and-gloves-bundle-deal-orange":"medium","wulfsport-helmet-race-suit-and-gloves-bundle-deal-pink-camo":"medium","wulfsport-helmet-race-suit-and-gloves-bundle-deal-pink":"medium","wulfsport-helmet-race-suit-and-gloves-bundle-deal-red-camo":"medium","wulfsport-helmet-race-suit-and-gloves-bundle-deal-red":"medium","wulfsport-helmet-race-suit-and-gloves-bundle-deal-yellow":"medium","wulfsport-cub-racing-suit-blue":"medium","wulfsport-kids-attack-gloves-blue":"gloves","2024-wulfsport-corsair-kids-race-pants-blue":"small","wulfsport-cub-racing-suit-black":"medium","2026-wulfsport-adults-astral-helmet-red":"helmet","wulfsport-adults-attack-gloves-yellow":"gloves","storm-3000w-pro-48v-electric-dirt-bike-14-12":"bike","renegade-ranger-1100w-48v-kids-quad-pink":"bike","renegade-ranger-1200w-48v-kids-quad-red":"bike","kids-800w-36v-electric-dirt-bike-10-10-pink":"bike","kids-1200w-48v-electric-dirt-bike-12-10-pink":"bike","2000w-60v-electric-dirt-bike-14-12-pink":"bike","wulfsport-kids-air-x-helmet-pink":"helmet","wulfsport-cub-racing-suit-pink":"medium","wulfsport-kids-attack-gloves-pink":"gloves","apollo-mikro-rfz70-kids-petrol-quad":"bike","panther-110cc-kids-petrol-quad-black":"bike","sniper-pro-120cc-junior-quad-blue":"bike","sniper-pro-120cc-junior-quad-yellow":"bike","sniper-pro-120cc-junior-quad-grey":"bike","sniper-pro-120cc-junior-quad-multiple-colours":"bike","rfn-thunder-70cc-kids-automatic-pit-bike":"bike","rfn-thunder-pro-110cc-kids-semi-auto-pit-bike":"bike","rfn-thunder-140cc-xl-dirt-bike-19-16":"bike","storm-3000w-48v-electric-dirt-bike-14-12":"bike","storm-5000w-72v-electric-dirt-bike-17-14":"bike","thunder-250cc-adults-dirt-bike-21-18-xl":"bike","2026-wulfsport-adults-astral-helmet-blue":"helmet","wulfsport-cub-youth-armoured-jacket":"medium","wulfsport-trackstar-adult-boots-black":"medium","blue-wulfsport-kids-helmet-clothing-bundle":"medium","wulfsport-cub-tech-kids-mx-goggles-black":"small","talaria-sting-l35-electric-dirt-bike-black-blue":"bike","talaria-x3-pro-electric-dirt-bike":"bike","talaria-sting-pro-l1e-13kw-electric-dirt-bike":"bike","talaria-komodo-l3e-32kw-electric-dirt-bike":"bike","kids-800w-36v-electric-dirt-bike-10-10-red":"bike","kids-1200w-48v-electric-dirt-bike-12-10-blue":"bike","2000w-60v-electric-dirt-bike-14-12-green":"bike","rfn-thunder-pro-fh-110cc-pit-bike-red-blue":"bike","apollo-commander-200-adults-quad-black":"bike","kids-800w-36v-electric-dirt-bike-10-10-blue":"bike","revvi-24-1500w-48v-kids-electric-off-road-bike-black":"bike","apollo-commander-200-adult-quad-bike-black":"bike","storm-2000w-60v-electric-dirt-bike-14-12-red":"bike","revvi-twelve-100w-kids-electric-balance-bike-black":"bike","revvi-twelve-100w-kids-electric-balance-bike-blue":"bike","revvi-18-500w-36v-kids-electric-bike-black":"bike","renegade-pro-1500w-60v-electric-quad-black":"bike","48v-15ah-lithium-battery-1200w-electric-dirt-bike":"medium","48v-brushless-controller-1200w-electric-dirt-bike":"small","48v-charger-1200w-electric-dirt-bike":"small","3-speed-key-switch-1200w-electric-dirt-bike":"small","1000w-electric-quad-headlamp-with-light":"small","1000w-electric-quad-front-brake-lever-cable":"small","1000w-electric-quad-handlebar":"medium","mudhead-drive-belt-725":"small","1-4-fuel-tap":"small","air-filter":"small","air-filter-breather-pipe":"small","connecting-rod-assembly":"small","cooling-fan-flywheel":"small","engine-gasket-set":"small","engine-output-shaft":"small","engine-output-shaft-bearing-crank":"small","connector":"small","fuse-reset-button-unit":"small","gts-150-complete-plastic-set-black":"medium","gts-150-complete-plastic-set-red":"medium","gts-150-complete-plastic-set-orange":"medium","150-gts-lower-hood":"medium","150-gts-owner-s-manual":"small","gts-150-side-arm-brush-bar":"medium","bolt-m6-12":"small","110cc-120cc-quad-carburettor":"small","front-brake-lever-rfn-rxf-rfz":"small","38mm-air-filter-assembly-sniper-pro-120cc":"small","110cc-quad-bike-piston-ring-set":"small","apollo-quad-bike-choke-cable":"small","apollo-120cc-125cc-quad-clutch-assembly":"small","apollo-quad-bike-sports-exhaust-system":"medium","front-brake-disc-thunder-250cc":"small","throttle-cable-thunder-250cc":"small","right-middle-side-cover-thunder-250cc":"small","front-fork-plastics-thunder-250cc":"small","wulfsport-kids-air-x-helmet-blue":"helmet","wulfsport-kids-air-x-helmet-green":"helmet","wulfsport-adults-astral-helmet-black":"helmet","wulfsport-adults-attack-gloves-blue":"gloves","wulfsport-proban-racing-suit":"medium","wulfsport-super-boot-la":"medium","wulfsport-trackstar-boots-black":"medium","wulfsport-trackstar-boots-white":"medium","wulfsport-cub-max-kids-off-road-boots":"medium","wulfsport-cub-racing-camo-suit-blue":"medium","2026-wulfsport-warhammer-kids-race-shirt-blue":"small","wulfsport-cub-youth-protective-jacket":"medium","wulfsport-pro-series-adult-deflector":"medium","wulfsport-cub-hinged-kids-knee-pads":"small","wulfsport-cub-kids-elbow-pads":"small","wulfsport-cub-tech-mx-goggles-blue":"small","wulfsport-corsair-adults-race-shirt-blue":"small","wulfsport-matrix-adults-race-jacket-blue":"medium","wulfsport-waterproof-jacket-over-trousers-set":"medium","wulfsport-matrix-adults-race-jacket-orange":"medium","wulfsport-corsair-adults-race-shirt-pink-blue":"small","kids-1200w-48v-electric-dirt-bike-12-10-green":"bike","kids-1200w-48v-electric-dirt-bike-12-10-grey":"bike","kids-1200w-48v-electric-dirt-bike-12-10-yellow":"bike","kids-800w-36v-electric-dirt-bike-10-10-grey":"bike","2000w-60v-electric-dirt-bike-14-12-grey":"bike","2000w-60v-electric-dirt-bike-14-12-yellow":"bike","2000w-60v-electric-dirt-bike-14-12-blue":"bike","revvi-20-800w-36v-kids-electric-bike-green":"bike","talaria-sting-r-8kw-electric-dirt-bike-black-blue":"bike","110cc-rfn-racing-tm-thunder-pro-semi-auto-pit-bike-14-12-blue":"bike","140cc-rfn-thunder-dirt-bike-xl-wheel-19-16-blue":"bike","140cc-rfn-thunder-dirt-bike-xl-wheel-19-16-red":"bike","140cc-rfn-thunder-pro-dirt-bike-xl-wheel-17-14-red-and-blue":"bike","2024-wulfsport-corsair-adults-race-pants-blue":"small","2024-wulfsport-corsair-adults-race-pants-green":"small","2024-wulfsport-corsair-adults-race-pants-grey":"small","2024-wulfsport-corsair-adults-race-pants-orange":"small","2024-wulfsport-corsair-adults-race-pants-pink-blue":"small","2024-wulfsport-corsair-adults-race-pants-red":"small","2024-wulfsport-corsair-adults-race-pants-yellow":"small","2024-wulfsport-corsair-adults-race-shirt-green":"small","2024-wulfsport-corsair-adults-race-shirt-grey":"small","2024-wulfsport-corsair-adults-race-shirt-orange":"small","2024-wulfsport-corsair-adults-race-shirt-red":"small","2024-wulfsport-corsair-adults-race-shirt-yellow":"small","2024-wulfsport-corsair-kids-race-pants-green":"small","2024-wulfsport-corsair-kids-race-pants-grey":"small","2024-wulfsport-corsair-kids-race-pants-orange":"small","2024-wulfsport-corsair-kids-race-pants-pink":"small","2024-wulfsport-corsair-kids-race-pants-red":"small","2024-wulfsport-corsair-kids-race-pants-yellow":"small","2024-wulfsport-corsair-kids-race-shirt-green":"small","2024-wulfsport-corsair-kids-race-shirt-grey":"small","2024-wulfsport-corsair-kids-race-shirt-orange":"small","2024-wulfsport-corsair-kids-race-shirt-pink":"small","2024-wulfsport-corsair-kids-race-shirt-red":"small","2024-wulfsport-corsair-kids-race-shirt-yellow":"small","70cc-rfn-racing-tm-thunder-fully-auto-pit-bike-12-10-blue":"bike","70cc-rfn-racing-tm-thunder-pro-fully-auto-pit-bike-10-10-red-and-blue":"bike","dixon-gp-neck-brace":"small","gold-chain-and-link":"small","gts-150-seat-runner":"medium","kids-100w-electric-balance-bike-revvi-twelve-green":"bike","kids-100w-electric-balance-bike-revvi-twelve-orange":"bike","kids-100w-electric-balance-bike-revvi-twelve-red":"bike","kids-1200w-48v-electric-dirt-bike-12-10-red":"bike","kids-70cc-automatic-vrx70-quad-bike-blue":"bike","kids-70cc-automatic-vrx70-quad-bike-green":"bike","kids-70cc-automatic-vrx70-quad-bike-red":"bike","kids-800w-36v-electric-dirt-bike-10-10-green":"bike","new-wulfsport-kids-mud-stomper-boots-black":"medium","new-wulfsport-kids-mud-stomper-boots-pink":"medium","rally-pro-plastic":"medium","rear-axle-shaft-renegade-1200w-quad-1":"medium","rear-brake-assembly-monkey-bike-1000w-hp123e":"small","renegade-ranger-1000w-36v-electric-kids-quad-bike-black":"bike","renegade-ranger-1000w-36v-electric-kids-quad-bike-green":"bike","renegade-ranger-1000w-36v-electric-kids-quad-bike-pink":"bike","renegade-ranger-1100w-48v-electric-kids-quad-bike-black":"bike","renegade-ranger-1100w-48v-electric-kids-quad-bike-blue":"bike","renegade-ranger-1100w-48v-electric-kids-quad-bike-green":"bike","renegade-ranger-1100w-48v-electric-kids-quad-bike-red":"bike","talaria-komodo-32kw-97v-electric-mx-off-road-dirt-bike-chrome-green":"bike","talaria-komodo-32kw-97v-electric-mx-off-road-dirt-bike-kylin-blue":"bike","talaria-side-stand":"medium","talaria-sting-r-8kw-electric-mx-off-road-dirt-bike-black-orange":"bike","thermal-helmet-balaclava":"small","tool-kits-allsorted":"medium","tow-ball-hitch":"medium","twin-wire-with-connectors":"small","wulfsport-kids-attack-gloves-green":"gloves","wulfsport-kids-attack-gloves-orange":"gloves","wulfsport-kids-attack-gloves-red":"gloves","wulfsport-kids-attack-gloves-white":"gloves","wulfsport-kids-attack-gloves-yellow":"gloves","wulfsport-adult-tech-goggles-black":"small","wulfsport-adult-tech-goggles-blue":"small","wulfsport-adult-tech-goggles-green":"small","wulfsport-adult-tech-goggles-orange":"small","wulfsport-adult-tech-goggles-red":"small","wulfsport-adult-tech-goggles-yellow":"small","wulfsport-adults-mx-elbow-pads":"small","wulfsport-adults-mx-knee-pads":"small","wulfsport-body-belt":"small","wulfsport-cub-body-belt":"small","wulfsport-cub-boot-la":"medium","wulfsport-cub-boot-la-white":"medium","wulfsport-cub-max-off-road-boots-2024-version":"medium","wulfsport-cub-mx-kids-knee-pads":"small","wulfsport-cub-racing-camo-suit-grey":"medium","wulfsport-cub-racing-camo-suit-orange":"medium","wulfsport-cub-racing-camo-suit-pink":"medium","wulfsport-cub-racing-camo-suit-red":"medium","wulfsport-cub-racing-suit-black-green-1":"medium","wulfsport-cub-racing-suit-black-orange":"medium","wulfsport-cub-racing-suit-black-yellow":"medium","wulfsport-cub-racing-suit-orange":"medium","wulfsport-cub-racing-suit-red":"medium","wulfsport-cub-tech-goggles-for-mx-enduro-green":"small","wulfsport-cub-tech-goggles-for-mx-enduro-orange":"small","wulfsport-cub-tech-goggles-for-mx-enduro-pink":"small","wulfsport-cub-tech-goggles-for-mx-enduro-red":"small","wulfsport-cub-tech-goggles-for-mx-enduro-yellow":"small","wulfsport-cub-wet-weather-over-toppants":"medium","wulfsport-full-deflector":"medium","wulfsport-kids-air-x-helmet-black-new-2025":"helmet","wulfsport-kids-air-x-helmet-grey-orange-new-2025":"helmet","wulfsport-kids-air-x-helmet-red-new-2025":"helmet","wulfsport-kids-air-x-helmet-yellow-new-2025":"helmet","wulfsport-kids-attack-gloves-grey":"gloves","wulfsport-max-adults-neck-roll":"small","wulfsport-max-cub-neck-roll":"small","wulfsport-storm-coat":"medium"});
  const deliveryForBasket = () => {
    let vehicles = 0;
    let parcelTier = null;
    basket.forEach(item => {
      const tier = SHIPPING_CLASS_BY_ID[item.id] || item.shippingClass || 'medium';
      if (tier === 'bike') vehicles += item.qty;
      else if (!parcelTier || SHIPPING_RATES[tier] > SHIPPING_RATES[parcelTier]) parcelTier = tier;
    });
    return { amount: vehicles * SHIPPING_RATES.bike + (parcelTier ? SHIPPING_RATES[parcelTier] : 0), vehicles, parcelTier };
  };
  let basket = [];
  try { basket = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch (_) { basket = []; }
  if (!Array.isArray(basket)) basket = [];
  // Normalise older saved basket IDs and discard malformed entries.
  basket = basket.filter(item => item && typeof item.id === 'string' && Number.isInteger(item.qty) && item.qty > 0 && Number.isFinite(item.price))
    .map(item => {
      const id = item.id.replace(/^-+|-+$/g, '');
      return { ...item, id, price: UPDATED_PRICES[id] ?? item.price, qty: Math.min(5, item.qty) };
    });

  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(basket)); } catch (_) {}
    render();
  };
  const money = n => new Intl.NumberFormat('en-GB', { style:'currency', currency:'GBP' }).format(n);
  const panel = document.createElement('aside');
  panel.className = 'basket-panel';
  panel.id = 'basket-panel';
  panel.setAttribute('role','dialog');
  panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby','basket-title');
  panel.hidden = true;
  panel.innerHTML = `
    <div class="basket-backdrop" data-basket-close></div>
    <div class="basket-sheet">
      <div class="basket-head"><div><p class="eyebrow">ESSEX MOTO</p><h2 id="basket-title">Your basket</h2></div><button class="basket-close" type="button" aria-label="Close basket" data-basket-close>×</button></div>
      <div id="basket-lines" class="basket-lines"></div>
      <div class="basket-total" id="basket-total"></div>
      <form id="basket-enquiry-form" class="basket-form">
        <p class="basket-note">Gloves £3.95 · Helmets £10.95 · Other parcels £10 or £20 · Bikes £102 each. Only the highest parcel fee applies. Your basket total includes delivery before payment. Optional pre-assembly/PDI must be quoted separately. Read <a href="delivery.html">delivery terms</a> and <a href="returns.html">returns and cancellations</a>, and our <a href="privacy.html">privacy notice</a> before paying.</p>
        <label class="assembly-choice"><input name="assembly" type="checkbox" value="yes"> I would like pre-assembly/PDI if available for my selected model(s)</label>
        <label>Your name<input name="name" required autocomplete="name" placeholder="Your name"></label>
        <label>Email address<input name="email" type="email" required autocomplete="email" placeholder="you@example.com"></label>
        <label>Delivery postcode<input name="postcode" required autocomplete="postal-code" placeholder="Postcode"></label>
        <button class="button button-blue" type="submit">Continue to secure checkout</button>
      </form>
      <p class="basket-empty-help">Card payments are collected securely at checkout. Pre-assembly/PDI is quoted separately where available.</p>
    </div>`;
  document.body.appendChild(panel);

  const countEl = document.getElementById('basket-count');
  const render = () => {
    const qty = basket.reduce((sum,item) => sum + item.qty, 0);
    if (countEl) countEl.textContent = String(qty);
    const lines = panel.querySelector('#basket-lines');
    const totalEl = panel.querySelector('#basket-total');
    if (!basket.length) {
      lines.innerHTML = '<p class="basket-empty">Your basket is empty. Add products from the shop to get started.</p>';
      totalEl.textContent = '';
      return;
    }
    lines.innerHTML = basket.map(item => `
      <article class="basket-line" data-line-key="${escapeHtml(basketItemKey(item))}">
        <div class="basket-line-copy"><strong>${escapeHtml(item.name)}</strong>${item.size ? '<span>Selection: ' + escapeHtml(item.size) + '</span>' : ''}<span>${money(item.price)} each</span></div>
        <div class="basket-line-actions">
          <button type="button" data-qty="-1" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button type="button" data-qty="1" aria-label="Increase quantity">+</button>
          <button type="button" class="basket-remove" data-remove>Remove</button>
        </div>
        <strong class="basket-line-total">${money(item.price * item.qty)}</strong>
      </article>`).join('');
    const subtotal = basket.reduce((sum,item)=>sum+item.price*item.qty,0);
    const delivery = deliveryForBasket();
    const detail = [delivery.vehicles ? delivery.vehicles + ' bike' + (delivery.vehicles === 1 ? '' : 's') : '', delivery.parcelTier ? delivery.parcelTier + ' parcel' : ''].filter(Boolean).join(' + ');
    totalEl.innerHTML = '<div><span>Product subtotal</span><strong>' + money(subtotal) + '</strong></div><div><span>Delivery' + (detail ? ' (' + detail + ')' : '') + '</span><strong>' + money(delivery.amount) + '</strong></div><div class="basket-grand-total"><span>Total before any optional assembly</span><strong>' + money(subtotal + delivery.amount) + '</strong></div>';
  };
  const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const open = () => { panel.hidden = false; document.body.classList.add('basket-open'); panel.querySelector('.basket-close').focus(); };
  const close = () => { panel.hidden = true; document.body.classList.remove('basket-open'); };
  document.getElementById('basket-toggle')?.addEventListener('click', open);
  if (new URLSearchParams(window.location.search).get('basket') === 'open') open();
  panel.querySelectorAll('[data-basket-close]').forEach(el => el.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) close(); });

  // Replace each enquiry-style Buy Now link with a real add-to-basket control.
  document.querySelectorAll('article[data-item] a.buy-now-button').forEach(link => {
    const card = link.closest('[data-item]');
    const title = card?.querySelector('h3')?.textContent?.trim() || link.dataset.enquiry || 'Essex Moto product';
    const priceText = card?.querySelector('.product-price')?.textContent || '';
    const match = priceText.replace(/,/g,'').match(/£\s*(\d+(?:\.\d{1,2})?)/);
    const price = match ? Number(match[1]) : NaN;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = link.className;
    const id = card.dataset.item;

    const tier = SHIPPING_CLASS_BY_ID[id];
    if (tier && !card.querySelector('.delivery-check')) {
      const panel = document.createElement('details');
      panel.className = 'delivery-check';
      panel.style.cssText = 'margin:12px 0;color:#e3f5ff;background:#0b1532;border:1px solid #4079bd;border-radius:12px;padding:10px 12px;font-size:15px;line-height:1.45';
      panel.innerHTML = '<summary style="cursor:pointer;color:#85eaff;font-weight:700;padding:4px 0">Check delivery price</summary>' +
        '<form style="display:grid;gap:8px;margin:10px 0 0"><label>UK postcode<input required autocomplete="postal-code" maxlength="9" placeholder="e.g. CM1 7ET" style="display:block;width:100%;box-sizing:border-box;border-radius:7px;padding:10px;font-size:16px;color:#111;background:white;margin-top:5px"></label>' +
        '<button class="button button-blue" type="submit">Check price</button><output aria-live="polite" style="white-space:normal"></output></form>';
      const form = panel.querySelector('form');
      const field = form.querySelector('input');
      const result = form.querySelector('output');
      field.addEventListener('input', () => { result.textContent = ''; });
      form.addEventListener('submit', event => {
        event.preventDefault();
        event.stopPropagation();
        const pc = field.value.toUpperCase().replace(/\s/g, '');
        if (!/^(?:GIR0AA|[A-Z]{1,2}\d[A-Z\d]?\d[ABD-HJLNP-UW-Z]{2})$/.test(pc)) {
          result.textContent = 'Enter a full UK postcode, for example CM1 7ET.';
          return;
        }
        const area = pc.slice(0,-3);
        field.value = area + ' ' + pc.slice(-3);
        if (/^(BT|IM|JE|GY|HS|ZE|IV|KW|KA2[78]$|PA[2-8]\d$|PH[3-5]\d$|PO3[0-9]$|TR2[1-5]$)/.test(area)) {
          result.textContent = 'Please contact Essex Moto to confirm delivery to ' + area + ' before ordering.';
          return;
        }
        const fee = SHIPPING_RATES[tier];
        result.textContent = 'Standard delivery to ' + area + ' for this item: ' + money(fee) +
          (Number.isFinite(price) ? '. Total for one: ' + money(price + fee) : '') +
          '. See your basket for combined delivery. Availability depends on the address.';
      });
      link.before(panel);
    }

    let sizeSelect = null;
    const allowedSizes = SIZE_OPTIONS_BY_ID[id] || (id.startsWith('wulfsport-helmet-race-suit-and-gloves-bundle-deal-') ? SIZE_OPTIONS_BY_ID['blue-wulfsport-kids-helmet-clothing-bundle'] : null);
    const kitSizes = [];
    if (allowedSizes?.[0]?.startsWith('Helmet Size: ')) {
      const choices = allowedSizes.map(option => option.split(' / '));
      ['Helmet size', 'Race suit size', 'Glove size'].forEach((name, i) => {
        const label = document.createElement('label');
        label.className = 'kit-size';
        label.textContent = name;
        const select = document.createElement('select');
        select.required = true;
        select.setAttribute('aria-label', name + ' for ' + title);
        select.add(new Option('Choose size', ''));
        new Set(choices.map(row=>row[i])).forEach(value=>select.add(new Option(value.split(': ')[1], value)));
        label.appendChild(select);
        link.before(label);
        kitSizes.push(select);
      });
    } else if (allowedSizes?.length) {
      const label = document.createElement('label');
      label.textContent = 'Select your option ';
      label.className = 'item-size-picker';
      label.style.display = 'block';
      label.style.margin = '10px 0';
      label.style.fontSize = '14px';
      sizeSelect = document.createElement('select');
      sizeSelect.setAttribute('aria-label', 'Choose an option for ' + title);
      sizeSelect.required = true;
      sizeSelect.style.display = 'block';
      sizeSelect.style.padding = '9px 8px';
      sizeSelect.style.marginTop = '5px';
      sizeSelect.style.width = '100%';
      sizeSelect.style.background = '#fff';
      sizeSelect.style.color = '#111';
      sizeSelect.style.borderRadius = '6px';
      sizeSelect.appendChild(new Option('Choose an option', ''));
      allowedSizes.forEach(option => sizeSelect.appendChild(new Option(option, option)));
      label.appendChild(sizeSelect);
      link.before(label);
    }
    button.textContent = 'Add to basket';
    button.setAttribute('aria-label','Add ' + title + ' to basket');
    const buy = document.createElement('button');
    buy.type = 'button';
    buy.className = link.className;
    buy.textContent = 'Buy now';
    buy.setAttribute('aria-label', 'Buy ' + title + ' now');
    const addItem = (showBasket) => {
      if (!Number.isFinite(price)) {
        open();
        return;
      }
      const chosenSize = kitSizes.length ? kitSizes.map(s=>s.value).join(' / ') : sizeSelect?.value || '';
      if (allowedSizes?.length && !allowedSizes.includes(chosenSize)) {
        alert('Please choose an option for ' + title + ' before adding it to your basket.');
        (kitSizes.find(s=>!s.value) || sizeSelect)?.focus();
        return;
      }
      const existing = basket.find(item => item.id === id && (item.size || '') === chosenSize);
      if (existing) {
        if (existing.qty >= 5) {
          alert('You can order up to five of each item or size online. Contact Essex Moto for larger quantities.');
          return;
        }
        existing.qty += 1;
      } else {
        if (basket.length >= 20) {
          alert('The online basket can contain up to 20 different items. Please contact Essex Moto for a larger order.');
          return;
        }
        basket.push({id,name:title,price,qty:1,size:chosenSize});
      }
      save();
      if (showBasket) open();
      button.textContent = 'Added ✓';
      window.setTimeout(() => { button.textContent = 'Add to basket'; }, 1300);
    };
    button.addEventListener('click', () => addItem(false));
    buy.addEventListener('click', () => addItem(true));
    link.replaceWith(buy, document.createTextNode(' '), button);
  });

  panel.querySelector('#basket-lines').addEventListener('click', e => {
    const line = e.target.closest('[data-line-key]');
    if (!line) return;
    const item = basket.find(entry => basketItemKey(entry) === line.dataset.lineKey);
    if (!item) return;
    if (e.target.hasAttribute('data-remove')) basket = basket.filter(entry => basketItemKey(entry) !== basketItemKey(item));
    else if (e.target.hasAttribute('data-qty')) {
      const nextQty = item.qty + Number(e.target.dataset.qty);
      if (nextQty > 5) {
        alert('The maximum online quantity is five per item or size.');
        return;
      }
      item.qty = nextQty;
      if (item.qty < 1) basket = basket.filter(entry => basketItemKey(entry) !== basketItemKey(item));
    } else return;
    save();
  });

  panel.querySelector('#basket-enquiry-form').addEventListener('submit', async e => {
    e.preventDefault();
    if (!basket.length) return;
    const heldItem = basket.find(item => STOCK_HOLD_IDS.has(item.id));
    if (heldItem) {
      alert(heldItem.name + ' is not currently available for immediate online purchase. Please remove it from your basket and contact Essex Moto about availability.');
      open();
      return;
    }
    const missingSize = basket.find(item => SIZE_OPTIONS_BY_ID[item.id]?.length && !SIZE_OPTIONS_BY_ID[item.id].includes(item.size || ''));
    if (missingSize) {
      alert('Please remove and re-add ' + missingSize.name + ' and choose the required size before checkout.');
      open();
      return;
    }
    const form = new FormData(e.currentTarget);
    if (form.get('assembly') === 'yes') {
      alert('Pre-assembly/PDI has a model-specific supplier charge. Please contact Essex Moto on 07309 001841 for the exact quote before continuing to payment.');
      return;
    }
    const submit = e.currentTarget.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = 'Connecting to secure checkout…';
    try {
      const response = await fetch('https://essex-moto-checkout.onrender.com/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: basket.map(item => ({ id: item.id, qty: item.qty, size: item.size || '' })),
          customerName: form.get('name'),
          email: form.get('email'),
          postcode: form.get('postcode'),
          assemblyRequested: false
        })
      });
      const result = await response.json();
      if (!response.ok || !result.url) throw new Error(result.error || 'Secure checkout is not available yet.');
      window.location.href = result.url;
    } catch (error) {
      alert(error.message || 'Unable to start checkout. Please try again or contact Essex Moto.');
      submit.disabled = false;
      submit.textContent = 'Continue to secure checkout';
    }
  });
  render();
})();
