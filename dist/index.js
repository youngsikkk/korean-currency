"use strict";
/**
 * 숫자를 한글 금액으로 변환하는 라이브러리
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.toKorean = toKorean;
exports.fromKorean = fromKorean;
// 기본 숫자 한글
const DIGITS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
// 자릿수 단위 (4자리 내)
const SMALL_UNITS = ['', '십', '백', '천'];
// 큰 단위 (4자리마다)
const BIG_UNITS = ['', '만', '억', '조', '경', '해'];
// 최대 지원 값 (1해 미만의 최대값: 9999경9999조...)
const MAX_VALUE = 1e24 - 1;
// fromKorean에서 허용되는 문자
const VALID_KOREAN = /^(마이너스\s)?[영일이삼사오육칠팔구십백천만억조경해원\s]+$/;
/**
 * 4자리 이하 숫자를 한글로 변환
 */
function convertSmallNumber(num, useUnit) {
    if (num === 0)
        return '';
    let result = '';
    let position = 0;
    while (num > 0) {
        const digit = num % 10;
        if (digit !== 0) {
            if (useUnit) {
                // 일십, 일백, 일천은 그냥 십, 백, 천으로 (단, 일은 그대로)
                const digitStr = (digit === 1 && position > 0) ? '' : DIGITS[digit];
                result = digitStr + SMALL_UNITS[position] + result;
            }
            else {
                result = DIGITS[digit] + result;
            }
        }
        num = Math.floor(num / 10);
        position++;
    }
    return result;
}
/**
 * 숫자를 한글 금액으로 변환
 * @param num 변환할 숫자
 * @param options 옵션
 * @returns 한글 금액 문자열
 *
 * @example
 * toKorean(12500) // "일만이천오백원"
 * toKorean(12500, { suffix: false }) // "일만이천오백"
 * toKorean(12500, { unit: false }) // "일이오영영원"
 */
function toKorean(num, options = {}) {
    // 입력 검증
    if (typeof num !== 'number') {
        throw new TypeError(`숫자가 필요합니다. 받은 값: ${typeof num}`);
    }
    if (Number.isNaN(num)) {
        throw new TypeError('NaN은 변환할 수 없습니다.');
    }
    if (!Number.isFinite(num)) {
        throw new TypeError('Infinity는 변환할 수 없습니다.');
    }
    const { suffix = true, unit = true } = options;
    // 음수 처리
    if (num < 0) {
        return '마이너스 ' + toKorean(-num, options);
    }
    // 범위 검증 (음수 처리 후)
    if (num > MAX_VALUE) {
        throw new RangeError(`지원 범위를 초과했습니다. 최대: ${MAX_VALUE} (약 9999해)`);
    }
    // 0 처리
    if (num === 0) {
        return suffix ? '영원' : '영';
    }
    // 소수점 처리 (정수 부분만)
    num = Math.floor(num);
    let result = '';
    let bigUnitIndex = 0;
    while (num > 0) {
        const chunk = num % 10000; // 4자리씩 끊기
        if (chunk > 0) {
            const chunkStr = convertSmallNumber(chunk, unit);
            const bigUnit = unit ? BIG_UNITS[bigUnitIndex] : '';
            result = chunkStr + bigUnit + result;
        }
        num = Math.floor(num / 10000);
        bigUnitIndex++;
        if (bigUnitIndex >= BIG_UNITS.length) {
            // 경을 초과하는 숫자
            break;
        }
    }
    return suffix ? result + '원' : result;
}
/**
 * 4자리 이하 한글 숫자를 숫자로 변환 (예: "이천오백" → 2500)
 */
function parseSmallKorean(korean) {
    const digitMap = {
        '영': 0, '일': 1, '이': 2, '삼': 3, '사': 4,
        '오': 5, '육': 6, '칠': 7, '팔': 8, '구': 9
    };
    const smallUnitMap = {
        '천': 1000, '백': 100, '십': 10
    };
    let result = 0;
    let currentDigit = 1; // 단위 앞에 숫자가 없으면 1로 처리
    for (const char of korean) {
        if (char in digitMap) {
            currentDigit = digitMap[char];
        }
        else if (char in smallUnitMap) {
            result += currentDigit * smallUnitMap[char];
            currentDigit = 0;
        }
    }
    // 일의 자리 처리 (단위 없는 마지막 숫자)
    result += currentDigit;
    return result;
}
/**
 * 한글 금액을 숫자로 변환
 * @param korean 한글 금액 문자열
 * @returns 숫자
 *
 * @example
 * fromKorean("일만이천오백원") // 12500
 * fromKorean("삼억사천만원") // 340000000
 */
function fromKorean(korean) {
    // 입력 검증
    if (typeof korean !== 'string') {
        throw new TypeError(`문자열이 필요합니다. 받은 값: ${typeof korean}`);
    }
    if (korean.trim() === '') {
        throw new TypeError('빈 문자열은 변환할 수 없습니다.');
    }
    if (!VALID_KOREAN.test(korean)) {
        throw new TypeError(`잘못된 문자가 포함되어 있습니다: "${korean}"`);
    }
    // "원" 제거
    korean = korean.replace(/원$/, '');
    // 마이너스 처리
    if (korean.startsWith('마이너스 ')) {
        return -fromKorean(korean.slice(5));
    }
    // 영 처리
    if (korean === '영')
        return 0;
    const bigUnits = [
        ['해', 1e20],
        ['경', 1e16],
        ['조', 1e12],
        ['억', 1e8],
        ['만', 1e4],
    ];
    let result = 0;
    let remaining = korean;
    for (const [unit, value] of bigUnits) {
        const idx = remaining.indexOf(unit);
        if (idx !== -1) {
            const before = remaining.slice(0, idx);
            const parsed = before.length > 0 ? parseSmallKorean(before) : 1;
            result += parsed * value;
            remaining = remaining.slice(idx + 1);
        }
    }
    // 남은 부분 (1의 자리~천의 자리)
    if (remaining.length > 0) {
        result += parseSmallKorean(remaining);
    }
    return result;
}
// default export
exports.default = toKorean;
//# sourceMappingURL=index.js.map