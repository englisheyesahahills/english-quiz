/* SAY & SHINE 체험용 샘플 학생 기록 · 제작: 스텔라원장
   체험 링크(?k=demo1a / demo1b / demo2a / demo2b)에서만 씁니다. 학원 시트 「teacherPull」 응답과 같은 모양이에요.
   날짜는 오늘 기준으로 만들어 언제 열어도 이번 달·지난달 기록이 보여요. */
window.DEMO_PULL = function (level) {
  var lv = String(level || '1A').toUpperCase(); if (['1A', '1B', '2A', '2B'].indexOf(lv) < 0) lv = '1A';
  var P = lv === '2B' ? 'q3-' : lv === '2A' ? 'q2-' : 'qv-';
  var W = lv === '2B' ? ['pot', 'hot', 'mop', 'top', 'dog', 'log', 'box', 'fox', 'sock', 'rock', 'job', 'cob'] : lv === '2A' ? ['cat', 'hat', 'fan', 'pan', 'bag', 'tag', 'dad', 'pad', 'cap', 'map', 'ham', 'jam'] : lv === '1B' ? ['bag', 'bus', 'cap', 'candy', 'door', 'duck', 'fish', 'goat', 'hat', 'jam', 'kite', 'lion']
                      : ['ant', 'apple', 'ball', 'bed', 'cat', 'cup', 'dog', 'doll', 'egg', 'elf', 'fan', 'fox'];
  var now = new Date(); now.setHours(12, 0, 0, 0);
  function ds(n) { var d = new Date(now.getTime() - n * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dn(n) { return Math.floor((now.getTime() - n * 864e5) / 864e5); }
  function days(list) { return list.map(ds); }
  function range(a, b, skip) { var r = []; for (var i = a; i <= b; i++) if (!skip || i % skip) r.push(i); return r; }
  /* 단어 평가: 5영역 × 4단어 × 5점 = 100점. miss = 틀린 [영역, 단어번호] */
  function test(n, miss, id) {
    var items = [];
    for (var s = 1; s <= 5; s++) for (var i = 0; i < 4; i++) {
      var bad = miss.some(function (m) { return m[0] === s && m[1] === i; });
      items.push({ section: s, wordId: P + W[i + (s % 2) * 4], max: 5, score: bad ? (s === 2 ? 2 : 0) : 5, auto: s !== 2 && s !== 4 });
    }
    return { id: id, date: ds(n), status: 'confirmed', submittedAt: now.getTime() - n * 864e5, items: items };
  }
  function words(nLearned, lastAgo) {
    var o = {}; W.forEach(function (w, i) { o[P + w] = { learned: i < nLearned, lastDay: dn(lastAgo + i % 4) }; }); return o;
  }
  var cls = lv + ' 체험반';
  var S = [
    { id: 'd1', name: '김하늘', act: range(0, 34, 5), mis: range(0, 34, 4), words: words(10, 0), stars: 86,
      tests: [test(3, [[2, 1], [4, 0]], 't1'), test(17, [[2, 1], [2, 3], [4, 0], [5, 2]], 't2'), test(33, [[1, 0], [2, 1], [2, 2], [4, 0], [4, 3], [5, 2]], 't3')] },
    { id: 'd2', name: '이바다', act: range(1, 30, 3), mis: range(2, 30, 3), words: words(6, 1), stars: 41,
      tests: [test(4, [[2, 0], [2, 2], [3, 1], [4, 1], [5, 3]], 't4'), test(31, [[1, 2], [2, 0], [2, 2], [3, 1], [4, 1], [4, 2], [5, 3]], 't5')] },
    { id: 'd3', name: '박별이', act: range(9, 34, 2), mis: range(12, 34, 4), words: words(4, 9), stars: 22,
      tests: [test(32, [[1, 1], [2, 0], [2, 1], [2, 3], [3, 2], [4, 0], [4, 2], [5, 0]], 't6')] },
    { id: 'd4', name: '최햇살', act: range(0, 34), mis: range(0, 34, 7), words: words(12, 0), stars: 120,
      tests: [test(2, [], 't7'), { id: 't8', date: ds(1), status: 'submitted', submittedAt: now.getTime() - 864e5, items: test(1, [], 'x').items.map(function (it) { var c = Object.assign({}, it); if (it.section === 2) c.score = null; return c; }) }, test(30, [[4, 1]], 't9')] }
  ];
  return {
    ok: true,
    students: S.map(function (s) {
      return { id: s.id, name: s.name, cls: cls, data: { progress: { words: s.words, stars: s.stars, activityDays: days(s.act), missionDays: days(s.mis) }, assessments: s.tests } };
    }),
    /* 교재 시험 (SAY & SHINE 테스트 「시험결과」 탭과 같은 모양) */
    exams: [
      { name: '김하늘', cls: cls, title: 'PHONICS ' + lv + ' 종합 시험', score: 47, total: 50, at: now.getTime() - 5 * 864e5, kind: 'b' },
      { name: '이바다', cls: cls, title: 'PHONICS ' + lv + ' 종합 시험', score: 41, total: 50, at: now.getTime() - 5 * 864e5, kind: 'b' },
      { name: '최햇살', cls: cls, title: 'PHONICS ' + lv + ' 종합 시험', score: 50, total: 50, at: now.getTime() - 5 * 864e5, kind: 'b' },
      { name: '김하늘', cls: cls, title: 'PHONICS ' + lv + ' · UNIT 1', score: 11, total: 12, at: now.getTime() - 20 * 864e5, kind: 'u' }
    ],
    /* 선생님 입력 예시 (체험 화면에서 미리 채워 둠) */
    teacher: {
      d1: { ls: 18, ob: [3, 2, 3], cm: '소리를 정확하게 구별하고, 배운 단어로 문장을 자신 있게 말해요. 집에서도 Daily Mission을 꾸준히 해 주어 단어가 빠르게 늘었어요.' },
      d2: { ls: 12, ob: [2, 3, 2], cm: '따라 말하기를 아주 또박또박 잘해요. 다음 달에는 비슷한 소리(b·d)를 구별하는 연습을 조금 더 해 볼게요.' },
      d4: { ls: 25, ob: [3, 3, 3], cm: '모든 활동에 적극적이에요. 종합 시험 만점을 축하해요! 다음 과정도 기대돼요.' }
    }
  };
};
