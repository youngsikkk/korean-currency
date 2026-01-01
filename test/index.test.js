const { test } = require('node:test');
const assert = require('node:assert');
const { toKorean, fromKorean } = require('../dist/index.js');

// ============ toKorean 테스트 ============

test('toKorean: 기본 숫자', () => {
  assert.strictEqual(toKorean(0), '영원');
  assert.strictEqual(toKorean(1), '일원');
  assert.strictEqual(toKorean(5), '오원');
  assert.strictEqual(toKorean(10), '십원');
  assert.strictEqual(toKorean(11), '십일원');
  assert.strictEqual(toKorean(100), '백원');
  assert.strictEqual(toKorean(1000), '천원');
});

test('toKorean: 복합 숫자', () => {
  assert.strictEqual(toKorean(12), '십이원');
  assert.strictEqual(toKorean(123), '백이십삼원');
  assert.strictEqual(toKorean(1234), '천이백삼십사원');
  assert.strictEqual(toKorean(12500), '일만이천오백원');
  assert.strictEqual(toKorean(10000), '일만원');
  assert.strictEqual(toKorean(10001), '일만일원');
});

test('toKorean: 큰 단위', () => {
  assert.strictEqual(toKorean(100000000), '일억원');
  assert.strictEqual(toKorean(340000000), '삼억사천만원');
  assert.strictEqual(toKorean(123456789), '일억이천삼백사십오만육천칠백팔십구원');
  assert.strictEqual(toKorean(1000000000000), '일조원');
});

test('toKorean: 음수', () => {
  assert.strictEqual(toKorean(-100), '마이너스 백원');
  assert.strictEqual(toKorean(-12500), '마이너스 일만이천오백원');
});

test('toKorean: suffix 옵션', () => {
  assert.strictEqual(toKorean(12500, { suffix: false }), '일만이천오백');
  assert.strictEqual(toKorean(0, { suffix: false }), '영');
});

test('toKorean: 소수점 (정수부만)', () => {
  assert.strictEqual(toKorean(123.456), '백이십삼원');
  assert.strictEqual(toKorean(99.99), '구십구원');
});

// ============ fromKorean 테스트 ============

test('fromKorean: 기본 숫자', () => {
  assert.strictEqual(fromKorean('영'), 0);
  assert.strictEqual(fromKorean('영원'), 0);
  assert.strictEqual(fromKorean('일원'), 1);
  assert.strictEqual(fromKorean('십원'), 10);
  assert.strictEqual(fromKorean('백원'), 100);
  assert.strictEqual(fromKorean('천원'), 1000);
});

test('fromKorean: 복합 숫자', () => {
  assert.strictEqual(fromKorean('십이원'), 12);
  assert.strictEqual(fromKorean('백이십삼원'), 123);
  assert.strictEqual(fromKorean('천이백삼십사원'), 1234);
  assert.strictEqual(fromKorean('일만이천오백원'), 12500);
  assert.strictEqual(fromKorean('일만원'), 10000);
  assert.strictEqual(fromKorean('일만일원'), 10001);
});

test('fromKorean: 큰 단위', () => {
  assert.strictEqual(fromKorean('일억원'), 100000000);
  assert.strictEqual(fromKorean('삼억사천만원'), 340000000);
  assert.strictEqual(fromKorean('일조원'), 1000000000000);
});

test('fromKorean: 음수', () => {
  assert.strictEqual(fromKorean('마이너스 백원'), -100);
  assert.strictEqual(fromKorean('마이너스 일만이천오백원'), -12500);
});

// ============ 왕복 테스트 (Round-trip) ============

test('왕복 테스트: toKorean → fromKorean', () => {
  const testCases = [
    0, 1, 10, 100, 1000,
    12, 123, 1234, 12345,
    10000, 100000, 1000000,
    12500, 99999, 123456789,
    100000000, 340000000,
    1000000000000, // 1조
  ];

  for (const num of testCases) {
    const korean = toKorean(num, { suffix: false });
    const back = fromKorean(korean);
    assert.strictEqual(back, num, `${num} → "${korean}" → ${back}`);
  }
});

test('왕복 테스트: 음수', () => {
  const testCases = [-1, -100, -12500, -123456789];

  for (const num of testCases) {
    const korean = toKorean(num, { suffix: false });
    const back = fromKorean(korean);
    assert.strictEqual(back, num, `${num} → "${korean}" → ${back}`);
  }
});

