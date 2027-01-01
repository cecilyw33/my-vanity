'use strict';
/* Ready-made palettes that fill in the form. Names and order come from shop pages and product photos.
   Colors were read from product photos (Wilderness and That's Taupe were adjusted by eye to match a reviewer's shade descriptions), so real pans may differ a little.
   A finish is only given where a shop or reviewer states it or the photo shows it clearly.
   Shifts are only given where the maker, a reviewer or a swatch photo shows them. Summer Grass has no shade names, so its pans go by their main color.
   Each palette is eyeshadow unless it has a cat; also lists the other kinds in it.
   Each shade: name, color, finish, color shift, kind if it differs from the palette */
const READY = [
  { brand: 'Beauty Bay', product: 'Wilderness', shades: [
    ['Snow', '#ecd9b4', 'Matte'], ['Sky', '#1f9fc4', 'Matte'], ['Ray', '#cfc68c', 'Metallic'], ['Twilight', '#12309a', 'Matte'], ['Ocean', '#5f5a8c', 'Shimmer'],
    ['Forest', '#2a8a5c', 'Matte'], ['Breeze', '#4fd0a2', 'Metallic'], ['Mint', '#8fcf7c', 'Matte'], ['Moss', '#1f8f5a', 'Metallic'], ['Ivy', '#1f5438', 'Matte'],
    ['Lime', '#b4bf2c', 'Metallic'], ['Leaf', '#989a26', 'Matte'], ['Eucalyptus', '#5f6b22', 'Matte'], ['Marigold', '#e39a26', 'Matte'], ['Fossil', '#e6b184', 'Metallic'],
    ['Poppy', '#c8182f', 'Matte'], ['Raw', '#94203a', 'Matte'], ['Heat', '#b8343f', 'Shimmer'], ['Earth', '#85492b', 'Matte'], ['Sunrise', '#ea7a30', 'Matte']] },
  { brand: 'ColourPop', product: "That's Taupe", shades: [
    ['Boa', '#c79f8c', 'Matte'], ['Pebble Beach', '#d9c4a3', 'Matte'], ['Python', '#a07c6b', 'Matte'],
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
    ['Raining Donuts', '#ee5e81', 'Shimmer'], ['Sorcery', '#d6509b'], ['Frinkenstein', '#f07269'], ['Possessed', '#c83645'], ['Black Magic', '#5d3d33'], ['Undead', '#e0bbb2']] },
  { brand: 'Glamlite', product: 'Dirty Martini', shades: [
    ['Dirty Martini', '#b9bd78', 'Matte'], ['On the Rocks', '#9dbdb4', 'Shimmer'], ['Just a Splash', '#e6ab86', 'Shimmer'], ['Chilled', '#b86a72', 'Shimmer'], ['High Class', '#b58a55', 'Shimmer'],
    ['Gin', '#2fb8ac', 'Shimmer'], ['Classic', '#6bb5ab', 'Matte'], ['Vodkatini', '#c3bd58', 'Metallic'], ['Green Olive', '#9fc31a', 'Matte'], ['Crisp', '#9c9793', 'Shimmer'],
    ['Mix It Up', '#0e4a5e', 'Matte'], ['Garnish', '#5f8a45', 'Matte'], ['Extra Dirty', '#5f453f', 'Matte'], ['Olive Lover', '#a59a78', 'Shimmer'], ['Dry Vermouth', '#55533a', 'Matte']] },
  { brand: 'Glamlite', product: 'Wine', shades: [
    ['Aroma', '#6a5cb0', 'Matte'], ['Napa', '#7d5fa6', 'Duochrome', 'Plum to blue'], ['Malbec', '#6a2d9c', 'Matte'], ['Fine Taste', '#b9b4e4', 'Matte'], ['Sparkling', '#b8659f', 'Shimmer'],
    ['Earthy', '#cf9bd4', 'Matte'], ['Pinot Noir', '#ab3a8c', 'Matte'], ['Concord Grape', '#6b2f9e', 'Shimmer'], ['Magnum', '#7566cc', 'Matte'], ['Cabernet Sauvignon', '#2c4cc0', 'Matte'],
    ['Chardonnay', '#b08a5a', 'Shimmer'], ['Fruity', '#4a62a8', 'Shimmer'], ['Pour It Up!', '#9a3cc4', 'Matte'], ['Merlot', '#7a1a30', 'Matte'], ['Vintage', '#251d5c', 'Matte']] },
  { brand: 'Glamlite', product: 'ICEE Cherry', shades: [
    ['White Cherry', '#dcc0bf', 'Shimmer'], ['Cool Taste', '#e8474c', 'Matte'], ['Colorful Tongue', '#d8402c', 'Shimmer'], ['Epic', '#e23a6c', 'Matte'],
    ['Fruity', '#d9361f', 'Shimmer'], ['Flavorific', '#d9223a', 'Matte'], ['Wild Cherry', '#dc1c22', 'Matte'], ['Smile', '#c01840', 'Matte'],
    ['Funtastic', '#cf2468', 'Shimmer'], ['Treat', '#ad1226', 'Matte'], ['Frosted Cherry', '#8e1a26', 'Metallic'], ['Sweet', '#6e0f28', 'Matte']] },
  { brand: 'Glamlite', product: 'Betty Boop: Boop-Oop-A-Doop', shades: [
    ['Pudgy', '#d0c6c6', 'Shimmer'], ['Boop Love', '#c05a68', 'Matte'], ['Ooh La-La', '#b5a6de', 'Shimmer'], ['Icon', '#c765a6', 'Matte'], ['Xo Xo', '#a86a7e', 'Shimmer'],
    ['Classy Chic', '#dc9a8f', 'Shimmer'], ['Power & Pearls', '#6d5a6e', 'Shimmer'], ["I'm a Boop", '#cc1a26', 'Matte'], ['Lucky Goyal', '#b3203f', 'Shimmer'], ['Boop Oop a Doop', '#7d0a4a', 'Matte'],
    ['Wink & Giggle', '#7b4c48', 'Matte'], ['Irresistible', '#8c2a2a', 'Matte'], ['Major Sass', '#de1f3c', 'Shimmer'], ["She's a Star", '#9a0f28', 'Matte'], ['Little Black Dress', '#1e1b1f', 'Matte']] },
  { brand: 'Glamlite', product: 'Twilight: Team Edward', shades: [
    ['Vegetarian', '#7fa3ac', 'Duochrome', 'Teal to blue'], ['Lion', '#c9a0d2', 'Matte'], ['Century', '#c3c6c2', 'Duochrome', 'Lilac silver to green'], ['Thirst', '#b3b1c4', 'Matte'], ['Vows', '#7f949c', 'Shimmer'],
    ['Honeymoon', '#1f5a78', 'Duochrome', 'Blue-green to violet'], ['Renesmee', '#5a50a8', 'Duochrome', 'Blue to violet'], ['Edward', '#b8323f', 'Shimmer'], ['Sparkle', '#2a5a58', 'Duochrome', 'Green to violet'], ['Diamond', '#cfcbd6', 'Shimmer'],
    ['Gifted', '#1f3f55', 'Matte'], ['Mind Reader', '#35283a', 'Matte'], ['Volturi', '#7a1620', 'Matte'], ['Bite', '#3a4454', 'Matte'], ['Forks', '#15171b', 'Matte']] },
  { brand: 'BH Cosmetics', product: 'Sweet Shoppe: Pistachio', shades: [
    ['Sweet Life', '#a3a66c', 'Shimmer'], ['Dessert', '#a4cca2', 'Shimmer'], ['Treat', '#3fa57f', 'Shimmer'], ['Crunch', '#1f6b4c', 'Shimmer'],
    ['Soft Serve', '#a9d164', 'Matte'], ['Guilty Pleasure', '#55c477', 'Matte'], ['Nutty', '#64a02a', 'Matte'], ['Cone or Cup', '#2c474c', 'Matte']] },
  { brand: 'BH Cosmetics', product: 'Sweet Shoppe: Cherry On Top', shades: [
    ['Sweet', '#e5819a', 'Shimmer'], ['Juicy', '#eb6b6c', 'Shimmer'], ['Maraschino', '#ed2f80', 'Shimmer'], ['Black Cherry', '#a92a28', 'Shimmer'],
    ['Sundae', '#f38989', 'Matte'], ['Wild Cherry', '#f03a40', 'Matte'], ['Tart', '#dd2f2b', 'Matte'], ['Sprinkles', '#842a30', 'Matte']] },
  { brand: 'BH Cosmetics', product: 'Sweet Shoppe: Cotton Candy', shades: [
    ['Fluff', '#a96fae', 'Duochrome'], ['Sugar', '#8f8ab4', 'Duochrome'], ['Swirl', '#9d2f72', 'Duochrome'], ['Twirl', '#e2518f', 'Duochrome'],
    ['Confection', '#cf82cf', 'Matte'], ['Sugar Plum', '#7a68cf', 'Matte'], ["Light 'n Airy", '#b01fa4', 'Matte'], ['Carnival', '#ea4a78', 'Matte']] },
  { brand: 'BH Cosmetics', product: 'Sweet Shoppe: Sugar Cone', shades: [
    ['Cookie Dough', '#ceaa82', 'Shimmer'], ['Dipped', '#ba8657', 'Shimmer'], ['Cinnamon', '#b17b4c', 'Shimmer'], ['Fudge', '#8a6442', 'Shimmer'],
    ['Sugar Rush', '#d7a276', 'Matte'], ['Delicious', '#b87b40', 'Matte'], ['Toasted', '#b0733c', 'Matte'], ['Homemade', '#6f3c2a', 'Matte']] },
  { brand: 'NOIRICORN', product: 'Blightmoon', shades: [
    ['Soot', '#1b1b1e', 'Matte'], ['Gilded', '#d3cfae', 'Duochrome', 'Purple, gold, green and red'], ['Lumen', '#f4f266', 'Matte'], ['Bilethorn', '#dfe52e', 'Matte'], ['Chimeweed', '#c2e66a', 'Shimmer'],
    ['Gravelight', '#b09890', 'Matte'], ['Obscura', '#6d5f86', 'Duochrome', 'Purple to green'], ['Blood Stone', '#bf4e4f', 'Matte'], ['Ruby Flame', '#b3161f', 'Shimmer'], ['Wraithwood', '#4a5654', 'Matte']] },
  { brand: 'NOIRICORN', product: 'Sanctum Bloom', shades: [
    ['Frostlight', '#7fa6c4', 'Shimmer'], ['Raven', '#282826', 'Matte'], ['Prismveil', '#cf4a9c', 'Duochrome', 'Magenta to icy blue'], ['Nightglass', '#1f6078', 'Duochrome', 'Blue to green'], ['Confession', '#451a22', 'Matte'],
    ['Ash', '#7e6c62', 'Matte'], ['Seraph', '#9a9a9e', 'Shimmer'], ['Holy Water', '#0bb6cc', 'Matte'], ['Heresy', '#4a2b5c', 'Matte'], ['Wisteria', '#6a4a8c', 'Shimmer']] },
  { brand: 'NOIRICORN', product: 'Void Echo', shades: [
    ['Supernova', '#b8503f', 'Shimmer'], ['Toxic Mist', '#a6cda6', 'Matte'], ['Wormhole', '#93b886', 'Duochrome', 'Green to pink'], ['Nebula Wraith', '#6a465e', 'Matte'], ['Cosmic Shard', '#7a4038', 'Shimmer'],
    ['Dust Bowl', '#d6b670', 'Matte'], ['Aurora', '#7d62a6', 'Duochrome', 'Purple to gold'], ['Rusted Ship', '#b05235', 'Matte'], ['Void Verdure', '#6f7f35', 'Shimmer'], ['Event Horizon', '#7a5038', 'Matte']] },
  { brand: 'Ensley Reign', product: 'Strawberry Moon', shades: [
    ['Tranquility', '#8ad6ae', 'Matte'], ['Lithia', '#3f8f8b', 'Multichrome', 'Teal to blue, violet and pink'], ['Oasis', '#1fa58d', 'Matte'], ['Lagoon', '#04607a', 'Matte'], ['Pool Party', '#a9b2d6', 'Multichrome', 'Icy blue to aqua, violet and pink'], ['Zinnia', '#a3178c', 'Matte'], ['Summer Solstice', '#5f0a58', 'Matte'],
    ['Poppy', '#e0d47c', 'Matte'], ['Marigold', '#d08a0c', 'Matte'], ['Sun-Kissed', '#eda168', 'Multichrome', 'Peach to yellow, gold and chartreuse'], ['Strawberry Moon', '#d63c60', 'Matte'], ['Radiant', '#f5146a', 'Matte'], ['Nectar', '#dc3a30', 'Metallic'], ['Tropical Hibiscus', '#bd1478', 'Matte'],
    ['Barefoot', '#b87a50', 'Matte'], ['Golden Glow', '#cc8a40', 'Multichrome', 'Antique gold to orange, yellow and chartreuse'], ['Bronzed Goddess', '#653722', 'Matte'], ['Peruvian Lily', '#a85c14', 'Duochrome', 'Copper to antique gold'], ['Rose Moon', '#833a42', 'Matte'], ['Lunar Glow', '#b8a6b4', 'Multichrome', 'Icy aqua to lavender, pink, peach and gold'], ['Velvet Dune', '#371513', 'Matte']] },
  { brand: 'Ensley Reign', product: 'Nevermore', shades: [
    ['Bitter Lace', '#c4aebf', 'Duochrome', 'Silver to pale aqua'], ['Toxic Love', '#c496ae', 'Matte'], ['Dagger', '#7c2440', 'Multichrome', 'Burgundy to copper and antique gold'], ['Lost Letters', '#661030', 'Matte'], ['Lovelorn', '#8a86bc', 'Multichrome', 'Aqua blue to orange, pink, gold and green'], ['Love Bombing', '#4a1828', 'Matte'],
    ['Sorrowful', '#85486a', 'Matte'], ['Brokenhearted', '#5c3044', 'Glitter'], ['Desperation', '#d9a48e', 'Matte'], ['Cruel Intentions', '#c4aa92', 'Metallic'], ['Faded Love', '#572434', 'Matte'], ['Dark Romance', '#2b1d1e', 'Matte']] },
  { brand: 'Girlcult', product: 'Summer Grass', shades: [
    ['Mint green', '#bcdacb', 'Multichrome', 'Mint to lake green, azure and rose purple'], ['Lemon yellow', '#b6c23c', 'Multichrome', 'Lemon to olive yellow and lake green'], ['Stone green', '#7f9c8c', 'Multichrome', 'Stone green to water blue and lake purple'], ['Emerald green', '#1f5a3c', 'Multichrome', 'Emerald to malachite green and blue purple']] },
  { brand: 'rom&nd', product: 'Better Than Palette 00 Light & Glitter Garden', shades: [
    ['Dew Drop', '#e2e6ee', 'Glitter'], ['Twinkle Pink', '#e8ccd0', 'Shimmer'], ['Fairy Glitter', '#dfa6b6', 'Glitter'], ['Shining Rose', '#d9938f', 'Glitter'], ['Purple Fantasy', '#b592c0', 'Glitter'],
    ['Champagne Flow', '#e0c2a8', 'Shimmer'], ['Glory Ivory', '#d9bda6', 'Glitter'], ['Goldish Tear', '#d2a57c', 'Shimmer'], ['Rainbow Bubble', '#a37f84', 'Glitter'], ['Sparkling Red', '#c17a62', 'Glitter']] },
  { brand: 'Revolution', product: 'The Simpsons: Raven Bart', shades: [
    ['The Raven', '#1f1f21', 'Matte'], ["Monkey's Paw", '#a85a4c', 'Matte'], ['Hell Toupée', '#7c3340', 'Matte'], ['Nevermore', '#e6e0d2', 'Shimmer'],
    ['Eel Pie', '#515c68', 'Shimmer'], ['Unearthly', '#6b3c24', 'Matte'], ['Zombie', '#a67c66', 'Shimmer'], ['Gravestone', '#363539', 'Shimmer']] },
  { brand: 'Revolution', product: 'The Simpsons: Alien Maggie', shades: [
    ['Candle in the Wound', '#c04a18', 'Matte'], ['Seance', '#543842', 'Matte'], ['Space Alien', '#38705c', 'Shimmer'], ['Rigel VII', '#efdccb', 'Shimmer'],
    ['Graveyard', '#77381f', 'Matte'], ['Head Vampire', '#b0364c', 'Shimmer'], ['Crypt Keeper', '#dc9c70', 'Shimmer'], ['Paranormal', '#b9873a', 'Shimmer']] },
  { brand: 'Revolution', product: 'The Simpsons: Witch Lisa Highlighter Palette', cat: 'highlighter', shades: [
    ['Haunted House', '#dccfc2', 'Shimmer'], ['Ghost Story', '#dbaa70', 'Shimmer']] },
  { brand: 'Revolution', product: 'The Simpsons: Spooktacular Face Palette', cat: 'blush', also: ['bronzer', 'highlighter'], shades: [
    ['Evil Twin', '#b0693f', 'Matte', '', 'bronzer'], ['Brains', '#e8808a', 'Matte'], ['Cursed', '#efe0cf', 'Shimmer', '', 'highlighter']] },
  { brand: 'Anastasia Beverly Hills', product: 'Modern Renaissance', shades: [
    ['Tempera', '#ecc9b4', 'Matte'], ['Golden Ochre', '#c89a5e', 'Matte'], ['Vermeer', '#e3b9a8', 'Metallic'], ['Buon Fresco', '#a87c7c', 'Matte'], ['Antique Bronze', '#84503f', 'Satin'], ['Love Letter', '#a31f4c', 'Matte'], ['Cyprus Umber', '#4c2c24', 'Matte'],
    ['Raw Sienna', '#b0713a', 'Matte'], ['Burnt Orange', '#bb6636', 'Matte'], ['Primavera', '#dcb083', 'Metallic'], ['Red Ochre', '#8c2f28', 'Matte'], ['Venetian Red', '#96203a', 'Matte'], ['Warm Taupe', '#8f6a50', 'Matte'], ['Realgar', '#b8432a', 'Matte']] },
  { brand: 'BH Cosmetics', product: 'Poison Shock: Ghost Pepper', shades: [
    ['Smoke Signal', '#e8b0a0', 'Matte'], ['Supa Hot', '#f873bd', 'Matte'], ['Boiling Point', '#96272c', 'Matte'],
    ['Flame Thrower', '#e2d3d0', 'Shimmer'], ['Blistered', '#e892ab', 'Shimmer'], ['Burning Up', '#cc2ea4', 'Shimmer'],
    ['Extra Spicy', '#e8505a', 'Shimmer'], ['Level 10', '#c0605e', 'Shimmer'], ['Caliente', '#7c343c', 'Shimmer']] },
  { brand: 'BH Cosmetics', product: 'Poison Shock: Absinthe', shades: [
    ['Trippy', '#a2dc5c', 'Matte'], ['Unleashed Spirit', '#74bf98', 'Matte'], ['Blackout', '#2a6146', 'Matte'],
    ['Anotha Sip', '#9cdcbe', 'Shimmer'], ['The Goblin', '#86ae84', 'Shimmer'], ['Urban Legend', '#5c8468', 'Shimmer'],
    ['Green Fairy', '#a9ae74', 'Shimmer'], ['Elixir', '#8cc048', 'Shimmer'], ['Lucid Visions', '#357f86', 'Shimmer']] },
  { brand: 'BH Cosmetics', product: 'Poison Shock: Nightshade', shades: [
    ['Deadly Flower', '#e6b8c6', 'Matte'], ['Shady', '#a95ca8', 'Matte'], ['Cast a Spell', '#5a2590', 'Matte'],
    ['Take a Bite', '#c09aac', 'Shimmer'], ["Devil's Berries", '#94348c', 'Shimmer'], ['Bloom of Death', '#7a55c4', 'Shimmer'],
    ['Potent', '#a9a0b8', 'Shimmer'], ['Belladonna', '#5a52bc', 'Shimmer'], ['Bloody Bouquet', '#86308a', 'Shimmer']] },
  { brand: 'wet n wild', product: "Reese's Bronzer and Glow Duo (Gold)", cat: 'bronzer', also: ['highlighter'], shades: [
    ['Bronzer', '#80553c', 'Matte'], ['Gold', '#eed8ae', 'Shimmer', '', 'highlighter']] },
  { brand: 'OFRA', product: 'Mini Mix: Charm Your Cheeks', cat: 'blush', shades: [
    ['Pink Satin', '#e0849c', 'Matte'], ['Mai Tai', '#fd8a66', 'Matte'], ['Candy Apple', '#d25a6a', 'Matte'],
    ['Coral Crush', '#cb5c64', 'Matte'], ['Fire Orange', '#c92f30', 'Matte'], ['Rendezvous', '#ae5630', 'Matte']] },
  { brand: 'BH Cosmetics', product: 'Smitten in Switzerland', shades: [
    ['Snowcap', '#e8d8b8', 'Matte'], ['Montreux', '#ecbd90', 'Matte'], ['Fondue', '#eeaa88', 'Matte'], ['Slope', '#5f5c48', 'Matte'],
    ['Lucerne', '#b57c7c', 'Matte'], ['Yodel', '#87304f', 'Matte'], ['Zürich', '#a8566a', 'Shimmer'], ['Geneva', '#bb8850', 'Shimmer'],
    ['Alps', '#b08c7c', 'Shimmer'], ['Brisk', '#40467a', 'Shimmer'], ['Mount Rigi', '#8a8c22', 'Shimmer'], ['Glacier Express', '#837a7c', 'Shimmer'],
    ['Matterhorn', '#f0921e', 'Matte'], ['Chocolate', '#4c3a32', 'Matte'], ['Mountain', '#5f7338', 'Matte'], ['Nightfall', '#2a2828', 'Matte']] },
  { brand: 'BH Cosmetics', product: '1991 by Alycia Marie', shades: [
    ['Pixie', '#eeeee2', 'Duochrome', 'White to gold'], ['Lullaby', '#f0a0b8', 'Duochrome', 'Pink to peachy gold'], ['Legend', '#a03c58', 'Duochrome', 'Pinkish red to copper'], ['Ritual', '#66716e', 'Duochrome', 'Red-brown to green'],
    ['Illusion', '#a898dc', 'Duochrome', 'Lilac to light blue'], ['Spooky', '#8a70b4', 'Duochrome', 'Gray-blue to pink'], ['Alchemist', '#6e3088', 'Duochrome', 'Dark aubergine to lilac'],
    ['Afterlife', '#ecd6b8', 'Matte'], ['Echoes', '#c88a4c', 'Matte'], ['Karma', '#d6a030', 'Matte'], ['Bad Liar', '#7c4838', 'Matte'],
    ['Lovesick', '#b8606c', 'Matte'], ['Soft Spot', '#cc9a94', 'Matte'], ['Safe Word', '#96695f', 'Matte']] },
  { brand: 'Fenty Beauty', product: "Killawatt Foil Duo: Sand Castle / Mint'd Mojito", cat: 'highlighter', shades: [
    ['Sand Castle', '#b48a70', 'Metallic'], ["Mint'd Mojito", '#b9dcdc', 'Metallic']] },
  { brand: 'Anastasia Beverly Hills', product: 'Norvina', shades: [
    ['Dreamer', '#c9a193', 'Metallic'], ['Summer', '#b5803f', 'Metallic'], ['Wild Child', '#d0688c', 'Duochrome', 'Frosty pink to magenta'], ['Rose Gold', '#a65a52', 'Metallic'],
    ['Celestial', '#8f51a8', 'Duochrome', 'Plum to violet'], ['Dazzling', '#b07a68', 'Duochrome', 'Cool bronze to violet'], ['Drama', '#4c2440', 'Duochrome', 'Aubergine to cool bronze'],
    ['Base', '#e0b899', 'Matte'], ['Soul', '#6a65a0', 'Matte'], ['Incense', '#a86f48', 'Matte'], ['Love', '#cc6872', 'Matte'], ['Volatile', '#80544e', 'Matte'],
    ['Eccentric', '#bd6426', 'Matte'], ['Passion', '#90383f', 'Matte']] },
  { brand: 'Revolution', product: 'Corpse Bride: Grave Misunderstanding', shades: [
    ['Bonejangles', '#ead9c4', 'Matte'], ['Mrs. Plum', '#cf7f86', 'Shimmer'], ['Alfred', '#ee8a93', 'Matte'], ['Head Waiter', '#e6bd6b', 'Shimmer'], ['Bonesapart', '#e8827a', 'Matte'],
    ['Wellington', '#9c5a31', 'Matte'], ['Black Widow', '#9c3a35', 'Matte'], ['Scissorhead', '#b99385', 'Shimmer'], ['Maggot', '#eeab4c', 'Matte']] },
  { brand: 'Urban Decay', product: 'On the Run: Shortcut', shades: [
    ['Sin', '#c9a294', 'Shimmer'], ['Laced', '#bb8880', 'Matte'], ['Shortcut', '#b8606a', 'Matte'], ['Afterhours', '#3f343b', 'Satin'],
    ['Back Alley', '#6b3a20', 'Matte'], ['Rendezvous', '#702c40', 'Matte'], ['Gash', '#842a45', 'Metallic'], ['Zone', '#c44a50', 'Metallic']] },
  // The names come from a seller's listing, matched to the pans in order.
  { brand: 'Beauty Creations', product: 'Corpse Bride: According To Plan (cream contour)', cat: 'bronzer', formula: 'Cream', shades: [
    ['Freedom', '#fbfaf9', 'Matte'], ['Marriage', '#eebb84', 'Matte'], ['Redemption', '#cda284', 'Matte'],
    ['Heartbreak', '#c48c5c', 'Matte'], ['Betrayal', '#8a5736', 'Matte'], ['Arrival', '#6b4335', 'Matte']] },
  // Eight split pans, so each half is its own color. Finishes are not stated anywhere.
  { brand: 'Glisten Cosmetics', product: 'The Clay Drop: Cow Palette', cat: 'eyeliner', shades: [
    ['Jude: royal blue', '#2448c8'], ['Jude: light blue', '#5f90e6'], ['Nellie: mint green', '#98ec94'], ['Nellie: strawberry pink', '#f59cc4'],
    ['Daphne: orange', '#f8702a'], ['Daphne: lilac', '#b58ce0'], ['Olive: aqua', '#5cd6cc'], ['Olive: lime', '#a4ea58'],
    ['Ziggy: dark red', '#8a1e28'], ['Ziggy: sky blue', '#8cc6ee'], ['Charlie: brown', '#9a6230'], ['Charlie: white', '#f0ece6'],
    ['Pippa: black', '#1c1c20'], ['Pippa: white', '#eceef0'], ['Billie: magenta', '#c836b4'], ['Billie: yellow', '#e4f45c']] },
  // The box numbers the shades and gives no names, so the color words are ours.
  { brand: "Juvia's Place", product: 'The Coffee Shop', shades: [
    ['1: brick', '#8d4030'], ['2: mauve taupe', '#7a6163', 'Shimmer'], ['3: auburn', '#7c3018', 'Matte'], ['4: cream', '#e0c8a8', 'Matte'],
    ['5: copper', '#b8664a', 'Shimmer'], ['6: burnt orange', '#91481d', 'Matte'], ['7: plum black', '#35252a', 'Matte'], ['8: champagne taupe', '#a68d82', 'Shimmer'],
    ['9: cool brown', '#56433a', 'Matte'], ['10: espresso', '#3a2220', 'Matte'], ['11: rosy brown', '#6e5350', 'Shimmer'], ['12: tan', '#a5783f', 'Matte'],
    ['13: bronze', '#9a6c45', 'Shimmer'], ['14: red brown', '#52261c', 'Matte'], ['15: soft black', '#3c302e', 'Shimmer'], ['16: taupe', '#82695e', 'Shimmer']] },
  { brand: "Oden's Eye", product: 'Hela', shades: [
    ['Rebirth', '#f8de96', 'Matte'], ['Fluorescence', '#d0d268', 'Shimmer'], ['Underworld', '#e6c04e', 'Matte'], ['Decay', '#6f584b', 'Matte'],
    ['Golden Bridge', '#aa9a3e', 'Shimmer'], ['Moss', '#ada556', 'Matte'], ['Venom', '#74b264', 'Shimmer'], ['Ouroboros', '#2a4d49', 'Matte'],
    ['Wolf', '#b8804a', 'Matte'], ['Hela', '#fc8eae', 'Matte'], ['Hellfire', '#eab0a2', 'Shimmer'], ['Goddess', '#da327f', 'Matte'],
    ['Double-side', '#e2c8ca', 'Multichrome', 'Golden green to pink'], ['River', '#b0a2ab', 'Shimmer'], ['Soot', '#42293a', 'Matte'], ['Complete', '#565a64', 'Shimmer']] },
  { brand: 'Ensley Reign', product: 'Underland', shades: [
    ['Twisted Rabbit', '#dfe5ea', 'Matte'], ['Wicked Wildflowers', '#c9b3cc', 'Multichrome', 'Pink to aqua and yellow-green'], ['The Red Queen', '#b0262c', 'Multichrome', 'Red to orange'], ['Surreal', '#b0623a', 'Multichrome', 'Copper to gold and yellow-green'], ['Nonsense', '#1e181d', 'Matte'],
    ['Shatter Looking Glass', '#7f9ab8', 'Multichrome', 'Silvery aqua to blue and violet'], ["Cheshire's Curse", '#47304a', 'Matte'], ['Wicked Rose', '#662020', 'Matte'], ['Hallucination', '#8a7f42', 'Matte'], ['Jabberwocky', '#6a4560', 'Multichrome', 'Teal to red and copper'],
    ['Dreadful Dreams', '#2c6a74', 'Matte'], ['Shadowland', '#34505f', 'Duochrome', 'Teal to blue'], ['Behead', '#7c5a5e', 'Multichrome', 'Silvery teal to red and peach'], ['Chaos', '#8f8a34', 'Duochrome', 'Gold to lime green'], ['Rabbit Hole', '#223540', 'Matte']] },
  // was: an earlier name here, so a copy saved under it still counts as owned.
  { brand: 'J.Cat Beauty', product: 'Tri-Element', was: 'Dia & Noche: Noche', shades: [
    ['Meditate', '#f3b294', 'Matte'], ['Dusk to Dawn', '#de8258', 'Matte'], ['Boogeyman', '#985844', 'Matte'], ['Late Night Snack', '#3c6778', 'Matte'], ['Express Gratitude', '#8e4447', 'Satin'],
    ['Luna', '#bf865c', 'Shimmer'], ['Crystal Fog', '#a9a2ac', 'Shimmer'], ['Play Harder', '#5b8176', 'Shimmer'], ['Rem', '#c49a96', 'Shimmer'], ['Night Thinker', '#705c48', 'Shimmer'],
    ['Exhale the Past', '#9a7486', 'Shimmer'], ['Unplug from the World', '#c28873', 'Shimmer'], ['Night @ the Museum', '#934c44', 'Shimmer'], ['Radiance Sunset', '#b04449', 'Shimmer'], ['After Hours', '#4e6350', 'Shimmer']] },
  // MilleFee doesn't name its pans, so the color words are ours. The two versions share a name but not their colors.
  { brand: 'MilleFee', product: '08 The Starry Night (Japan version)', shades: [
    ['Blue and gold marble', '#345c94', 'Glitter'], ['Pale pink', '#f2c6ba', 'Shimmer'], ['Dusty mauve', '#a86e6a', 'Shimmer'],
    ['Wine red', '#8a2f50', 'Shimmer'], ['Champagne pink', '#f3cbb8', 'Shimmer'], ['Dark brown', '#55302f', 'Shimmer']] },
  { brand: 'MilleFee', product: '08 The Starry Night (new version)', shades: [
    ['Blue and gold marble', '#41609a', 'Glitter'], ['Peach beige', '#eac0ab', 'Matte'], ['Silver', '#9c9a8c', 'Glitter'],
    ['Night blue', '#34527a', 'Glitter'], ['Rosy brown', '#8e4f4a', 'Matte'], ['Dark plum', '#442e36']] }
].sort((a, b) => a.brand.localeCompare(b.brand) || a.product.localeCompare(b.product));

