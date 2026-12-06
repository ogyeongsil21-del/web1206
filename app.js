(() => {
  const tooltip = document.getElementById("chartTooltip");

  function showTooltip(e, html) {
    tooltip.innerHTML = html;
    tooltip.classList.add("visible");
    tooltip.style.left = `${Math.min(e.clientX + 14, window.innerWidth - 240)}px`;
    tooltip.style.top = `${Math.max(e.clientY - 38, 10)}px`;
  }

  function hideTooltip() {
    tooltip.classList.remove("visible");
  }

  /* 1. 회계별 예산 규모 비교 ('26 vs '27) SVG Chart */
  const accountData = [
    { label: "총계", y26: 179311, y27: 193513, diff: "+7.9%" },
    { label: "일반회계", y26: 144046, y27: 155276, diff: "+7.8%" },
    { label: "특별회계(합계)", y26: 35265, y27: 38237, diff: "+8.4%" },
    { label: "특별회계(공기업)", y26: 9214, y27: 8941, diff: "-3.0%" },
    { label: "특별회계(기타)", y26: 26051, y27: 29296, diff: "+12.5%" },
  ];

  function renderAccountChart() {
    const host = document.getElementById("accountChart");
    const maxVal = 210000;
    const W = 540;
    const H = 260;
    const padL = 18;
    const padB = 42;
    const chartH = H - padB - 24;
    const groupW = (W - padL * 2) / accountData.length;

    let bars = "";
    accountData.forEach((d, idx) => {
      const gx = padL + idx * groupW + groupW * 0.18;
      const bw = 28;
      const h26 = (d.y26 / maxVal) * chartH;
      const h27 = (d.y27 / maxVal) * chartH;
      const y26 = 24 + chartH - h26;
      const y27 = 24 + chartH - h27;
      const c27 = d.diff.startsWith("-") ? "#E64437" : "#4582F5";

      bars += `
        <g class="bar-group" data-tip="${d.label}<br/>2026년: ${d.y26.toLocaleString()}억<br/>2027년: ${d.y27.toLocaleString()}억 (${d.diff})">
          <rect x="${gx}" y="${y26}" width="${bw}" height="${h26}" rx="6" fill="#94A3B8" />
          <rect x="${gx + bw + 6}" y="${y27}" width="${bw}" height="${h27}" rx="6" fill="${c27}" />
          <text x="${gx + bw}" y="${y27 - 6}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${c27}">${d.diff}</text>
          <text x="${gx + bw}" y="${H - 12}" text-anchor="middle" font-size="11" font-weight="700" fill="#1E293B">${d.label}</text>
        </g>
      `;
    });

    host.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="auto" role="img" aria-label="회계별 예산 규모 비교 차트">
        <line x1="${padL}" y1="${24 + chartH}" x2="${W - padL}" y2="${24 + chartH}" stroke="#DAE4E8" stroke-width="2" />
        ${bars}
      </svg>
    `;

    host.querySelectorAll(".bar-group").forEach((el) => {
      el.style.cursor = "pointer";
      el.addEventListener("mousemove", (e) => showTooltip(e, el.dataset.tip));
      el.addEventListener("mouseleave", hideTooltip);
    });
  }

  /* 2. 재원별 세입 구성 Donut + 증감률 Bars */
  const revenueData = [
    { name: "국고보조금", share: 40.3, rate: 10.1, amount: "77,927억", color: "#3269C3" },
    { name: "지방세", share: 27.8, rate: 0.6, amount: "53,845억", color: "#4582F5" },
    { name: "지방교부세", share: 12.5, rate: 28.2, amount: "24,137억", color: "#36A755" },
    { name: "보전수입 등", share: 9.2, rate: 10.6, amount: "17,769억", color: "#FFBB00" },
    { name: "세외수입", share: 6.0, rate: -4.6, amount: "11,585억", color: "#E64437" },
    { name: "지방채", share: 4.2, rate: 3.7, amount: "8,250억", color: "#F08D6E" },
  ];

  function renderRevenueCharts() {
    const donutHost = document.getElementById("revenueDonut");
    const r = 64;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    let segs = "";

    revenueData.forEach((d) => {
      const len = (d.share / 100) * circ;
      segs += `
        <circle cx="90" cy="90" r="${r}" fill="none" stroke="${d.color}" stroke-width="28"
          stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}"
          class="donut-seg" data-tip="${d.name}: ${d.share}% (${d.amount})" />
      `;
      offset += len;
    });

    donutHost.innerHTML = `
      <svg viewBox="0 0 180 180" width="176" height="176" role="img" aria-label="2027년 재원별 세입 비중">
        <g transform="rotate(-90 90 90)">${segs}</g>
        <text x="90" y="84" text-anchor="middle" font-size="11" font-weight="600" fill="#64748B">총 세입</text>
        <text x="90" y="104" text-anchor="middle" font-size="16" font-weight="800" fill="#1E293B">19.35조</text>
      </svg>
    `;

    donutHost.querySelectorAll(".donut-seg").forEach((el) => {
      el.style.cursor = "pointer";
      el.addEventListener("mousemove", (e) => showTooltip(e, el.dataset.tip));
      el.addEventListener("mouseleave", hideTooltip);
    });

    const barsHost = document.getElementById("revenueBars");
    barsHost.innerHTML = revenueData
      .map((d) => {
        const w = Math.min(Math.abs(d.rate) / 30 * 100, 100);
        const sign = d.rate > 0 ? "+" : "";
        return `
          <div class="rev-bar-row">
            <strong>${d.name}</strong>
            <div class="rev-bar-track">
              <div class="rev-bar-fill" style="width:${w}%;background:${d.color};"></div>
            </div>
            <span style="text-align:right;font-weight:700;color:${d.rate < 0 ? "#E64437" : "#1E293B"}">
              ${sign}${d.rate}% (${d.amount})
            </span>
          </div>
        `;
      })
      .join("");
  }

  /* 3. 4대 투자 중점 분야 Explorer Data */
  const pillarsData = [
    {
      title: "① 세계를 연결하는 해양수도",
      budget: "1조 89억 원",
      meta: "전년 7,716억 원 대비 +30.7% (+2,373억)",
      color: "#4582F5",
      themeClass: "theme-blue",
      subTasks: [
        { name: "핵시기반 구축", y26: 1766, y27: 2645, diff: "+879" },
        { name: "해양 AI 대전환", y26: 682, y27: 1040, diff: "+358" },
        { name: "라이프스타일 관광", y26: 3413, y27: 4028, diff: "+615" },
        { name: "모두의 스포츠", y26: 1855, y27: 2376, diff: "+521" },
      ],
      top10: [
        { name: "유치기업 보조금", val: 377, type: "확대" },
        { name: "지방투자촉진 보조금", val: 343, type: "확대" },
        { name: "수산식품 클러스터", val: 262, type: "확대" },
        { name: "암남동 방재호안 2단계", val: 250, type: "확대" },
        { name: "벡스코 제3전시장", val: 190, type: "변경" },
        { name: "부산문화재단 지원", val: 179, type: "확대" },
        { name: "관광수용태세 개선", val: 120, type: "확대" },
        { name: "전국생활체육대축전", val: 93, type: "신규" },
        { name: "공공용지 생활체육", val: 80, type: "확대" },
        { name: "반다비 체육센터", val: 66, type: "확대" },
      ],
      cards: [
        {
          title: "해양수도 핵심 기반 구축",
          budget: "2,645억 원 (+879억)",
          items: [
            ["신규", "해운기업 이전 지원(20억): 직원·가족 이주정착금 1인 200만 원 등 7개 항목"],
            ["확대", "기업유치·투자보조(720억): 유치기업 보조금 377억(11개사), 지방투자촉진 343억(4개사)"],
            ["신규", "북극항로·교통·거점: 시범운항 유류비(5억), 가덕도 공항복합도시(6억), 부울경 TRX(7억)"],
            ["신규", "방산·수산: 방산혁신클러스터 함정 MRO(38억), 수산식품 클러스터(262억)"],
          ],
        },
        {
          title: "해양 AI 대전환 선도도시",
          budget: "1,040억 원 (+358억)",
          items: [
            ["신규", "K-해양 AI벨트(5억): 부산항 피지컬 AI 전환 및 항만·국방·조선·문화 국비 유치"],
            ["신규", "명지녹산 실증인프라: 소부장 AX실증산단(26억), 엣지 AI 데이터센터(21억)"],
            ["신규", "지역기업 AI 보급: 중소기업 AI 에이전트(5억), 소상공인 AI 플랫폼(5억)"],
            ["신규", "시민·청년 AI: 지능형 교통 신호체계(19억), 청년 AI 허브(8억), AI 지역확산(10억)"],
          ],
        },
        {
          title: "세계가 찾는 라이프스타일 관광도시",
          budget: "4,028억 원 (+615억)",
          items: [
            ["확대", "관광수용태세(120억) 및 유라시아플랫폼 글로벌 관문 거점(18억)"],
            ["신규", "체류형 숙박 확충: 노후숙박 밸류업(1,000억 대출 이차보전), 빈집 리모델링(16억)"],
            ["확대", "글로벌 MICE·관광: 벡스코 제3전시장 본공사(190억), 크루즈 마케팅·수용태세(27억)"],
          ],
        },
        {
          title: "시민 체감 모두의 스포츠 도시",
          budget: "2,376억 원 (+521억)",
          items: [
            ["확대", "생활체육 인프라: 유휴공공용지 10개소(80억), 반다비(66억)·엄궁 국민체육센터(20억)"],
            ["신규", "여가공간 확충: 에코로드(6억), 화명 야외수영장 4계절 놀이시설(31억), 파크골프(19억)"],
            ["신규", "스포츠 대회: 전국(장애인) 생활체육대축전(93억), 부산브릿지마라톤(7억)"],
          ],
        },
      ],
    },
    {
      title: "② 미래를 열어가는 혁신경제도시",
      budget: "1조 32억 원",
      meta: "전년 8,030억 원 대비 +24.9% (+2,002억)",
      color: "#FFBB00",
      themeClass: "theme-amber",
      subTasks: [
        { name: "민생경제 활력", y26: 2438, y27: 3858, diff: "+1,420" },
        { name: "지역산업 생태계", y26: 1248, y27: 1343, diff: "+95" },
        { name: "미래 인재·연구", y26: 3702, y27: 3742, diff: "+40" },
        { name: "청년 미래도시", y26: 642, y27: 1089, diff: "+447" },
      ],
      top10: [
        { name: "지역성장 인재양성", val: 1440, type: "변경" },
        { name: "지역사랑상품권 보상", val: 1200, type: "변경" },
        { name: "소상공인 이차보전", val: 663, type: "확대" },
        { name: "중소기업 이차보전", val: 465, type: "확대" },
        { name: "청년 자산형성 지원", val: 187, type: "확대" },
        { name: "청년 민간 첫경력", val: 177, type: "신규" },
        { name: "전력반도체 테스트베드", val: 151, type: "확대" },
        { name: "청년 공공 첫경력", val: 84, type: "신규" },
        { name: "부산신보 출연", val: 52, type: "확대" },
        { name: "해양수도 벤처펀드", val: 50, type: "신규" },
      ],
      cards: [
        {
          title: "민생경제 활력 제고",
          budget: "3,858억 원 (+1,420억)",
          items: [
            ["변경", "지역사랑상품권 보상금(1,200억): 총 1.5조 원 발행, 연중 10% 캐시백(월 50만 원 한도)"],
            ["신규", "1만원 임대료 빈점포 다시채움(5억): 5개 권역 50개 점포 임대료 지원"],
            ["확대", "금융지원: 소상공인 이차보전(663억), 중소기업 이차보전(465억), 부산신보 출연(52억)"],
          ],
        },
        {
          title: "지역산업 혁신생태계 조성",
          budget: "1,343억 원 (+95억)",
          items: [
            ["마무리", "창업거점 마무리: 부산 그린스타트업타운(30억), 글로벌 창업허브 부산(20억)"],
            ["신규", "해양수도 벤처펀드(50억): 지역 창업·벤처 육성 모펀드 조성"],
            ["확대", "첨단·산단: 전력반도체 테스트베드(151억), SMR 보조기기(24억), 서부산스마트밸리(15억)"],
          ],
        },
        {
          title: "미래성장 인재·연구 혁신",
          budget: "3,742억 원 (+40억)",
          items: [
            ["신규", "동남권 R&D·공유대학: 부울경 협업 R&D(15억), 거점국립대 공유대학(45억)"],
            ["마무리", "연구 인프라 개소: 탄성소재연구소('27 하반기, 8억), 중입자치료센터('27 말, 2억)"],
            ["신규", "부산청년미래인재학교(15억): 기업-대학 연계 전략산업 직무훈련"],
          ],
        },
        {
          title: "청년이 모여드는 미래도시",
          budget: "1,089억 원 (+447억)",
          items: [
            ["확대", "근속·자산: 중소기업 3년 근속 시 2년간 최대 240만 원(35억), 자산형성 7천 명(187억)"],
            ["신규", "청년 첫경력 보장: 공공형(84억)·민간형(177억) 미취업 청년 1,000명 1년 일경험"],
            ["신규", "주거·탐색: 임차보증금 이자(25억), 월세플러스 월 20만 원(25억), 자기탐색보장제(2억)"],
          ],
        },
      ],
    },
    {
      title: "③ 어디나 살기좋은 균형성장도시",
      budget: "1조 7,519억 원",
      meta: "전년 1조 5,534억 원 대비 +12.8% (+1,985억)",
      color: "#36A755",
      themeClass: "theme-green",
      subTasks: [
        { name: "도시공간 혁신", y26: 3760, y27: 3906, diff: "+146" },
        { name: "스마트 안전도시", y26: 1572, y27: 2009, diff: "+437" },
        { name: "저탄소 그린파크", y26: 3569, y27: 4570, diff: "+1,001" },
        { name: "시민교통 체계", y26: 6633, y27: 7034, diff: "+401" },
      ],
      top10: [
        { name: "전기자동차 구매지원", val: 903, type: "확대" },
        { name: "중앙대로 확장공사", val: 558, type: "마무리" },
        { name: "대중교통비 환급지원", val: 555, type: "확대" },
        { name: "엄궁대교 건설", val: 530, type: "확대" },
        { name: "승학터널 민간투자", val: 286, type: "확대" },
        { name: "대중교통 통합할인", val: 200, type: "마무리" },
        { name: "수정산터널 재정지원", val: 186, type: "확대" },
        { name: "동천본류 비점오염", val: 133, type: "마무리" },
        { name: "망미동 15분 우리동네", val: 69, type: "마무리" },
        { name: "민락1지구 재해정비", val: 58, type: "마무리" },
      ],
      cards: [
        {
          title: "미래지향적 도시공간 혁신",
          budget: "3,906억 원 (+146억)",
          items: [
            ["마무리", "간선도로 확충: 중앙대로 확장 마무리(558억), 엄궁대교(530억), 승학터널(286억)"],
            ["확대", "수정산터널 무료화(186억): '27.4월 민자운영 종료에 따른 통행료 무료화"],
            ["신규", "공간재편·재생: 2040 부산도시기본계획(5억), 도시재생 12곳(망미동 69억 등)"],
          ],
        },
        {
          title: "현장중심 스마트 안전도시",
          budget: "2,009억 원 (+437억)",
          items: [
            ["신규", "화재안전 전수조사(24억): 공장·창고 9,083동 화재안전 취약성 조사"],
            ["확대", "소방장비 보강: 특수구급차 21대 교체(38억), 소방차량 16대 교체·소방정 건조(55억)"],
            ["마무리", "재해위험지 정비: 자연재해위험지 16곳(민락1지구 58억 등), 풍수해 3곳, 붕괴 3곳"],
          ],
        },
        {
          title: "저탄소 그린·파크시티 조성",
          budget: "4,570억 원 (+1,001억)",
          items: [
            ["신규", "시민 기후보험(8억): 온열·한랭·감염병 진단비 10만 원, 사망 위로금 300만 원 등"],
            ["확대", "전기자동차 보급(903억): 구매지원 물량 9,096대 → 9,400대 확대"],
            ["마무리", "녹색환경·여가: 동천본류 비점오염 저감(133억), 사상숲체험 교육관(33억)"],
          ],
        },
        {
          title: "지속가능한 시민교통 체계",
          budget: "7,034억 원 (+401억)",
          items: [
            ["확대", "부산형 대중교통 통합패스 일원화: 동백패스(200억)+K-패스(555억) '27.5월 통합 전환"],
            ["신규", "도시철도 양산선(38억): '27년 1월 개통 및 2호선 연결구간 운영 지원"],
            ["확대", "교통안전시설(33억): 도로 노면표시 불량구간 30km 집중 정비"],
          ],
        },
      ],
    },
    {
      title: "④ 모두가 건강한 시민행복도시",
      budget: "9조 540억 원",
      meta: "전년 8조 946억 원 대비 +11.9% (+9,594억)",
      color: "#E64437",
      themeClass: "theme-coral",
      subTasks: [
        { name: "두터운 복지 상생", y26: 37510, y27: 43438, diff: "+5,928" },
        { name: "활기찬 노후 행복", y26: 28015, y27: 30332, diff: "+2,317" },
        { name: "따뜻한 가정 돌봄", y26: 12794, y27: 13847, diff: "+1,053" },
        { name: "건강한 안심도시", y26: 2627, y27: 2923, diff: "+296" },
      ],
      top10: [
        { name: "기초연금 지급", val: 23931, type: "확대" },
        { name: "아동수당 지급", val: 1976, type: "확대" },
        { name: "장애인연금 지급", val: 1212, type: "확대" },
        { name: "한부모가족 양육비", val: 524, type: "확대" },
        { name: "긴급복지(우선드림)", val: 372, type: "확대" },
        { name: "교사대아동비율 개선", val: 341, type: "신규" },
        { name: "아이맞이지원금", val: 330, type: "신규" },
        { name: "어린이집 필요경비", val: 196, type: "변경" },
        { name: "산모신생아 건강관리", val: 171, type: "확대" },
        { name: "부산형 통합돌봄", val: 160, type: "확대" },
      ],
      cards: [
        {
          title: "결혼·출산 (신규 집중)",
          budget: "신규 핵심 지원",
          items: [
            ["신규", "혼인지원금 가구당 100만 원 지급"],
            ["신규", "아이맞이지원금(330억): 첫째 1천만, 둘째 1천2백만, 셋째 1천5백만 원"],
            ["확대", "산모신생아 건강관리(171억): 지원인원 7,500명 → 11,000명 확대 (+46.7%)"],
          ],
        },
        {
          title: "영유아·아동·청소년",
          budget: "돌봄·교육 강화",
          items: [
            ["신규", "교사:아동 비율 개선(341억): 0세 1:2, 1세 1:4"],
            ["확대", "아동수당(1,976억): 만 10세 미만 확대 / 아동기본수당(133억): 월 20만 원(가정보육 +30만)"],
            ["신규", "해돋이 어린이병원(2곳, 4억) 운영 및 부산 어린이병원 건립 착공(100억)"],
          ],
        },
        {
          title: "취약계층·응급의료",
          budget: "안전망·의료 확충",
          items: [
            ["확대", "부산형 통합돌봄(160억): 대상 1.4만 명 → 2만 명 확대 (+42.9%)"],
            ["확대", "우선드림 긴급복지(372억): 생계비 30만 원 선지급"],
            ["신규", "응급 순차진료 2,370명(+97.5%) 및 계약형 지역필수의사 26명 지원(13억)"],
          ],
        },
        {
          title: "신중년·어르신·보훈",
          budget: "활기찬 노후 지원",
          items: [
            ["확대", "기초연금 지급(2조 3,931억): 월 34.9만 원 → 38만 원 인상 (+8.9%)"],
            ["확대", "노인요양 종사자 수당 60세 이상 확대 (2,345명 → 3,951명, +68.5%)"],
            ["확대", "보훈명예수당 단가 인상 (월 5만 원 → 6만 원, +20.0%)"],
          ],
        },
      ],
    },
  ];

  let activePillar = 0;
  let activeTopFilter = "전체";

  function renderPillar(idx) {
    activePillar = idx;
    const p = pillarsData[idx];

    document.querySelectorAll(".pillar-tab").forEach((btn, i) => {
      const isAct = i === idx;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", String(isAct));
    });

    const banner = document.getElementById("pillarBanner");
    banner.className = `pillar-banner ${p.themeClass}`;
    banner.style.background = p.color;
    banner.innerHTML = `
      <div>
        <h3>${p.title}</h3>
        <p style="opacity:0.9;font-size:14px;">${p.meta}</p>
      </div>
      <div class="pillar-banner-stat">${p.budget}</div>
    `;

    // Sub-tasks comparison chart
    const subHost = document.getElementById("pillarSubChart");
    const maxSub = Math.max(...p.subTasks.map((s) => Math.max(s.y26, s.y27))) * 1.15;
    subHost.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;margin-top:12px;">
        ${p.subTasks
          .map((s) => {
            const w26 = (s.y26 / maxSub) * 100;
            const w27 = (s.y27 / maxSub) * 100;
            return `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:5px;">
                  <span>${s.name}</span>
                  <span>${s.y27.toLocaleString()}억 (${s.diff}억)</span>
                </div>
                <div style="display:flex;flex-direction:column;gap:4px;">
                  <div class="top-bar-track" style="height:10px;">
                    <div class="top-bar-fill" style="width:${w26}%;background:#CBD5E1;"></div>
                  </div>
                  <div class="top-bar-track" style="height:14px;">
                    <div class="top-bar-fill" style="width:${w27}%;background:${p.color};"></div>
                  </div>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    // Filter pills for TOP 10
    const filterHost = document.getElementById("topFilterPills");
    const types = ["전체", ...new Set(p.top10.map((t) => t.type))];
    if (!types.includes(activeTopFilter)) activeTopFilter = "전체";
    filterHost.innerHTML = types
      .map(
        (t) =>
          `<button class="filter-pill ${t === activeTopFilter ? "active" : ""}" data-type="${t}">${t}</button>`
      )
      .join("");

    filterHost.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTopFilter = btn.dataset.type;
        renderPillarTop(p);
        filterHost.querySelectorAll(".filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });

    renderPillarTop(p);

    // Detail cards
    const cardsHost = document.getElementById("pillarCardsGrid");
    cardsHost.innerHTML = p.cards
      .map(
        (c) => `
        <article class="sub-detail-card">
          <div class="sub-detail-head">
            <h4>${c.title}</h4>
            <span class="sub-budget-badge">${c.budget}</span>
          </div>
          <ul class="sub-detail-list">
            ${c.items
              .map(([tag, text]) => {
                const cls =
                  tag === "신규" ? "b-new" : tag === "확대" ? "b-exp" : tag === "변경" ? "b-chg" : "b-fin";
                return `<li><span class="badge-inline ${cls}">${tag}</span>${text}</li>`;
              })
              .join("")}
          </ul>
        </article>
      `
      )
      .join("");
  }

  function renderPillarTop(p) {
    const topHost = document.getElementById("pillarTopChart");
    const items = activeTopFilter === "전체" ? p.top10 : p.top10.filter((t) => t.type === activeTopFilter);
    const maxV = Math.max(...p.top10.map((t) => t.val));

    topHost.innerHTML = `
      <div class="top-list">
        ${items
          .map((t) => {
            const w = (t.val / maxV) * 100;
            const barCol = t.type === "신규" ? "#E64437" : p.color;
            return `
              <div class="top-item">
                <span class="top-name" title="${t.name}">${t.name}</span>
                <div class="top-bar-track">
                  <div class="top-bar-fill" style="width:${w}%;background:${barCol};"></div>
                </div>
                <span class="top-val">${t.val.toLocaleString()}억 [${t.type}]</span>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  document.querySelectorAll(".pillar-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTopFilter = "전체";
      renderPillar(Number(btn.dataset.pillar));
    });
  });

  /* 4. 16개 중점추진과제 전체 지형도 */
  const allTasks = [
    { id: 1, label: "①-1 해양수도 핵심기반", growth: 49.8, budget: 2645, diff: 879, color: "#4582F5" },
    { id: 2, label: "①-2 해양 AI 대전환", growth: 52.5, budget: 1040, diff: 358, color: "#4582F5" },
    { id: 3, label: "①-3 라이프스타일 관광", growth: 18.0, budget: 4028, diff: 615, color: "#4582F5" },
    { id: 4, label: "①-4 모두의 스포츠도시", growth: 28.1, budget: 2376, diff: 521, color: "#4582F5" },
    { id: 5, label: "②-1 민생경제 활력제고", growth: 58.2, budget: 3858, diff: 1420, color: "#FFBB00" },
    { id: 6, label: "②-2 지역산업 혁신생태계", growth: 7.6, budget: 1343, diff: 95, color: "#FFBB00" },
    { id: 7, label: "②-3 미래성장 인재·연구", growth: 1.1, budget: 3742, diff: 40, color: "#FFBB00" },
    { id: 8, label: "②-4 청년 모여드는 미래", growth: 69.6, budget: 1089, diff: 447, color: "#FFBB00" },
    { id: 9, label: "③-1 도시공간 혁신", growth: 3.9, budget: 3906, diff: 146, color: "#36A755" },
    { id: 10, label: "③-2 스마트 안전도시", growth: 27.8, budget: 2009, diff: 437, color: "#36A755" },
    { id: 11, label: "③-3 저탄소 그린·파크", growth: 28.0, budget: 4570, diff: 1001, color: "#36A755" },
    { id: 12, label: "③-4 시민교통 체계", growth: 6.0, budget: 7034, diff: 401, color: "#36A755" },
    { id: 13, label: "④-1 두터운 복지 상생", growth: 15.8, budget: 43438, diff: 5928, color: "#E64437" },
    { id: 14, label: "④-2 활기찬 노후 행복", growth: 8.3, budget: 30332, diff: 2317, color: "#E64437" },
    { id: 15, label: "④-3 따뜻한 가정 돌봄", growth: 8.2, budget: 13847, diff: 1053, color: "#E64437" },
    { id: 16, label: "④-4 건강한 안심도시", growth: 11.3, budget: 2923, diff: 296, color: "#E64437" },
  ];

  let currentSort = "growth";
  let currentQuery = "";

  function renderTasksList() {
    const host = document.getElementById("tasksChartList");
    let list = allTasks.filter((t) => t.label.toLowerCase().includes(currentQuery.toLowerCase()));

    if (currentSort === "growth") {
      list.sort((a, b) => b.growth - a.growth);
    } else if (currentSort === "budget") {
      list.sort((a, b) => b.budget - a.budget);
    } else {
      list.sort((a, b) => a.id - b.id);
    }

    if (list.length === 0) {
      host.innerHTML = `<p style="padding:20px;text-align:center;color:#64748B;">검색어와 일치하는 과제가 없습니다.</p>`;
      return;
    }

    const maxMetric = currentSort === "budget" ? 43438 : 75;
    host.innerHTML = list
      .map((t) => {
        const w =
          currentSort === "budget"
            ? Math.max((t.budget / maxMetric) * 100, 3)
            : (t.growth / maxMetric) * 100;
        return `
          <div class="task-row">
            <span class="task-label">${t.label}</span>
            <div class="task-track">
              <div class="task-fill" style="width:${w}%;background:${t.color};"></div>
            </div>
            <span class="task-stat">+${t.growth}% ('27년 ${t.budget.toLocaleString()}억 / +${t.diff.toLocaleString()}억)</span>
          </div>
        `;
      })
      .join("");
  }

  document.querySelectorAll(".sort-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentSort = btn.dataset.sort;
      document.querySelectorAll(".sort-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderTasksList();
    });
  });

  document.getElementById("taskSearchInput").addEventListener("input", (e) => {
    currentQuery = e.target.value.trim();
    renderTasksList();
  });

  /* 5. 생애주기별 복지 Tabs */
  const lifecycleData = [
    [
      { title: "혼인지원금", desc: "신혼부부 가구당 100만 원 신규 지원" },
      { title: "아이맞이지원금", desc: "첫째 1천만 · 둘째 1천2백만 · 셋째 1천5백만 원" },
      { title: "산모신생아 건강관리", desc: "지원인원 7,500명 → 11,000명 확대 (+46.7%)" },
      { title: "출산·양육 친화", desc: "출생 초기 가정 경제적 부담 집중 경감" },
    ],
    [
      { title: "교사:아동 비율 개선", desc: "0세반 1:2, 1세반 1:4로 보육 품질 대폭 향상" },
      { title: "아동수당 확대", desc: "지급 대상을 만 10세 미만까지 확대 (1,976억)" },
      { title: "아동기본수당", desc: "월 20만 원 지급 (가정보육 시 월 30만 원 추가)" },
      { title: "어린이병원 확충", desc: "해돋이 어린이병원(2곳) 운영 · 부산어린이병원 착공" },
    ],
    [
      { title: "부산형 통합돌봄", desc: "돌봄 대상 1.4만 명 → 2만 명 확대 (+42.9%)" },
      { title: "우선드림 긴급복지", desc: "위기가구 생계비 30만 원 선지급 지원" },
      { title: "발달장애인 보험", desc: "발달장애인 배상책임보험 신규 가입 지원" },
      { title: "응급·필수의료", desc: "응급 순차진료 2,370명(+97.5%) · 필수의사 26명" },
    ],
    [
      { title: "기초연금 인상", desc: "월 34.9만 원 → 38만 원 인상 (+8.9%)" },
      { title: "신중년 일자리", desc: "50+복합지원센터 · 시니어 커리어링크 운영" },
      { title: "노인요양 종사자 수당", desc: "60세 이상 확대 (2,345명 → 3,951명, +68.5%)" },
      { title: "보훈명예수당 인상", desc: "월 5만 원 → 6만 원으로 20.0% 인상" },
    ],
  ];

  function renderLifecycle(idx) {
    document.querySelectorAll(".lc-tab").forEach((b, i) => b.classList.toggle("active", i === idx));
    const host = document.getElementById("lifecycleContent");
    host.innerHTML = lifecycleData[idx]
      .map(
        (item) => `
        <div class="lc-item">
          <strong>${item.title}</strong>
          <span>${item.desc}</span>
        </div>
      `
      )
      .join("");
  }

  document.querySelectorAll(".lc-tab").forEach((btn) => {
    btn.addEventListener("click", () => renderLifecycle(Number(btn.dataset.lc)));
  });

  // Initial render
  renderAccountChart();
  renderRevenueCharts();
  renderPillar(0);
  renderTasksList();
  renderLifecycle(0);
})();
