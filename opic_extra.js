/**
 * BỘ ĐỀ BỔ SUNG + CHUẨN HÓA DỮ LIỆU (nạp sau opic_data.js)
 * - Gắn tag survey / nhóm (cat) cho 71 topic gốc.
 * - Bổ sung câu hỏi combo cho 3 topic thiếu (ch1_t3, ch7_t4, ch8_t6) và sửa câu role-play ch4_t9.
 * - Thêm các chủ đề có trong Background Survey OPIc thật nhưng sách không có (Movies, Concerts, Beach, Cafes, ...).
 *   Các câu hỏi bổ sung do tác giả web soạn theo dạng đề OPIc, KHÔNG phải trích từ sách => supplementary: true.
 */
(function () {
  'use strict';
  var D = window.OPIC_DATA;
  var byId = {};
  D.topics.forEach(function (t) { byId[t.id] = t; });

  // ---- 1. Sửa / bổ sung dữ liệu topic gốc ----
  byId.ch4_t9.question = "Imagine that you are visiting a store that is having a big sale, but you are not sure about the details. Call the store and ask three or four questions about the sale.";
  byId.ch4_t9.question_vn = "Hãy tưởng tượng bạn muốn đến một cửa hàng đang giảm giá lớn nhưng chưa rõ chi tiết. Hãy gọi điện và hỏi ba hoặc bốn câu về đợt giảm giá.";

  var PATCH = {
    ch1_t3: [
      ["Is your neighborhood a good place to live? Tell me about the things you like and dislike about it.", "Khu bạn sống có phải nơi tốt để ở không? Hãy kể những điều bạn thích và không thích."],
      ["Tell me about a place or a building near your home that is famous. Why do people visit it?", "Hãy kể về một địa điểm nổi tiếng gần nhà bạn. Vì sao mọi người đến đó?"]
    ],
    ch7_t4: [
      ["Tell me about a time when something went wrong during a trip and you had to solve the problem. What happened and how did you handle it?", "Hãy kể về một lần có sự cố trong chuyến đi và bạn đã phải giải quyết. Chuyện gì đã xảy ra và bạn xử lý thế nào?"]
    ],
    ch8_t6: [
      ["What do you usually use your smart phone for? Tell me about the apps you use every day.", "Bạn thường dùng điện thoại thông minh để làm gì? Hãy kể về các ứng dụng bạn dùng mỗi ngày."],
      ["Tell me about the first mobile phone you ever had. How is it different from the phone you have now?", "Hãy kể về chiếc điện thoại đầu tiên của bạn. Nó khác chiếc bạn đang dùng thế nào?"]
    ]
  };
  Object.keys(PATCH).forEach(function (id) {
    var t = byId[id];
    t.discussion_points = t.discussion_points || [];
    t._extra_vn = t._extra_vn || {};
    PATCH[id].forEach(function (p) { t.discussion_points.push(p[0]); t._extra_vn[p[0]] = p[1]; });
  });


  // Câu 12 của bộ role-play (tình huống phát sinh sự cố) cho các topic sách không có sẵn
  var RP2 = {
    ch2_t10: ["I'm sorry, but you have a problem. Your client tells you that your vacation dates clash with an important project meeting. Explain the situation and suggest two or three alternatives.", "Rất tiếc, bạn gặp vấn đề: khách hàng cho biết kỳ nghỉ của bạn trùng với một cuộc họp dự án quan trọng. Hãy giải thích và đề xuất hai hoặc ba phương án thay thế."],
    ch2_t11: ["I'm sorry, but you have a problem. In the middle of your presentation the projector stops working. Explain the situation to your clients and suggest two or three ways to continue.", "Rất tiếc, bạn gặp vấn đề: giữa buổi thuyết trình máy chiếu bị hỏng. Hãy giải thích với khách hàng và đề xuất hai hoặc ba cách để tiếp tục."],
    ch3_t8: ["I'm sorry, but you have a problem. The class you want is already full. Explain the situation to the staff and ask about two or three alternatives.", "Rất tiếc, bạn gặp vấn đề: lớp bạn muốn học đã đầy. Hãy giải thích với nhân viên và hỏi hai hoặc ba phương án thay thế."],
    ch5_t10: ["I'm sorry, but you have a problem. You cannot go to your friend's party because of an unexpected matter. Call your friend, explain the situation and suggest two or three alternatives.", "Rất tiếc, bạn gặp vấn đề: bạn không thể đến buổi tiệc của bạn mình vì việc đột xuất. Hãy gọi, giải thích và đề xuất hai hoặc ba phương án thay thế."],
    ch7_t7: ["I'm sorry, but you have a problem. When you arrive at the hotel, they have no record of your reservation. Explain the situation to the receptionist and suggest two or three solutions.", "Rất tiếc, bạn gặp vấn đề: khi đến khách sạn, họ không có thông tin đặt phòng của bạn. Hãy giải thích với lễ tân và đề xuất hai hoặc ba giải pháp."],
    ch8_t9: ["I'm sorry, but the problem is not solved. Your neighbor promised to be quiet, but the noise continues the next week. Call the building manager, explain the situation and suggest two or three solutions.", "Rất tiếc, vấn đề vẫn chưa được giải quyết: hàng xóm hứa giữ yên lặng nhưng tuần sau vẫn ồn. Hãy gọi quản lý tòa nhà, giải thích và đề xuất hai hoặc ba giải pháp."]
  };
  Object.keys(RP2).forEach(function (id) { byId[id].rp2 = { q: RP2[id][0], vn: RP2[id][1] }; });

  // ---- 2. Tag survey cho topic gốc ----
  // '*' = luôn hợp lệ | 'job' = đi làm | 'school' = sinh viên / có học lớp trong 5 năm qua | còn lại = key trong survey
  var TAGS = {
    ch1_t1: ['*'], ch1_t2: ['*'], ch1_t3: ['*'], ch1_t4: ['*'], ch1_t5: ['*'], ch1_t6: ['*'], ch1_t7: ['pets'], ch1_t8: ['*'],
    ch2_t1: ['job'], ch2_t2: ['job'], ch2_t3: ['job'], ch2_t4: ['job'], ch2_t5: ['job'], ch2_t6: ['job'], ch2_t7: ['job'], ch2_t8: ['job'], ch2_t9: ['job'], ch2_t10: ['job'], ch2_t11: ['job'],
    ch3_t1: ['school'], ch3_t2: ['school'], ch3_t3: ['school'], ch3_t4: ['school'], ch3_t5: ['school'], ch3_t6: ['school'], ch3_t7: ['school'], ch3_t8: ['school'],
    ch4_t1: ['*'], ch4_t2: ['*'], ch4_t3: ['*'], ch4_t4: ['shopping'], ch4_t5: ['parks'], ch4_t6: ['*'], ch4_t7: ['*'], ch4_t8: ['*'], ch4_t9: ['shopping'],
    ch5_t1: ['*'], ch5_t2: ['tv'], ch5_t3: ['books'], ch5_t4: ['games'], ch5_t5: ['cooking'], ch5_t6: ['music'], ch5_t7: ['singing'], ch5_t8: ['instruments'], ch5_t9: ['shopping'], ch5_t10: ['*'], ch5_t11: ['concerts', 'music'],
    ch6_t1: ['*'], ch6_t2: ['gym', 'yoga'], ch6_t3: ['*'], ch6_t4: ['*'], ch6_t5: ['watch_sports', 'baseball', 'basketball', 'soccer'], ch6_t6: ['soccer'], ch6_t7: ['taekwondo'], ch6_t8: ['swimming'],
    ch7_t1: ['overseas'], ch7_t2: ['domestic', 'overseas'], ch7_t3: ['domestic', 'overseas', 'camping', 'beach'], ch7_t4: ['domestic', 'overseas', 'camping', 'beach'], ch7_t5: ['camping'], ch7_t6: ['business_trip'], ch7_t7: ['domestic', 'overseas', 'business_trip'],
    ch8_t1: ['*'], ch8_t2: ['*'], ch8_t3: ['*'], ch8_t4: ['*'], ch8_t5: ['*'], ch8_t6: ['*'], ch8_t7: ['*'], ch8_t8: ['*'], ch8_t9: ['*']
  };
  var CAT_BY_CHAPTER = { 1: 'home', 2: 'work', 3: 'school', 4: 'home', 5: 'hobby', 6: 'sport', 7: 'travel', 8: 'general' };

  // Câu so sánh quá khứ - hiện tại (dùng cho câu 14) cho các topic gốc chưa có dạng Comparison
  var CMP = {
    ch5_t6: ["Compare the music you listened to when you were younger with the music you listen to now. How have your tastes changed? Explain with specific examples.", "So sánh nhạc bạn nghe hồi nhỏ với bây giờ. Sở thích của bạn thay đổi thế nào?"],
    ch5_t4: ["Compare the computer games you played in the past with the games people play today. How have they changed?", "So sánh game bạn chơi trước đây với game ngày nay. Chúng đã thay đổi thế nào?"],
    ch5_t2: ["Compare the TV programs you watched as a child with the programs you watch now. What are the biggest differences?", "So sánh chương trình TV bạn xem hồi nhỏ với bây giờ. Khác biệt lớn nhất là gì?"],
    ch8_t6: ["Compare how people communicated before smart phones with how they communicate today. What has improved and what has been lost?", "So sánh cách mọi người giao tiếp trước và sau khi có điện thoại thông minh. Điều gì tốt lên và điều gì mất đi?"],
    ch4_t5: ["Compare the parks you visited when you were young with the parks in your area now. How have they changed?", "So sánh các công viên bạn từng đến hồi nhỏ với công viên hiện nay. Chúng đã thay đổi thế nào?"],
    ch6_t6: ["Compare the way soccer was played and watched in the past with how it is today. What has changed?", "So sánh cách chơi và xem bóng đá ngày xưa với ngày nay. Điều gì đã thay đổi?"],
    ch5_t3: ["Compare reading paper books with reading e-books or articles online. Which do you prefer and how has your reading habit changed?", "So sánh đọc sách giấy với đọc sách điện tử/bài trực tuyến. Bạn thích cách nào và thói quen đọc thay đổi ra sao?"],
    ch4_t4: ["Compare shopping malls in the past with shopping malls today. What changes have you noticed?", "So sánh trung tâm thương mại ngày xưa với ngày nay. Bạn nhận thấy những thay đổi nào?"]
  };

  Object.keys(TAGS).forEach(function (id) {
    var t = byId[id];
    t.tags = TAGS[id];
    t.cat = CAT_BY_CHAPTER[t.chapter];
    if (CMP[id]) { t.cmp = { q: CMP[id][0], vn: CMP[id][1] }; }
  });

  // ---- 3. Chủ đề bổ sung (có trong survey OPIc thật, sách không có) ----
  var ALL = ['IL', 'IM', 'IH', 'AL', 'AH'];
  var extras = [];
  // X(id, tiêu đề, tags, cat, [3 kiểu câu], [[EN,VN] x3], [EN,VN] so sánh, ý tưởng triển khai, từ vựng)
  function X(id, title, tags, cat, types, qs, cmp, ideas, vocab) {
    var vnMap = {};
    vnMap[qs[1][0]] = qs[1][1];
    vnMap[qs[2][0]] = qs[2][1];
    extras.push({
      id: id, chapter: 9, chapter_title: "Bổ sung (Survey OPIc thật)", topic_number: extras.length + 1,
      title: title, category: "Chủ đề bổ sung", level: 'IM', suitable_levels: ALL,
      type: types[0], prep_time_sec: 0, response_time_sec: 90,
      question: qs[0][0], question_vn: qs[0][1],
      sample_answer: "", idea_development: ideas,
      vocabulary: vocab.map(function (v) { return { term: v[0], meaning: v[1] }; }),
      idioms: [], useful_expressions: [],
      discussion_points: [qs[1][0], qs[2][0]],
      _extra_vn: vnMap,
      _types: types,
      grammar_pointer: "Mô tả: Present Simple. Thói quen: always/usually/often. Trải nghiệm: Past Simple và Present Perfect.",
      tags: tags, cat: cat, supplementary: true,
      cmp: { q: cmp[0], vn: cmp[1] }
    });
  }
  var DPR = ['Description', 'Routine', 'Past Experience'];

  X('x_movies', 'Movies', ['movies'], 'leisure', DPR, [
    ["What kind of movies do you like to watch? Tell me about your favorite genre and why you enjoy it.", "Bạn thích xem thể loại phim nào? Hãy nói về thể loại yêu thích và lý do."],
    ["Tell me about your movie-watching routine. Where and with whom do you usually watch movies, and what do you do before and after?", "Hãy kể về thói quen xem phim: bạn thường xem ở đâu, với ai, trước và sau khi xem bạn làm gì?"],
    ["Tell me about the most memorable movie you have ever seen. What was it about and why did it leave such an impression on you?", "Hãy kể về bộ phim đáng nhớ nhất bạn từng xem. Phim nói về gì và vì sao nó để lại ấn tượng?"]
  ], ["How have movies and the way people watch them changed since you were a child? Compare the past with today.", "Phim ảnh và cách xem phim đã thay đổi thế nào so với hồi bạn còn nhỏ?"],
  ["Intro: favorite genre", "Body: where / who / how often", "Body: a favorite film and its story", "Conclusion: why movies matter to you"],
  [["Genre", "thể loại"], ["Plot", "cốt truyện"], ["Blockbuster", "phim bom tấn"], ["Soundtrack", "nhạc phim"], ["Cinematography", "kỹ thuật quay phim"]]);

  X('x_concerts', 'Concerts', ['concerts'], 'leisure', DPR, [
    ["Tell me about the kinds of concerts or live performances that are popular in your country. Which ones do you like?", "Hãy kể về các loại buổi hòa nhạc/biểu diễn trực tiếp phổ biến ở nước bạn. Bạn thích loại nào?"],
    ["How do you usually prepare for a concert? Tell me about buying tickets, getting there and what you do during the show.", "Bạn thường chuẩn bị cho một buổi hòa nhạc thế nào? Hãy kể về việc mua vé, di chuyển và hoạt động trong buổi diễn."],
    ["Tell me about the best concert you have ever been to. Who performed and what made it special?", "Hãy kể về buổi hòa nhạc tuyệt nhất bạn từng đến. Ai biểu diễn và điều gì khiến nó đặc biệt?"]
  ], ["Compare watching a concert in person with watching it online or on TV. Which do you prefer?", "So sánh xem hòa nhạc trực tiếp với xem trực tuyến/TV. Bạn thích cách nào?"],
  ["Intro: types of concerts", "Body: preparation and routine", "Body: best concert story", "Conclusion: feelings"],
  [["Venue", "địa điểm tổ chức"], ["Live performance", "buổi biểu diễn trực tiếp"], ["Encore", "màn diễn thêm"], ["Crowd", "đám đông"], ["Lineup", "danh sách nghệ sĩ"]]);

  X('x_beach', 'Beach', ['beach'], 'leisure', DPR, [
    ["Tell me about a beach you like. Where is it and what does it look like?", "Hãy kể về một bãi biển bạn thích. Nó ở đâu và trông như thế nào?"],
    ["What do you usually do when you go to the beach? Walk me through a typical beach day.", "Bạn thường làm gì khi đi biển? Hãy kể một ngày đi biển điển hình."],
    ["Tell me about a memorable trip to the beach. Who did you go with and what happened?", "Hãy kể về một chuyến đi biển đáng nhớ. Bạn đi cùng ai và chuyện gì xảy ra?"]
  ], ["How have beach holidays changed compared to when you were a child?", "Kỳ nghỉ ở biển đã thay đổi thế nào so với hồi bạn còn nhỏ?"],
  ["Intro: favorite beach", "Body: activities", "Body: memorable trip", "Conclusion: why you like the sea"],
  [["Shore", "bờ biển"], ["Sunscreen", "kem chống nắng"], ["Tide", "thủy triều"], ["Seafood", "hải sản"], ["Sunset", "hoàng hôn"]]);

  X('x_cafe', 'Cafes and coffee shops', ['cafes'], 'leisure', DPR, [
    ["Tell me about a cafe you often go to. What is it like and why do you like it?", "Hãy kể về một quán cà phê bạn hay đến. Nó như thế nào và vì sao bạn thích?"],
    ["What do you usually do at a cafe? Describe a typical visit from the moment you arrive until you leave.", "Bạn thường làm gì ở quán cà phê? Hãy mô tả một lần đi điển hình từ lúc đến đến lúc về."],
    ["Tell me about a memorable time you had at a cafe or coffee shop. What happened?", "Hãy kể về một lần đáng nhớ ở quán cà phê. Chuyện gì đã xảy ra?"]
  ], ["Compare the cafes of the past with the cafes of today. What has changed?", "So sánh quán cà phê ngày xưa với ngày nay. Điều gì đã thay đổi?"],
  ["Intro: favorite cafe", "Body: atmosphere and menu", "Body: typical visit", "Conclusion: why you go"],
  [["Atmosphere", "bầu không khí"], ["Barista", "người pha chế"], ["Cozy", "ấm cúng"], ["Espresso", "cà phê espresso"], ["Hang out", "đi chơi, tụ tập"]]);

  X('x_photo', 'Photography', ['photography'], 'hobby', DPR, [
    ["Do you like taking photos? Tell me about what you usually take pictures of and why.", "Bạn có thích chụp ảnh không? Hãy nói bạn thường chụp gì và vì sao."],
    ["How do you take and keep your photos? Tell me about your routine, from taking a picture to sharing it.", "Bạn chụp và lưu ảnh thế nào? Hãy kể quy trình từ lúc chụp đến lúc chia sẻ."],
    ["Tell me about a photo that is special to you. Where and when was it taken and why does it matter?", "Hãy kể về một bức ảnh đặc biệt với bạn. Chụp ở đâu, khi nào và vì sao quan trọng?"]
  ], ["Compare taking photos with film cameras in the past with taking photos with smart phones today.", "So sánh chụp ảnh bằng máy phim ngày xưa với chụp bằng điện thoại ngày nay."],
  ["Intro: what you photograph", "Body: how you take and share", "Body: a special photo", "Conclusion: why photos matter"],
  [["Capture", "ghi lại"], ["Snapshot", "ảnh chụp nhanh"], ["Filter", "bộ lọc ảnh"], ["Album", "album ảnh"], ["Memento", "vật kỷ niệm"]]);

  X('x_baseball', 'Baseball', ['baseball'], 'sport', DPR, [
    ["Tell me about baseball in your country. Is it popular? Which teams or players do you know?", "Hãy nói về bóng chày ở nước bạn. Có phổ biến không? Bạn biết đội hay cầu thủ nào?"],
    ["How do you usually watch or play baseball? Describe what you do on a game day.", "Bạn thường xem hoặc chơi bóng chày thế nào? Hãy mô tả một ngày có trận đấu."],
    ["Tell me about the most exciting baseball game you have seen or played. What happened?", "Hãy kể về trận bóng chày thú vị nhất bạn từng xem hoặc chơi. Chuyện gì đã xảy ra?"]
  ], ["Compare baseball with another sport you know. Which do you find more exciting and why?", "So sánh bóng chày với một môn thể thao khác. Bạn thấy môn nào hấp dẫn hơn, vì sao?"],
  ["Intro: sport overview", "Body: how you watch or play", "Body: an exciting game", "Conclusion: your feelings"],
  [["Pitcher", "cầu thủ ném bóng"], ["Home run", "cú đánh ra ngoài sân"], ["Inning", "hiệp đấu"], ["Stadium", "sân vận động"], ["Rival", "đối thủ"]]);

  X('x_basketball', 'Basketball', ['basketball'], 'sport', DPR, [
    ["Tell me about basketball. Do you like playing or watching it, and why?", "Hãy nói về bóng rổ. Bạn thích chơi hay xem, và vì sao?"],
    ["How often do you play or watch basketball? Describe a typical game with your friends.", "Bạn chơi/xem bóng rổ thường xuyên không? Hãy mô tả một trận điển hình với bạn bè."],
    ["Tell me about a memorable basketball game. What made it unforgettable?", "Hãy kể về một trận bóng rổ đáng nhớ. Điều gì khiến nó khó quên?"]
  ], ["Compare playing a team sport like basketball with doing an individual sport. Which do you prefer?", "So sánh chơi môn đồng đội như bóng rổ với môn cá nhân. Bạn thích loại nào?"],
  ["Intro: why you like it", "Body: routine with friends", "Body: memorable game", "Conclusion: lessons"],
  [["Dribble", "rê bóng"], ["Court", "sân"], ["Teamwork", "tinh thần đồng đội"], ["Slam dunk", "cú úp rổ"], ["Tournament", "giải đấu"]]);

  X('x_golf', 'Golf', ['golf'], 'sport', DPR, [
    ["Tell me about golf. Do you play it or know people who do? What do you think about it?", "Hãy nói về golf. Bạn có chơi hoặc biết ai chơi không? Bạn nghĩ gì về môn này?"],
    ["Describe what happens when you go to a golf course or a driving range, from the moment you arrive.", "Hãy mô tả điều xảy ra khi bạn đến sân golf hoặc sân tập, từ lúc đến nơi."],
    ["Tell me about the first time you played golf, or the most memorable round. What happened?", "Hãy kể về lần đầu bạn chơi golf hoặc một vòng chơi đáng nhớ. Chuyện gì đã xảy ra?"]
  ], ["Compare golf with a more active sport. Why do you think some people prefer golf?", "So sánh golf với một môn vận động mạnh hơn. Vì sao nhiều người thích golf?"],
  ["Intro: your connection to golf", "Body: a typical visit", "Body: first or memorable round", "Conclusion: opinion"],
  [["Fairway", "đường bóng"], ["Driving range", "sân tập golf"], ["Handicap", "điểm chấp"], ["Caddie", "người xách gậy"], ["Putt", "cú đánh nhẹ vào lỗ"]]);

  X('x_jogging', 'Jogging and walking', ['jogging'], 'sport', DPR, [
    ["Do you like jogging or walking? Tell me about where you go and why you enjoy it.", "Bạn có thích chạy bộ/đi bộ không? Hãy nói bạn đi đâu và vì sao thích."],
    ["Tell me about your jogging or walking routine. When do you go, how long and what do you bring?", "Hãy kể về thói quen chạy/đi bộ: khi nào, bao lâu và bạn mang theo gì?"],
    ["Tell me about a memorable experience while jogging or walking outside. What happened?", "Hãy kể về một trải nghiệm đáng nhớ khi chạy/đi bộ ngoài trời. Chuyện gì đã xảy ra?"]
  ], ["Compare exercising outdoors with exercising at a gym. Which do you prefer and why?", "So sánh tập ngoài trời với tập ở phòng gym. Bạn thích cách nào và vì sao?"],
  ["Intro: where and why", "Body: routine", "Body: memorable experience", "Conclusion: benefits"],
  [["Stamina", "sức bền"], ["Pace", "tốc độ"], ["Stretch", "giãn cơ"], ["Trail", "đường mòn"], ["Refreshing", "sảng khoái"]]);

  X('x_biking', 'Biking', ['biking'], 'sport', DPR, [
    ["Do you like riding a bike? Tell me about your bike and the places you ride.", "Bạn có thích đi xe đạp không? Hãy nói về chiếc xe và những nơi bạn đạp."],
    ["How often do you ride a bike and what do you usually do? Describe a typical ride.", "Bạn đạp xe thường xuyên không và thường làm gì? Hãy mô tả một chuyến đạp điển hình."],
    ["Tell me about a memorable bike ride. Where did you go and what happened?", "Hãy kể về một chuyến đạp xe đáng nhớ. Bạn đi đâu và chuyện gì xảy ra?"]
  ], ["Compare biking with using a car or public transportation in your city.", "So sánh đi xe đạp với ô tô hoặc phương tiện công cộng ở thành phố của bạn."],
  ["Intro: your bike", "Body: routine and routes", "Body: memorable ride", "Conclusion: why you bike"],
  [["Helmet", "mũ bảo hiểm"], ["Cycling route", "tuyến đạp xe"], ["Pedal", "đạp"], ["Flat tire", "xẹp lốp"], ["Eco-friendly", "thân thiện môi trường"]]);

  X('x_yoga', 'Yoga and stretching', ['yoga'], 'sport', DPR, [
    ["Tell me about yoga or stretching. Why do you do it, or why would you like to try?", "Hãy nói về yoga hoặc giãn cơ. Vì sao bạn tập hoặc muốn thử?"],
    ["Describe what a typical yoga or stretching session looks like for you.", "Hãy mô tả một buổi tập yoga/giãn cơ điển hình của bạn."],
    ["Tell me about your first experience with yoga or a similar class. What was it like?", "Hãy kể về lần đầu bạn tập yoga hoặc lớp tương tự. Cảm giác thế nào?"]
  ], ["Compare yoga with high-intensity exercise like running. What are the benefits of each?", "So sánh yoga với tập cường độ cao như chạy bộ. Lợi ích của mỗi loại là gì?"],
  ["Intro: why yoga", "Body: typical session", "Body: first experience", "Conclusion: benefits"],
  [["Flexibility", "độ linh hoạt"], ["Posture", "tư thế"], ["Relaxation", "sự thư giãn"], ["Mat", "thảm tập"], ["Breathing", "hơi thở"]]);

  X('x_hiking', 'Hiking', ['hiking'], 'sport', DPR, [
    ["Do you like hiking? Tell me about a mountain or trail that you know well.", "Bạn có thích leo núi/đi bộ đường dài không? Hãy kể về một ngọn núi hoặc đường mòn bạn biết rõ."],
    ["What do you usually bring and do when you go hiking? Walk me through a typical hike.", "Bạn thường mang gì và làm gì khi đi hiking? Hãy kể một chuyến điển hình."],
    ["Tell me about the most memorable hike you have ever taken. What happened?", "Hãy kể về chuyến hiking đáng nhớ nhất của bạn. Chuyện gì đã xảy ra?"]
  ], ["Compare hiking in the mountains with relaxing at a resort or beach. Which do you prefer?", "So sánh leo núi với nghỉ ngơi ở khu nghỉ dưỡng/bãi biển. Bạn thích cách nào?"],
  ["Intro: favorite trail", "Body: preparation and activities", "Body: memorable hike", "Conclusion: why you enjoy it"],
  [["Trail", "đường mòn"], ["Summit", "đỉnh núi"], ["Backpack", "ba lô"], ["Scenery", "phong cảnh"], ["Exhausted", "kiệt sức"]]);

  X('x_homevac', 'Vacation at home', ['home_vacation'], 'travel', DPR, [
    ["Some people spend their vacations at home. Tell me about how you usually spend a holiday at home.", "Nhiều người nghỉ ngơi ở nhà. Hãy kể bạn thường dành kỳ nghỉ ở nhà thế nào."],
    ["What do you usually do on a day off at home? Walk me through a typical day from morning to night.", "Bạn thường làm gì vào ngày nghỉ ở nhà? Hãy kể một ngày điển hình từ sáng đến tối."],
    ["Tell me about a memorable vacation you spent at home. What made it enjoyable?", "Hãy kể về một kỳ nghỉ ở nhà đáng nhớ. Điều gì khiến nó thú vị?"]
  ], ["Compare staying at home on vacation with traveling to another place. Which do you prefer?", "So sánh nghỉ ở nhà với đi du lịch xa. Bạn thích cách nào?"],
  ["Intro: how you spend home vacations", "Body: a typical day", "Body: a memorable one", "Conclusion: preference"],
  [["Staycation", "kỳ nghỉ tại chỗ"], ["Unwind", "thư giãn"], ["Binge-watch", "xem liền mạch"], ["Catch up on", "làm bù, cập nhật"], ["Lazy day", "ngày lười biếng"]]);

  X('x_holidays', 'Holidays and festivals', ['*'], 'general', DPR, [
    ["Tell me about a major holiday or festival in your country. When is it and what do people do?", "Hãy kể về một ngày lễ lớn ở nước bạn. Vào lúc nào và mọi người làm gì?"],
    ["How do you and your family usually celebrate this holiday? Describe the preparations and the day itself.", "Bạn và gia đình thường đón ngày lễ này thế nào? Hãy mô tả việc chuẩn bị và ngày lễ."],
    ["Tell me about the most memorable holiday celebration you have ever had. What happened?", "Hãy kể về lần đón lễ đáng nhớ nhất của bạn. Chuyện gì đã xảy ra?"]
  ], ["Compare how holidays were celebrated in the past with how people celebrate them today.", "So sánh cách đón lễ ngày xưa với ngày nay."],
  ["Intro: the holiday", "Body: traditions and food", "Body: a memorable celebration", "Conclusion: meaning"],
  [["Tradition", "truyền thống"], ["Festival", "lễ hội"], ["Gather", "tụ họp"], ["Celebrate", "ăn mừng"], ["Decorate", "trang trí"]]);

  X('x_restaurant', 'Restaurants', ['*'], 'general', DPR, [
    ["Tell me about a restaurant you like. Where is it and what kind of food does it serve?", "Hãy kể về một nhà hàng bạn thích. Nó ở đâu và phục vụ món gì?"],
    ["How often do you eat out? Describe what usually happens when you go to a restaurant with your friends or family.", "Bạn ăn ngoài thường xuyên không? Hãy mô tả điều thường xảy ra khi bạn đi nhà hàng."],
    ["Tell me about a memorable meal at a restaurant. What happened and why do you remember it?", "Hãy kể về một bữa ăn đáng nhớ ở nhà hàng. Chuyện gì xảy ra và vì sao bạn nhớ?"]
  ], ["Compare eating out with cooking at home. What are the advantages of each?", "So sánh ăn ngoài với nấu ăn ở nhà. Ưu điểm của mỗi cách là gì?"],
  ["Intro: favorite restaurant", "Body: eating-out routine", "Body: memorable meal", "Conclusion: preference"],
  [["Cuisine", "ẩm thực"], ["Reservation", "đặt bàn"], ["Menu", "thực đơn"], ["Appetizer", "món khai vị"], ["Service", "dịch vụ"]]);

  X('x_tech', 'Technology and the Internet', ['*'], 'general', ['Description', 'Routine', 'Comparison'], [
    ["Tell me about the technology or gadgets you use most often. Why are they important in your life?", "Hãy kể về công nghệ/thiết bị bạn dùng nhiều nhất. Vì sao chúng quan trọng với bạn?"],
    ["How do you use the Internet in your daily life? Describe a typical day online.", "Bạn dùng Internet trong cuộc sống hằng ngày thế nào? Hãy mô tả một ngày điển hình trên mạng."],
    ["How has technology changed the way people live compared to ten or twenty years ago?", "Công nghệ đã thay đổi cách sống của con người thế nào so với 10-20 năm trước?"]
  ], ["Do you think technology brings more benefits or more problems to society? Explain with examples.", "Bạn nghĩ công nghệ mang lại nhiều lợi ích hay nhiều vấn đề cho xã hội? Giải thích bằng ví dụ."],
  ["Intro: your devices", "Body: daily Internet use", "Body: change over time", "Conclusion: opinion"],
  [["Gadget", "thiết bị nhỏ"], ["Online", "trực tuyến"], ["Convenient", "tiện lợi"], ["Addicted", "nghiện"], ["Privacy", "quyền riêng tư"]]);

  X('x_transport', 'Transportation', ['*'], 'general', DPR, [
    ["Tell me about the public transportation in your city. What kinds are there and which do you use?", "Hãy kể về giao thông công cộng ở thành phố bạn. Có những loại nào và bạn dùng loại nào?"],
    ["Describe how you usually get to work, school or other places. What is your trip like?", "Hãy mô tả cách bạn thường đi làm/đi học/đi nơi khác. Chuyến đi như thế nào?"],
    ["Tell me about a time when you had a problem with transportation, such as a delay or getting lost. What happened?", "Hãy kể về một lần gặp sự cố giao thông như trễ chuyến hay lạc đường. Chuyện gì xảy ra?"]
  ], ["Compare transportation in your country in the past with today. What has improved?", "So sánh giao thông ở nước bạn ngày xưa với ngày nay. Điều gì đã cải thiện?"],
  ["Intro: transportation in your city", "Body: your usual commute", "Body: a problem and solution", "Conclusion: opinion"],
  [["Commute", "đi lại hằng ngày"], ["Rush hour", "giờ cao điểm"], ["Delay", "sự chậm trễ"], ["Fare", "tiền vé"], ["Traffic jam", "tắc đường"]]);

  // Role-play bổ sung: ngân hàng
  X('x_bank_rp', 'Role play: Opening a bank account', ['*'], 'roleplay', ['Role-Play', 'Role-Play', 'Past Experience'], [
    ["You want to open a new bank account. Call the bank and ask three or four questions about the account you are interested in.", "Bạn muốn mở tài khoản ngân hàng mới. Hãy gọi cho ngân hàng và hỏi ba hoặc bốn câu về loại tài khoản bạn quan tâm."],
    ["I'm sorry, but you have a problem. You have just lost your bank card. Call the bank, explain the situation and suggest two or three ways to solve it.", "Rất tiếc, bạn gặp vấn đề: vừa mất thẻ ngân hàng. Hãy gọi ngân hàng, giải thích tình huống và đề xuất hai hoặc ba cách giải quyết."],
    ["Tell me about a time you had to deal with a bank or a money-related problem. What happened and how was it resolved?", "Hãy kể về một lần bạn phải làm việc với ngân hàng hoặc gặp vấn đề tiền bạc. Chuyện gì xảy ra và được giải quyết thế nào?"]
  ], ["Compare using a bank in person with using mobile banking. Which do you prefer?", "So sánh giao dịch tại ngân hàng với ngân hàng điện tử. Bạn thích cách nào?"],
  ["Greet and state purpose", "Ask 3-4 clear questions", "Explain the problem and propose solutions", "Thank the clerk"],
  [["Account", "tài khoản"], ["Interest rate", "lãi suất"], ["Transfer fee", "phí chuyển khoản"], ["Cancel a card", "khóa thẻ"], ["Replacement", "bản thay thế"]]);
  extras[extras.length - 1].type = 'Role-Play';

  // ---- 4. Gộp vào dữ liệu + dựng "combo" cho mọi topic ----
  extras.forEach(function (t) { D.topics.push(t); });

  D.topics.forEach(function (t) {
    var qs = [{ q: t.question, vn: t.question_vn || '' }];
    (t.discussion_points || []).forEach(function (p) {
      qs.push({ q: String(p).replace(/^\d\)\s*/, '').trim(), vn: (t._extra_vn && t._extra_vn[p]) || '' });
    });
    t.combo = qs;
    t.combo_types = t._types || null;
  });

  D.metadata.totalTopics = D.topics.length;
})();
