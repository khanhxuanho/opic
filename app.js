/**
 * MASTER OPIC EXAM SIMULATOR - APPLICATION LOGIC
 * Built with HTML5, JavaScript & jQuery
 * Data Source: Master OPIc English Book (71 topics) + 18 supplementary topics (opic_extra.js)
 */

(function ($) {
  'use strict';

  // Xác thực tham số URL ?khanhopic (nếu không có sẽ ra trang trắng)
  const _search = window.location.search || '';
  let _valid = false;
  try {
    const _p = new URLSearchParams(_search);
    _valid = _p.has('khanhopic');
  } catch (e) {}
  if (!_valid && _search.toLowerCase().includes('khanhopic')) {
    _valid = true;
  }
  if (!_valid) {
    document.documentElement.innerHTML = '<head><title></title></head><body style="background:#fff;"></body>';
    return;
  }

  // =========================================================================
  // STANDARD QUESTION 1: SELF-INTRODUCTION (MANDATORY IN ALL ACTFL OPIC EXAMS)
  // =========================================================================
  const OPIC_QUESTION_1_SELF_INTRO = {
    id: "opic_q1_self_intro",
    chapter: 1,
    chapter_title: "Warm-up & Introduction",
    topic_number: 1,
    title: "Self-Introduction (Giới Thiệu Bản Thân)",
    category: "Warm-up bắt buộc",
    level: "IM",
    suitable_levels: ["NH", "IL", "IM", "IH", "AL", "AH"],
    type: "Warm-up",
    prep_time_sec: 5,
    response_time_sec: 90,
    question: "Let's start the interview now. Tell me a little bit about yourself.",
    question_vn: "Chúng ta hãy bắt đầu bài phỏng vấn ngay bây giờ. Bạn hãy giới thiệu một chút về bản thân mình nhé.",
    sample_answer: "Hello Ava, it's a great pleasure to take this interview with you today. My name is Alex, and I am currently in my mid-twenties. I live in an apartment with my family in the central area of the city. As for my daily routine, I work at a marketing company, which keeps me quite busy during weekdays. In my spare time, I love listening to pop music, watching movies at the cinema, and going for a jog in the nearby park to stay in shape. People often describe me as an outgoing and friendly person who enjoys meeting new friends and traveling to explore new cultures. That's a brief summary about me, and I am truly excited to answer your next questions!",
    idea_development: [
      "Introduction: Greeting Ava, Stating full name and age",
      "Body 1: Current living place and daily occupation or study",
      "Body 2: Favorite hobbies and sports (movies, music, jogging)",
      "Conclusion: Personality description and polite closing remark"
    ],
    vocabulary: [
      { term: "Pleasure", meaning: "Niềm vui, sự hân hạnh" },
      { term: "Daily routine", meaning: "Thói quen sinh hoạt thường nhật" },
      { term: "Stay in shape", meaning: "Giữ gìn vóc dáng / sức khỏe" },
      { term: "Outgoing", meaning: "Cởi mở, hòa đồng, thân thiện" },
      { term: "Explore", meaning: "Khám phá, trải nghiệm điều mới lạ" }
    ],
    grammar_pointer: "Sử dụng thì Hiện tại đơn (Present Simple) để miêu tả bản thân, công việc và sở thích. Dùng liên từ 'as for', 'not only... but also' để câu nói mạch lạc hơn.",
    useful_expressions: [
      { expression: "It's a great pleasure to take this interview...", meaning: "Rất vui/hân hạnh được tham gia buổi phỏng vấn này..." },
      { expression: "In my spare time, I love...", meaning: "Vào thời gian rảnh rỗi, tôi thích..." },
      { expression: "People often describe me as...", meaning: "Mọi người thường nhận xét tôi là người..." }
    ]
  };

  // =========================================================================
  // 1. GLOBAL STATE & CONFIGURATION
  // =========================================================================
  const State = {
    currentTab: 'exam-tab',
    currentStep: 1,
    selectedLevel: 'IM',
    questionCount: 15,       // Luôn 15 câu (theo yêu cầu: mỗi lần thi là 15 câu)
    customSelectedTopicIds: [], // Specific topics if chosen in Step 1
    survey: {
      occupation: 'business',
      classes: 'no',
      housing: 'family',
      leisure: ['movies', 'parks', 'beach', 'tv'],
      hobbies: ['music', 'cooking', 'games'],
      sports: ['jogging', 'gym', 'swimming'],
      travel: ['domestic', 'overseas']
    },
    // Exam runtime state
    examQuestions: [],       // Question objects for current test
    currentQIndex: 0,        // 0 to (total - 1)
    examAnswers: [],         // Stored responses: { qIndex, audioUrl, audioBlob, transcript, durationSec }
    examPhase: 'idle',       // 'reading' | 'think' | 'recording' | 'finished'
    timerInterval: null,
    remainingSeconds: 0,
    totalSeconds: 0,
    canReplay: false,
    hasReplayed: false,
    examTotalInterval: null,
    speechToken: 0,
    isAdvancing: false,
    forceFinish: false,
    currentChunks: [],
    examRemainingTotal: 0,
    answerElapsed: 0,
    totalSpokenSeconds: 0,
    isPracticeSingleMode: false,

    // Hardware & Media
    mediaStream: null,
    mediaRecorder: null,
    recordedChunks: [],
    audioContext: null,
    analyserNode: null,
    animFrameId: null,
    speechRecognition: null,
    currentTranscript: '',
    synth: window.speechSynthesis,
    englishVoice: null
  };

  // Helper map for level response times in seconds
  const LEVEL_SPEAK_TIME = {
    'NH': 45,
    'IL': 60,
    'IM': 90,
    'IH': 120,
    'AL': 120,
    'AH': 150
  };

  const EXAM_TOTAL_SEC = 40 * 60;   // OPIc thật: tổng thời gian 40 phút
  const MAX_ANSWER_SEC = 180;       // Giới hạn an toàn cho 1 câu (không hiển thị đếm ngược)
  const MIN_SURVEY_ITEMS = 12;      // Phần 2 khảo sát: chọn tối thiểu 12 hoạt động
  const RECENT_KEY = 'opic_recent_topics_v1';

  // =========================================================================
  // 2. INITIALIZATION
  // =========================================================================
  $(document).ready(function () {
    console.log("Master OPIc Exam Simulator Initialized.");
    if (typeof window.OPIC_DATA === 'undefined') {
      alert("Lỗi: Không tìm thấy dữ liệu opic_data.js. Hãy đảm bảo file opic_data.js cùng thư mục.");
      return;
    }

    initVoices();
    initSpeechRecognition();
    bindEvents();
    $('#bank-tab-count').text(window.OPIC_DATA.topics.length);
    renderQuestionBank();
    renderCustomTopicPicker();
    updateSurveyCountDisplay();
    updateLevelDetailDisplay(State.selectedLevel);
  });

  // Pick best English voice for Ava
  function initVoices() {
    if (!State.synth) return;
    function pickVoice() {
      const voices = State.synth.getVoices();
      const usFemale = voices.find(v => (v.lang.startsWith('en') && (v.name.includes('Female') || v.name.includes('Zira') || v.name.includes('Samantha') || v.name.includes('Google US English'))));
      const anyEn = voices.find(v => v.lang.startsWith('en'));
      State.englishVoice = usFemale || anyEn || voices[0] || null;
    }
    pickVoice();
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = pickVoice;
    }
  }

  // Speech to text setup
  function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = function (event) {
          let interimTranscript = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript + ' ';
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }

          if (finalTranscript) {
            State.currentTranscript += finalTranscript;
          }
          const display = State.currentTranscript + (interimTranscript ? ' <span style="color:#60a5fa;">' + interimTranscript + '</span>' : '');
          $('#transcript-content').html(display || 'Đang lắng nghe câu trả lời của bạn...');
        };

        recognition.onerror = function (e) {
          console.warn("Speech recognition error:", e.error);
        };

        State.speechRecognition = recognition;
      } catch (e) {
        console.warn("Could not init SpeechRecognition", e);
      }
    }
  }

  // =========================================================================
  // 3. EVENT BINDINGS
  // =========================================================================
  function bindEvents() {
    // 3.1 Nav Tabs
    $('.nav-btn').on('click', function () {
      const targetTab = $(this).data('tab');
      if (targetTab) {
        switchTab(targetTab);
      }
    });

    // 3.2 Background Survey Chips
    $('.options-chip-group .chip-option').on('click', function () {
      const $group = $(this).closest('.options-chip-group');
      const groupKey = $group.data('group');

      if (groupKey === 'occupation' || groupKey === 'housing' || groupKey === 'classes') {
        // Single select
        $group.find('.chip-option').removeClass('selected');
        $(this).addClass('selected');
        State.survey[groupKey] = $(this).data('val');
      } else {
        // Multi select
        $(this).toggleClass('selected');
        const selectedVals = [];
        $group.find('.chip-option.selected').each(function () {
          selectedVals.push($(this).data('val'));
        });
        State.survey[groupKey] = selectedVals;
      }

      updateSurveyCountDisplay();
    });

    // 3.4 Wizard Navigation
    $('#btn-survey-next').on('click', function () {
      if (countSurveyActivities() < MIN_SURVEY_ITEMS) {
        alert('Theo quy chế khảo sát OPIc, bạn cần chọn tối thiểu ' + MIN_SURVEY_ITEMS + ' hoạt động ở Phần 2 (Giải trí, Sở thích, Thể thao, Du lịch).');
        return;
      }
      goToWizardStep(2);
    });

    $('#btn-level-back').on('click', function () {
      goToWizardStep(1);
    });

    $('#btn-level-next').on('click', function () {
      goToWizardStep(3);
    });

    $('#btn-hardware-back').on('click', function () {
      goToWizardStep(2);
    });

    $('#btn-start-exam').on('click', function () {
      State.isPracticeSingleMode = false;
      startMockExam();
    });

    $('#btn-restart-exam').on('click', function () {
      resetExamState();
      goToWizardStep(1);
    });

    // 3.5 Level Cards Selection (Step 2)
    $('.level-card').on('click', function () {
      $('.level-card').removeClass('selected');
      $(this).addClass('selected');
      State.selectedLevel = $(this).data('level');
      updateLevelDetailDisplay(State.selectedLevel);

    });

    // 3.6 Step 3 Hardware Tests
    $('#btn-test-audio').on('click', function () {
      testAvaVoice();
    });

    $('#btn-test-mic').on('click', function () {
      testMicrophone();
    });

    // 3.7 Exam Room Controls
    $('#btn-replay-question').on('click', function () {
      handleReplayQuestion();
    });

    $('#btn-replay-unlimited').on('click', function () {
      handleReplayUnlimited();
    });

    $('#btn-next-question').on('click', function () {
      handleNextQuestion();
    });

    // Translate toggle
    $('#btn-show-translate').on('click', function () {
      const vn = $('#exam-q-text-vn');
      const isHidden = vn.css('display') === 'none';
      if (isHidden) {
        vn.slideDown(150);
        $(this).text('🙈 Ẩn bản dịch');
      } else {
        vn.slideUp(150);
        $(this).text('🌐 Xem dịch tiếng Việt');
      }
    });

    // Suggestion toggle
    $('#btn-show-suggestion').on('click', function () {
      const box = $('#suggestion-box');
      const isHidden = box.is(':hidden');
      if (isHidden) {
        buildSuggestion();
        box.slideDown(200);
        $(this).html('<svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"/></svg> 🙈 Ẩn gợi ý (Hide)');
      } else {
        box.slideUp(200);
        $(this).html('<svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg> 💡 Gợi ý trả lời (Show Suggestion)');
      }
    });

    $('#btn-quit-exam').on('click', function () {
      if (confirm("Bạn có chắc chắn muốn thoát khỏi phòng thi OPIc? Kết quả bài thi hiện tại sẽ không được lưu.")) {
        stopExamClock();
        State.forceFinish = false;
        State.isAdvancing = false;
        stopAllTimersAndAudio();
        goToWizardStep(1);
      }
    });

    // 3.8 Question Bank Filters
    $('#bank-search-input').on('input', debounce(function () {
      filterQuestionBank();
    }, 250));

    $('#filter-level, #filter-chapter, #filter-type').on('change', function () {
      filterQuestionBank();
    });

    // 3.9 Modal Drawer
    $('#modal-close-btn, #topic-detail-modal').on('click', function (e) {
      if (e.target === this || $(e.target).hasClass('modal-close-btn')) {
        closeModal();
      }
    });

    $('#modal-btn-speak-q').on('click', function () {
      const text = $('#modal-question-en').text();
      speakText(text);
    });

    $('#modal-btn-read-sample').on('click', function () {
      const text = $('#modal-sample-answer').text();
      speakText(text);
    });

    $('#modal-btn-practice-now').on('click', function () {
      const topicId = $(this).data('topic-id');
      if (topicId) {
        closeModal();
        startSingleQuestionPractice(topicId);
      }
    });
  }

  // Đếm số hoạt động Phần 2 (giải trí + sở thích + thể thao + du lịch)
  function countSurveyActivities() {
    const sv = State.survey;
    return (sv.leisure || []).length + (sv.hobbies || []).length + (sv.sports || []).length + (sv.travel || []).length;
  }

  function updateSurveyCountDisplay() {
    const total = countSurveyActivities();
    const ok = total >= MIN_SURVEY_ITEMS;
    $('#survey-selected-count').text(total).css('color', ok ? '#15803d' : '#b91c1c');
    $('#survey-valid-badge')
      .text(ok ? 'HỢP LỆ' : 'CẦN CHỌN THÊM ' + (MIN_SURVEY_ITEMS - total))
      .css({ background: ok ? '#dcfce7' : '#fee2e2', color: ok ? '#15803d' : '#b91c1c' });
    $('#survey-counter-box').css({ background: ok ? '#f0fdf4' : '#fef2f2', 'border-color': ok ? '#bbf7d0' : '#fecaca' });
    $('#btn-survey-next').prop('disabled', !ok).css('opacity', ok ? 1 : 0.55);
  }

  // Render topic checkboxes for custom selection
  function renderCustomTopicPicker() {
    const $container = $('#custom-topic-list');
    if (!$container.length) return;
    $container.empty();

    const topics = window.OPIC_DATA ? window.OPIC_DATA.topics : [];
    topics.forEach(t => {
      const item = $(`
        <label class="custom-topic-item">
          <input type="checkbox" value="${t.id}">
          <span>[Chương ${t.chapter}] <strong>${escapeHtml(t.title)}</strong> (${t.type})${t.supplementary ? ' - bổ sung' : ''}</span>
        </label>
      `);

      item.find('input').on('change', function () {
        const val = $(this).val();
        if ($(this).is(':checked')) {
          if (!State.customSelectedTopicIds.includes(val)) {
            State.customSelectedTopicIds.push(val);
          }
        } else {
          State.customSelectedTopicIds = State.customSelectedTopicIds.filter(id => id !== val);
        }
      });

      $container.append(item);
    });
  }

  // =========================================================================
  // 4. TAB & WIZARD NAVIGATION
  // =========================================================================
  function switchTab(tabId) {
    State.currentTab = tabId;
    $('.nav-btn').removeClass('active');
    $(`.nav-btn[data-tab="${tabId}"]`).addClass('active');

    $('.tab-view').removeClass('active');
    $(`#${tabId}`).addClass('active');

    if (tabId !== 'exam-tab' && State.examPhase !== 'idle' && State.examPhase !== 'finished') {
      if (State.synth && State.synth.speaking) {
        State.synth.cancel();
      }
    }
  }

  function goToWizardStep(stepNum) {
    State.currentStep = stepNum;

    $('.wizard-step').removeClass('active completed');
    for (let i = 1; i <= 5; i++) {
      if (i < stepNum) {
        $(`#step-nav-${i}`).addClass('completed');
      } else if (i === stepNum) {
        $(`#step-nav-${i}`).addClass('active');
      }
    }

    $('.wizard-page').hide();
    $(`#wizard-step-${stepNum}`).show();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateLevelDetailDisplay(lvl) {
    const levelInfo = (window.OPIC_DATA && window.OPIC_DATA.levels && window.OPIC_DATA.levels[lvl]) || {};
    $('#level-detail-name').text(`${lvl} - ${levelInfo.name || ''} (Khung ACTFL: ${levelInfo.actfl_level || ''})`);
    $('#level-detail-desc').html(`
      <strong>Tiêu chuẩn đánh giá:</strong> ${levelInfo.description || ''}<br/>
      <strong>Đặc điểm đề thi:</strong> ${levelInfo.exam_characteristics || ''}<br/>
      <strong>Thời lượng khuyên dùng:</strong> <em>${LEVEL_SPEAK_TIME[lvl] || 90} giây / câu</em>
    `);
  }

  // =========================================================================
  // 5. HARDWARE TESTING (STEP 3)
  // =========================================================================
  function testAvaVoice() {
    speakText("Hello! I am Ava, your ACTFL English examiner for the OPIc test. Can you hear me clearly?", function () {
      $('#btn-test-audio').addClass('btn-primary').html('Đã nghe tốt ✓');
    });
  }

  async function testMicrophone() {
    const $status = $('#mic-status-msg');
    $status.html('<span style="color:#d97706;">Đang yêu cầu quyền truy cập Microphone...</span>');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      State.mediaStream = stream;
      $status.html('<span style="color:#10b981;">✓ Microphone hoạt động tốt! Sẵn sàng ghi âm bài thi.</span>');
      $('#btn-test-mic').addClass('btn-primary').html('Microphone đã sẵn sàng ✓');
    } catch (err) {
      console.warn("Microphone access error:", err);
      $status.html('<span style="color:#ef4444;">⚠ Không thể truy cập Microphone. Hãy bấm cho phép mic trên thanh địa chỉ trình duyệt. Bạn vẫn có thể tiếp tục thi mô phỏng.</span>');
    }
  }

  // =========================================================================
  // 6. EXAM GENERATION ALGORITHM (WITH MANDATORY QUESTION 1 SELF-INTRO)
  // =========================================================================
  // Câu hỏi dạng role-play (để tách khỏi combo thường)
  const RP_RE = /act (it )?out|give you a situation|ask (him|her|them|the \w+)? ?(three|3)|ask three or four|i'm sorry, but you have a problem|what would you do/i;

  function loadRecentTopics() {
    try {
      const arr = JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
      const set = {};
      arr.forEach(exam => exam.forEach(id => { set[id] = true; }));
      return { exams: arr, set: set };
    } catch (e) {
      return { exams: [], set: {} };
    }
  }

  function saveRecentTopics(exams, usedIds) {
    try {
      const next = exams.concat([usedIds]).slice(-3); // nhớ 3 đề gần nhất để tránh trùng
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch (e) { }
  }

  // Tập từ khóa survey người dùng đã chọn
  function surveyKeySet() {
    const sv = State.survey;
    const set = { '*': true };
    ['leisure', 'hobbies', 'sports', 'travel'].forEach(k => (sv[k] || []).forEach(v => { set[v] = true; }));
    if (sv.occupation === 'business') set.job = true;
    if (sv.occupation === 'student' || sv.classes === 'yes') set.school = true;
    return set;
  }

  // Câu combo của 1 topic: câu chính + 2 câu mở rộng (bỏ câu role-play lẫn trong combo thường)
  function comboQuestionsOf(t) {
    const list = (t.combo || []).filter((c, i) => i === 0 || !RP_RE.test(c.q));
    return list.slice(0, 3);
  }

  // Câu hỏi role-play (câu 11-13): tình huống -> xử lý sự cố -> kinh nghiệm liên quan
  function roleplayQuestionsOf(t) {
    const all = t.combo || [];
    const main = all[0];
    const rest = all.slice(1);
    const rp2 = t.rp2 || rest.filter(c => RP_RE.test(c.q))[0];
    const others = rest.filter(c => c !== rp2);
    const out = [main];
    if (rp2) out.push(rp2);
    others.forEach(c => { if (out.length < 3) out.push(c); });
    return out.slice(0, 3);
  }

  function generateExamQuestions(targetLevel) {
    const allTopics = window.OPIC_DATA.topics || [];
    const keys = surveyKeySet();
    const recent = loadRecentTopics();
    const customSet = {};
    (State.customSelectedTopicIds || []).forEach(id => { customSet[id] = true; });

    const allowed = t => !!customSet[t.id] || (t.tags || ['*']).some(k => keys[k]);
    const specific = t => (t.tags || []).some(k => k !== '*' && keys[k]);
    const levelOk = t => (t.suitable_levels || []).includes(targetLevel) || t.level === targetLevel;

    // Điểm càng thấp càng được ưu tiên: topic bạn chọn > khớp survey > chung; topic vừa thi gần đây bị đẩy xuống
    function rank(list) {
      return list.map(t => ({
        t: t,
        score: Math.random()
          + (customSet[t.id] ? -10 : 0)
          + (specific(t) ? 0 : 0.6)
          + (recent.set[t.id] ? 1.5 : 0)
          + (levelOk(t) ? 0 : 3)
      })).sort((a, b) => a.score - b.score).map(x => x.t);
    }

    const used = {};
    const questions = [];
    function push(t, qObj, examType, examNote, sampleOverride) {
      const base = $.extend(true, {}, t);
      delete base.combo; delete base._extra_vn;
      let sample = sampleOverride !== undefined ? sampleOverride : t.sample_answer;
      if (!sample) sample = 'Chưa có bài mẫu cho câu này (chủ đề bổ sung hoặc câu mở rộng). Gợi ý dàn ý: ' + (t.idea_development || []).join(' -> ');
      questions.push($.extend(base, {
        question: qObj.q,
        question_vn: qObj.vn || '',
        sample_answer: sample,
        examType: examType,
        examNote: examNote,
        qNum: questions.length + 1,
        qIndex: questions.length
      }));
    }

    // --- Câu 1: Self-introduction (bắt buộc) ---
    questions.push($.extend(true, {}, OPIC_QUESTION_1_SELF_INTRO, {
      qIndex: 0, qNum: 1, examType: 'Warm-up', examNote: 'Giới thiệu bản thân (Bắt buộc)'
    }));

    // --- Câu 2-10: 3 combo, mỗi combo 3 câu cùng chủ đề, khác nhóm chủ đề ---
    const comboType = t => !['Role-Play', 'Current Issue', 'Memorable Incident', 'Comparison'].includes(t.type);
    let comboPool = rank(allTopics.filter(t => comboType(t) && comboQuestionsOf(t).length >= 3 && allowed(t)));
    if (comboPool.length < 3) comboPool = rank(allTopics.filter(t => comboType(t) && comboQuestionsOf(t).length >= 3));
    const chosen = [];
    const usedCat = {};
    comboPool.forEach(t => {
      if (chosen.length < 3 && !usedCat[t.cat]) { chosen.push(t); usedCat[t.cat] = true; }
    });
    comboPool.forEach(t => { if (chosen.length < 3 && !chosen.includes(t)) chosen.push(t); });
    chosen.forEach((t, ci) => {
      used[t.id] = true;
      comboQuestionsOf(t).forEach((c, i) => {
        const note = '(Câu mở rộng - sách chỉ có bài mẫu cho câu chính của chủ đề này. Bài mẫu tham khảo:)\n';
        push(t, c, 'Combo ' + (ci + 1) + ' (' + (i + 1) + '/3)', t.title,
          i === 0 ? t.sample_answer : (t.sample_answer ? note + t.sample_answer : ''));
      });
    });

    // --- Câu 11-13: Role-play ---
    let rpPool = rank(allTopics.filter(t => t.type === 'Role-Play' && !used[t.id] && allowed(t)));
    if (!rpPool.length) rpPool = rank(allTopics.filter(t => t.type === 'Role-Play' && !used[t.id]));
    const rpTopic = rpPool[0];
    used[rpTopic.id] = true;
    roleplayQuestionsOf(rpTopic).forEach((c, i) => {
      push(rpTopic, c, 'Role-Play (' + (i + 1) + '/3)', rpTopic.title,
        i === 0 ? rpTopic.sample_answer : (rpTopic.sample_answer ? '(Câu liên quan - bài mẫu tham khảo của tình huống chính:)\n' + rpTopic.sample_answer : ''));
    });

    // --- Câu 14: so sánh quá khứ - hiện tại ---
    const cmpCandidates = allTopics.filter(t => !used[t.id] && (t.type === 'Comparison' || t.cmp) && allowed(t));
    const cmpTopic = rank(cmpCandidates)[0] || rank(allTopics.filter(t => t.type === 'Comparison' || t.cmp))[0];
    used[cmpTopic.id] = true;
    const isCmpTopic = cmpTopic.type === 'Comparison';
    const cmpQ = isCmpTopic ? { q: cmpTopic.question, vn: cmpTopic.question_vn } : { q: cmpTopic.cmp.q, vn: cmpTopic.cmp.vn };
    push(cmpTopic, cmpQ, 'Comparison', cmpTopic.title, isCmpTopic ? cmpTopic.sample_answer : '');

    // --- Câu 15: AL/AH -> vấn đề xã hội; các level còn lại -> trải nghiệm đáng nhớ ---
    const advanced = (targetLevel === 'AL' || targetLevel === 'AH');
    const finalType = advanced ? 'Current Issue' : 'Memorable Incident';
    let finalPool = rank(allTopics.filter(t => t.type === finalType && !used[t.id] && allowed(t)));
    if (!finalPool.length) finalPool = rank(allTopics.filter(t => (t.type === 'Memorable Incident' || t.type === 'Current Issue') && !used[t.id]));
    const finalTopic = finalPool[0];
    used[finalTopic.id] = true;
    push(finalTopic, { q: finalTopic.question, vn: finalTopic.question_vn }, finalTopic.type, finalTopic.title, finalTopic.sample_answer);

    saveRecentTopics(recent.exams, Object.keys(used));
    return questions.slice(0, 15).map((q, idx) => { q.qIndex = idx; q.qNum = idx + 1; return q; });
  }

  // =========================================================================
  // 7. EXAM ROOM CONTROLLER (STEP 4)
  // =========================================================================
  function startMockExam() {
    State.examQuestions = generateExamQuestions(State.selectedLevel);
    State.forceFinish = false;
    State.isAdvancing = false;
    State.currentQIndex = 0;
    State.examAnswers = [];
    State.totalSpokenSeconds = 0;
    State.isPracticeSingleMode = false;

    // Update Top bar UI
    $('#exam-current-target-level')
      .text(State.selectedLevel)
      .attr('class', `badge badge-${State.selectedLevel.toLowerCase()}`);

    goToWizardStep(4);
    startExamClock(EXAM_TOTAL_SEC);
    loadQuestion(0);
  }

  function startSingleQuestionPractice(topicId) {
    const topic = window.OPIC_DATA.topics.find(t => t.id === topicId);
    if (!topic) return;

    State.isPracticeSingleMode = true;
    State.examQuestions = [
      $.extend(true, {}, topic, {
        qIndex: 0,
        qNum: 1,
        examType: topic.type,
        examNote: topic.title
      })
    ];
    State.currentQIndex = 0;
    State.examAnswers = [];
    State.totalSpokenSeconds = 0;

    State.forceFinish = false;
    State.isAdvancing = false;
    stopExamClock();
    $('#exam-total-timer').text('--:--');
    switchTab('exam-tab');
    goToWizardStep(4);
    $('#exam-current-target-level').text(topic.level).attr('class', `badge badge-${topic.level.toLowerCase()}`);
    loadQuestion(0);
  }

  // Đồng hồ tổng 40 phút (như bài thi thật)
  function formatMMSS(sec) {
    sec = Math.max(0, sec);
    return format2Digits(Math.floor(sec / 60)) + ':' + format2Digits(sec % 60);
  }

  function startExamClock(totalSec) {
    stopExamClock();
    State.examRemainingTotal = totalSec;
    $('#exam-total-timer').text(formatMMSS(totalSec)).css('color', '#fbbf24');
    State.examTotalInterval = setInterval(function () {
      State.examRemainingTotal--;
      $('#exam-total-timer').text(formatMMSS(State.examRemainingTotal));
      if (State.examRemainingTotal <= 300) {
        $('#exam-total-timer').css('color', '#f87171');
      }
      if (State.examRemainingTotal <= 0) {
        stopExamClock();
        alert('Đã hết 40 phút làm bài. Bài thi sẽ tự động kết thúc.');
        State.forceFinish = true;
        handleNextQuestion();
      }
    }, 1000);
  }

  function stopExamClock() {
    clearInterval(State.examTotalInterval);
    State.examTotalInterval = null;
  }

  // ─────────────────────────────────────────────────────────────
  // BUILD SUGGESTION — Gợi ý / Sách giải câu trả lời cơ bản
  // ─────────────────────────────────────────────────────────────
  function buildSuggestion() {
    try {
      const qData = State.examQuestions[State.currentQIndex];
      if (!qData) {
        $('#suggestion-content').html('<em>Không có dữ liệu gợi ý cho câu này.</em>');
        return;
      }

      let html = '';

      // 1. BÀI GIẢI MẪU CƠ BẢN (BASIC MODEL ANSWER / SÁCH GIẢI ĐỀ)
      if (qData.id === 'opic_q1_self_intro') {
        html += '<div style="background: rgba(16, 185, 129, 0.12); border: 1px solid #059669; border-left: 4px solid #10b981; border-radius: 8px; padding: 0.85rem; margin-bottom: 0.85rem;">';
        html += '<div style="font-weight: 700; color: #34d399; margin-bottom: 0.5rem; font-size: 0.9rem;">📖 Bài giải mẫu cơ bản (Dễ nói nhất):</div>';
        html += '<div style="display: flex; flex-direction: column; gap: 0.45rem; font-size: 0.85rem; color: #f1f5f9; line-height: 1.5;">';
        html += '<div><strong>1. "Hello Ava, my name is Alex. I am 24 years old."</strong><br><span style="color:#94a3b8; font-size:0.8rem;">&rarr; Xin chào Ava, tôi tên là Alex. Tôi 24 tuổi.</span></div>';
        html += '<div><strong>2. "I live in an apartment in Hanoi with my family."</strong><br><span style="color:#94a3b8; font-size:0.8rem;">&rarr; Tôi sống trong một căn hộ ở Hà Nội cùng gia đình.</span></div>';
        html += '<div><strong>3. "Currently, I work at an office / I am a student."</strong><br><span style="color:#94a3b8; font-size:0.8rem;">&rarr; Hiện tại tôi là nhân viên văn phòng / sinh viên.</span></div>';
        html += '<div><strong>4. "In my free time, I really like listening to music and watching movies."</strong><br><span style="color:#94a3b8; font-size:0.8rem;">&rarr; Vào thời gian rảnh, tôi rất thích nghe nhạc và xem phim.</span></div>';
        html += '<div><strong>5. "I am very glad to take this test today. Thank you!"</strong><br><span style="color:#94a3b8; font-size:0.8rem;">&rarr; Tôi rất vui được tham gia bài thi hôm nay. Cảm ơn Ava!</span></div>';
        html += '</div></div>';
      } else if (qData.sample_answer) {
        html += '<div style="background: rgba(16, 185, 129, 0.12); border: 1px solid #059669; border-left: 4px solid #10b981; border-radius: 8px; padding: 0.85rem; margin-bottom: 0.85rem;">';
        html += '<div style="font-weight: 700; color: #34d399; margin-bottom: 0.45rem; font-size: 0.9rem;">📖 Bài giải mẫu gợi ý (Model Answer):</div>';
        html += '<div style="color: #f1f5f9; font-size: 0.85rem; line-height: 1.65; white-space: pre-line;">' + qData.sample_answer + '</div>';
        html += '</div>';
      }

      // 2. CÂU MỞ ĐẦU ĐƠN GIẢN (SIMPLE STARTERS)
      const type = (qData.type || '').toLowerCase();
      const starters = getSuggestionStarters(type, qData.title || '');
      if (starters.length) {
        html += '<div style="margin-bottom:0.75rem;">';
        html += '<div style="font-weight:700; color:#38bdf8; margin-bottom:0.4rem; font-size:0.88rem;">💬 Các mẫu câu mở đầu cơ bản (Simple Starters):</div>';
        starters.forEach(function (s) {
          html += '<div style="background:#0a1f33; border-left:3px solid #38bdf8; padding:0.35rem 0.7rem; border-radius:5px; margin-bottom:0.3rem; color:#e2e8f0; font-size:0.83rem;">' + s + '</div>';
        });
        html += '</div>';
      }

      // 3. DÀN Ý CƠ BẢN (ANSWER OUTLINE)
      const ideas = qData.idea_development;
      if (ideas && ideas.length) {
        html += '<div style="margin-bottom:0.75rem;">';
        html += '<div style="font-weight:700; color:#a78bfa; margin-bottom:0.4rem; font-size:0.88rem;">📝 Dàn ý từng bước (Answer Outline):</div>';
        html += '<ol style="margin:0; padding-left:1.3rem; color:#cbd5e1; font-size:0.83rem;">';
        ideas.forEach(function (idea) {
          html += '<li style="margin-bottom:0.25rem;">' + idea + '</li>';
        });
        html += '</ol>';
        html += '</div>';
      }

      // 4. TỪ VỰNG HỮU ÍCH (KEY VOCABULARY - hỗ trợ cả string lẫn object)
      const vocab = qData.vocabulary;
      if (vocab && vocab.length) {
        html += '<div>';
        html += '<div style="font-weight:700; color:#fbbf24; margin-bottom:0.4rem; font-size:0.88rem;">📚 Từ vựng hữu ích (Key Vocabulary):</div>';
        const list = vocab.slice(0, 5);
        list.forEach(function (v) {
          let word = '', def = '';
          if (typeof v === 'string') {
            const parts = v.split(':');
            word = parts[0] ? parts[0].trim() : v;
            def = parts.slice(1).join(':').trim();
          } else if (v && typeof v === 'object') {
            word = v.term || v.word || '';
            def = v.meaning || v.def || '';
          }
          if (word) {
            html += '<div style="font-size:0.82rem; color:#cbd5e1; margin-bottom:0.25rem;">• <strong style="color:#fde68a;">' + word + '</strong>' + (def ? ': <span style="color:#94a3b8;">' + def + '</span>' : '') + '</div>';
          }
        });
        html += '</div>';
      }

      if (!html) {
        html = '<em style="color:#94a3b8;">Chưa có dữ liệu gợi ý cho câu này. Hãy tự tin trả lời theo ý của mình nhé!</em>';
      }

      $('#suggestion-content').html(html);
    } catch (err) {
      console.error("Lỗi buildSuggestion:", err);
      $('#suggestion-content').html('<div style="color:#ef4444;">Đã có lỗi khi hiển thị gợi ý: ' + (err.message || err) + '</div>');
    }
  }

  // Câu mở đầu đơn giản theo dạng câu hỏi
  function getSuggestionStarters(type, title) {
    if (type.includes('warm') || type.includes('intro')) {
      return [
        'Hello Ava, my name is... and I\'d like to introduce myself.',
        'To begin with, let me tell you a little bit about myself.',
        'I am... years old and currently I live in... with my family.'
      ];
    }
    if (type.includes('description')) {
      return [
        'Well, let me tell you about ' + (title || 'this').toLowerCase() + '.',
        'I\'d like to describe my ' + (title || 'place').toLowerCase() + '.',
        'First of all, let me give you some details about ' + (title || 'it').toLowerCase() + '.'
      ];
    }
    if (type.includes('routine')) {
      return [
        'On a typical day, I usually...',
        'I normally start my day by...',
        'My daily routine is quite simple. First, I...'
      ];
    }
    if (type.includes('memorable') || type.includes('past')) {
      return [
        'I remember it very clearly. It happened when...',
        'The most memorable experience I had was...',
        'Let me tell you about a time when...'
      ];
    }
    if (type.includes('comparison')) {
      return [
        'Well, there are some differences between... and...',
        'If I compare the two, I think...',
        'In the past, ... but nowadays...'
      ];
    }
    if (type.includes('role')) {
      return [
        'Hello, I\'m calling because I\'d like to ask a few questions.',
        'Hi there! I was wondering if you could help me with...',
        'Excuse me, could you give me some information about...?'
      ];
    }
    if (type.includes('current') || type.includes('issue')) {
      return [
        'I think one of the biggest issues nowadays is...',
        'In my opinion, ... has changed a lot recently.',
        'Personally, I believe that...'
      ];
    }
    return [
      'Well, that\'s a great question. Let me share my thoughts...',
      'To be honest, I think that...',
      'First of all, let me explain why...'
    ];
  }

  function loadQuestion(index) {
    stopAllTimersAndAudio();
    State.currentQIndex = index;
    const qData = State.examQuestions[index];
    if (!qData) {
      finishExam();
      return;
    }

    const totalQ = State.examQuestions.length;

    // Update Counter & UI
    if (State.isPracticeSingleMode) {
      $('#exam-q-counter').text('LUYỆN TẬP ĐƠN: CÂU 1 / 1');
      $('#exam-combo-tag').text('Chuyên đề: ' + qData.title);
    } else {
      $('#exam-q-counter').text('QUESTION ' + (index + 1) + ' / ' + totalQ);
      $('#exam-combo-tag').text(qData.examNote ? (qData.examType + ' - ' + qData.examNote) : qData.title);
    }

    $('#exam-q-type-badge').text(qData.examType || qData.type || 'General');
    $('#exam-topic-title').text('CHỦ ĐỀ: ' + qData.title.toUpperCase());
    $('#exam-q-text-en').text(qData.question);
    $('#exam-q-text-vn').text(qData.question_vn || '');

    // Reset Live Transcript
    State.currentTranscript = '';
    $('#transcript-content').html('Chuẩn bị lắng nghe câu hỏi từ Ava...');

    // Reset Replay (mỗi câu được nghe lại 1 lần)
    State.canReplay = false;
    State.hasReplayed = false;
    $('#btn-replay-question').prop('disabled', true).removeClass('active');
    $('#replay-countdown').text('1');

    // Reset timer display
    State.answerElapsed = 0;
    $('#exam-timer-widget').removeClass('speaking').addClass('prep');
    $('#exam-timer-val').text('00:00');
    $('#exam-timer-label').text('LISTEN');
    $('#exam-state-text').text('AVA ĐANG ĐỌC CÂU HỎI...').css('color', '#38bdf8');
    $('#exam-state-sub').text('Lắng nghe kỹ câu hỏi, hệ thống sẽ tự động ghi âm sau đó');
    $('#rec-indicator').css('visibility', 'hidden');

    // Reset suggestion box mỗi câu mới
    $('#suggestion-box').hide();
    $('#btn-show-suggestion').html('<svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg> 💡 Gợi ý trả lời (Show Suggestion)');

    // Reset translate toggle mỗi câu mới
    $('#exam-q-text-vn').hide();
    $('#btn-show-translate').text('🌐 Xem dịch tiếng Việt');

    // Phase 1: Ava reads the question
    startAvaReadingPhase(qData.question);
  }

  // --- PHASE 1: AVA SPEAKS QUESTION (xong là ghi âm ngay, không có thời gian chuẩn bị) ---
  function startAvaReadingPhase(questionText) {
    State.examPhase = 'reading';
    setAvaSpeakingVisual(true, 'Ava đang đọc câu hỏi...');

    speakText(questionText, function () {
      setAvaSpeakingVisual(false, 'Ava đang lắng nghe bạn...');
      startRecordingPhase();
    });
  }

  // Replay: chỉ 1 lần cho mỗi câu, bản ghi đang chạy (nếu có) bị hủy và ghi lại từ đầu
  function handleReplayQuestion() {
    if (!State.canReplay || State.hasReplayed) return;
    State.hasReplayed = true;
    State.canReplay = false;
    $('#btn-replay-question').prop('disabled', true).removeClass('active');
    $('#replay-countdown').text('0');

    stopAllTimersAndAudio();
    State.currentTranscript = '';
    $('#transcript-content').html('Ava đang đọc lại câu hỏi...');
    $('#rec-indicator').css('visibility', 'hidden');
    $('#exam-timer-widget').removeClass('speaking').addClass('prep');
    $('#exam-timer-label').text('LISTEN');
    $('#exam-timer-val').text('00:00');
    $('#exam-state-text').text('AVA ĐỌC LẠI CÂU HỎI').css('color', '#38bdf8');
    State.answerElapsed = 0;

    const qData = State.examQuestions[State.currentQIndex];
    State.examPhase = 'reading';
    setAvaSpeakingVisual(true, 'Ava đang phát lại câu hỏi (lần duy nhất)...');
    speakText(qData.question, function () {
      setAvaSpeakingVisual(false, 'Ava đang lắng nghe bạn...');
      startRecordingPhase();
    });
  }

  // Replay Question Again: Nghe lại không giới hạn số lần (chế độ luyện tập)
  function handleReplayUnlimited() {
    const qData = State.examQuestions[State.currentQIndex];
    if (!qData) return;

    stopAllTimersAndAudio();
    State.currentTranscript = '';
    $('#transcript-content').html('Ava đang phát lại câu hỏi...');
    $('#rec-indicator').css('visibility', 'hidden');
    $('#exam-timer-widget').removeClass('speaking').addClass('prep');
    $('#exam-timer-label').text('LISTEN');
    $('#exam-timer-val').text('00:00');
    $('#exam-state-text').text('AVA ĐỌC LẠI CÂU HỎI (KHÔNG GIỚI HẠN)').css('color', '#38bdf8');
    State.answerElapsed = 0;

    State.examPhase = 'reading';
    setAvaSpeakingVisual(true, 'Ava đang đọc lại câu hỏi (Tự do)...');
    speakText(qData.question, function () {
      setAvaSpeakingVisual(false, 'Ava đang lắng nghe bạn...');
      startRecordingPhase();
    });
  }

  // --- PHASE 2: RECORDING & ANSWERING (đồng hồ chỉ đếm lên, không đếm ngược từng câu) ---
  async function startRecordingPhase() {
    State.examPhase = 'recording';
    State.answerElapsed = 0;
    State.canReplay = !State.hasReplayed;
    $('#btn-replay-question').prop('disabled', State.hasReplayed).toggleClass('active', !State.hasReplayed);

    // UI Updates
    $('#exam-timer-widget').removeClass('prep').addClass('speaking');
    $('#exam-timer-label').text('REC');
    $('#exam-state-text').text('BẮT ĐẦU TRẢ LỜI (RECORDING)').css('color', '#ef4444');
    $('#exam-state-sub').text('Hãy nói tự nhiên, rõ ràng. Bấm NEXT khi trả lời xong.');
    $('#rec-indicator').css('visibility', 'visible');
    $('#exam-timer-val').text('00:00');

    // Start Live STT
    State.currentTranscript = '';
    $('#transcript-content').html('Đang lắng nghe câu trả lời...');
    if (State.speechRecognition) {
      try {
        State.speechRecognition.start();
      } catch (err) { }
    }

    const questionAtStart = State.currentQIndex;
    const phaseAtStart = State.examPhase;

    // Start Media Recording
    await beginAudioCapture();

    // Nếu trong lúc xin quyền mic người dùng đã chuyển câu/replay thì không chạy timer cũ
    if (State.currentQIndex !== questionAtStart || State.examPhase !== phaseAtStart) return;

    clearInterval(State.timerInterval);
    State.timerInterval = setInterval(function () {
      State.answerElapsed++;
      State.totalSpokenSeconds++;
      $('#exam-timer-val').text(formatMMSS(State.answerElapsed));

      if (State.answerElapsed >= MAX_ANSWER_SEC) {
        clearInterval(State.timerInterval);
        handleNextQuestion();
      }
    }, 1000);
  }

  // --- PHASE 4: RECORDING ENGINE (MediaRecorder & AudioContext) ---
  async function beginAudioCapture() {
    const chunks = [];
    State.currentChunks = chunks;
    State.recordedChunks = chunks;

    if (!State.mediaStream) {
      try {
        State.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        console.warn("Microphone not available, running in simulated mode", e);
      }
    }

    if (State.mediaStream) {
      try {
        const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/ogg';
        const recorder = new MediaRecorder(State.mediaStream, { mimeType: mimeType });
        recorder.ondataavailable = function (e) {
          if (e.data && e.data.size > 0) {
            chunks.push(e.data);
          }
        };
        State.mediaRecorder = recorder;
        recorder.start(250);
        setupVisualizer(State.mediaStream);
      } catch (e) {
        console.warn("MediaRecorder start error", e);
        setupSimulatedVisualizer();
      }
    } else {
      setupSimulatedVisualizer();
    }
  }

  // Dừng recorder và chờ chunk cuối cùng trước khi tạo Blob
  function finalizeRecording() {
    const recorder = State.mediaRecorder;
    const chunks = State.currentChunks || [];
    if (recorder && recorder.state !== 'inactive') {
      return new Promise(function (resolve) {
        recorder.onstop = function () {
          resolve(chunks.length ? new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }) : null);
        };
        try { recorder.stop(); } catch (e) { resolve(null); }
      });
    }
    return Promise.resolve(chunks.length ? new Blob(chunks, { type: 'audio/webm' }) : null);
  }

  function setupVisualizer(stream) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!State.audioContext) {
        State.audioContext = new AudioContext();
      }
      if (State.audioContext.state === 'suspended') {
        State.audioContext.resume();
      }

      State.analyserNode = State.audioContext.createAnalyser();
      State.analyserNode.fftSize = 64;

      const sourceNode = State.audioContext.createMediaStreamSource(stream);
      sourceNode.connect(State.analyserNode);

      const canvas = document.getElementById('waveCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const bufferLength = State.analyserNode.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      function draw() {
        State.animFrameId = requestAnimationFrame(draw);
        State.analyserNode.getByteFrequencyData(dataArray);

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const barWidth = (canvas.width / bufferLength) * 1.5;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArray[i] / 255) * canvas.height * 0.85;
          ctx.fillStyle = `rgb(56, 189, 248)`;
          ctx.fillRect(x, canvas.height - barHeight, barWidth - 2, barHeight);
          x += barWidth;
        }
      }
      draw();
    } catch (e) {
      console.warn("AudioContext visualizer error", e);
      setupSimulatedVisualizer();
    }
  }

  function setupSimulatedVisualizer() {
    const canvas = document.getElementById('waveCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let phase = 0;

    function drawSim() {
      State.animFrameId = requestAnimationFrame(drawSim);
      phase += 0.15;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const bars = 24;
      const barWidth = canvas.width / bars;

      for (let i = 0; i < bars; i++) {
        const height = Math.abs(Math.sin(phase + i * 0.3)) * (canvas.height * 0.7) + 5;
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(i * barWidth, canvas.height - height, barWidth - 3, height);
      }
    }
    drawSim();
  }

  function stopVisualizer() {
    if (State.animFrameId) {
      cancelAnimationFrame(State.animFrameId);
      State.animFrameId = null;
    }
    const canvas = document.getElementById('waveCanvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  // --- PHASE 3: TRANSITION TO NEXT QUESTION ---
  async function handleNextQuestion() {
    if (State.isAdvancing) return;
    State.isAdvancing = true;

    const qData = State.examQuestions[State.currentQIndex];
    const spoken = State.answerElapsed;
    const wasRecording = State.examPhase === 'recording';

    // Dừng đồng hồ / giọng nói / nhận diện, rồi chờ recorder trả chunk cuối
    clearInterval(State.timerInterval);
    State.timerInterval = null;
    if (State.synth) { State.speechToken++; State.synth.cancel(); }
    if (State.speechRecognition) { try { State.speechRecognition.stop(); } catch (e) { } }
    stopVisualizer();
    const audioBlob = await finalizeRecording();
    State.mediaRecorder = null;
    const audioUrl = audioBlob ? URL.createObjectURL(audioBlob) : null;

    State.examAnswers.push({
      qIndex: State.currentQIndex,
      topicId: qData.id,
      question: qData.question,
      question_vn: qData.question_vn,
      sample_answer: qData.sample_answer,
      idea_development: qData.idea_development,
      vocabulary: qData.vocabulary,
      grammar_pointer: qData.grammar_pointer,
      audioUrl: audioUrl,
      audioBlob: audioBlob,
      transcript: State.currentTranscript || '(Không nhận diện được giọng nói hoặc micro tắt)',
      durationSec: wasRecording ? Math.max(spoken, 1) : 0
    });

    State.isAdvancing = false;

    if (State.isPracticeSingleMode) {
      alert("Bạn đã hoàn thành lượt luyện nói cho câu này! Hệ thống sẽ đưa bạn xem lại bài làm.");
      finishExam();
      return;
    }

    if (!State.forceFinish && State.currentQIndex < State.examQuestions.length - 1) {
      loadQuestion(State.currentQIndex + 1);
    } else {
      finishExam();
    }
  }

  // --- PHASE 6: EXAM FINISHED & REPORT (STEP 5) ---
  function finishExam() {
    stopExamClock();
    stopAllTimersAndAudio();
    State.examPhase = 'finished';

    $('#report-target-level').text(State.selectedLevel);
    $('#report-answered-count').text(`${State.examAnswers.length} / ${State.examQuestions.length}`);

    const minutes = Math.floor(State.totalSpokenSeconds / 60);
    const secs = State.totalSpokenSeconds % 60;
    $('#report-total-speak-time').text(`${format2Digits(minutes)}:${format2Digits(secs)}`);

    const estRating = 'Mục tiêu ' + State.selectedLevel + ' (chỉ tham khảo, cần giám khảo/AI chấm thật)';
    $('#report-est-score').text(estRating);

    renderExamReviewList();
    goToWizardStep(5);
  }

  function renderExamReviewList() {
    const $container = $('#exam-review-container');
    $container.empty();

    State.examAnswers.forEach((ans, idx) => {
      const qNum = idx + 1;
      const qTopic = State.examQuestions[idx];

      let audioPlayerHtml = '';
      if (ans.audioUrl) {
        audioPlayerHtml = `
          <div style="margin: 0.75rem 0;">
            <div style="font-size: 0.8rem; font-weight: 700; color: #475569; margin-bottom: 0.35rem;">BÀI THU ÂM CỦA BẠN:</div>
            <audio controls src="${ans.audioUrl}" style="width: 100%; max-width: 480px; height: 38px;"></audio>
          </div>
        `;
      } else {
        audioPlayerHtml = `
          <div style="margin: 0.5rem 0; font-size: 0.85rem; color: #94a3b8; font-style: italic;">
            (Không có file ghi âm do chưa kích hoạt Microphone khi thi)
          </div>
        `;
      }

      const itemHtml = `
        <div class="review-item card" style="margin-bottom: 1.5rem; border: 1px solid #e2e8f0;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.75rem; margin-bottom: 0.75rem;">
            <div>
              <span class="badge badge-primary" style="background:#2563eb; color:#fff; font-weight:700;">CÂU ${qNum}</span>
              <span class="badge badge-type" style="margin-left: 0.5rem;">${qTopic.examType || qTopic.type || 'Combo'}</span>
              <span style="font-weight: 700; color: #1e3a8a; margin-left: 0.5rem;">${qTopic.title}</span>
            </div>
            <div style="font-size: 0.85rem; color: #64748b;">
              Thời gian nói: <strong>${ans.durationSec}s</strong>
            </div>
          </div>

          <div style="font-weight: 600; color: #0f172a; margin-bottom: 0.35rem;">
            Q: ${ans.question}
          </div>
          <div style="font-size: 0.88rem; color: #64748b; font-style: italic; margin-bottom: 0.75rem;">
            Dịch: ${ans.question_vn || ''}
          </div>

          ${audioPlayerHtml}

          <div style="background: #f8fafc; border-radius: 8px; padding: 0.75rem 1rem; margin-bottom: 0.75rem; border: 1px solid #e2e8f0;">
            <div style="font-size: 0.8rem; font-weight: 700; color: #0284c7; text-transform: uppercase; margin-bottom: 0.35rem;">
              Bản ghi nhận diện giọng nói (Transcript):
            </div>
            <div style="font-size: 0.9rem; color: #334155; line-height: 1.5;">
              ${escapeHtml(ans.transcript)}
            </div>
          </div>

          <details style="margin-top: 0.75rem; background: #eff6ff; border-radius: 8px; padding: 0.75rem 1rem; border: 1px solid #bfdbfe;">
            <summary style="font-size: 0.9rem; font-weight: 700; color: #1d4ed8; cursor: pointer; user-select: none;">
              Xem Bài Trả Lời Mẫu Chuẩn ACTFL & Từ Vựng Của Câu Này &darr;
            </summary>
            
            <div style="margin-top: 1rem; border-top: 1px solid #dbeafe; padding-top: 0.75rem;">
              <div style="font-size: 0.85rem; font-weight: 700; color: #1e3a8a; margin-bottom: 0.35rem;">SAMPLE ANSWER:</div>
              <p style="font-size: 0.92rem; color: #1e293b; line-height: 1.65; white-space: pre-line;">${ans.sample_answer || 'Đang cập nhật bài mẫu...'}</p>

              ${ans.vocabulary && ans.vocabulary.length > 0 ? `
                <div style="margin-top: 0.75rem;">
                  <div style="font-size: 0.85rem; font-weight: 700; color: #1e3a8a; margin-bottom: 0.35rem;">TỪ VỰNG ĂN ĐIỂM:</div>
                  <div style="display: flex; flex-wrap: wrap; gap: 0.4rem;">
                    ${ans.vocabulary.map(v => `<span class="badge" style="background:#e0e7ff; color:#3730a3;"><strong>${v.term || v}</strong>: ${v.meaning || ''}</span>`).join('')}
                  </div>
                </div>
              ` : ''}

              ${ans.grammar_pointer ? `
                <div style="margin-top: 0.75rem; font-size: 0.88rem; color: #475569; background: #fff; padding: 0.5rem 0.75rem; border-radius: 6px; border: 1px solid #cbd5e1;">
                  <strong>Điểm ngữ pháp cần chú ý:</strong> ${ans.grammar_pointer}
                </div>
              ` : ''}
            </div>
          </details>

        </div>
      `;

      $container.append(itemHtml);
    });
  }

  function resetExamState() {
    stopExamClock();
    State.forceFinish = false;
    State.isAdvancing = false;
    stopAllTimersAndAudio();
    State.currentQIndex = 0;
    State.examQuestions = [];
    State.examAnswers = [];
    State.examPhase = 'idle';
    State.totalSpokenSeconds = 0;
  }

  function stopAllTimersAndAudio() {
    clearInterval(State.timerInterval);
    clearInterval(State.replayInterval);
    State.timerInterval = null;
    State.replayInterval = null;

    if (State.synth) {
      State.speechToken++;
      State.synth.cancel();
    }
    setAvaSpeakingVisual(false, "Ava đang sẵn sàng...");

    if (State.speechRecognition) {
      try {
        State.speechRecognition.stop();
      } catch (e) { }
    }

    // Hủy bản ghi đang chạy (không lưu) - việc lưu bản ghi do handleNextQuestion đảm nhiệm
    if (State.mediaRecorder && State.mediaRecorder.state !== 'inactive') {
      try {
        State.mediaRecorder.ondataavailable = null;
        State.mediaRecorder.onstop = null;
        State.mediaRecorder.stop();
      } catch (e) { }
    }
    State.mediaRecorder = null;

    stopVisualizer();
  }

  function stopAllTimersOnly() {
    clearInterval(State.timerInterval);
    clearInterval(State.replayInterval);
  }

  // =========================================================================
  // 8. TEXT-TO-SPEECH (TTS) & AVA ANIMATION
  // =========================================================================
  function speakText(text, onEndCallback) {
    if (!State.synth) {
      if (onEndCallback) onEndCallback();
      return;
    }

    State.speechToken++;
    const token = State.speechToken;
    State.synth.cancel();

    const clean = text.replace(/Q:|\(Question\)|\n/g, ' ').trim();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    if (State.englishVoice) {
      utterance.voice = State.englishVoice;
    }

    utterance.onend = function () {
      if (token === State.speechToken && onEndCallback) onEndCallback();
    };

    utterance.onerror = function (e) {
      console.warn("TTS error:", e);
      if (token === State.speechToken && onEndCallback) onEndCallback();
    };

    State.synth.speak(utterance);
  }

  function setAvaSpeakingVisual(isSpeaking, statusText) {
    const $circle = $('#ava-circle');
    const $status = $('#ava-status-text');

    if (isSpeaking) {
      $circle.addClass('talking');
      $status.html(`<span class="ava-status-dot"></span><span>${statusText || 'Đang đọc...'}</span>`);
    } else {
      $circle.removeClass('talking');
      $status.html(`<span class="ava-status-dot" style="background:#10b981;"></span><span>${statusText || 'Sẵn sàng'}</span>`);
    }
  }

  // =========================================================================
  // 9. QUESTION BANK TAB (71 TOPICS)
  // =========================================================================
  function renderQuestionBank(filteredList) {
    const topics = filteredList || (window.OPIC_DATA ? window.OPIC_DATA.topics : []);
    const $grid = $('#topics-grid');
    $grid.empty();

    $('#bank-result-counter').text(`Hiển thị ${topics.length} / ${(window.OPIC_DATA.topics || []).length} đề thi`);

    if (topics.length === 0) {
      $grid.html(`
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem; background: #fff; border-radius: 12px; border: 1px dashed #cbd5e1;">
          <p style="font-size: 1.1rem; color: #64748b; margin-bottom: 0.5rem;">Không tìm thấy đề thi phù hợp với bộ lọc hiện tại.</p>
          <button class="btn btn-outline btn-sm" onclick="$('#bank-search-input').val(''); $('#filter-level, #filter-chapter, #filter-type').val('ALL').trigger('change');">Xóa bộ lọc</button>
        </div>
      `);
      return;
    }

    topics.forEach(t => {
      const cardHtml = `
        <div class="topic-card" data-topic-id="${t.id}">
          <div class="topic-card-header">
            <span class="badge badge-${t.level.toLowerCase()}">${t.level}</span>
            <span class="badge badge-type">${t.type}</span>
            <span style="font-size: 0.75rem; color: #94a3b8; margin-left: auto;">Chương ${t.chapter}</span>
          </div>

          <div class="topic-card-title">${t.title}</div>
          <div class="topic-card-question-preview">${escapeHtml(t.question)}</div>

          <div class="topic-card-footer">
            <span class="topic-time-tag">
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              ${t.response_time_sec}s nói
            </span>
            <span style="font-size: 0.82rem; color: #2563eb; font-weight: 600;">Xem chi tiết &rarr;</span>
          </div>
        </div>
      `;
      $grid.append(cardHtml);
    });

    $('.topic-card').on('click', function () {
      const topicId = $(this).data('topic-id');
      openModal(topicId);
    });
  }

  function filterQuestionBank() {
    const query = ($('#bank-search-input').val() || '').toLowerCase().trim();
    const level = $('#filter-level').val();
    const chapter = $('#filter-chapter').val();
    const type = $('#filter-type').val();

    const all = window.OPIC_DATA ? window.OPIC_DATA.topics : [];
    const filtered = all.filter(t => {
      if (level !== 'ALL' && t.level !== level && !(t.suitable_levels || []).includes(level)) {
        return false;
      }
      if (chapter !== 'ALL' && String(t.chapter) !== String(chapter)) {
        return false;
      }
      if (type !== 'ALL' && t.type !== type) {
        return false;
      }
      if (query) {
        const textToSearch = [
          t.title,
          t.question,
          t.question_vn,
          t.chapter_title,
          (t.vocabulary || []).map(v => (v.term || v) + ' ' + (v.meaning || '')).join(' ')
        ].join(' ').toLowerCase();

        if (!textToSearch.includes(query)) {
          return false;
        }
      }
      return true;
    });

    renderQuestionBank(filtered);
  }

  // =========================================================================
  // 10. MODAL DRAWER (TOPIC DETAILS)
  // =========================================================================
  function openModal(topicId) {
    const topic = window.OPIC_DATA.topics.find(t => t.id === topicId);
    if (!topic) return;

    $('#modal-title').text(`Chương ${topic.chapter}: ${topic.chapter_title} - Topic ${topic.topic_number}: ${topic.title}`);
    $('#modal-level-badge')
      .text(topic.level)
      .attr('class', `badge badge-${topic.level.toLowerCase()}`);
    $('#modal-type-badge').text(topic.type);

    $('#modal-question-en').text(topic.question);
    $('#modal-question-vn').text(topic.question_vn || '');
    $('#modal-btn-practice-now').data('topic-id', topic.id);

    $('#modal-sample-answer').text(topic.sample_answer || 'Đang cập nhật bài mẫu...');

    const $ideas = $('#modal-ideas-list');
    $ideas.empty();
    if (topic.idea_development && topic.idea_development.length > 0) {
      const list = $('<ul style="padding-left: 1.25rem; line-height: 1.6;"></ul>');
      topic.idea_development.forEach(item => {
        list.append(`<li>${escapeHtml(item)}</li>`);
      });
      $ideas.append(list);
    } else {
      $ideas.text('Được triển khai theo mô hình 3 phần: Giới thiệu chung, phân tích cụ thể các trải nghiệm và kết luận cảm xúc cá nhân.');
    }

    const $vocab = $('#modal-vocab-list');
    $vocab.empty();
    if (topic.vocabulary && topic.vocabulary.length > 0) {
      const chipGroup = $('<div style="display: flex; flex-wrap: wrap; gap: 0.5rem;"></div>');
      topic.vocabulary.forEach(v => {
        chipGroup.append(`
          <div style="background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; padding: 0.35rem 0.65rem; font-size: 0.85rem;">
            <strong style="color: #1e3a8a;">${escapeHtml(v.term || v)}</strong>: <span style="color: #475569;">${escapeHtml(v.meaning || '')}</span>
          </div>
        `);
      });
      $vocab.append(chipGroup);
    } else {
      $vocab.text('Từ vựng đa dạng theo chuyên đề.');
    }

    const $expr = $('#modal-useful-expressions');
    $expr.empty();
    if (topic.useful_expressions && topic.useful_expressions.length > 0) {
      const exprList = $('<ul style="padding-left: 1.25rem; line-height: 1.6;"></ul>');
      topic.useful_expressions.forEach(e => {
        exprList.append(`<li><strong>${escapeHtml(e.expression || e)}</strong>: <em>${escapeHtml(e.meaning || '')}</em></li>`);
      });
      $expr.append(exprList);
    } else {
      $expr.text('Sử dụng các liên từ: First and foremost, As far as I am concerned, What impressed me the most was...');
    }

    $('#modal-grammar-pointer').text(topic.grammar_pointer || 'Chú ý chia thì quá khứ đơn (Past Simple) và sử dụng thì hiện tại hoàn thành khi nói về trải nghiệm.');

    const $disc = $('#modal-discussion-points');
    $disc.empty();
    if (topic.discussion_points && topic.discussion_points.length > 0) {
      const discList = $('<ol style="padding-left: 1.25rem; line-height: 1.6;"></ol>');
      topic.discussion_points.forEach(dp => {
        discList.append(`<li>${escapeHtml(dp)}</li>`);
      });
      $disc.append(discList);
    } else {
      $disc.text('Không có câu hỏi mở rộng.');
    }

    $('#topic-detail-modal').addClass('active');
    $('body').css('overflow', 'hidden');
  }

  function closeModal() {
    if (State.synth && State.synth.speaking) {
      State.synth.cancel();
    }
    $('#topic-detail-modal').removeClass('active');
    $('body').css('overflow', 'auto');
  }

  // =========================================================================
  // 11. UTILITY FUNCTIONS
  // =========================================================================
  function format2Digits(num) {
    return num < 10 ? '0' + num : String(num);
  }

  function escapeHtml(text) {
    if (!text) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function debounce(func, wait) {
    let timeout;
    return function () {
      const context = this, args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function () {
        func.apply(context, args);
      }, wait);
    };
  }

})(jQuery);