/* Ready-made single items. hex2 is the color it shifts to. Ioni True Brown's color is a guess, since no clear photo was found.
   NARS Laguna, Canmake Innocent Crystal and ColourPop Showtime are colored from written descriptions.
   Terra Stoma Pure Gold is a stand-in name and color for a shade the brand no longer lists. */
const SINGLES = [
  { cat: 'eyeliner', kind: 'Gel pencil', brand: 'ColourPop', product: 'Crème Gel Liner', shade: 'Joy Ride', finish: 'Matte', hex: '#5a1626', waterproof: 'Yes' },
  { cat: 'eyeliner', kind: 'Gel pencil', brand: 'Fenty Beauty', product: "Chrome Catch'r Shade-Shifting Gel Eyeliner", shade: "Anoma'lit", finish: 'Multichrome', hex: '#6f4a7c', hex2: '#6a8c4a', shift: 'Purple to green' },
  { cat: 'eyeliner', kind: 'Gel pencil', brand: 'Moira', product: 'Supernova Multichrome Gel Liner', shade: 'Buzz', finish: 'Multichrome', hex: '#2f7fa6', hex2: '#5a3d98', shift: 'Teal blue to purple', waterproof: 'Yes' },
  { cat: 'eyeliner', kind: 'Gel pencil', brand: 'Moira', product: 'Supernova Multichrome Gel Liner', shade: 'Chroma', finish: 'Multichrome', hex: '#b4c0dc', hex2: '#dba6bf', shift: 'Icy blue to pink', waterproof: 'Yes' },
  { cat: 'eyeliner', kind: 'Gel pencil', brand: 'Moira', product: 'Supernova Multichrome Gel Liner', shade: 'Phoenix', finish: 'Multichrome', hex: '#d6cc98', hex2: '#b7d2bf', shift: 'Gold to green-gold to soft aqua', waterproof: 'Yes' },
  { cat: 'eyeliner', kind: 'Gel pencil', brand: 'Moira', product: 'Supernova Multichrome Gel Liner', shade: 'Rhea', finish: 'Multichrome', hex: '#6f8f2a', hex2: '#1f7d4c', shift: 'Olive green to emerald', waterproof: 'Yes' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'about-face', product: 'Matte Fluid Eye Paint', shade: 'Sweet Disposition', finish: 'Matte', formula: 'Liquid', hex: '#3767d6' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'Beauty Creations', product: 'Riding Solo Single Shadow', shade: 'Alien Suit', finish: 'Shimmer', formula: 'Pressed powder', hex: '#68a583' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'Beauty Creations', product: 'Riding Solo Single Shadow', shade: 'See U In Space', finish: 'Metallic', formula: 'Pressed powder', hex: '#b7b1a7' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'Moira', product: 'Chroma Light Shadow', shade: 'Renegade', finish: 'Duochrome', formula: 'Pressed powder', hex: '#a0658f', hex2: '#7f88c4', shift: 'Pink-purple to blue' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'Moira', product: 'Chroma Light Shadow', shade: 'Summer Dream', finish: 'Duochrome', formula: 'Pressed powder', hex: '#a8616a', hex2: '#8fb3b0', shift: 'Warm pink to silvery blue-green' },
  { cat: 'blush', kind: 'Single', brand: 'Canmake', product: 'Cream Cheek (Pearl Type)', shade: 'P07 Strawberry Candy', finish: 'Shimmer', formula: 'Cream', hex: '#ee9aae' },
  { cat: 'lips', kind: 'Lip liner', brand: 'AOA Studio', product: 'Cosmic Cowgirl Lip Liner', shade: 'Moon Shoes', finish: 'Matte', hex: '#b2494f' },
  { cat: 'lips', kind: 'Lip gloss', brand: 'fwee', product: '3D Voluming Gloss', shade: 'B12 Cherry Cola 70%', finish: 'Glossy', hex: '#6e1626' },
  { cat: 'lips', kind: 'Lip liner', brand: 'Ioni', product: 'Lip Pencil', shade: 'True Brown', finish: 'Matte', hex: '#7a4f3e' },
  { cat: 'lips', kind: 'Lipstick', brand: 'NYX', product: 'Lip Lingerie Push-Up', shade: 'Exotic', finish: 'Matte', undertone: 'Warm', hex: '#7f2526' },
  { cat: 'lips', kind: 'Lipstick', brand: 'Revlon', product: 'Super Lustrous Lipstick', shade: 'Rum Raisin', finish: 'Cream', hex: '#7d3b3e' },
  { cat: 'lips', kind: 'Lip oil', brand: 'Revolution', product: 'Pout Lip Oil', shade: 'Midnight Black', finish: 'Sheer', hex: '#2b2b2d' },
  { cat: 'eyeliner', kind: 'Cake', brand: 'Glam Vice', product: 'Retro Liner', shade: 'Antique Gold', finish: 'Metallic', hex: '#cda247' },
  { cat: 'eyeliner', kind: 'Cake', brand: 'Glam Vice', product: 'Retro Liner', shade: 'Bandana', finish: 'Matte', hex: '#c3241f' },
  { cat: 'eyeliner', kind: 'Cake', brand: 'Glam Vice', product: 'Retro Liner', shade: 'Sugary Apple', finish: 'Metallic', hex: '#ad343a' },
  { cat: 'eyeliner', kind: 'Cake', brand: 'Glam Vice', product: 'Retro Liner', shade: 'Wilderness', finish: 'Matte', hex: '#5e4139' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'Canmake', product: 'Jewelry Shadow Veil', shade: '01 Innocent Crystal', finish: 'Glitter', hex: '#dfe1e6' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'L.A. Girl', product: 'Shade Shifter Duo Chrome Eyeshadow', shade: 'Jade', finish: 'Duochrome', formula: 'Pressed powder', hex: '#4fae6c', hex2: '#b9b85a', shift: 'Green to gold' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'Terra Stoma', product: 'Eye Potion', shade: 'Earthling', finish: 'Shimmer', formula: 'Liquid', hex: '#b96f45' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'Terra Stoma', product: 'Eye Potion', shade: 'Idol', finish: 'Metallic', formula: 'Liquid', hex: '#cdbb68' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'Terra Stoma', product: 'Eye Potion', shade: 'Prince', finish: 'Metallic', formula: 'Liquid', hex: '#d8bc84' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'Terra Stoma', product: 'Eye Potion', shade: 'Pure Gold', finish: 'Metallic', formula: 'Liquid', hex: '#d4af37' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'Majolica Majorca', product: 'Majoscope Shadow', shade: 'BL132 Aurora Observation', finish: 'Glitter', hex: '#b9bbd6' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'Ulta Beauty Collection', product: 'Bouncy Cream Eyeshadow', shade: 'Buttercream', finish: 'Shimmer', formula: 'Cream', hex: '#e3cdc4' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'wet n wild', product: 'Chameleon Chrome Eyeshadow', shade: 'Comet Couture', finish: 'Multichrome', formula: 'Pressed powder', hex: '#b8862f', hex2: '#a9b25c', shift: 'Golden bronze to green-gold' },
  { cat: 'eyeshadow', kind: 'Single', brand: 'wet n wild', product: 'Chameleon Chrome Eyeshadow', shade: 'Nebula Rush', finish: 'Multichrome', formula: 'Pressed powder', hex: '#b0305f', hex2: '#8fa050', shift: 'Berry pink to copper and green-gold' },
  { cat: 'blush', kind: 'Single', brand: 'AOA Studio', product: 'Lumi Radiant Blush', shade: '092 Delicate Pink', finish: 'Shimmer', formula: 'Powder', hex: '#dba793' },
  { cat: 'blush', kind: 'Single', brand: 'AOA Studio', product: 'Lumi Radiant Blush', shade: '093 Ravish', finish: 'Shimmer', formula: 'Powder', hex: '#ec887a' },
  { cat: 'blush', kind: 'Single', brand: 'Tarte', product: 'Amazonian Clay 12-Hour Blush', shade: 'Paaarty', formula: 'Powder', hex: '#dd8774' },
  { cat: 'bronzer', kind: 'Single', brand: 'NARS', product: 'Bronzing Powder', shade: 'Laguna', finish: 'Satin', formula: 'Powder', undertone: 'Warm', hex: '#b5835c' },
  { cat: 'highlighter', kind: 'Single', brand: 'BECCA', product: 'Light Chaser Highlighter', shade: 'Pearl Flashes Gold', finish: 'Metallic', formula: 'Powder', hex: '#ddcda4' },
  { cat: 'highlighter', kind: 'Single', brand: 'ColourPop', product: 'Super Shock Highlighter', shade: 'Showtime', finish: 'Glitter', formula: 'Cream', hex: '#e0d3e2' },
  { cat: 'highlighter', kind: 'Single', brand: 'ColourPop', product: 'Super Shock Highlighter', shade: 'Spellbound', finish: 'Duochrome', formula: 'Cream', hex: '#e3d5e3', hex2: '#d873b8', shift: 'Icy lavender to fuchsia' },
  { cat: 'highlighter', kind: 'Single', brand: 'Kaleidos', product: 'Space Age Highlighter', shade: 'Prophecy', finish: 'Multichrome', formula: 'Powder', hex: '#e8c4ad', hex2: '#9ad4b4', shift: 'Peach to coral, gold, lime and turquoise-green' },
  { cat: 'highlighter', kind: 'Single', brand: 'Kaleidos', product: 'Space Age Highlighter', shade: 'Solar Sailor', finish: 'Metallic', formula: 'Powder', hex: '#e8d6b0' },
  { cat: 'highlighter', kind: 'Single', brand: 'Moira', product: 'Dreamlight Highlighter Balm', shade: "It's Glam", finish: 'Shimmer', formula: 'Cream', hex: '#9c6e62' },
  { cat: 'highlighter', kind: 'Single', brand: 'RUDE Cosmetics', product: 'Manga Collection Twinkle Twinkle Highlighter', shade: "Kirei-Sama's Playlist", finish: 'Multichrome', formula: 'Powder', hex: '#e8e4e6' }
].sort((a, b) => a.brand.localeCompare(b.brand) || a.product.localeCompare(b.product) || a.shade.localeCompare(b.shade));
