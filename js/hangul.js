/* ---------- 한글을 두벌식 타건 단위로 분해 ---------- */
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
const JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const SPLIT = {
  ㅘ:'ㅗㅏ', ㅙ:'ㅗㅐ', ㅚ:'ㅗㅣ', ㅝ:'ㅜㅓ', ㅞ:'ㅜㅔ', ㅟ:'ㅜㅣ', ㅢ:'ㅡㅣ',
  ㄳ:'ㄱㅅ', ㄵ:'ㄴㅈ', ㄶ:'ㄴㅎ', ㄺ:'ㄹㄱ', ㄻ:'ㄹㅁ', ㄼ:'ㄹㅂ', ㄽ:'ㄹㅅ', ㄾ:'ㄹㅌ', ㄿ:'ㄹㅍ', ㅀ:'ㄹㅎ', ㅄ:'ㅂㅅ'
};
const split = j => [...(SPLIT[j] || j)];
function keys(text) {
  return [...text].flatMap(ch => {
    const code = ch.charCodeAt(0) - 0xAC00;
    if (code < 0 || code > 11171) return split(ch);
    return [CHO[Math.floor(code / 588)], ...split(JUNG[Math.floor(code % 588 / 28)]), ...split(JONG[code % 28] || '')];
  });
}