// ============ 엣지 케이스 ============

test('엣지: 중간에 0이 있는 숫자', () => {
  assert.strictEqual(toKorean(101), '백일원');
  assert.strictEqual(toKorean(1001), '천일원');
  assert.strictEqual(toKorean(10001), '일만일원');
  assert.strictEqual(toKorean(100001), '십만일원');
  assert.strictEqual(toKorean(1000001), '백만일원');
  assert.strictEqual(toKorean(10000001), '천만일원');
  assert.strictEqual(toKorean(100000001), '일억일원');
});

test('엣지: 중간 0 왕복', () => {
  const cases = [101, 1001, 10001, 100010, 1000100, 10001000];
  for (const num of cases) {
    const korean = toKorean(num, { suffix: false });
    const back = fromKorean(korean);
    assert.strictEqual(back, num, `${num} → "${korean}" → ${back}`);
  }
});

// ============ 큰 숫자 (경, 해) 테스트 ============

test('큰 숫자: 경 단위', () => {
  // 1경 = 10^16 (JavaScript 정밀도 한계 근처)
  const 일경 = 1e16;
  assert.strictEqual(toKorean(일경, { suffix: false }), '일경');
});

test('큰 숫자: 해 단위', () => {
  // 1해 = 10^20 (JavaScript 정밀도 초과)
  const 일해 = 1e20;
  const result = toKorean(일해, { suffix: false });
  assert.strictEqual(result, '일해');
});

test('정밀도 경고: 큰 숫자 왕복', () => {
  // 조 단위까지는 정확해야 함
  const 일조 = 1e12;
  const korean = toKorean(일조, { suffix: false });
  const back = fromKorean(korean);
  assert.strictEqual(back, 일조, '조 단위는 정확해야 함');

  // 경 이상은 정밀도 손실 가능
  console.log('\\n⚠️  정밀도 참고:');
  console.log('  - Number.MAX_SAFE_INTEGER:', Number.MAX_SAFE_INTEGER);
  console.log('  - 1경 (1e16):', 1e16, '→', toKorean(1e16, { suffix: false }));
  console.log('  - 1해 (1e20):', 1e20, '→', toKorean(1e20, { suffix: false }));
});

// ============ 예외 처리 테스트 ============

test('toKorean 예외: NaN', () => {
  assert.throws(() => toKorean(NaN), {
    name: 'TypeError',
    message: /NaN/
  });
});

test('toKorean 예외: Infinity', () => {
  assert.throws(() => toKorean(Infinity), {
    name: 'TypeError',
    message: /Infinity/
  });
  assert.throws(() => toKorean(-Infinity), {
    name: 'TypeError',
    message: /Infinity/
  });
});

test('toKorean 예외: 범위 초과', () => {
  assert.throws(() => toKorean(1e25), {
    name: 'RangeError',
    message: /범위/
  });
});

test('toKorean 예외: 잘못된 타입', () => {
  assert.throws(() => toKorean('12500'), {
    name: 'TypeError',
    message: /숫자/
  });
  assert.throws(() => toKorean(null), {
    name: 'TypeError'
  });
  assert.throws(() => toKorean(undefined), {
    name: 'TypeError'
  });
});

test('fromKorean 예외: 빈 문자열', () => {
  assert.throws(() => fromKorean(''), {
    name: 'TypeError',
    message: /빈 문자열/
  });
  assert.throws(() => fromKorean('   '), {
    name: 'TypeError',
    message: /빈 문자열/
  });
});

test('fromKorean 예외: 잘못된 문자', () => {
  assert.throws(() => fromKorean('가나다'), {
    name: 'TypeError',
    message: /잘못된 문자/
  });
  assert.throws(() => fromKorean('12500'), {
    name: 'TypeError',
    message: /잘못된 문자/
  });
  assert.throws(() => fromKorean('hello'), {
    name: 'TypeError',
    message: /잘못된 문자/
  });
  assert.throws(() => fromKorean('일만원!'), {
    name: 'TypeError',
    message: /잘못된 문자/
  });
});

test('fromKorean 예외: 잘못된 타입', () => {
  assert.throws(() => fromKorean(12500), {
    name: 'TypeError',
    message: /문자열/
  });
  assert.throws(() => fromKorean(null), {
    name: 'TypeError'
  });
});

console.log('\\n모든 테스트 실행 완료!');
