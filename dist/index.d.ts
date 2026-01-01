/**
 * 숫자를 한글 금액으로 변환하는 라이브러리
 */
export interface ToKoreanOptions {
    /** "원"을 붙일지 여부 (기본: true) */
    suffix?: boolean;
    /** 단위(만, 억 등)를 포함할지 여부 (기본: true) */
    unit?: boolean;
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
export declare function toKorean(num: number, options?: ToKoreanOptions): string;
/**
 * 한글 금액을 숫자로 변환
 * @param korean 한글 금액 문자열
 * @returns 숫자
 *
 * @example
 * fromKorean("일만이천오백원") // 12500
 * fromKorean("삼억사천만원") // 340000000
 */
export declare function fromKorean(korean: string): number;
export default toKorean;
//# sourceMappingURL=index.d.ts.map