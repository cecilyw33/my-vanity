'use strict';
/* Ready-made palettes that fill in the form. Names and order come from shop pages and product photos.
   Colors were read from product photos (Wilderness and That's Taupe were adjusted by eye to match a reviewer's shade descriptions), so real pans may differ a little.
   A finish is only given where a shop or reviewer states it or the photo shows it clearly.
   Each shade: name, color, finish */
const READY = [
  { brand: 'Beauty Bay', product: 'Wilderness', shades: [
    ['Snow', '#ecd9b4', 'Matte'], ['Sky', '#1f9fc4', 'Matte'], ['Ray', '#cfc68c', 'Metallic'], ['Twilight', '#12309a', 'Matte'], ['Ocean', '#5f5a8c', 'Shimmer'],
    ['Forest', '#2a8a5c', 'Matte'], ['Breeze', '#4fd0a2', 'Metallic'], ['Mint', '#8fcf7c', 'Matte'], ['Moss', '#1f8f5a', 'Metallic'], ['Ivy', '#1f5438', 'Matte'],
    ['Lime', '#b4bf2c', 'Metallic'], ['Leaf', '#989a26', 'Matte'], ['Eucalyptus', '#5f6b22', 'Matte'], ['Marigold', '#e39a26', 'Matte'], ['Fossil', '#e6b184', 'Metallic'],
    ['Poppy', '#c8182f', 'Matte'], ['Raw', '#94203a', 'Matte'], ['Heat', '#b8343f', 'Shimmer'], ['Earth', '#85492b', 'Matte'], ['Sunrise', '#ea7a30', 'Matte']] },
  { brand: 'ColourPop', product: "That's Taupe", shades: [
    ['Boa', '#c79f8c', 'Matte'], ['Pebble Beach', '#a6745c', 'Matte'], ['Python', '#a07c6b', 'Matte'],
    ['Slated', '#c9ab98', 'Glitter'], ['Snake Eyes', '#b89a82', 'Metallic'], ['Cold Blooded', '#9a8073', 'Shimmer'],
    ['Rock Steady', '#83694f', 'Matte'], ['Constrictor', '#4d442f', 'Shimmer'], ['Bedrock', '#5e4033', 'Matte']] },
  { brand: 'Revolution', product: "Beetlejuice: It's Showtime", shades: [
    ['Say My Name', '#e0b499', 'Shimmer'], ['Three Times', '#322b3e', 'Shimmer'], ['Just Say It', '#5d2041', 'Matte'], ['Betelgeuse', '#b36490', 'Shimmer'],
    ['Recently Deceased', '#5e2e88', 'Matte'], ["It's Showtime", '#4d870e', 'Matte'], ['167 Times', '#966b97', 'Shimmer'], ['Here Lies', '#0a4e37', 'Shimmer'],
    ['Sandworm', '#8db55e', 'Shimmer'], ['Waiting Room', '#2b2829', 'Matte'], ["Dante's Inferno", '#ae8441', 'Shimmer'], ["D'ya Like It?", '#2a1b3a', 'Matte'],
    ['Have Some Laughs', '#a49097', 'Shimmer'], ['Day-O', '#efbbb8', 'Shimmer'], ['Make My Millennium', '#9d9226', 'Shimmer'], ['Juilliard', '#b1b592', 'Shimmer']] },
  { brand: 'Revolution', product: 'The Simpsons: Spooktacular', shades: [
    ['Stretch Dude', '#f16a3e'], ['Bad Dream House', '#eca16d'], ['Frogurt', '#f79b71'], ['Clone', '#7bb6d8'], ["Keepin' It Kodos", '#c6cf65'], ['Uncanny', '#f0eadf'],
    ['Hocus-Croakus', '#c3ca6b'], ['Colossal Donut', '#f3a8a4'], ['Trick or Treat', '#f15988'], ['The Grand Pumpkin', '#f16534', 'Matte'], ['The Shinning', '#ea934a'], ['Halloween', '#db2943'],
    ['Bearded Lady', '#0195d6'], ['Gremlin', '#7bced1'], ['Full Moon', '#f5c544'], ['Magic Spell', '#f3a7b2'], ['Happy Thoughts', '#f9a988'], ['Caramel Cod', '#faaa49'],
    ['Pet Cemetary', '#ddbeb0'], ['Nightmare Cafeteria', '#ef9f1c'], ['Eye of Newt', '#cc4427'], ['Ghoul', '#e9b788'], ['Super Fun Happy Slide', '#ebda77'], ['Broomstick', '#598238'],
    ['Raining Donuts', '#ee5e81', 'Shimmer'], ['Sorcery', '#d6509b'], ['Frinkenstein', '#f07269'], ['Possessed', '#c83645'], ['Black Magic', '#5d3d33'], ['Undead', '#e0bbb2']] }
];
