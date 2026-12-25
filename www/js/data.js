const MENU = [
  { id: 'kopi', name: '☕ Kopi Hitam', price: 10000, color: 0x3b2314 },
  { id: 'susu', name: '🧋 Es Kopi Susu', price: 18000, color: 0xc69c6d },
  { id: 'teh',  name: '🍵 Teh Tarik', price: 12000, color: 0xd9822b },
  { id: 'roti', name: '🍞 Roti Bakar', price: 15000, color: 0xf4a261 }
];

let state = {
  money: 50000,
  level: 1,
  served: 0,
  upgradeCost: 100000,
  currentOrder: null,
  timer: 100
};
