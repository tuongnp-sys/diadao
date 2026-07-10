import type { Lang } from '../../i18n/types';

export type HistoryBlock =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'timeline'; lines: string[] }
  | { type: 'ol'; items: string[] };

export type HistorySection = {
  id: string;
  title: string;
  blocks: HistoryBlock[];
};

export type HistoryDocument = {
  title: string;
  subtitle: string;
  disclaimer: string;
  sections: HistorySection[];
};

const viDoc: HistoryDocument = {
  title: 'Lịch sử Địa đạo Củ Chi',
  subtitle: 'Tư liệu tham khảo giáo dục · dự án diadao',
  disclaimer:
    'Tóm tắt định hướng cho học sinh và giáo viên. Không thay thế sách giáo khoa hay công trình nghiên cứu chuyên sâu.',
  sections: [
    {
      id: 's1',
      title: '1. Củ Chi — vùng đất và vị thế chiến lược',
      blocks: [
        {
          type: 'p',
          text: 'Củ Chi nằm ở phía tây bắc Thành phố Hồ Chí Minh (trước đây thuộc tỉnh Gia Định / Thủ Đức trong các giai đoạn hành chính khác nhau), cách trung tâm Sài Gòn khoảng 60–70 km. Đây là vùng đất đỏ, rừng cao su và cây bụi xen lẫn đồng bằng, có hệ thống sông rạch dày đặc — điều kiện rất thuận lợi để xây dựng và ngụy trang các công trình dưới lòng đất.',
        },
        {
          type: 'p',
          text: 'Về quân sự, Củ Chi có ý nghĩa đặc biệt: nằm sát “trái tim” của chính quyền Sài Gòn, lại nối liền với các hành lang chiến lược hướng về Tây Ninh, Campuchia và các căn cứ của lực lượng cách mạng. Ai kiểm soát được Củ Chi là có lợi thế lớn trong việc tiếp cận hoặc bảo vệ Thủ đô phía Nam.',
        },
        {
          type: 'p',
          text: 'Chính vì thế, suốt hai cuộc kháng chiến chống Pháp và chống Mỹ, Củ Chi không chỉ là nơi sinh sống của người dân địa phương mà còn trở thành một mặt trận đặc thù: mặt trận dưới lòng đất.',
        },
      ],
    },
    {
      id: 's2',
      title: '2. Kháng chiến chống Pháp (1945–1954)',
      blocks: [
        {
          type: 'p',
          text: 'Sau Cách mạng Tháng Tám 1945, nhân dân Nam Bộ đứng lên kháng chiến. Ở Củ Chi, từ khoảng 1946–1948, người dân và du kích bắt đầu đào các hầm nhỏ, đơn giản — chủ yếu để ẩn náu khi địch càn quét, cất giấu vũ khí, tài liệu và bảo vệ cán bộ.',
        },
        {
          type: 'table',
          headers: ['Yếu tố', 'Nội dung'],
          rows: [
            ['Mục đích chính', 'Trú ẩn, bảo tồn lực lượng'],
            ['Quy mô', 'Hầm riêng lẻ, ngắn, nông'],
            ['Người xây', 'Nhân dân và du kích địa phương'],
            ['Vật liệu', 'Đất nện, tre, gỗ sẵn có'],
          ],
        },
        {
          type: 'p',
          text: 'Những hầm này chưa phải “hệ thống địa đạo” như sau này, nhưng đã hình thành ý tưởng cốt lõi: dùng lòng đất làm chỗ đứng chân khi thế yếu hơn về trang bị.',
        },
        {
          type: 'p',
          text: 'Khi Hiệp định Genève (1954) tạm thời chia cắt đất nước, nhiều cán bộ và người kháng chiến ở miền Nam chuyển hoạt động bí mật. Kinh nghiệm hầm trú ẩn ở Củ Chi được giữ gìn và sẽ bùng nổ trở lại trong giai tiếp theo.',
        },
      ],
    },
    {
      id: 's3',
      title: '3. Kháng chiến chống Mỹ (1959–1975)',
      blocks: [
        { type: 'h3', text: '3.1. Bùng nổ mở rộng' },
        {
          type: 'p',
          text: 'Từ khoảng 1959–1960, phong trào cách mạng miền Nam phát triển mạnh. Ở Củ Chi, các hầm trú ẩn được nối lại, đào sâu hơn, kéo dài hơn, tạo thành mạng lưới liên hoàn. Người dân gọi và lịch sử ghi nhận hệ thống này với tên gọi quen thuộc: Địa đạo Củ Chi.',
        },
        {
          type: 'p',
          text: 'Theo các nguồn ước tính phổ biến, toàn hệ thống có thể đạt khoảng hơn 200 km đường hầm (thường dẫn con số khoảng 250 km cho vùng Củ Chi mở rộng), với nhiều nhánh, tầng và cửa ra vào được ngụy trang cực kỳ tinh vi.',
        },
        { type: 'h3', text: '3.2. “Thành phố ngầm”' },
        {
          type: 'p',
          text: 'Địa đạo Củ Chi không dừng ở mức “chỗ trốn”. Theo thời gian, nó trở thành một không gian sinh tồn và chiến đấu hoàn chỉnh, gồm:',
        },
        {
          type: 'ul',
          items: [
            'Hầm chỉ huy — nơi bộ đội và cán bộ bàn bạc kế hoạch',
            'Hầm ngủ, sinh hoạt — chỗ nghỉ cho du kích và nhân dân',
            'Bệnh xá ngầm — cấp cứu, mổ, điều trị thương binh',
            'Kho lương thực, kho vũ khí',
            'Xưởng sửa chữa vũ khí, làm mìn, làm bẫy',
            'Bếp Hoàng Cầm — kỹ thuật đun nấu đặc biệt để khói lan tỏa dưới đất',
            'Giếng nước, hệ thống thông gió, lối thoát hiểm',
            'Hầm giả, hầm bẫy — đánh lạc hướng kẻ xâm nhập',
          ],
        },
        { type: 'h3', text: '3.3. Kỹ thuật xây dựng và bảo vệ' },
        {
          type: 'ol',
          items: [
            'Đất đỏ nện chặt — giữ vững thành hầm nếu được thiết kế hợp lý',
            'Nhiều tầng — thường khoảng 3–10 mét dưới mặt đất',
            'Lối vào siêu hẹp — chỉ vừa một người chui',
            'Ngụy trang tuyệt đối — cửa hầm lẫn với thiên nhiên',
            'Bẫy chiến đấu — hố chông, mìn, bẫy đinh…',
            'Thông gió & chống nóng — sống lâu dài dưới đất',
          ],
        },
        { type: 'h3', text: '3.4. Đối đầu với chiến tranh hiện đại' },
        {
          type: 'p',
          text: 'Mỹ và quân đội Sài Gòn tập trung tiêu diệt “mặt trận ngầm” bằng càn quét, bom, chất độc diệt cỏ (Agent Orange), đội “chuột địa đạo” chui vào hầm, máy khoan, hơi độc, nước… Dù chịu tổn thất nặng, hệ thống không bị xóa sổ hoàn toàn — người dân và du kích liên tục đào lại, nối lại.',
        },
        { type: 'h3', text: '3.5. Vai trò trong các chiến dịch lớn' },
        {
          type: 'ul',
          items: [
            'Tổng tiến công và nổi dậy Tết Mậu Thân 1968 — lực lượng từ Củ Chi hỗ trợ hướng đánh vào Sài Gòn',
            'Các trận đánh du kích, phục kích, phá đường giao thông',
            'Duy trì hành lang nối căn cứ miền Đông Nam Bộ với nội đô',
          ],
        },
      ],
    },
    {
      id: 's4',
      title: '4. Sau năm 1975: từ mặt trận đến di tích',
      blocks: [
        {
          type: 'p',
          text: 'Sau ngày 30/4/1975, đất nước thống nhất. Địa đạo Củ Chi dần được bảo tồn, phục dựng và trở thành di tích lịch sử quốc gia đặc biệt, đồng thời là điểm tham quan giáo dục nổi tiếng.',
        },
        {
          type: 'table',
          headers: ['Khu', 'Đặc điểm chính'],
          rows: [
            [
              'Bến Dược',
              'Trưng bày lịch sử, bảo tàng, đền tưởng niệm; không khí trang nghiêm',
            ],
            [
              'Bến Đình',
              'Nhiều đoạn địa đạo cho khách trải nghiệm; gần với cảm nhận cuộc sống dưới lòng đất',
            ],
          ],
        },
        {
          type: 'p',
          text: 'Ngày nay, học sinh đến Củ Chi không chỉ để “thấy một chỗ lạ”, mà để hiểu rằng hòa bình có giá, và rằng trí tuệ dân tộc có thể nảy sinh từ những điều kiện khắc nghiệt nhất.',
        },
      ],
    },
    {
      id: 's5',
      title: '5. Ý nghĩa lịch sử — gợi ý cho bài học',
      blocks: [
        { type: 'h3', text: 'Với học sinh' },
        {
          type: 'ul',
          items: [
            'Ý chí và sáng tạo quan trọng không kém vũ khí hiện đại',
            'Đoàn kết cộng đồng biến vùng đất khó thành căn cứ vững chắc',
            'Lịch sử còn là đời sống con người dưới hầm: ăn, ngủ, chữa bệnh, học bài, hát',
            'Tôn trọng di tích là cách tiếp nối ký ức của ông bà',
          ],
        },
        { type: 'h3', text: 'Với thầy cô' },
        {
          type: 'ol',
          items: [
            'Nhấn mạnh bối cảnh địa lý — chiến lược trước khi kể trận đánh',
            'Tiến trình từ hầm trú ẩn → thành phố ngầm',
            'Đời sống sinh tồn (bếp Hoàng Cầm, bệnh xá, thông gió)',
            'So sánh nguồn — khuyến khích tư duy phản biện nhẹ nhàng',
            'Kết nối giá trị: yêu nước, sáng tạo, đoàn kết, hòa bình',
          ],
        },
      ],
    },
    {
      id: 's6',
      title: '6. Mốc thời gian tóm tắt',
      blocks: [
        {
          type: 'timeline',
          lines: [
            '1945 — Cách mạng Tháng Tám — khởi đầu kháng chiến Nam Bộ',
            '1946–1954 — Hầm trú ẩn chống Pháp hình thành và phát triển',
            '1954 — Hiệp định Genève — miền Nam tiếp tục đấu tranh bí mật',
            '1959–1965 — Địa đạo mở rộng thành mạng lưới liên hoàn',
            '1966–1968 — Đối đầu cao trào với chiến thuật tiêu diệt địa đạo',
            '1968 — Tết Mậu Thân — Củ Chi là bàn đạp hướng Sài Gòn',
            '1969–1975 — Duy trì, tái xây dựng, căn cứ ngầm',
            '30/4/1975 — Đất nước thống nhất',
            'Sau 1975 — Di tích lịch sử · điểm tham quan · giáo dục',
          ],
        },
      ],
    },
    {
      id: 's7',
      title: '7. Thuật ngữ nhanh',
      blocks: [
        {
          type: 'table',
          headers: ['Thuật ngữ', 'Giải thích ngắn'],
          rows: [
            ['Địa đạo', 'Hệ thống đường hầm dưới đất để ẩn náu, sinh sống và chiến đấu'],
            ['Du kích', 'Lực lượng chiến đấu địa phương, linh hoạt, gắn với nhân dân'],
            ['Bếp Hoàng Cầm', 'Kiểu bếp giảm khói lộ thiên, phù hợp ẩn náu dưới đất'],
            ['Càn quét', 'Chiến dịch quân sự lục soát, tấn công vùng dân cư / căn cứ'],
            ['Ngụy trang', 'Che giấu công trình / con người bằng môi trường tự nhiên'],
            ['Tunnel rats', 'Binh sĩ huấn luyện chui vào địa đạo để trinh sát / phá hủy (phía Mỹ)'],
          ],
        },
      ],
    },
    {
      id: 's8',
      title: '8. Lưu ý khi dùng tư liệu',
      blocks: [
        {
          type: 'ol',
          items: [
            'Bài viết mang tính tóm tắt giáo dục định hướng, không thay thế sách giáo khoa.',
            'Một số con số mang tính ước lượng theo nguồn phổ biến; nên đối chiếu tài liệu chính thức.',
            'Khi chuyển thành game, ưu tiên tính chính xác + cảm xúc tôn trọng.',
            'Khuyến khích học sinh đi thực tế khu Bến Dược / Bến Đình nếu có điều kiện.',
          ],
        },
      ],
    },
    {
      id: 's9',
      title: '9. Câu hỏi gợi mở cho lớp học',
      blocks: [
        {
          type: 'ol',
          items: [
            'Vì sao Củ Chi trở thành vị trí chiến lược quan trọng đối với cả hai bên?',
            'Điểm khác giữa “hầm trú ẩn” thời chống Pháp và “thành phố ngầm” thời chống Mỹ?',
            'Yếu tố nào quan trọng hơn để địa đạo tồn tại: địa hình, kỹ thuật, hay đoàn kết?',
            'Nếu thiết kế trải nghiệm số về địa đạo, bạn chọn góc nhìn nhân vật nào?',
            'Việc bảo tồn địa đạo ngày nay có ý nghĩa gì với thế hệ trẻ?',
          ],
        },
      ],
    },
  ],
};

