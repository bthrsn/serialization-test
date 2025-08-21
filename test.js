function serialize(numbers) {
  const max = 300;
  const bitArray = new Uint8Array(Math.ceil(max / 8));
  for (const num of numbers) {
    const idx = num - 1;
    bitArray[Math.floor(idx / 8)] |= 1 << idx % 8;
  }
  return Buffer.from(bitArray).toString('base64');
}

function deserialize(str) {
  const buffer = Buffer.from(str, 'base64');
  const numbers = [];
  for (let i = 0; i < buffer.length * 8; i++) {
    if (i >= 300) break;
    if (buffer[Math.floor(i / 8)] & (1 << i % 8)) {
      numbers.push(i + 1);
    }
  }
  return numbers;
}

function testCase(name, numbers) {
  const simple = numbers.join(',');
  const serialized = serialize(numbers);
  const restored = deserialize(serialized);

  const sortedOriginal = [...new Set(numbers)].sort((a, b) => a - b);
  const ok = JSON.stringify(sortedOriginal) === JSON.stringify(restored);

  const ratio = (simple.length / serialized.length).toFixed(2);

  return {
    name,
    count: numbers.length,
    simpleLen: simple.length,
    compressedLen: serialized.length,
    ratio,
    ok,
  };
}

const tests = [
  ['Короткий пример', [1, 300, 237, 188]],
  [
    '50 случайных',
    Array.from({ length: 50 }, () => Math.floor(Math.random() * 300) + 1),
  ],
  [
    '100 случайных',
    Array.from({ length: 100 }, () => Math.floor(Math.random() * 300) + 1),
  ],
  [
    '500 случайных',
    Array.from({ length: 500 }, () => Math.floor(Math.random() * 300) + 1),
  ],
  [
    '1000 случайных',
    Array.from({ length: 1000 }, () => Math.floor(Math.random() * 300) + 1),
  ],
  ['Все 1-значные', Array.from({ length: 9 }, (_, i) => i + 1)],
  ['Все 2-значные', Array.from({ length: 90 }, (_, i) => i + 10)],
  ['Все 3-значные', Array.from({ length: 201 }, (_, i) => i + 100)],
  [
    'Каждого числа по 3 (900 чисел)',
    Array.from({ length: 900 }, () => Math.floor(Math.random() * 300) + 1),
  ],
];

console.log('Результаты тестов сериализации:\n');
console.log(
  'Тест'.padEnd(30) +
    'Кол-во'.padEnd(8) +
    'Простая'.padEnd(12) +
    'Сжатая'.padEnd(12) +
    'Коэфф.'.padEnd(8) +
    'OK'
);

for (const [name, nums] of tests) {
  const res = testCase(name, nums);
  console.log(
    res.name.padEnd(30) +
      String(res.count).padEnd(8) +
      String(res.simpleLen).padEnd(12) +
      String(res.compressedLen).padEnd(12) +
      String(res.ratio).padEnd(8) +
      (res.ok ? '✅' : '❌')
  );
}
