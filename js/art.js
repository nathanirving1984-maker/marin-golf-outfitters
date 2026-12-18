/* Product data and SVG art. Everything here is made up. */
(function () {
  var INK = '#12241C';
  var uid = 0;

  function ball(c1) {
    var id = 'bg' + (uid++);
    var dots = '';
    for (var row = 0, y = 26; y < 100; y += 8.2, row++) {
      for (var x = 22 + (row % 2 ? 4.5 : 0); x < 100; x += 9) {
        var dx = x - 60, dy = y - 60;
        if (Math.sqrt(dx * dx + dy * dy) < 34) dots += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.4"/>';
      }
    }
    return '<defs><radialGradient id="' + id + '" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c1 + '"/></radialGradient></defs>' +
      '<ellipse cx="60" cy="104" rx="26" ry="4.5" fill="' + INK + '" opacity=".14"/>' +
      '<circle cx="60" cy="58" r="40" fill="url(#' + id + ')"/>' +
      '<g fill="' + INK + '" opacity=".13">' + dots + '</g>' +
      '<circle cx="60" cy="58" r="40" fill="none" stroke="' + INK + '" stroke-opacity=".12"/>';
  }

  var ART = {
    driver: function (a, b) {
      return '<path d="M97 8L62 70" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M18 86C17 72 40 62 62 66c17 3 24 13 19 24-5 12-31 17-49 10-9-3-14-8-14-14z" fill="' + a + '"/>' +
        '<path d="M26 82c9-8 28-11 44-6" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M30 96c12 4 28 1 40-6" fill="none" stroke="' + b + '" stroke-width="4" stroke-linecap="round"/>';
    },
    irons: function (a, b) {
      var blade = function (dx, o) {
        return '<g transform="translate(' + dx + ' 0)" opacity="' + o + '">' +
          '<path d="M74 72L100 6" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M30 96l2-16q1-6 8-7l34-7q6-1 6 5l-2 13q-1 6-7 8l-33 8q-8 1-8-4z" fill="' + a + '"/>' +
          '<path d="M40 82l34-7M39 88l34-7M38 94l32-7" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>' +
          '<rect x="54" y="90" width="18" height="5" rx="2.5" fill="' + b + '" transform="rotate(-11 62 92)"/></g>';
      };
      return '<g transform="translate(6 6) scale(.9)">' + blade(-24, .38) + blade(-12, .62) + blade(0, 1) + '</g>';
    },
    wedge: function (a, b) {
      return '<path d="M98 6L74 60" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M22 90Q22 72 40 68l32-8q14-3 14 10Q86 90 62 98l-22 5Q22 106 22 90z" fill="' + a + '"/>' +
        '<path d="M34 80q16-8 40-12M32 88q22-8 46-12M34 96q20-6 38-14" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/>' +
        '<circle cx="74" cy="88" r="4.5" fill="' + b + '"/>';
    },
    putter: function (a, b) {
      return '<path d="M84 6L70 62" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
        '<rect x="22" y="62" width="78" height="26" rx="9" fill="' + a + '" transform="rotate(-5 60 75)"/>' +
        '<path d="M34 72l54-4" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>' +
        '<rect x="22" y="80" width="78" height="5" rx="2.5" fill="' + b + '" transform="rotate(-5 60 75)"/>' +
        '<circle cx="62" cy="68" r="2.6" fill="' + b + '"/>';
    },
    shoe: function (a, b) {
      return '<path d="M12 84c0-12 6-22 18-24l12-2c6-1 10-6 14-9 8-5 18-1 26 6 12 4 24 8 24 20v8z" fill="' + a + '"/>' +
        '<path d="M56 54l8 8M62 50l8 8M68 50l8 8" stroke="#fff" stroke-opacity=".8" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M12 84h96v6q0 6-6 6H18q-6 0-6-6z" fill="#fff"/><path d="M12 84h96" stroke="' + INK + '" stroke-opacity=".2"/>' +
        '<path d="M18 62c-4 4-6 10-6 18" fill="none" stroke="' + b + '" stroke-width="5" stroke-linecap="round"/>' +
        '<g fill="' + INK + '"><rect x="22" y="96" width="4" height="5" rx="1.5"/><rect x="40" y="96" width="4" height="5" rx="1.5"/><rect x="78" y="96" width="4" height="5" rx="1.5"/><rect x="94" y="96" width="4" height="5" rx="1.5"/></g>';
    },
    hat: function (a, b) {
      return '<path d="M30 70C28 42 38 26 60 26s32 16 30 44z" fill="' + a + '"/>' +
        '<path d="M10 72c0-8 22-8 50-8s50 0 50 8c0 12-26 18-50 18S10 84 10 72z" fill="' + b + '"/>' +
        '<path d="M30 62c18 4 42 4 60 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="60" cy="24" r="3" fill="' + b + '"/>';
    },
    glove: function (a, b) {
      return '<g fill="' + a + '">' +
        '<rect x="34" y="20" width="13" height="44" rx="6.5"/><rect x="48" y="14" width="13" height="50" rx="6.5"/><rect x="62" y="18" width="13" height="46" rx="6.5"/><rect x="76" y="28" width="12" height="38" rx="6"/>' +
        '<rect x="32" y="48" width="58" height="44" rx="14"/><rect x="14" y="56" width="14" height="38" rx="7" transform="rotate(-28 21 75)"/></g>' +
        '<rect x="34" y="88" width="54" height="16" rx="6" fill="' + b + '"/>' +
        '<rect x="44" y="92" width="16" height="8" rx="3" fill="#fff" opacity=".8"/>' +
        '<path d="M42 66h38" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 5"/>';
    },
    jacket: function (a, b) {
      return '<path d="M42 20L60 28l18-8 26 18-8 26-10-6v46H34V58l-10 6-8-26z" fill="' + a + '"/>' +
        '<path d="M42 20L60 28l18-8-8-6-10 6-10-6z" fill="' + b + '"/>' +
        '<path d="M60 28v78" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-dasharray="3 3"/>' +
        '<rect x="40" y="72" width="14" height="4" rx="2" fill="#fff" opacity=".5"/><rect x="66" y="72" width="14" height="4" rx="2" fill="#fff" opacity=".5"/>';
    },
    pants: function (a, b) {
      return '<path d="M34 14h52l6 94H66L60 52l-6 56H28z" fill="' + a + '"/>' +
        '<rect x="34" y="14" width="52" height="9" rx="3" fill="' + b + '"/>' +
        '<path d="M60 23v28" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>' +
        '<rect x="38" y="28" width="12" height="3" rx="1.5" fill="#fff" opacity=".4"/><rect x="70" y="28" width="12" height="3" rx="1.5" fill="#fff" opacity=".4"/>';
    },
    bag: function (a, b) {
      return '<path d="M48 36L46 18M62 36V10M76 36l2-18" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="46" cy="16" r="6.5" fill="' + INK + '"/><circle cx="62" cy="9" r="6.5" fill="' + b + '"/><circle cx="78" cy="16" r="6.5" fill="' + INK + '"/>' +
        '<path d="M50 108l-12 8M70 108l12 8" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
        '<rect x="38" y="32" width="44" height="78" rx="16" fill="' + a + '"/>' +
        '<rect x="34" y="28" width="52" height="13" rx="6.5" fill="' + b + '"/>' +
        '<rect x="45" y="62" width="30" height="32" rx="9" fill="#fff" opacity=".22"/>' +
        '<path d="M38 48c-10 4-12 30-6 44" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
    },
    ball: function (a) { return ball(a); }
  };

  function art(type, c, size) {
    var fn = ART[type] || ART.ball;
    return '<svg viewBox="0 0 120 120" role="img" aria-hidden="true" focusable="false"' + (size ? ' width="' + size + '" height="' + size + '"' : '') + '>' + fn(c[0], c[1]) + '</svg>';
  }

  var G = '#1D4A38', CO = '#EE6A4B', SKY = '#63AEDD', MAR = '#E6A92F', FOG = '#9DB3A6', NAVY = '#23405A', SAND = '#D9CDB4';
  var handOpt = { label: 'Hand', values: ['Right', 'Left'] };
  var sizeOpt = { label: 'Size', values: ['S', 'M', 'L', 'XL'] };

  var PRODUCTS = [
    { id: 'drv-tam', cat: 'clubs', type: 'Driver', name: 'Tamalpais Driver', spec: '10.5° · adjustable', price: 389, art: 'driver', c: [G, CO], opt: handOpt,
      desc: 'A low-spin head tuned for fairways that run firm in August. Rear weight port, 10.5° loft, adjustable by two degrees either way.' },
    { id: 'drv-fai', cat: 'clubs', type: 'Driver', name: 'Fairfax Draw Driver', spec: '12° · draw bias', price: 349, art: 'driver', c: [NAVY, MAR], opt: handOpt,
      desc: 'Heel-weighted to keep the ball from leaking right. A forgiving face for anyone who has ever hit one into the eucalyptus.' },
    { id: 'irn-mui', cat: 'clubs', type: 'Irons', name: 'Muir Forged Irons', spec: '7-piece set · 5 to PW', price: 749, art: 'irons', c: [FOG, G], opt: handOpt,
      desc: 'Soft carbon-steel blades with a thin topline. Seven irons, one steady feel from the 5 down to the pitching wedge.' },
    { id: 'wdg-bol', cat: 'clubs', type: 'Wedge', name: 'Bolinas Wedge 56°', spec: 'Sand wedge · 10° bounce', price: 119, art: 'wedge', c: [SAND, CO], opt: handOpt,
      desc: 'Wide sole and 10° of bounce for damp sand and tight lies. Deep grooves bite on short shots.' },
    { id: 'wdg-sau', cat: 'clubs', type: 'Wedge', name: 'Sausalito Wedge 60°', spec: 'Lob wedge · 8° bounce', price: 119, art: 'wedge', c: [G, MAR], opt: handOpt,
      desc: 'Lots of loft for flop shots over bunkers. Open the face and trust it.' },
    { id: 'put-sti', cat: 'clubs', type: 'Putter', name: 'Stinson Mallet Putter', spec: '34 in · face-balanced', price: 179, art: 'putter', c: [NAVY, CO], opt: handOpt,
      desc: 'A mallet head with a bold sight line. Face-balanced, so it stays square on short putts when your hands are cold.' },

    { id: 'bal-dip', cat: 'balls', type: 'Balls', name: 'Dipsea Tour', spec: '12 balls · urethane cover', price: 54, art: 'ball', c: ['#F7F8F4', G], opt: { label: 'Pack', values: ['Dozen', 'Half dozen'] },
      desc: 'Three layers and a urethane cover. Spins on wedges, flies low into the wind.' },
    { id: 'bal-sof', cat: 'balls', type: 'Balls', name: 'Dipsea Soft', spec: '12 balls · low compression', price: 44, art: 'ball', c: ['#EEF2EE', CO], opt: { label: 'Pack', values: ['Dozen', 'Half dozen'] },
      desc: 'Low compression for swing speeds under 95 mph. Feels soft off the putter, too.' },
    { id: 'bal-hea', cat: 'balls', type: 'Balls', name: 'Headlands Optic Yellow', spec: '12 balls · high visibility', price: 44, art: 'ball', c: ['#F3E04C', G], opt: { label: 'Pack', values: ['Dozen', 'Half dozen'] },
      desc: 'Easy to spot against fog and late-afternoon shadows. Same core as the Soft.' },
    { id: 'bal-sun', cat: 'balls', type: 'Balls', name: 'Sunset Coral Matte', spec: '12 balls · matte finish', price: 48, art: 'ball', c: ['#F58B6F', '#12241C'], opt: { label: 'Pack', values: ['Dozen', 'Half dozen'] },
      desc: 'A matte coral finish that cuts glare. Hard to lose in short rough.' },

    { id: 'shoe-rid', cat: 'gear', type: 'Shoes', name: 'Ridgeline Spikeless', spec: 'Waterproof · wide toe box', price: 139, art: 'shoe', c: [G, CO], opt: { label: 'Size', values: ['8', '9', '10', '11', '12'] },
      desc: 'Grippy rubber outsole for wet mornings, no spikes to click across the parking lot.' },
    { id: 'hat-fog', cat: 'gear', type: 'Hats', name: 'Fog Bucket Hat', spec: 'UPF 50 · packable', price: 34, art: 'hat', c: [FOG, G], opt: { label: 'Size', values: ['S/M', 'L/XL'] },
      desc: 'A wide brim for the afternoon, and it folds flat into a jacket pocket.' },
    { id: 'glv-cab', cat: 'gear', type: 'Gloves', name: 'Cabretta Glove', spec: 'Soft leather · left hand', price: 24, art: 'glove', c: ['#F1F3EF', CO], opt: sizeOpt,
      desc: 'Thin leather with a snug wrist closure. Gets better after a couple of rounds.' },
    { id: 'jkt-shl', cat: 'gear', type: 'Jackets', name: 'Headlands Shell Jacket', spec: 'Wind and rain · half zip', price: 159, art: 'jacket', c: [NAVY, MAR], opt: sizeOpt,
      desc: 'Blocks the 10 a.m. wind off the bay and packs into its own pocket. Cut with room for a full swing.' },
    { id: 'pnt-fwy', cat: 'gear', type: 'Pants', name: 'Fairway Tapered Pant', spec: '4-way stretch', price: 98, art: 'pants', c: [SAND, G], opt: { label: 'Waist', values: ['30', '32', '34', '36'] },
      desc: 'Stretch fabric with a tapered leg that stays out of your way. Dries fast after a damp tee box.' },
    { id: 'bag-sta', cat: 'gear', type: 'Bags', name: 'Ridge Stand Bag', spec: '14-way top · 4 lb', price: 229, art: 'bag', c: [G, CO], opt: { label: 'Color', values: ['Green', 'Navy'] },
      desc: 'Light enough to carry nine on a Tuesday. Fourteen dividers, a rain hood and a cooler pocket.' }
  ];

  var CATS = {
    clubs: { label: 'Clubs', accent: '#EE6A4B' },
    balls: { label: 'Balls', accent: '#63AEDD' },
    gear: { label: 'Gear', accent: '#E6A92F' }
  };

  window.MGO = window.MGO || {};
  window.MGO.art = art;
  window.MGO.PRODUCTS = PRODUCTS;
  window.MGO.CATS = CATS;
})();