const enDoc: HistoryDocument = {
  title: 'History of the Cu Chi Tunnels',
  subtitle: 'Educational reference · diadao project',
  disclaimer:
    'An introductory summary for students and teachers. It does not replace textbooks or in-depth research.',
  sections: [
    {
      id: 's1',
      title: '1. Cu Chi — land and strategic position',
      blocks: [
        {
          type: 'p',
          text: 'Cu Chi lies northwest of Ho Chi Minh City (formerly part of Gia Dinh / Thu Duc province in different administrative periods), about 60–70 km from central Saigon. The area has red soil, rubber forests and scrub mixed with plains, and a dense network of rivers and canals — ideal conditions for building and camouflaging underground works.',
        },
        {
          type: 'p',
          text: 'Militarily, Cu Chi was uniquely important: close to the “heart” of the Saigon government, yet connected to strategic corridors toward Tay Ninh, Cambodia, and revolutionary base areas. Controlling Cu Chi meant a major advantage in reaching or defending the southern capital.',
        },
        {
          type: 'p',
          text: 'Through both resistance wars against France and the United States, Cu Chi was not only home to local people but became a distinctive front: the underground battlefield.',
        },
      ],
    },
    {
      id: 's2',
      title: '2. Resistance against France (1945–1954)',
      blocks: [
        {
          type: 'p',
          text: 'After the August Revolution of 1945, people in the South rose in resistance. In Cu Chi, from about 1946–1948, villagers and guerrillas began digging small, simple tunnels mainly to hide during enemy sweeps, store weapons and documents, and protect cadres.',
        },
        {
          type: 'table',
          headers: ['Factor', 'Content'],
          rows: [
            ['Main purpose', 'Shelter, preserve forces'],
            ['Scale', 'Individual, short, shallow tunnels'],
            ['Builders', 'Local people and guerrillas'],
            ['Materials', 'Packed earth, bamboo, available timber'],
          ],
        },
        {
          type: 'p',
          text: 'These were not yet the full “tunnel system” of later years, but they established a core idea: use the earth as a foothold when outmatched in equipment.',
        },
        {
          type: 'p',
          text: 'When the Geneva Accords (1954) temporarily divided the country, many cadres and fighters in the South continued underground struggle. Cu Chi’s shelter-tunnel experience was preserved and would surge again in the next phase.',
        },
      ],
    },
    {
      id: 's3',
      title: '3. Resistance against the U.S. (1959–1975)',
      blocks: [
        { type: 'h3', text: '3.1. Rapid expansion' },
        {
          type: 'p',
          text: 'From about 1959–1960, the revolutionary movement in the South grew strongly. In Cu Chi, shelter tunnels were linked, dug deeper and longer, forming a continuous network. People and history know this system as the Cu Chi Tunnels.',
        },
        {
          type: 'p',
          text: 'Common estimates suggest the system reached over 200 km of passages (often cited around 250 km for the wider Cu Chi area), with many branches, levels, and entrances camouflaged under vegetation, tree roots, cooking pits, and pigsties.',
        },
        { type: 'h3', text: '3.2. The “underground city”' },
        {
          type: 'p',
          text: 'The Cu Chi tunnels were more than hiding places. Over time they became a complete space for survival and combat, including:',
        },
        {
          type: 'ul',
          items: [
            'Command bunkers — where troops and cadres planned operations',
            'Living quarters — rest areas for guerrillas and civilians',
            'Underground hospitals — emergency care, surgery, treatment',
            'Food and weapons storage',
            'Workshops for weapons repair, mines, and traps',
            'Hoang Cam stoves — cooking techniques that dispersed smoke underground',
            'Wells, ventilation, emergency exits',
            'Decoy and trap tunnels — to mislead intruders',
          ],
        },
        { type: 'h3', text: '3.3. Construction and defense techniques' },
        {
          type: 'ol',
          items: [
            'Tightly packed red soil — stable tunnel walls when well designed',
            'Multiple levels — often 3–10 meters below ground',
            'Very narrow entrances — fit one person crawling',
            'Total camouflage — entrances blended with nature',
            'Combat traps — spike pits, mines, nail traps…',
            'Ventilation & heat control — living underground long-term',
          ],
        },
        { type: 'h3', text: '3.4. Facing modern warfare' },
        {
          type: 'p',
          text: 'U.S. and Saigon forces tried to destroy the “underground front” with sweeps, bombing, defoliants (including Agent Orange), “tunnel rat” teams sent into passages, drills, poison gas, and flooding. Despite heavy losses, the system was never fully erased — people and guerrillas kept digging and reconnecting.',
        },
        { type: 'h3', text: '3.5. Role in major campaigns' },
        {
          type: 'ul',
          items: [
            'Tet Offensive 1968 — forces from Cu Chi supported attacks toward Saigon',
            'Guerrilla ambushes, sabotage of transport routes',
            'Maintaining corridors linking eastern bases to the inner city',
          ],
        },
      ],
    },
    {
      id: 's4',
      title: '4. After 1975: from battlefield to heritage site',
      blocks: [
        {
          type: 'p',
          text: 'After reunification on April 30, 1975, the Cu Chi tunnels were gradually preserved and restored, becoming a special national historic site and a famous educational tourist destination.',
        },
        {
          type: 'table',
          headers: ['Site', 'Main features'],
          rows: [
            [
              'Ben Duoc',
              'History exhibits, museum, memorial; solemn atmosphere for learning and remembrance',
            ],
            [
              'Ben Dinh',
              'More tunnel sections visitors can enter; closer to the feel of life underground',
            ],
          ],
        },
        {
          type: 'p',
          text: 'Today, students visit Cu Chi not just to see something unusual, but to understand that peace has a cost — and that a people’s ingenuity can grow from the harshest conditions.',
        },
      ],
    },
    {
      id: 's5',
      title: '5. Historical meaning — teaching notes',
      blocks: [
        { type: 'h3', text: 'For students' },
        {
          type: 'ul',
          items: [
            'Will and creativity matter as much as modern weapons',
            'Community unity turned difficult land into a strong base',
            'History is also human life underground: eating, sleeping, healing, studying, singing',
            'Respecting heritage continues the memory of elders',
          ],
        },
        { type: 'h3', text: 'For teachers' },
        {
          type: 'ol',
          items: [
            'Emphasize geography and strategy before battle stories',
            'Show development from shelter tunnels to underground city',
            'Highlight survival life (Hoang Cam stoves, hospitals, ventilation)',
            'Compare sources — encourage gentle critical thinking',
            'Connect values: patriotism, creativity, unity, peace',
          ],
        },
      ],
    },
    {
      id: 's6',
      title: '6. Timeline summary',
      blocks: [
        {
          type: 'timeline',
          lines: [
            '1945 — August Revolution — start of southern resistance',
            '1946–1954 — Anti-French shelter tunnels form and grow',
            '1954 — Geneva Accords — continued secret struggle in the South',
            '1959–1965 — Tunnels expand into a linked network',
            '1966–1968 — Peak confrontation with U.S. tunnel-destruction tactics',
            '1968 — Tet Offensive — Cu Chi as a springboard toward Saigon',
            '1969–1975 — Maintenance, rebuilding, underground base role',
            'April 30, 1975 — National reunification',
            'After 1975 — Historic site · tourism · education',
          ],
        },
      ],
    },
    {
      id: 's7',
      title: '7. Quick glossary',
      blocks: [
        {
          type: 'table',
          headers: ['Term', 'Brief explanation'],
          rows: [
            ['Tunnel system (địa đạo)', 'Underground passages for shelter, living, and combat'],
            ['Guerrilla (du kích)', 'Local flexible fighters connected to the people'],
            ['Hoang Cam stove', 'Low-smoke cooking method suited to hiding underground'],
            ['Sweep operation', 'Military search-and-attack in villages / base areas'],
            ['Camouflage', 'Hiding structures or people using natural surroundings'],
            ['Tunnel rats', 'Soldiers trained to enter tunnels to scout / destroy (U.S. side)'],
          ],
        },
      ],
    },
    {
      id: 's8',
      title: '8. Notes on using this material',
      blocks: [
        {
          type: 'ol',
          items: [
            'This is an educational overview, not a textbook replacement.',
            'Some figures are estimates from common sources; verify with official materials when teaching formally.',
            'For games, prioritize accuracy and respectful tone.',
            'Encourage field trips to Ben Duoc / Ben Dinh when possible.',
          ],
        },
      ],
    },
    {
      id: 's9',
      title: '9. Discussion questions for class',
      blocks: [
        {
          type: 'ol',
          items: [
            'Why did Cu Chi become strategically important to both sides?',
            'How did anti-French shelter tunnels differ from the anti-U.S. “underground city”?',
            'What mattered most for survival: terrain, technique, or community unity?',
            'If you designed a digital experience, whose perspective would you choose?',
            'What does preserving the tunnels today mean for young people?',
          ],
        },
      ],
    },
  ],
};

const DOCS: Record<Lang, HistoryDocument> = { vi: viDoc, en: enDoc };

export function getCuChiHistory(lang: Lang): HistoryDocument {
  return DOCS[lang];
}
