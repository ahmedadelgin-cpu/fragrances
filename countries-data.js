(function () {
  // Complete list of Arab countries (pinned first) + global countries (ISO 3166-1)
  // Fields: [iso2, dialCode, arName, enName, minLocalDigits, maxLocalDigits, example, isArab]
  const RAW_COUNTRIES = [
    // Arab Countries (22) - Egypt default first
    ['EG', '20', 'مصر', 'Egypt', 10, 11, '01012345678', true],
    ['SA', '966', 'السعودية', 'Saudi Arabia', 9, 10, '501234567', true],
    ['AE', '971', 'الإمارات', 'United Arab Emirates', 9, 10, '501234567', true],
    ['KW', '965', 'الكويت', 'Kuwait', 8, 8, '50123456', true],
    ['QA', '974', 'قطر', 'Qatar', 8, 8, '50123456', true],
    ['BH', '973', 'البحرين', 'Bahrain', 8, 8, '36123456', true],
    ['OM', '968', 'عُمان', 'Oman', 8, 8, '91234567', true],
    ['JO', '962', 'الأردن', 'Jordan', 9, 10, '791234567', true],
    ['PS', '970', 'فلسطين', 'Palestine', 9, 10, '591234567', true],
    ['LB', '961', 'لبنان', 'Lebanon', 7, 8, '71123456', true],
    ['SY', '963', 'سوريا', 'Syria', 9, 10, '941234567', true],
    ['IQ', '964', 'العراق', 'Iraq', 10, 11, '7701234567', true],
    ['YE', '967', 'اليمن', 'Yemen', 9, 9, '771234567', true],
    ['LY', '218', 'ليبيا', 'Libya', 9, 10, '911234567', true],
    ['TN', '216', 'تونس', 'Tunisia', 8, 8, '20123456', true],
    ['DZ', '213', 'الجزائر', 'Algeria', 9, 10, '551234567', true],
    ['MA', '212', 'المغرب', 'Morocco', 9, 10, '612345678', true],
    ['SD', '249', 'السودان', 'Sudan', 9, 10, '912345678', true],
    ['MR', '222', 'موريتانيا', 'Mauritania', 8, 8, '22123456', true],
    ['SO', '252', 'الصومال', 'Somalia', 7, 9, '612345678', true],
    ['DJ', '253', 'جيبوتي', 'Djibouti', 8, 8, '77123456', true],
    ['KM', '269', 'جزر القمر', 'Comoros', 7, 7, '3212345', true],

    // Rest of World (A-Z by English ISO name)
    ['AF', '93', 'أفغانستان', 'Afghanistan', 9, 10, '701234567', false],
    ['AL', '355', 'ألبانيا', 'Albania', 8, 9, '672123456', false],
    ['AD', '376', 'أندورا', 'Andorra', 6, 9, '312345', false],
    ['AO', '244', 'أنغولا', 'Angola', 9, 9, '923123456', false],
    ['AG', '1', 'أنتيغوا وباربودا', 'Antigua and Barbuda', 10, 10, '2684641234', false],
    ['AR', '54', 'الأرجنتين', 'Argentina', 10, 11, '91123456789', false],
    ['AM', '374', 'أرمينيا', 'Armenia', 8, 9, '77123456', false],
    ['AU', '61', 'أستراليا', 'Australia', 9, 10, '412345678', false],
    ['AT', '43', 'النمسا', 'Austria', 7, 13, '664123456', false],
    ['AZ', '994', 'أذربيجان', 'Azerbaijan', 9, 10, '401234567', false],
    ['BS', '1', 'الباهاما', 'Bahamas', 10, 10, '2423591234', false],
    ['BD', '880', 'بنغلاديش', 'Bangladesh', 10, 11, '1812345678', false],
    ['BB', '1', 'باربادوس', 'Barbados', 10, 10, '2462501234', false],
    ['BY', '375', 'بيلاروسيا', 'Belarus', 9, 10, '294911911', false],
    ['BE', '32', 'بلجيكا', 'Belgium', 8, 10, '470123456', false],
    ['BZ', '501', 'بليز', 'Belize', 7, 7, '6221234', false],
    ['BJ', '229', 'بنين', 'Benin', 8, 10, '90011234', false],
    ['BT', '975', 'بوتان', 'Bhutan', 8, 8, '17123456', false],
    ['BO', '591', 'بوليفيا', 'Bolivia', 8, 8, '71234567', false],
    ['BA', '387', 'البوسنة والهرسك', 'Bosnia and Herzegovina', 8, 9, '61123456', false],
    ['BW', '267', 'بوتسوانا', 'Botswana', 8, 8, '71123456', false],
    ['BR', '55', 'البرازيل', 'Brazil', 10, 11, '11912345678', false],
    ['BN', '673', 'بروناي', 'Brunei', 7, 7, '7123456', false],
    ['BG', '359', 'بلغاريا', 'Bulgaria', 8, 10, '881234567', false],
    ['BF', '226', 'بوركينا فاسو', 'Burkina Faso', 8, 8, '70123456', false],
    ['BI', '257', 'بوروندي', 'Burundi', 8, 8, '79561234', false],
    ['KH', '855', 'كمبوديا', 'Cambodia', 8, 10, '91234567', false],
    ['CM', '237', 'الكاميرون', 'Cameroon', 9, 9, '671234567', false],
    ['CA', '1', 'كندا', 'Canada', 10, 10, '4165550199', false],
    ['CV', '238', 'الرأس الأخضر', 'Cape Verde', 7, 7, '9911234', false],
    ['CF', '236', 'جمهورية أفريقيا الوسطى', 'Central African Republic', 8, 8, '70012345', false],
    ['TD', '235', 'تشاد', 'Chad', 8, 8, '63012345', false],
    ['CL', '56', 'تشيلي', 'Chile', 9, 9, '912345678', false],
    ['CN', '86', 'الصين', 'China', 11, 11, '13123456789', false],
    ['CO', '57', 'كولومبيا', 'Colombia', 10, 10, '3211234567', false],
    ['CG', '242', 'الكونغو', 'Congo', 9, 9, '061234567', false],
    ['CD', '243', 'الكونغو الديمقراطية', 'DR Congo', 9, 10, '991234567', false],
    ['CR', '506', 'كوستاريكا', 'Costa Rica', 8, 8, '83123456', false],
    ['CI', '225', 'ساحل العاج', 'Côte d’Ivoire', 10, 10, '0123456789', false],
    ['HR', '385', 'كرواتيا', 'Croatia', 8, 10, '921234567', false],
    ['CU', '53', 'كوبا', 'Cuba', 8, 8, '51234567', false],
    ['CY', '357', 'قبرص', 'Cyprus', 8, 8, '96123456', false],
    ['CZ', '420', 'التشيك', 'Czechia', 9, 9, '601123456', false],
    ['DK', '45', 'الدنمارك', 'Denmark', 8, 8, '32123456', false],
    ['DM', '1', 'دومينيكا', 'Dominica', 10, 10, '7672251234', false],
    ['DO', '1', 'جمهورية الدومينيكان', 'Dominican Republic', 10, 10, '8092345678', false],
    ['EC', '593', 'الإكوادور', 'Ecuador', 9, 10, '991234567', false],
    ['SV', '503', 'السلفادور', 'El Salvador', 8, 8, '70123456', false],
    ['GQ', '240', 'غينيا الاستوائية', 'Equatorial Guinea', 9, 9, '222123456', false],
    ['ER', '291', 'إريتريا', 'Eritrea', 7, 7, '7123456', false],
    ['EE', '372', 'إستونيا', 'Estonia', 7, 8, '51234567', false],
    ['SZ', '268', 'إسواتيني', 'Eswatini', 8, 8, '76123456', false],
    ['ET', '251', 'إثيوبيا', 'Ethiopia', 9, 10, '911234567', false],
    ['FJ', '679', 'فيجي', 'Fiji', 7, 7, '7012345', false],
    ['FI', '358', 'فنلندا', 'Finland', 6, 12, '412345678', false],
    ['FR', '33', 'فرنسا', 'France', 9, 10, '612345678', false],
    ['GA', '241', 'الغابون', 'Gabon', 7, 8, '06031234', false],
    ['GM', '220', 'غامبيا', 'Gambia', 7, 7, '3012345', false],
    ['GE', '995', 'جورجيا', 'Georgia', 9, 9, '555123456', false],
    ['DE', '49', 'ألمانيا', 'Germany', 7, 13, '15123456789', false],
    ['GH', '233', 'غانا', 'Ghana', 9, 10, '231234567', false],
    ['GR', '30', 'اليونان', 'Greece', 10, 10, '6912345678', false],
    ['GD', '1', 'غرينادا', 'Grenada', 10, 10, '4734031234', false],
    ['GT', '502', 'غواتيمالا', 'Guatemala', 8, 8, '51234567', false],
    ['GN', '224', 'غينيا', 'Guinea', 9, 9, '601123456', false],
    ['GW', '245', 'غينيا بيساو', 'Guinea-Bissau', 9, 9, '955012345', false],
    ['GY', '592', 'غيانا', 'Guyana', 7, 7, '6091234', false],
    ['HT', '509', 'هايتي', 'Haiti', 8, 8, '34101234', false],
    ['HN', '504', 'هندوراس', 'Honduras', 8, 8, '91234567', false],
    ['HK', '852', 'هونغ كونغ', 'Hong Kong', 8, 8, '51234567', false],
    ['HU', '36', 'المجر', 'Hungary', 9, 9, '201234567', false],
    ['IS', '354', 'آيسلندا', 'Iceland', 7, 9, '6111234', false],
    ['IN', '91', 'الهند', 'India', 10, 10, '8123456789', false],
    ['ID', '62', 'إندونيسيا', 'Indonesia', 9, 12, '812345678', false],
    ['IR', '98', 'إيران', 'Iran', 10, 11, '9123456789', false],
    ['IE', '353', 'أيرلندا', 'Ireland', 9, 10, '850123456', false],
    ['IT', '39', 'إيطاليا', 'Italy', 9, 11, '3123456789', false],
    ['JM', '1', 'جامايكا', 'Jamaica', 10, 10, '8762101234', false],
    ['JP', '81', 'اليابان', 'Japan', 10, 11, '9012345678', false],
    ['KZ', '7', 'كازاخستان', 'Kazakhstan', 10, 10, '7710009998', false],
    ['KE', '254', 'كينيا', 'Kenya', 9, 10, '712123456', false],
    ['KI', '686', 'كيريباتي', 'Kiribati', 8, 8, '72001234', false],
    ['XK', '383', 'كوسوفو', 'Kosovo', 8, 9, '43201234', false],
    ['KG', '996', 'قيرغيزستان', 'Kyrgyzstan', 9, 10, '700123456', false],
    ['LA', '856', 'لاوس', 'Laos', 8, 10, '2023123456', false],
    ['LV', '371', 'لاتفيا', 'Latvia', 8, 8, '21234567', false],
    ['LS', '266', 'ليسوتو', 'Lesotho', 8, 8, '50123456', false],
    ['LR', '231', 'ليبيريا', 'Liberia', 7, 9, '770123456', false],
    ['LI', '423', 'ليختنشتاين', 'Liechtenstein', 7, 9, '660234567', false],
    ['LT', '370', 'ليتوانيا', 'Lithuania', 8, 9, '61234567', false],
    ['LU', '352', 'لوكسمبورغ', 'Luxembourg', 6, 11, '628123456', false],
    ['MO', '853', 'ماكاو', 'Macau', 8, 8, '66123456', false],
    ['MG', '261', 'مدغشقر', 'Madagascar', 9, 10, '321234567', false],
    ['MW', '265', 'مالاوي', 'Malawi', 9, 9, '991234567', false],
    ['MY', '60', 'ماليزيا', 'Malaysia', 9, 11, '123456789', false],
    ['MV', '960', 'المالديف', 'Maldives', 7, 7, '7712345', false],
    ['ML', '223', 'مالي', 'Mali', 8, 8, '65012345', false],
    ['MT', '356', 'مالطا', 'Malta', 8, 8, '96961234', false],
    ['MH', '692', 'جزر مارشال', 'Marshall Islands', 7, 7, '2351234', false],
    ['MU', '230', 'موريشيوس', 'Mauritius', 8, 8, '52512345', false],
    ['MX', '52', 'المكسيك', 'Mexico', 10, 10, '2221234567', false],
    ['FM', '691', 'ميكرونيزيا', 'Micronesia', 7, 7, '3501234', false],
    ['MD', '373', 'مولدوفا', 'Moldova', 8, 9, '62112345', false],
    ['MC', '377', 'موناكو', 'Monaco', 8, 9, '612345678', false],
    ['MN', '976', 'منغوليا', 'Mongolia', 8, 8, '88123456', false],
    ['ME', '382', 'الجبل الأسود', 'Montenegro', 8, 9, '67622901', false],
    ['MZ', '258', 'موزمبيق', 'Mozambique', 9, 9, '821234567', false],
    ['MM', '95', 'ميانمار', 'Myanmar', 8, 10, '92123456', false],
    ['NA', '264', 'ناميبيا', 'Namibia', 8, 10, '811234567', false],
    ['NR', '674', 'ناورو', 'Nauru', 7, 7, '5551234', false],
    ['NP', '977', 'نيبال', 'Nepal', 10, 10, '9841234567', false],
    ['NL', '31', 'هولندا', 'Netherlands', 9, 10, '612345678', false],
    ['NZ', '64', 'نيوزيلندا', 'New Zealand', 8, 10, '211234567', false],
    ['NI', '505', 'نيكاراغوا', 'Nicaragua', 8, 8, '81234567', false],
    ['NE', '227', 'النيجر', 'Niger', 8, 8, '93123456', false],
    ['NG', '234', 'نيجيريا', 'Nigeria', 10, 11, '8021234567', false],
    ['KP', '850', 'كوريا الشمالية', 'North Korea', 8, 10, '1921234567', false],
    ['MK', '389', 'مقدونيا الشمالية', 'North Macedonia', 8, 9, '72345678', false],
    ['NO', '47', 'النرويج', 'Norway', 8, 8, '40612345', false],
    ['PK', '92', 'باكستان', 'Pakistan', 10, 11, '3012345678', false],
    ['PW', '680', 'بالاو', 'Palau', 7, 7, '6201234', false],
    ['PA', '507', 'بنما', 'Panama', 8, 8, '61234567', false],
    ['PG', '675', 'بابوا غينيا الجديدة', 'Papua New Guinea', 8, 8, '70123456', false],
    ['PY', '595', 'باراغواي', 'Paraguay', 9, 10, '961456789', false],
    ['PE', '51', 'بيرو', 'Peru', 9, 9, '912345678', false],
    ['PH', '63', 'الفلبين', 'Philippines', 10, 11, '9051234567', false],
    ['PL', '48', 'بولندا', 'Poland', 9, 9, '512345678', false],
    ['PT', '351', 'البرتغال', 'Portugal', 9, 9, '912345678', false],
    ['RO', '40', 'رومانيا', 'Romania', 9, 10, '712034567', false],
    ['RU', '7', 'روسيا', 'Russia', 10, 10, '9123456789', false],
    ['RW', '250', 'رواندا', 'Rwanda', 9, 10, '720123456', false],
    ['KN', '1', 'سانت كيتس ونيفيس', 'Saint Kitts and Nevis', 10, 10, '8697652917', false],
    ['LC', '1', 'سانت لوسيا', 'Saint Lucia', 10, 10, '7582845678', false],
    ['VC', '1', 'سانت فنسنت وجزر غرينادين', 'Saint Vincent and the Grenadines', 10, 10, '7844301234', false],
    ['WS', '685', 'ساموا', 'Samoa', 7, 7, '7212345', false],
    ['SM', '378', 'سان مارينو', 'San Marino', 8, 10, '66661212', false],
    ['ST', '239', 'ساو تومي وبرينسيبي', 'São Tomé and Príncipe', 7, 7, '9812345', false],
    ['SN', '221', 'السنغال', 'Senegal', 9, 9, '701234567', false],
    ['RS', '381', 'صربيا', 'Serbia', 8, 10, '601234567', false],
    ['SC', '248', 'سيشل', 'Seychelles', 7, 7, '2510123', false],
    ['SL', '232', 'سيراليون', 'Sierra Leone', 8, 9, '25123456', false],
    ['SG', '65', 'سنغافورة', 'Singapore', 8, 8, '81234567', false],
    ['SK', '421', 'سلوفاكيا', 'Slovakia', 9, 10, '912123456', false],
    ['SI', '386', 'سلوفينيا', 'Slovenia', 8, 9, '31234567', false],
    ['SB', '677', 'جزر سليمان', 'Solomon Islands', 7, 7, '7421234', false],
    ['ZA', '27', 'جنوب أفريقيا', 'South Africa', 9, 10, '711234567', false],
    ['KR', '82', 'كوريا الجنوبية', 'South Korea', 9, 11, '1020000000', false],
    ['SS', '211', 'جنوب السودان', 'South Sudan', 9, 10, '977123456', false],
    ['ES', '34', 'إسبانيا', 'Spain', 9, 9, '612345678', false],
    ['LK', '94', 'سريلانكا', 'Sri Lanka', 9, 10, '712345678', false],
    ['SR', '597', 'سورينام', 'Suriname', 7, 7, '7412345', false],
    ['SE', '46', 'السويد', 'Sweden', 7, 11, '701234567', false],
    ['CH', '41', 'سويسرا', 'Switzerland', 9, 10, '781234567', false],
    ['TW', '886', 'تايوان', 'Taiwan', 9, 10, '912345678', false],
    ['TJ', '992', 'طاجيكستان', 'Tajikistan', 9, 9, '917123456', false],
    ['TZ', '255', 'تنزانيا', 'Tanzania', 9, 10, '621234567', false],
    ['TH', '66', 'تايلاند', 'Thailand', 9, 10, '812345678', false],
    ['TL', '670', 'تيمور الشرقية', 'Timor-Leste', 7, 8, '77212345', false],
    ['TG', '228', 'توغو', 'Togo', 8, 8, '90112345', false],
    ['TO', '676', 'تونغا', 'Tonga', 7, 7, '7715123', false],
    ['TT', '1', 'ترينيداد وتوباغو', 'Trinidad and Tobago', 10, 10, '8682911234', false],
    ['TR', '90', 'تركيا', 'Turkey', 10, 11, '5012345678', false],
    ['TM', '993', 'تركمانستان', 'Turkmenistan', 8, 8, '66123456', false],
    ['TV', '688', 'توفالو', 'Tuvalu', 6, 7, '901234', false],
    ['UG', '256', 'أوغندا', 'Uganda', 9, 10, '712345678', false],
    ['UA', '380', 'أوكرانيا', 'Ukraine', 9, 10, '501234567', false],
    ['GB', '44', 'المملكة المتحدة', 'United Kingdom', 10, 11, '7400123456', false],
    ['US', '1', 'الولايات المتحدة', 'United States', 10, 10, '4155550199', false],
    ['UY', '598', 'أوروغواي', 'Uruguay', 8, 9, '94231234', false],
    ['UZ', '998', 'أوزبكستان', 'Uzbekistan', 9, 9, '912345678', false],
    ['VU', '678', 'فانواتو', 'Vanuatu', 7, 7, '5912345', false],
    ['VA', '39', 'الفاتيكان', 'Vatican City', 9, 11, '3123456789', false],
    ['VE', '58', 'فنزويلا', 'Venezuela', 10, 11, '4121234567', false],
    ['VN', '84', 'فيتنام', 'Vietnam', 9, 10, '912345678', false],
    ['ZM', '260', 'زامبيا', 'Zambia', 9, 10, '955123456', false],
    ['ZW', '263', 'زيمبابوي', 'Zimbabwe', 9, 10, '712345678', false]
  ];

  function isoToEmoji(iso) {
    return String(iso || '')
      .toUpperCase()
      .replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
  }

  function toAsciiDigits(val) {
    return String(val ?? '')
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  }

  function flagImgUrl(iso) {
    return `/flags/${String(iso || 'eg').toLowerCase()}.svg`;
  }

  function flagCdnFallbackUrl(iso) {
    return `https://flagcdn.com/w40/${String(iso || 'eg').toLowerCase()}.png`;
  }

  function renderFlagHtml(country, sizeKey) {
    const c = country || { iso: 'EG', ar: 'مصر' };
    const isoUpper = String(c.iso || 'EG').toUpperCase();
    const isoLower = isoUpper.toLowerCase();
    const emoji = c.flag || isoToEmoji(isoUpper);
    const dims = sizeKey === 'sm'
      ? { w: 18, h: 13, cls: 'w-[18px] h-[13px]' }
      : { w: 22, h: 16, cls: 'w-[22px] h-[16px]' };
    const alt = escapeAttr(c.ar || isoUpper);
    return `<span class="inline-flex items-center justify-center shrink-0 flex-none ${dims.cls} overflow-hidden rounded-[2px] border border-slate-300 bg-slate-100"><img src="${flagImgUrl(isoLower)}" data-fallback="${flagCdnFallbackUrl(isoLower)}" alt="${alt}" width="${dims.w}" height="${dims.h}" decoding="async" class="w-full h-full object-cover block" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src=this.dataset.fallback;}else{this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.classList.remove('hidden');}"><span class="hidden text-[9px] font-bold leading-none text-slate-700" title="${alt}">${isoUpper || emoji}</span></span>`;
  }

  const COUNTRIES = RAW_COUNTRIES.map((row) => ({
    iso: row[0],
    dial: row[1],
    ar: row[2],
    en: row[3],
    min: row[4],
    max: row[5],
    example: row[6],
    arab: row[7],
    flag: isoToEmoji(row[0]),
    flagUrl: flagImgUrl(row[0])
  }));

  const BY_ISO = Object.create(null);
  COUNTRIES.forEach((c) => {
    BY_ISO[c.iso] = c;
  });

  // Longest dial codes first for accurate auto-detection
  const BY_DIAL_DESC = [...COUNTRIES].sort((a, b) => {
    if (b.dial.length !== a.dial.length) return b.dial.length - a.dial.length;
    if (a.iso === 'US') return -1;
    if (b.iso === 'US') return 1;
    return (b.arab ? 1 : 0) - (a.arab ? 1 : 0);
  });

  function getCountryByIso(iso) {
    return BY_ISO[String(iso || 'EG').toUpperCase()] || BY_ISO.EG;
  }

  function hasLongerDialPrefix(dialPrefix) {
    return COUNTRIES.some((c) => c.dial.length > dialPrefix.length && c.dial.startsWith(dialPrefix));
  }

  function findExactDialCountry(dialCode) {
    for (const c of BY_DIAL_DESC) {
      if (c.dial === dialCode) return c;
    }
    return null;
  }

  function matchCountryWhileTyping(rawPhone, allowBareDial, isPasteOrFinal) {
    const cleaned = toAsciiDigits(rawPhone).trim();
    const hasPlus = cleaned.startsWith('+');
    const digitsOnly = cleaned.replace(/\D/g, '');
    const has00 = !hasPlus && digitsOnly.startsWith('00');

    if (!cleaned) {
      return { status: 'empty' };
    }

    // 1. Explicit international prefix: "+" or "00"
    if (hasPlus || has00) {
      const intl = has00 ? digitsOnly.slice(2) : digitsOnly;
      const prefixChar = hasPlus ? '+' : '00';
      if (!intl) {
        return { status: 'pending', sanitized: prefixChar };
      }

      // Check longest dial match first (3 -> 2 -> 1)
      const maxLen = Math.min(3, intl.length);
      for (let len = maxLen; len >= 1; len--) {
        const slice = intl.slice(0, len);
        const exact = findExactDialCountry(slice);
        if (exact) {
          const rest = intl.slice(len);
          // If shorter code could still become a longer code (e.g. +96 or +97 or +1 vs +1xxx), wait until user types past it or finishes
          if (rest.length === 0 && hasLongerDialPrefix(slice)) {
            return { status: 'pending', sanitized: `${prefixChar}${intl}` };
          }
          // For 1-digit codes like +1 or +7, switch as soon as at least 1 local digit follows
          if (len === 1 && rest.length === 0 && !isPasteOrFinal) {
            return { status: 'pending', sanitized: `${prefixChar}${intl}` };
          }
          if (exact.iso === 'EG') {
            return {
              status: 'matched',
              country: exact,
              localDigits: rest ? (rest.startsWith('0') ? rest : '0' + rest) : ''
            };
          }
          return {
            status: 'matched',
            country: exact,
            localDigits: rest
          };
        }
      }

      // Still typing an incomplete 1-2 digit prefix (e.g., +9, +96, +97, +21)
      if (intl.length <= 3 && hasLongerDialPrefix(intl)) {
        return { status: 'pending', sanitized: `${prefixChar}${intl}` };
      }

      return { status: 'none' };
    }

    // 2. Bare digits WITHOUT "+" or "00"
    if (!digitsOnly) return { status: 'empty' };

    // Always treat local Egyptian mobile prefix (010, 011, 012, 015) as Egypt
    if (/^01[0125]/.test(digitsOnly) || digitsOnly === '0' || digitsOnly === '01') {
      return { status: 'egypt_local', country: BY_ISO.EG, localDigits: digitsOnly };
    }

    if (!allowBareDial) {
      return { status: 'none' };
    }

    // Egypt written with country code without + (2010..., 2011..., 2012..., 2015...)
    if (/^20(0?1[0125]\d*)$/.test(digitsOnly) && digitsOnly.length >= 4) {
      const rest = digitsOnly.slice(2);
      return {
        status: 'matched',
        country: BY_ISO.EG,
        localDigits: rest.startsWith('0') ? rest : '0' + rest
      };
    }

    // Detect 3-digit Arab & global dial codes immediately (e.g. 966..., 971..., 965..., 212..., 380...)
    if (digitsOnly.length >= 3) {
      const c3 = findExactDialCountry(digitsOnly.slice(0, 3));
      if (c3) {
        return {
          status: 'matched',
          country: c3,
          localDigits: digitsOnly.slice(3)
        };
      }
    }

    // Detect unique 2-digit global dial codes once >= 4 digits are typed (e.g. 4474..., 3361..., 4915..., 9050...)
    if (digitsOnly.length >= 4) {
      const p2 = digitsOnly.slice(0, 2);
      if (!hasLongerDialPrefix(p2)) {
        const c2 = findExactDialCountry(p2);
        if (c2 && c2.iso !== 'EG') {
          return {
            status: 'matched',
            country: c2,
            localDigits: digitsOnly.slice(2)
          };
        }
      }
    }

    // Detect US/Canada (+1) when 11 digits starting with 1 followed by [2-9] (never collides with Egypt 10/11/12/15)
    if (digitsOnly.length === 11 && /^1[2-9]\d{9}$/.test(digitsOnly)) {
      return { status: 'matched', country: BY_ISO.US, localDigits: digitsOnly.slice(1) };
    }
    // Detect Russia (+7) when 11 digits starting with 79...
    if (digitsOnly.length === 11 && /^7\d{10}$/.test(digitsOnly)) {
      return { status: 'matched', country: BY_ISO.RU, localDigits: digitsOnly.slice(1) };
    }

    return { status: 'none' };
  }

  function detectCountryFromPhone(rawPhone) {
    const cleaned = toAsciiDigits(rawPhone).trim();
    const digits = cleaned.replace(/\D/g, '');
    if (!digits) return { country: BY_ISO.EG, localDigits: '' };

    const res = matchCountryWhileTyping(rawPhone, true, true);
    if (res.status === 'matched' || res.status === 'egypt_local') {
      return { country: res.country, localDigits: res.localDigits };
    }

    return { country: BY_ISO.EG, localDigits: digits };
  }

  function validateCountryPhone(country, rawLocal) {
    const c = country || BY_ISO.EG;
    const digits = toAsciiDigits(rawLocal).replace(/\D/g, '');

    if (!digits) {
      return {
        valid: false,
        empty: true,
        localDigits: '',
        fullPhone: '',
        normalizedPhone: '',
        counterText: c.iso === 'EG' ? '0/11' : `0/${c.min === c.max ? c.max : `${c.min}-${c.max}`}`,
        message: c.iso === 'EG'
          ? 'يرجى إدخال رقم الهاتف المصري (11 رقم).'
          : `يرجى إدخال رقم الهاتف الخاص بـ ${c.ar}.`
      };
    }

    // Special strict Egyptian validation (010/011/012/015 - 11 digits, or 10 digits without leading 0)
    if (c.iso === 'EG') {
      const egDigits = digits.slice(0, 11);
      const isValidLocal11 = /^01[0125]\d{8}$/.test(egDigits);
      const isValidNoZero10 = /^1[0125]\d{8}$/.test(egDigits);
      if (isValidLocal11 || isValidNoZero10) {
        const normalized = isValidNoZero10 ? '0' + egDigits : egDigits;
        return {
          valid: true,
          empty: false,
          localDigits: egDigits,
          fullPhone: normalized,
          normalizedPhone: normalized,
          counterText: `${normalized.length}/11 ✓`,
          message: ''
        };
      }
      const targetLen = egDigits.startsWith('1') ? 10 : 11;
      return {
        valid: false,
        empty: false,
        localDigits: egDigits,
        fullPhone: '',
        normalizedPhone: '',
        counterText: `${egDigits.length}/${targetLen}`,
        message: egDigits.length !== targetLen
          ? `رقم الهاتف المصري يجب أن يتكون من 11 رقم بالضبط (مثال: 01012345678). المكتوب: ${egDigits.length}.`
          : 'أدخل رقم موبايل مصري صحيح يبدأ بـ 010 أو 011 أو 012 أو 015.'
      };
    }

    // International country validation (strip single trunk leading 0 for E.164 normalization)
    const maxInput = Math.min(15 - c.dial.length + 1, c.max);
    const localDigits = digits.slice(0, Math.max(c.max, maxInput));
    const national = localDigits.startsWith('0') ? localDigits.slice(1) : localDigits;
    const fullDigits = `${c.dial}${national}`;
    const minNational = c.min - (localDigits.startsWith('0') && c.max > c.min ? 1 : 0);
    const effectiveMin = Math.max(5, Math.min(c.min, minNational));
    const valid = national.length >= effectiveMin && localDigits.length <= c.max && fullDigits.length >= 7 && fullDigits.length <= 15;
    const rangeLabel = c.min === c.max ? `${c.max}` : `${c.min}-${c.max}`;

    return {
      valid,
      empty: false,
      localDigits,
      fullPhone: valid ? `+${fullDigits}` : '',
      normalizedPhone: valid ? fullDigits : '',
      counterText: valid ? `${localDigits.length} ✓` : `${localDigits.length}/${rangeLabel}`,
      message: valid
        ? ''
        : `رقم الهاتف لدولة ${c.ar} (+${c.dial}) يجب أن يكون بين ${rangeLabel} أرقام (مثال: ${c.example}).`
    };
  }

  function escapeAttr(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createCountryDropdownMarkup() {
    const arabItems = COUNTRIES.filter((c) => c.arab);
    const worldItems = COUNTRIES.filter((c) => !c.arab);

    const buildRows = (list) => list.map((c) => `
      <button type="button" data-country-iso="${c.iso}" class="w-full flex items-center justify-between gap-2 px-3 py-2 text-right text-xs hover:bg-sky-50 focus:bg-sky-50 focus:outline-none transition-colors border-b border-slate-100 last:border-b-0">
        <span class="flex items-center gap-2 min-w-0">
          ${renderFlagHtml(c, 'md')}
          <span class="font-bold text-slate-900 truncate">${escapeAttr(c.ar)}</span>
          <span class="text-[11px] text-slate-400 truncate hidden sm:inline">${escapeAttr(c.en)}</span>
        </span>
        <span class="font-mono text-[11px] font-bold text-sky-800 shrink-0" dir="ltr">+${c.dial}</span>
      </button>
    `).join('');

    return `
      <div class="p-2 border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
        <input type="search" data-country-search placeholder="ابحث عن الدولة أو المفتاح (مثال: السعودية، +966، UK)..." class="w-full h-9 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600">
      </div>
      <div data-country-list class="max-h-60 overflow-y-auto">
        <div data-group-label="arab" class="px-3 py-1.5 bg-slate-100 text-[11px] font-bold text-slate-600 sticky top-0">الدول العربية (${arabItems.length})</div>
        ${buildRows(arabItems)}
        <div data-group-label="world" class="px-3 py-1.5 bg-slate-100 text-[11px] font-bold text-slate-600 sticky top-0">كل دول العالم (${worldItems.length})</div>
        ${buildRows(worldItems)}
        <div data-country-empty class="hidden px-4 py-6 text-center text-xs text-slate-500">لا توجد دولة مطابقة للبحث.</div>
      </div>
    `;
  }

  function attachCountryPhonePicker(config) {
    const input = config.input;
    if (!input || input.dataset.countryPickerAttached === '1') {
      return input && input.__countryPhoneApi ? input.__countryPhoneApi : null;
    }
    input.dataset.countryPickerAttached = '1';

    let selectedCountry = getCountryByIso(config.defaultIso || 'EG');
    let manualSelection = false;
    let wasAutoDetected = false;
    const counterEl = config.counterEl || null;
    const onChange = typeof config.onChange === 'function' ? config.onChange : null;

    // Wrap input inside a clean composite control (country trigger + numeric input)
    const container = document.createElement('div');
    container.className = 'relative w-full';
    container.dir = 'ltr';

    const row = document.createElement('div');
    row.className = 'flex items-stretch w-full rounded-lg bg-white border border-slate-300 focus-within:ring-2 focus-within:ring-sky-600 focus-within:border-sky-600 transition-colors';
    if (config.rowClassName) row.className = config.rowClassName;

    const triggerBtn = document.createElement('button');
    triggerBtn.type = 'button';
    triggerBtn.setAttribute('aria-haspopup', 'listbox');
    triggerBtn.setAttribute('aria-expanded', 'false');
    triggerBtn.setAttribute('aria-label', 'اختيار الدولة ومفتاح الرقم الدولي');
    triggerBtn.className = 'flex items-center gap-1.5 px-2.5 h-10 bg-slate-50 hover:bg-slate-100 border-r border-slate-200 rounded-l-lg text-xs font-bold text-slate-900 shrink-0 whitespace-nowrap transition-colors';

    const dropdown = document.createElement('div');
    dropdown.dir = 'rtl';
    dropdown.setAttribute('role', 'listbox');
    dropdown.className = 'hidden absolute left-0 right-0 min-w-[280px] sm:min-w-[320px] max-w-[calc(100vw-2rem)] top-[calc(100%+4px)] z-[100] bg-white border border-slate-300 rounded-xl shadow-2xl overflow-hidden';

    const statusBar = document.createElement('div');
    statusBar.dir = 'rtl';
    statusBar.className = 'flex items-center justify-between gap-2 mt-1.5 text-[11px]';

    input.parentNode.insertBefore(container, input);
    row.appendChild(triggerBtn);
    row.appendChild(input);
    container.appendChild(row);
    container.appendChild(dropdown);
    container.appendChild(statusBar);

    // Clean inner input styling so outer row owns the border/ring
    input.classList.remove('border', 'border-slate-300', 'border-sky-300', 'border-rose-500', 'border-emerald-500', 'rounded-lg', 'focus:ring-2', 'focus:ring-sky-600', 'text-right');
    input.classList.add('flex-1', 'min-w-0', 'border-0', 'bg-transparent', 'rounded-r-lg', 'focus:outline-none', 'text-left', 'px-3');
    input.setAttribute('inputmode', 'tel');
    input.setAttribute('dir', 'ltr');

    function updateStatusBar() {
      const flagHtml = renderFlagHtml(selectedCountry, 'sm');
      if (wasAutoDetected) {
        statusBar.innerHTML = `
          <span class="inline-flex items-center gap-1.5 font-bold text-sky-800">
            ${flagHtml}
            <span>تم التعرف تلقائياً: ${escapeAttr(selectedCountry.ar)}</span>
            <span class="font-mono text-[10px] text-sky-700" dir="ltr">(+${selectedCountry.dial})</span>
          </span>
        `;
      } else {
        statusBar.innerHTML = `
          <span class="inline-flex items-center gap-1.5 font-medium text-slate-600">
            ${flagHtml}
            <span>${escapeAttr(selectedCountry.ar)}</span>
            <span class="font-mono text-[10px] text-slate-500" dir="ltr">(+${selectedCountry.dial})</span>
          </span>
          <span class="text-[10px] text-slate-400">يدعم الإدخال التلقائي (+966، 971، 010)</span>
        `;
      }
    }

    function updateTriggerUI() {
      triggerBtn.innerHTML = `
        ${renderFlagHtml(selectedCountry, 'md')}
        <span class="font-mono text-xs font-bold text-slate-900">+${selectedCountry.dial}</span>
        <svg class="w-3.5 h-3.5 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
      `;
      triggerBtn.title = `${selectedCountry.ar} (+${selectedCountry.dial})`;
      input.placeholder = selectedCountry.example;
      // Allow enough characters to type "+" or "00" + dial code + local number for live auto-detection
      input.maxLength = 18;
      updateStatusBar();
    }

    function updateCounter(res) {
      if (!counterEl) return;
      counterEl.textContent = res.counterText;
      if (res.valid) {
        counterEl.className = 'font-mono text-[11px] font-bold text-emerald-700';
      } else if (!res.empty) {
        counterEl.className = 'font-mono text-[11px] font-bold text-amber-700';
      } else {
        counterEl.className = 'font-mono text-[11px] text-slate-500';
      }
    }

    function setRowBorderState(state) {
      row.classList.remove('border-slate-300', 'border-sky-300', 'border-rose-500', 'border-emerald-500');
      if (state === 'error') row.classList.add('border-rose-500');
      else if (state === 'valid') row.classList.add('border-emerald-500');
      else row.classList.add(config.defaultBorderClass || 'border-slate-300');
    }

    function sanitizeAndValidate(showBorder, isFinalCheck) {
      const raw = input.value;
      const allowBare = selectedCountry.iso === 'EG' && !manualSelection && !wasAutoDetected;
      const match = matchCountryWhileTyping(raw, allowBare, Boolean(isFinalCheck));

      if (match.status === 'pending' && !isFinalCheck) {
        if (input.value !== match.sanitized) {
          input.value = match.sanitized;
        }
        if (counterEl) {
          counterEl.textContent = 'جاري التعرف...';
          counterEl.className = 'font-mono text-[11px] font-bold text-sky-700';
        }
        return {
          valid: false,
          empty: false,
          pending: true,
          localDigits: match.sanitized,
          fullPhone: '',
          normalizedPhone: '',
          counterText: 'جاري التعرف...',
          message: 'أكمل كتابة مفتاح الدولة ثم رقم الهاتف.'
        };
      }

      if (match.status === 'matched') {
        selectedCountry = match.country;
        wasAutoDetected = true;
        manualSelection = false;
        input.value = match.localDigits;
        updateTriggerUI();
      } else if (match.status === 'egypt_local') {
        if (selectedCountry.iso !== 'EG') {
          selectedCountry = BY_ISO.EG;
          updateTriggerUI();
        }
        wasAutoDetected = raw.replace(/\D/g, '').length >= 3;
        updateStatusBar();
      } else if (match.status === 'empty') {
        wasAutoDetected = false;
        updateStatusBar();
      }

      const res = validateCountryPhone(selectedCountry, input.value);
      if (input.value !== res.localDigits) {
        input.value = res.localDigits;
      }
      updateCounter(res);
      if (showBorder) {
        setRowBorderState(res.valid ? 'valid' : (res.empty ? 'default' : 'error'));
      }
      return res;
    }

    function closeDropdown() {
      dropdown.classList.add('hidden');
      triggerBtn.setAttribute('aria-expanded', 'false');
    }

    let dropdownBuilt = false;
    let searchInput = null;
    let countryButtons = [];
    let emptyMsg = null;
    let arabLabel = null;
    let worldLabel = null;

    function filterCountries() {
      if (!searchInput) return;
      const q = toAsciiDigits(searchInput.value).trim().toLowerCase().replace(/^\+/, '');
      let arabVisible = 0;
      let worldVisible = 0;
      countryButtons.forEach((btn) => {
        const c = getCountryByIso(btn.dataset.countryIso);
        const match = !q ||
          c.ar.toLowerCase().includes(q) ||
          c.en.toLowerCase().includes(q) ||
          c.iso.toLowerCase().includes(q) ||
          c.dial.startsWith(q) ||
          `+${c.dial}`.includes(q);
        btn.classList.toggle('hidden', !match);
        if (match) {
          if (c.arab) arabVisible++;
          else worldVisible++;
        }
      });
      if (arabLabel) arabLabel.classList.toggle('hidden', arabVisible === 0);
      if (worldLabel) worldLabel.classList.toggle('hidden', worldVisible === 0);
      if (emptyMsg) emptyMsg.classList.toggle('hidden', arabVisible + worldVisible > 0);
    }

    function ensureDropdownBuilt() {
      if (dropdownBuilt) return;
      dropdownBuilt = true;
      dropdown.innerHTML = createCountryDropdownMarkup();
      searchInput = dropdown.querySelector('[data-country-search]');
      countryButtons = [...dropdown.querySelectorAll('[data-country-iso]')];
      emptyMsg = dropdown.querySelector('[data-country-empty]');
      arabLabel = dropdown.querySelector('[data-group-label="arab"]');
      worldLabel = dropdown.querySelector('[data-group-label="world"]');

      searchInput.addEventListener('input', filterCountries);
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeDropdown();
          triggerBtn.focus();
        }
      });
    }

    triggerBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = dropdown.classList.contains('hidden');
      document.querySelectorAll('[role="listbox"][data-ls-country-dd]').forEach((el) => {
        if (el !== dropdown) el.classList.add('hidden');
      });
      if (willOpen) {
        ensureDropdownBuilt();
      }
      dropdown.classList.toggle('hidden', !willOpen);
      triggerBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (willOpen && searchInput) {
        searchInput.value = '';
        filterCountries();
        setTimeout(() => searchInput.focus(), 20);
      }
    });
    dropdown.setAttribute('data-ls-country-dd', '1');

    dropdown.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-country-iso]');
      if (!btn) return;
      selectedCountry = getCountryByIso(btn.dataset.countryIso);
      manualSelection = true;
      wasAutoDetected = false;
      updateTriggerUI();
      closeDropdown();
      const res = sanitizeAndValidate(true, false);
      if (onChange) onChange(res, selectedCountry);
      input.focus();
    });

    document.addEventListener('click', (e) => {
      if (!container.contains(e.target)) closeDropdown();
    });

    input.addEventListener('input', () => {
      const res = sanitizeAndValidate(true, false);
      if (onChange) onChange(res, selectedCountry);
    });
    input.addEventListener('blur', () => {
      const res = sanitizeAndValidate(false, true);
      if (res.empty) setRowBorderState('default');
      if (onChange) onChange(res, selectedCountry);
    });

    updateTriggerUI();
    updateCounter(validateCountryPhone(selectedCountry, input.value));

    const api = {
      getCountry: () => selectedCountry,
      setCountryByIso: (iso) => {
        selectedCountry = getCountryByIso(iso);
        manualSelection = true;
        wasAutoDetected = false;
        updateTriggerUI();
        return sanitizeAndValidate(false, false);
      },
      setValueAutoDetect: (rawPhone) => {
        const val = String(rawPhone || '').trim();
        if (!val) {
          selectedCountry = BY_ISO.EG;
          manualSelection = false;
          wasAutoDetected = false;
          input.value = '';
          updateTriggerUI();
          setRowBorderState('default');
          const res = validateCountryPhone(selectedCountry, '');
          updateCounter(res);
          return res;
        }
        const detected = detectCountryFromPhone(val);
        selectedCountry = detected.country;
        manualSelection = false;
        wasAutoDetected = true;
        updateTriggerUI();
        input.value = detected.localDigits;
        return sanitizeAndValidate(false, true);
      },
      validate: (showBorderIfEmpty) => {
        const res = sanitizeAndValidate(true, true);
        if (res.empty && showBorderIfEmpty) setRowBorderState('error');
        return res;
      },
      setBorderState: setRowBorderState,
      focus: () => input.focus()
    };

    input.__countryPhoneApi = api;
    return api;
  }

  function formatPhoneWithFlagHtml(rawPhone) {
    const text = String(rawPhone || '').trim();
    if (!text) return '';
    if (text === 'محمي للخصوصية') return escapeAttr(text);
    const detected = detectCountryFromPhone(text);
    const c = detected && detected.country ? detected.country : BY_ISO.EG;
    return `<span class="inline-flex items-center gap-1.5" dir="ltr">${renderFlagHtml(c, 'sm')}<span class="font-mono tabular-nums">${escapeAttr(text)}</span></span>`;
  }

  window.LUXURY_COUNTRIES = COUNTRIES;
  window.getLuxuryCountryByIso = getCountryByIso;
  window.detectLuxuryCountryFromPhone = detectCountryFromPhone;
  window.matchLuxuryCountryWhileTyping = matchCountryWhileTyping;
  window.validateLuxuryCountryPhone = validateCountryPhone;
  window.renderLuxuryFlagHtml = renderFlagHtml;
  window.formatLuxuryPhoneWithFlagHtml = formatPhoneWithFlagHtml;
  window.attachCountryPhonePicker = attachCountryPhonePicker;
})();
