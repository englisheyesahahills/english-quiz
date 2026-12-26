/* 판매 학원 목록 · 제작: 스텔라원장
   학원 하나 = 한 줄. 코드는 추측하기 어려운 문자로 정하고, 학원에는
   phonics_vocab.html?k=코드 / phonics_listen.html?k=코드 링크를 드립니다.
   levels: ['1A'] / ['1B'] / ['1A','1B']   api: 학원 구글 시트 웹앱 주소(…/exec)  sheet: 학원 구글 시트 주소 */
/* 판매자 관리 시트 웹앱 주소 — 판매 학원은 판매자 관리 화면에서 등록 */
window.SELLER_API = "https://script.google.com/macros/s/AKfycbwJ3B3nV8iEfaqkYsVyz-QC0wQO9l9AevuGrvtIRnzeQyAutFMGdqRMttBy5BUpBy0S/exec";

window.ACADEMIES = {
  "demo1a": { name: "체험용", levels: ["1A"], api: "", sheet: "#" },
  "demo1b": { name: "체험용", levels: ["1B"], api: "", sheet: "#" },
  "demo2a": { name: "체험용", levels: ["2A"], api: "", sheet: "#" },
  "demo2b": { name: "체험용", levels: ["2B"], api: "", sheet: "#" }
};
