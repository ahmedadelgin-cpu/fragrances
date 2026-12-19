(function () {
  // Comprehensive Arabic + English address dataset:
  // - All 198 countries come dynamically from window.LUXURY_COUNTRIES (with local /flags/{iso}.svg)
  // - Egypt (EG): all 27 governorates with comprehensive cities/districts/centers
  // - Key Arab countries: major provinces / emirates / governorates
  // - Any global country: free-text state/city entry with full country flag selector

  const EGYPT_GOVERNORATES = [
    {
      ar: 'القاهرة',
      en: 'Cairo',
      cities: [
        { ar: 'مدينة نصر', en: 'Nasr City', centers: ['الحي الأول', 'الحي الثاني', 'الحي الثالث', 'الحي الرابع', 'الحي الخامس', 'الحي السادس', 'الحي السابع', 'الحي الثامن', 'الحي التاسع', 'الحي العاشر', 'المنطقة الأولى', 'المنطقة السادسة', 'المنطقة الثامنة', 'عباس العقاد', 'مكرم عبيد', 'الطيران', 'زهراء مدينة نصر'] },
        { ar: 'مصر الجديدة', en: 'Heliopolis', centers: ['الكوربة', 'روكسي', 'الميرغني', 'ألماظة', 'تريومف', 'أرض الجولف', 'النزهة الجديدة', 'مساكن شيراتون', 'ميدان هليوبوليس', 'ميدان الإسماعيلية', 'الحجاز', 'المريلاند'] },
        { ar: 'التجمع الخامس', en: '5th Settlement', centers: ['شارع التسعين الشمالي', 'شارع التسعين الجنوبي', 'النرجس', 'الياسمين', 'البنفسج', 'الشويفات', 'الأندلس', 'بيت الوطن', 'القرنفل', 'اللوتس', 'أبو الهول', 'الدبلوماسيين', 'المستثمرين الجنوبية', 'المستثمرين الشمالية'] },
        { ar: 'التجمع الأول', en: '1st Settlement', centers: ['الرحاب', 'الياسمين', 'البنفسج', 'الياسمين فيلات', 'أكاديمية الشرطة', 'ميراج سيتي', 'المستثمرين الشمالية'] },
        { ar: 'التجمع الثالث', en: '3rd Settlement', centers: ['القطامية', 'إسكان الشباب', 'الإسكان الاجتماعي', 'المحلية الأولى', 'المحلية الثانية'] },
        { ar: 'الرحاب', en: 'Al Rehab', centers: ['المرحلة الأولى', 'المرحلة الثانية', 'المرحلة الثالثة', 'السوق التجاري', 'بوابة 1 إلى 24'] },
        { ar: 'مدينتي', en: 'Madinaty', centers: ['B1', 'B2', 'B3', 'B6', 'B7', 'B8', 'B10', 'B11', 'B12', 'الفيلات', 'الأوبن إير مول'] },
        { ar: 'الشروق', en: 'El Shorouk', centers: ['الحي الأول', 'الحي الثاني', 'الحي الثالث', 'الحي الرابع', 'الحي الثامن', 'حي النادي', 'المنطقة التاسعة'] },
        { ar: 'مدينة بدر', en: 'Badr City', centers: ['الحي الأول', 'الحي الثاني', 'الحي الثالث', 'حي الياسمين', 'الحي المتميز', 'المنطقة الصناعية'] },
        { ar: 'العاصمة الإدارية الجديدة', en: 'New Administrative Capital', centers: ['R2', 'R3', 'R5', 'R7', 'R8', 'الحي الحكومي', 'حي المال والأعمال', 'الداون تاون'] },
        { ar: 'المعادي', en: 'Maadi', centers: ['ثكنات المعادي', 'دجلة المعادي', 'المعادي الجديدة', 'سرايات المعادي', 'زهراء المعادي', 'كورنيش المعادي', 'حدائق المعادي', 'صقر قريش'] },
        { ar: 'المقطم', en: 'Mokattam', centers: ['الهضبة العليا', 'الهضبة الوسطى', 'الهضبة السفلى', 'الأسمرات', 'كورنيش المقطم'] },
        { ar: 'حلوان', en: 'Helwan', centers: ['وسط حلوان', 'حدائق حلوان', 'المعصرة', 'وادي حوف', 'مشروع ناصر', '15 مايو', 'التبين'] },
        { ar: 'شبرا', en: 'Shubra', centers: ['روض الفرج', 'الساحل', 'الخلفاوي', 'شبرا مصر', 'مسرة', 'سانت تريزا', 'أحمد حلمي'] },
        { ar: 'وسط البلد', en: 'Downtown Cairo', centers: ['ميدان التحرير', 'قصر النيل', 'عابدين', 'باب اللوق', 'الأزبكية', 'الموسكي', 'طلعت حرب', 'وسط القاهرة'] },
        { ar: 'الزمالك', en: 'Zamalek', centers: ['26 يوليو', 'أبو الفدا', 'الجزيرة', 'البرازيل'] },
        { ar: 'جاردن سيتي', en: 'Garden City', centers: ['السيدة زينب', 'كورنيش النيل', 'المنيرة', 'قصر العيني'] },
        { ar: 'عين شمس', en: 'Ain Shams', centers: ['عين شمس الشرقية', 'عين شمس الغربية', 'ألف مسكن', 'أحمد عصمت'] },
        { ar: 'المطرية', en: 'El Matareya', centers: ['ميدان المطرية', 'المسلة', 'عرب الحصن', 'النعام'] },
        { ar: 'الزيتون', en: 'El Zeitoun', centers: ['حلمية الزيتون', 'الزيتون الغربية', 'الزيتون الشرقية', 'سراي القبة'] },
        { ar: 'حدائق القبة', en: 'Hadayek El Kobba', centers: ['منشية الصدر', 'الوايلي', 'مصر والسودان', 'دير الملاك', 'العباسية'] },
        { ar: 'جسر السويس', en: 'Gesr El Suez', centers: ['قباء', 'جمال عبد الناصر', 'الألف مسكن', 'النزهة 2'] },
        { ar: 'مدينة السلام', en: 'El Salam City', centers: ['السلام أول', 'السلام ثان', 'النهضة', 'العبور الجديدة'] },
        { ar: 'المرج', en: 'El Marg', centers: ['المرج القديمة', 'المرج الجديدة', 'عزبة النخل'] },
        { ar: 'دار السلام والبساتين', en: 'Dar El Salam & Basatin', centers: ['دار السلام', 'البساتين', 'الخليفة', 'السيدة عائشة'] },
        { ar: 'مصر القديمة', en: 'Old Cairo', centers: ['المنيل', 'الفسطاط', 'الزهراء', 'الملك الصالح'] },
        { ar: 'الزاوية الحمراء والشرابية', en: 'Zawya El Hamra & Sharabiya', centers: ['الزاوية الحمراء', 'الشرابية', 'غمرة'] },
        { ar: 'منشأة ناصر وبولاق', en: 'Manshiyat Naser & Bulaq', centers: ['منشأة ناصر', 'بولاق أبو العلا', 'باب الشعرية'] },
        { ar: 'القاهرة الجديدة', en: 'New Cairo', centers: ['التجمع الأول', 'التجمع الثالث', 'التجمع الخامس', 'الرحاب', 'مدينتي', 'القطامية'] }
      ]
    },
    {
      ar: 'الجيزة',
      en: 'Giza',
      cities: [
        { ar: 'الدقي', en: 'Dokki', centers: ['شارع التحرير', 'شارع مصدق', 'ميدان الدقي', 'بين السرايات', 'المساحة'] },
        { ar: 'المهندسين', en: 'Mohandessin', centers: ['جامعة الدول العربية', 'شارع شهاب', 'شارع سوريا', 'شارع لبنان', 'ميدان سفنكس', 'أحمد عرابي', 'ميت عقبة'] },
        { ar: 'العجوزة', en: 'Agouza', centers: ['الكيت كات', 'شارع النيل', 'الصحفيين', 'أرض اللواء'] },
        { ar: 'فيصل', en: 'Faisal', centers: ['أول فيصل', 'الطالبية', 'المطبعة', 'العشرين', 'الملكة', 'المريوطية', 'الطوابق', 'كفر طهرمس'] },
        { ar: 'الهرم', en: 'Haram', centers: ['أول الهرم', 'المشعل', 'اللبيني', 'المريوطية', 'نزلة السمان', 'كفر نصار', 'مساكن الضباط'] },
        { ar: 'حدائق الأهرام', en: 'Hadayek Al Ahram', centers: ['البوابة الأولى', 'البوابة الثانية', 'البوابة الثالثة', 'البوابة الرابعة', 'هضبة الأهرام'] },
        { ar: 'السادس من أكتوبر', en: '6th of October', centers: ['الحي الأول', 'الحي الثاني', 'الحي الثالث', 'الحي الرابع', 'الحي الخامس', 'الحي السادس', 'الحي السابع', 'الحي الثامن', 'الحي المتميز', 'غرب سوميد', 'الحصري', 'المحور المركزي', 'المنطقة الصناعية'] },
        { ar: 'الشيخ زايد', en: 'Sheikh Zayed', centers: ['الحي الأول', 'الحي السابع', 'الحي الثامن', 'الحي العاشر', 'الحي الحادي عشر', 'الحي الثاني عشر', 'الحي الثالث عشر', 'بيفرلي هيلز', 'أركان'] },
        { ar: 'حدائق أكتوبر', en: 'Hadayek October', centers: ['دهشور', 'دجلة بالمز', 'سكن مصر', 'دار مصر', 'أبناء الجيزة'] },
        { ar: 'إمبابة', en: 'Imbaba', centers: ['الوراق', 'المنيرة', 'المطار', 'بشتيل', 'أرض الجمعية'] },
        { ar: 'بولاق الدكرور', en: 'Bulaq El Dakrour', centers: ['ناهيا', 'صفط اللبن', 'كفر حكيم', 'زنين'] },
        { ar: 'العمرانية والجيزة', en: 'Omraniya & Giza', centers: ['الجيزة', 'المنيب', 'ساقية مكي', 'ربيع الجيزي', 'العمرانية الشرقية', 'العمرانية الغربية'] },
        { ar: 'أبو النمرس والحوامدية', en: 'Abu El Nomros & Hawamdeya', centers: ['أبو النمرس', 'الحوامدية', 'شبرامنت', 'منيل شيحة'] },
        { ar: 'البدرشين', en: 'El Badrashin', centers: ['مدينة البدرشين', 'سقارة', 'ميت رهينة', 'الشوبك الغربي'] },
        { ar: 'العياط', en: 'El Ayat', centers: ['مدينة العياط', 'برنشت', 'المتانيا', 'بمها'] },
        { ar: 'الصف', en: 'El Saff', centers: ['مدينة الصف', 'الأخصاص', 'الشوبك الشرقي'] },
        { ar: 'أطفيح', en: 'Atfih', centers: ['مدينة أطفيح', 'البرمبل', 'صول', 'الكريمات'] },
        { ar: 'أوسيم وكرداسة', en: 'Oseem & Kerdasa', centers: ['أوسيم', 'كرداسة', 'ناهيا', 'برطس', 'بشتيل'] },
        { ar: 'منشأة القناطر', en: 'Manshiyat El Qanater', centers: ['مدينة منشأة القناطر', 'وردان', 'القطا', 'أبو غالب'] },
        { ar: 'الواحات البحرية', en: 'Bahariya Oasis', centers: ['الباويطي', 'القصر', 'منديشة', 'الزبو'] }
      ]
    },
    {
      ar: 'الإسكندرية',
      en: 'Alexandria',
      cities: [
        { ar: 'سموحة', en: 'Smouha', centers: ['فوزي معاذ', 'فيكتور عمانويل', 'ميدان فيكتور عمانويل', 'الطيار محمود شكري'] },
        { ar: 'سيدي جابر', en: 'Sidi Gaber', centers: ['سيدي جابر الشيخ', 'سيدي جابر المحطة', 'كليوباترا'] },
        { ar: 'رشدي وكفر عبده', en: 'Roushdy & Kafr Abdo', centers: ['رشدي', 'كفر عبده', 'مصطفى كامل'] },
        { ar: 'سيدي بشر', en: 'Sidi Bishr', centers: ['سيدي بشر بحري', 'سيدي بشر قبلي', 'خالد بن الوليد', 'ميامي'] },
        { ar: 'ميامي والعصافرة', en: 'Miami & Asafra', centers: ['ميامي', 'العصافرة بحري', 'العصافرة قبلي', 'المندرة'] },
        { ar: 'المنتزه والمعمورة', en: 'Montaza & Maamoura', centers: ['المنتزه', 'المعمورة البلد', 'المعمورة الشاطئ', 'أبو قير'] },
        { ar: 'جليم وستانلي ولوران', en: 'Gleem, Stanley & Louran', centers: ['جليم', 'ستانلي', 'لوران', 'زيزينيا', 'سابا باشا', 'سان ستيفانو'] },
        { ar: 'باكوس وجناكليس', en: 'Bacos & Gianaclis', centers: ['باكوس', 'جناكليس', 'فلمنج', 'ثروت'] },
        { ar: 'محرم بك والإبراهيمية', en: 'Moharam Bek & Ibrahimiya', centers: ['محرم بك', 'الإبراهيمية', 'كامب شيزار', 'سبورتنج', 'الشاطبي', 'الحضرة'] },
        { ar: 'محطة الرمل والمنشية', en: 'Raml Station & Mansheya', centers: ['محطة الرمل', 'المنشية', 'بحري', 'الأنفوشي', 'رأس التين', 'العطارين'] },
        { ar: 'السيوف وفيكتوريا', en: 'El Seyouf & Victoria', centers: ['السيوف شماعة', 'السيوف بحري', 'فيكتوريا', 'العوايد', 'الظاهرية'] },
        { ar: 'العجمي', en: 'Agami', centers: ['البيطاش', 'الهانوفيل', 'أبو يوسف', 'الكيلو 21', 'الورديان', 'الدخيلة'] },
        { ar: 'كرموز والورديان', en: 'Karmouz & Wardian', centers: ['كرموز', 'الورديان', 'القباري', 'غيط العنب', 'المكس'] },
        { ar: 'العامرية', en: 'El Amreya', centers: ['العامرية أول', 'العامرية ثان', 'مرغم', 'النهضة'] },
        { ar: 'برج العرب', en: 'Borg El Arab', centers: ['برج العرب القديمة', 'برج العرب الجديدة', 'الحي الأول', 'الحي الثالث', 'المنطقة الصناعية'] }
      ]
    },
    {
      ar: 'القليوبية',
      en: 'Qalyubia',
      cities: [
        { ar: 'بنها', en: 'Banha', centers: ['وسط بنها', 'الأتريب', 'الفلل', 'كفر الجزار', 'منشية النور', 'بنها الجديدة'] },
        { ar: 'شبرا الخيمة', en: 'Shubra El Kheima', centers: ['حي شرق', 'حي غرب', 'بهتيم', 'مسطرد', 'بيجام', 'أم بيومي', 'المنشية الجديدة'] },
        { ar: 'العبور', en: 'Obour City', centers: ['الحي الأول', 'الحي الثاني', 'الحي الخامس', 'الحي السابع', 'الحي التاسع', 'إسكان الشباب', 'جولف سيتي'] },
        { ar: 'قليوب', en: 'Qalyub', centers: ['قليوب البلد', 'قليوب المحطة', 'ميت حلفا', 'سنديون'] },
        { ar: 'القناطر الخيرية', en: 'El Qanater El Khayreya', centers: ['المدينة', 'أبو الغيط', 'باسوس', 'شلقان'] },
        { ar: 'الخانكة', en: 'El Khanka', centers: ['الخانكة', 'القلج', 'أبو زعبل', 'سرياقوس'] },
        { ar: 'الخصوص', en: 'El Khusus', centers: ['وسط الخصوص', 'الرشاح', 'العزبة البيضاء'] },
        { ar: 'طوخ', en: 'Toukh', centers: ['طوخ', 'قها', 'مشتهر', 'نامول'] },
        { ar: 'شبين القناطر', en: 'Shibin El Qanater', centers: ['شبين القناطر', 'القلزم', 'نوى', 'كفر شبين'] },
        { ar: 'كفر شكر', en: 'Kafr Shukr', centers: ['كفر شكر', 'أسنيت', 'المنشأة الكبرى'] }
      ]
    },
    {
      ar: 'الشرقية',
      en: 'Sharqia',
      cities: [
        { ar: 'الزقازيق', en: 'Zagazig', centers: ['القومية', 'فلل الجامعة', 'الغشام', 'المنتزه', 'الصيادين', 'منشية أباظة', 'حسن صالح', 'النحال'] },
        { ar: 'العاشر من رمضان', en: '10th of Ramadan', centers: ['المجاورات 1-16', 'الأردنية', 'المجاورة 25', 'المجاورة 40', 'دار مصر', 'المنطقة الصناعية'] },
        { ar: 'بلبيس', en: 'Belbeis', centers: ['وسط بلبيس', 'غيتة', 'انشاص الرمل', 'أولاد سيف'] },
        { ar: 'منيا القمح', en: 'Minya El Qamh', centers: ['المدينة', 'العزيزية', 'التلين', 'السعديين'] },
        { ar: 'فاقوس', en: 'Faqous', centers: ['فاقوس البلد', 'المنشية الجديدة', 'الصالحية'] },
        { ar: 'أبو حماد', en: 'Abu Hammad', centers: ['أبو حماد', 'القرين', 'الأسدية'] },
        { ar: 'أبو كبير', en: 'Abu Kabir', centers: ['المدينة', 'بني عياض', 'هربيط'] },
        { ar: 'ههيا', en: 'Hihya', centers: ['ههيا', 'العدوة', 'السلامون'] },
        { ar: 'الحسينية', en: 'El Husseiniya', centers: ['الحسينية', 'صان الحجر', 'منشأة أبو عمر'] },
        { ar: 'ديرب نجم', en: 'Diyarb Negm', centers: ['المدينة', 'صافور', 'جميزة بني عمرو'] },
        { ar: 'كفر صقر', en: 'Kafr Saqr', centers: ['كفر صقر', 'الهجارسة', 'أولاد صقر'] },
        { ar: 'مشتول السوق', en: 'Mashtoul El Souq', centers: ['المدينة', 'كفر إبراش', 'قشا'] },
        { ar: 'الإبراهيمية', en: 'El Ibrahimiya', centers: ['المدينة', 'مباشر', 'الحلوات'] },
        { ar: 'الصالحية الجديدة', en: 'New Salhiya', centers: ['الحي الأول', 'الحي الثاني', 'المجاورة الأولى'] }
      ]
    },
    {
      ar: 'الدقهلية',
      en: 'Dakahlia',
      cities: [
        { ar: 'المنصورة', en: 'Mansoura', centers: ['حي الجامعة', 'المشاية السفلية', 'قناة السويس', 'الترعة', 'توريل', 'جديلة', 'مدينة مبارك', 'سندوب', 'الدراسات'] },
        { ar: 'المنصورة الجديدة', en: 'New Mansoura', centers: ['الإسكان المتميز', 'دار مصر', 'سكن مصر', 'جناين المنصورة'] },
        { ar: 'طلخا', en: 'Talkha', centers: ['وسط طلخا', 'حي النصر', 'ميت عنتر', 'بطرة'] },
        { ar: 'ميت غمر', en: 'Mit Ghamr', centers: ['دقادوس', 'ميت غمر البلد', 'كوم النور', 'أتميدة'] },
        { ar: 'السنبلاوين', en: 'El Senbellawein', centers: ['المدينة', 'طماي الأمديد', 'المقاطعة'] },
        { ar: 'دكرنس', en: 'Dekernes', centers: ['دكرنس', 'ميت رومى', 'أشمون الرمان'] },
        { ar: 'بلقاس', en: 'Belqas', centers: ['بلقاس', 'جمصة', 'الحفير'] },
        { ar: 'شربين', en: 'Sherbin', centers: ['شربين', 'رأس الخليج', 'بساط كريم الدين'] },
        { ar: 'المنزلة', en: 'El Manzala', centers: ['المنزلة', 'العزيزة', 'المطرية'] },
        { ar: 'أجا', en: 'Aga', centers: ['أجا', 'نوسا الغيط', 'ميت العامل'] },
        { ar: 'منية النصر', en: 'Minyat El Nasr', centers: ['منية النصر', 'الكردي', 'برمبال'] },
        { ar: 'نبروه', en: 'Nabaroh', centers: ['نبروه', 'تيرة', 'بهوت'] },
        { ar: 'تمي الأمديد وبني عبيد', en: 'Temay & Bani Ebeid', centers: ['تمي الأمديد', 'بني عبيد', 'ميت سلسيل', 'الجمالية'] }
      ]
    },
    {
      ar: 'البحيرة',
      en: 'Beheira',
      cities: [
        { ar: 'دمنهور', en: 'Damanhour', centers: ['أرض أدمون', 'شبرا', 'الجمهورية', 'أبو الريش', 'عبد السلام الشاذلي', 'القرينين'] },
        { ar: 'كفر الدوار', en: 'Kafr El Dawwar', centers: ['التمليك', 'الحدائق', 'سيدي شحاتة', 'المنشية الجديدة', 'البسلقون'] },
        { ar: 'إيتاي البارود', en: 'Itay El Baroud', centers: ['المدينة', 'صفط الحرية', 'قليشان'] },
        { ar: 'أبو حمص', en: 'Abu Hummus', centers: ['أبو حمص', 'بركة غطاس', 'بلقطر'] },
        { ar: 'رشيد', en: 'Rosetta', centers: ['رشيد', 'إدفينا', 'ديبي'] },
        { ar: 'إدكو', en: 'Idku', centers: ['إدكو', 'المعدية'] },
        { ar: 'كوم حمادة', en: 'Kom Hamada', centers: ['كوم حمادة', 'الطود', 'واقد'] },
        { ar: 'حوش عيسى', en: 'Hosh Essa', centers: ['المدينة', 'الكوم الأخضر', 'أبو الشقاف'] },
        { ar: 'الدلنجات', en: 'El Delengat', centers: ['المدينة', 'زاوية مسلم', 'المسين'] },
        { ar: 'شبراخيت', en: 'Shubrakhit', centers: ['شبراخيت', 'الرحمانية', 'محلة فرنوى'] },
        { ar: 'وادي النطرون', en: 'Wadi El Natrun', centers: ['المدينة', 'الحمراء', 'بني سلامة'] },
        { ar: 'النوبارية الجديدة', en: 'New Nubaria', centers: ['الحي الأول', 'الحي الثاني', 'الحي المتميز', 'البستان'] },
        { ar: 'أبو المطامير وبدر', en: 'Abu El Matamir & Badr', centers: ['أبو المطامير', 'مركز بدر', 'المحمودية'] }
      ]
    },
    {
      ar: 'الغربية',
      en: 'Gharbia',
      cities: [
        { ar: 'طنطا', en: 'Tanta', centers: ['حي أول طنطا', 'حي ثان طنطا', 'شارع البحر', 'شارع النحاس', 'الاستاد', 'سيجر', 'سبرباي', 'الترعة'] },
        { ar: 'المحلة الكبرى', en: 'El Mahalla El Kubra', centers: ['حي أول', 'حي ثان', 'السبع بنات', 'المنشية الجديدة', 'أبو شاهين', 'شكرى القوتلي', 'محلة أبو علي'] },
        { ar: 'كفر الزيات', en: 'Kafr El Zayat', centers: ['كفر الزيات', 'الدلجمون', 'قصر نصر الدين'] },
        { ar: 'زفتى', en: 'Zifta', centers: ['زفتى', 'سنباط', 'حنون'] },
        { ar: 'السنطة', en: 'El Santa', centers: ['السنطة', 'الجميزة', 'كفر كلا الباب'] },
        { ar: 'سمنود', en: 'Samanoud', centers: ['سمنود', 'أبو صير', 'الراهبين'] },
        { ar: 'بسيون', en: 'Basyoun', centers: ['بسيون', 'صا الحجر', 'كتامة'] },
        { ar: 'قطور', en: 'Qutour', centers: ['قطور', 'الشين', 'بلتاج'] }
      ]
    },
    {
      ar: 'المنوفية',
      en: 'Monufia',
      cities: [
        { ar: 'شبين الكوم', en: 'Shibin El Kom', centers: ['البر الشرقي', 'الحي القبلي', 'الحي البحري', 'شارع الجلاء', 'ميت خاقان', 'العزبة الغربية'] },
        { ar: 'مدينة السادات', en: 'Sadat City', centers: ['المنطقة الأولى', 'المنطقة الثانية', 'المنطقة السابعة', 'المنطقة الثامنة', 'المحور المركزي'] },
        { ar: 'منوف', en: 'Menouf', centers: ['منوف', 'سرس الليان', 'فيشا الكبرى'] },
        { ar: 'أشمون', en: 'Ashmoun', centers: ['أشمون', 'سمادون', 'سنتريس', 'دروة'] },
        { ar: 'قويسنا', en: 'Quesna', centers: ['قويسنا', 'ميت برة', 'عرب الرمل'] },
        { ar: 'الباجور', en: 'El Bagour', centers: ['الباجور', 'تلوانة', 'ميت عفيف'] },
        { ar: 'تلا', en: 'Tala', centers: ['تلا', 'زاوية بمم', 'طوخ دلكة'] },
        { ar: 'بركة السبع', en: 'Berket El Sab', centers: ['بركة السبع', 'هورين', 'الروضة'] },
        { ar: 'الشهداء', en: 'El Shohada', centers: ['الشهداء', 'دنشواي', 'زاوية الناعورة'] }
      ]
    },
    {
      ar: 'كفر الشيخ',
      en: 'Kafr El Sheikh',
      cities: [
        { ar: 'كفر الشيخ', en: 'Kafr El Sheikh', centers: ['شرق كفر الشيخ', 'غرب كفر الشيخ', 'القنطرة', 'سخا', 'تقسيم 2'] },
        { ar: 'دسوق', en: 'Desouk', centers: ['دسوق', 'الميدان الإبراهيمي', 'محلة دياي'] },
        { ar: 'فوه', en: 'Fuwwah', centers: ['فوه', 'السالمية'] },
        { ar: 'مطوبس', en: 'Metoubes', centers: ['مطوبس', 'برج مغيزل'] },
        { ar: 'بيلا', en: 'Biyala', centers: ['بيلا', 'إبشان'] },
        { ar: 'الحامول', en: 'El Hamoul', centers: ['الحامول', 'الزعفران'] },
        { ar: 'بلطيم', en: 'Baltim', centers: ['بلطيم', 'مصيف بلطيم', 'البرلس'] },
        { ar: 'سيدي سالم', en: 'Sidi Salem', centers: ['سيدي سالم', 'سد خميس'] },
        { ar: 'قلين والرياض', en: 'Qallin & El Reyad', centers: ['قلين', 'الرياض'] }
      ]
    },
    {
      ar: 'دمياط',
      en: 'Damietta',
      cities: [
        { ar: 'دمياط', en: 'Damietta', centers: ['الأعصر', 'باب الحرس', 'الشارع الحربي', 'السيالة', 'الشهابية', 'غيط النصارى'] },
        { ar: 'دمياط الجديدة', en: 'New Damietta', centers: ['الحي الأول', 'الحي الثاني', 'الحي الرابع', 'المركزية', 'المنطقة الساحلية'] },
        { ar: 'رأس البر', en: 'Ras El Bar', centers: ['اللسان', 'شارع النيل', 'الشيخ ضرغام'] },
        { ar: 'فارسكور', en: 'Faraskour', centers: ['فارسكور', 'الروضة', 'ميت الشيوخ'] },
        { ar: 'الزرقا', en: 'El Zarqa', centers: ['الزرقا', 'السرو', 'دقهلة'] },
        { ar: 'كفر سعد', en: 'Kafr Saad', centers: ['كفر سعد', 'ميت أبو غالب'] },
        { ar: 'كفر البطيخ وعزبة البرج', en: 'Kafr El Battikh & Ezbet El Borg', centers: ['كفر البطيخ', 'عزبة البرج'] }
      ]
    },
    {
      ar: 'بورسعيد',
      en: 'Port Said',
      cities: [
        { ar: 'حي الشرق', en: 'El Sharq', centers: ['طرح البحر', 'الجمهورية', 'أحمد ماهر', 'ميدان المسلة'] },
        { ar: 'حي العرب', en: 'El Arab', centers: ['شارع الثلاثيني', 'شارع محمد علي', 'الإفرنج'] },
        { ar: 'حي المناخ', en: 'El Manakh', centers: ['النور', '23 يوليو', 'الأمين'] },
        { ar: 'حي الزهور', en: 'El Zohour', centers: ['التعاونيات', 'السلام الجديد', 'الصفتي'] },
        { ar: 'حي الضواحي', en: 'El Dawahy', centers: ['القابوطي', 'المساكن', 'الضواحي'] },
        { ar: 'بورفؤاد', en: 'Port Fouad', centers: ['فيلات بورفؤاد', 'الجامعة', 'المساكن الاقتصادية'] },
        { ar: 'حي الجنوب والغرب', en: 'El Ganoub & El Gharb', centers: ['حي الجنوب', 'حي الغرب', 'سهل الطينة'] }
      ]
    },
    {
      ar: 'الإسماعيلية',
      en: 'Ismailia',
      cities: [
        { ar: 'الإسماعيلية', en: 'Ismailia', centers: ['حي أول', 'حي ثان', 'حي ثالث', 'الشيخ زايد', 'خامسة', 'نمرة 6', 'المحطة الجديدة', 'عرايشية مصر'] },
        { ar: 'فايد', en: 'Fayed', centers: ['فايد', 'أبو سلطان', 'سرابيوم'] },
        { ar: 'القنطرة شرق وغرب', en: 'Qantara East & West', centers: ['القنطرة شرق', 'القنطرة غرب'] },
        { ar: 'التل الكبير', en: 'El Tal El Kebir', centers: ['التل الكبير', 'القصاصين'] },
        { ar: 'أبو صوير', en: 'Abu Suwayr', centers: ['أبو صوير', 'المنايف'] }
      ]
    },
    {
      ar: 'السويس',
      en: 'Suez',
      cities: [
        { ar: 'حي السويس', en: 'Suez District', centers: ['الغريب', 'بورتوفيق', 'الملاحة', 'النمسا'] },
        { ar: 'حي الأربعين', en: 'El Arbaeen', centers: ['شارع الجيش', 'المثلث', 'الصباح', 'الإيمان'] },
        { ar: 'حي فيصل', en: 'Faisal District', centers: ['مدينة السلام', 'الصباح', 'المستقبل', 'الحرفيين'] },
        { ar: 'حي عتاقة', en: 'Ataqa', centers: ['الأدبية', 'السخنة', 'مساكن عتاقة'] },
        { ar: 'حي الجناين', en: 'El Ganayen', centers: ['الشلوفة', 'كبريت', 'عامر'] },
        { ar: 'العين السخنة', en: 'Ain Sokhna', centers: ['مارينا', 'بورتو السخنة', 'الجلالة'] }
      ]
    },
    {
      ar: 'الفيوم',
      en: 'Faiyum',
      cities: [
        { ar: 'الفيوم', en: 'Faiyum', centers: ['المسلة', 'دلة', 'الشيخ حسن', 'كيومان فارس', 'لطف الله', 'باغوص', 'الفيوم الجديدة'] },
        { ar: 'سنورس', en: 'Sinnuris', centers: ['سنورس', 'السيليين', 'ترسا'] },
        { ar: 'إطسا', en: 'Itsa', centers: ['إطسا', 'الغرق', 'تطون'] },
        { ar: 'طامية', en: 'Tamiya', centers: ['طامية', 'الروضة', 'فانوس'] },
        { ar: 'أبشواي', en: 'Ibshaway', centers: ['أبشواي', 'شكشوك', 'طبهار'] },
        { ar: 'يوسف الصديق', en: 'Youssef El Seddik', centers: ['الشواشنة', 'النزلة', 'تونس', 'وادي الريان'] }
      ]
    },
    {
      ar: 'بني سويف',
      en: 'Beni Suef',
      cities: [
        { ar: 'بني سويف', en: 'Beni Suef', centers: ['شارع عبد السلام عارف', 'الرمض', 'مقبل', 'الجزيرة', 'أرض المحلج'] },
        { ar: 'بني سويف الجديدة', en: 'New Beni Suef', centers: ['الحي الأول', 'الحي الثاني', 'الحي الثالث', 'ابني بيتك'] },
        { ar: 'الواسطى', en: 'El Wasta', centers: ['الواسطى', 'ميدوم', 'الميمون'] },
        { ar: 'ناصر', en: 'Nasser', centers: ['ناصر', 'دلاص', 'اشمنت'] },
        { ar: 'إهناسيا', en: 'Ihnasya', centers: ['إهناسيا', 'النويرة', 'قاي'] },
        { ar: 'ببا', en: 'Biba', centers: ['ببا', 'قمبش', 'سدس'] },
        { ar: 'الفشن وسمسطا', en: 'El Fashn & Sumusta', centers: ['الفشن', 'سمسطا'] }
      ]
    },
    {
      ar: 'المنيا',
      en: 'Minya',
      cities: [
        { ar: 'المنيا', en: 'Minya', centers: ['طه حسين', 'عدنان المالكي', 'شلبى', 'أرض سلطان', 'وسط البلد', 'الحسيني'] },
        { ar: 'المنيا الجديدة', en: 'New Minya', centers: ['الحي الأول', 'الحي الثاني', 'الحي المتميز', 'النوادي'] },
        { ar: 'ملوي', en: 'Mallawi', centers: ['ملوي', 'الروضة', 'تونا الجبل'] },
        { ar: 'سمالوط', en: 'Samalut', centers: ['سمالوط', 'البيهو', 'قوص'] },
        { ar: 'بني مزار', en: 'Beni Mazar', centers: ['بني مزار', 'صندفا', 'البهنسا'] },
        { ar: 'مغاغة', en: 'Maghagha', centers: ['مغاغة', 'شم البحرية', 'العدوة'] },
        { ar: 'مطاي', en: 'Matay', centers: ['مطاي', 'منبال'] },
        { ar: 'أبو قرقاص ودير مواس', en: 'Abu Qurqas & Deir Mawas', centers: ['أبو قرقاص', 'دير مواس', 'الفكرية'] }
      ]
    },
    {
      ar: 'أسيوط',
      en: 'Assiut',
      cities: [
        { ar: 'أسيوط', en: 'Assiut', centers: ['شارع الجمهورية', 'النميس', 'حي غرب', 'حي شرق', 'الوليدية', 'سيتي', 'الزهراء'] },
        { ar: 'أسيوط الجديدة', en: 'New Assiut', centers: ['الحي الأول', 'الحي الثاني', 'التوسعات الجنوبية'] },
        { ar: 'ديروط', en: 'Dairut', centers: ['ديروط', 'صنبو', 'المندرة'] },
        { ar: 'القوصية', en: 'El Quseyya', centers: ['القوصية', 'مير', 'فزارة'] },
        { ar: 'منفلوط', en: 'Manfalut', centers: ['منفلوط', 'الحواتكة', 'بني رافع'] },
        { ar: 'أبنوب والفتح', en: 'Abnoub & El Fath', centers: ['أبنوب', 'الفتح', 'المعابدة'] },
        { ar: 'أبو تيج وصدفا والغنايم', en: 'Abu Tig, Sedfa & El Ghanaim', centers: ['أبو تيج', 'صدفا', 'الغنايم', 'ساحل سليم', 'البداري'] }
      ]
    },
    {
      ar: 'سوهاج',
      en: 'Sohag',
      cities: [
        { ar: 'سوهاج', en: 'Sohag', centers: ['مدينة ناصر', 'الشهيد', 'شرق سوهاج', 'غرب سوهاج', 'الزهراء', 'الجامعة'] },
        { ar: 'سوهاج الجديدة', en: 'New Sohag', centers: ['الحي الأول', 'الحي الثاني', 'المنطقة الطبية'] },
        { ar: 'أخميم', en: 'Akhmim', centers: ['أخميم', 'الكوثر', 'الحواويش'] },
        { ar: 'جرجا', en: 'Girga', centers: ['جرجا', 'المشتل', 'البربا'] },
        { ar: 'طهطا وطما', en: 'Tahta & Tima', centers: ['طهطا', 'طما', 'الساحل'] },
        { ar: 'البلينا', en: 'El Balyana', centers: ['البلينا', 'عرابة أبيدوس'] },
        { ar: 'المراغة وجهينة والمنشاة', en: 'El Maragha, Juhayna & El Manshah', centers: ['المراغة', 'جهينة', 'المنشاة', 'دار السلام', 'ساقلتة'] }
      ]
    },
    {
      ar: 'قنا',
      en: 'Qena',
      cities: [
        { ar: 'قنا', en: 'Qena', centers: ['الشؤون', 'مدينة العمال', 'الكنوز', 'الاستاد', 'سيدي عبد الرحيم', 'قنا الجديدة'] },
        { ar: 'نجع حمادي', en: 'Nag Hammadi', centers: ['المدينة', 'بهجورة', 'الألمونيوم'] },
        { ar: 'قوص', en: 'Qus', centers: ['قوص', 'حجازة', 'العليقات'] },
        { ar: 'دشنا', en: 'Dishna', centers: ['دشنا', 'السمطا', 'فاو قبلي'] },
        { ar: 'فرشوط وأبو تشت', en: 'Farshut & Abu Tesht', centers: ['فرشوط', 'أبو تشت'] },
        { ar: 'قفط ونقادة والوقف', en: 'Qift, Naqada & El Waqf', centers: ['قفط', 'نقادة', 'الوقف'] }
      ]
    },
    {
      ar: 'الأقصر',
      en: 'Luxor',
      cities: [
        { ar: 'الأقصر', en: 'Luxor', centers: ['شارع التلفزيون', 'الكرنك', 'شرق السكة', 'العوامية', 'منطقة المطار', 'مدينة طيبة الجديدة'] },
        { ar: 'القرنة', en: 'Qurna', centers: ['البر الغربي', 'الضبعية', 'البعيرات'] },
        { ar: 'إسنا', en: 'Esna', centers: ['إسنا', 'أصفون', 'الشغب'] },
        { ar: 'أرمنت', en: 'Armant', centers: ['أرمنت الحيط', 'أرمنت الوابورات'] },
        { ar: 'البياضية والطود والزينية', en: 'Bayadiya, El Tod & El Ziniya', centers: ['البياضية', 'الطود', 'الزينية'] }
      ]
    },
    {
      ar: 'أسوان',
      en: 'Aswan',
      cities: [
        { ar: 'أسوان', en: 'Aswan', centers: ['كورنيش النيل', 'السيل', 'العقاد', 'أطلس', 'المحمودية', 'خزان أسوان', 'أسوان الجديدة'] },
        { ar: 'كوم أمبو', en: 'Kom Ombo', centers: ['كوم أمبو', 'سلوا', 'العتمور'] },
        { ar: 'إدفو', en: 'Edfu', centers: ['إدفو', 'السباعية', 'الرديسية'] },
        { ar: 'دراو ونصر النوبة', en: 'Daraw & Nasr El Nuba', centers: ['دراو', 'نصر النوبة'] },
        { ar: 'أبو سمبل', en: 'Abu Simbel', centers: ['أبو سمبل السياحية'] }
      ]
    },
    {
      ar: 'البحر الأحمر',
      en: 'Red Sea',
      cities: [
        { ar: 'الغردقة', en: 'Hurghada', centers: ['الدهار', 'السقالة', 'الممشى السياحي', 'الأحياء', 'الكوثر', 'الجونة', 'سهل حشيش'] },
        { ar: 'سفاجا', en: 'Safaga', centers: ['وسط سفاجا', 'خليج سوما'] },
        { ar: 'القصير', en: 'El Quseir', centers: ['القصير البلد', 'الأمل'] },
        { ar: 'مرسى علم', en: 'Marsa Alam', centers: ['مرسى علم', 'بورتو غالب'] },
        { ar: 'رأس غارب', en: 'Ras Gharib', centers: ['رأس غارب', 'خليج الزيت'] },
        { ar: 'الشلاتين وحلايب', en: 'Shalatin & Halayeb', centers: ['الشلاتين', 'حلايب'] }
      ]
    },
    {
      ar: 'الوادي الجديد',
      en: 'New Valley',
      cities: [
        { ar: 'الخارجة', en: 'El Kharga', centers: ['المدينة', 'الزهور', 'البساتين', 'باريس'] },
        { ar: 'الداخلة', en: 'El Dakhla', centers: ['موط', 'القصر', 'بلاط'] },
        { ar: 'الفرافرة', en: 'Farafra', centers: ['الفرافرة', 'الكفاح'] }
      ]
    },
    {
      ar: 'مطروح',
      en: 'Matrouh',
      cities: [
        { ar: 'مرسى مطروح', en: 'Marsa Matrouh', centers: ['وسط البلد', 'شارع الإسكندرية', 'علم الروم', 'عجيبة', 'الرويسات'] },
        { ar: 'العلمين الجديدة', en: 'New Alamein', centers: ['الأبراج', 'الداون تاون', 'المدينة التراثية', 'العلمين'] },
        { ar: 'الساحل الشمالي', en: 'North Coast', centers: ['سيدي عبد الرحمن', 'مراسي', 'مارينا', 'الحمام', 'الضبعة', 'سيدي حنيش'] },
        { ar: 'النجيلة وبراني والسلوم', en: 'El Negila, Barani & Salloum', centers: ['النجيلة', 'سيدي براني', 'السلوم'] },
        { ar: 'واحة سيوة', en: 'Siwa Oasis', centers: ['شالي', 'المراقي', 'أغورمي'] }
      ]
    },
    {
      ar: 'شمال سيناء',
      en: 'North Sinai',
      cities: [
        { ar: 'العريش', en: 'Arish', centers: ['المساعيد', 'أبي صقل', 'ضاحية السلام', 'وسط العريش', 'الريسة', 'السمران'] },
        { ar: 'الشيخ زويد', en: 'Sheikh Zuweid', centers: ['الشيخ زويد', 'الجورة'] },
        { ar: 'رفح', en: 'Rafah', centers: ['رفح الجديدة', 'البرث'] },
        { ar: 'بئر العبد', en: 'Bir El Abd', centers: ['بئر العبد', 'رمانة', 'رابعة'] },
        { ar: 'الحسنة ونخل', en: 'El Hasana & Nakhl', centers: ['الحسنة', 'نخل'] }
      ]
    },
    {
      ar: 'جنوب سيناء',
      en: 'South Sinai',
      cities: [
        { ar: 'شرم الشيخ', en: 'Sharm El Sheikh', centers: ['خليج نعمة', 'هضبة أم السيد', 'السوق القديم', 'نبق', 'حي النور', 'الرويسات', 'سوهو'] },
        { ar: 'دهب', en: 'Dahab', centers: ['المسبط', 'المشربة', 'العصلة', 'اللاجونا'] },
        { ar: 'طور سيناء', en: 'El Tor', centers: ['حي النصر', 'حي الزهراء', 'منشية الشهداء', 'الطور الجديدة'] },
        { ar: 'نويبع', en: 'Nuweiba', centers: ['نويبع الترابين', 'المزينة', 'الميناء'] },
        { ar: 'طابا', en: 'Taba', centers: ['طابا هايتس', 'المعبر'] },
        { ar: 'سانت كاترين', en: 'Saint Catherine', centers: ['المدينة', 'الدير'] },
        { ar: 'رأس سدر وأبو رديس وأبو زنيمة', en: 'Ras Sidr, Abu Rudeis & Abu Zenima', centers: ['رأس سدر', 'أبو رديس', 'أبو زنيمة'] }
      ]
    }
  ];

  // Key Arab countries' main regions / emirates / governorates
  const OTHER_COUNTRY_REGIONS = {
    SA: [
      { ar: 'الرياض', en: 'Riyadh', cities: ['الرياض', 'الدرعية', 'الخرج', 'المجمعة', 'الزلفي', 'الدوادمي', 'وادي الدواسر'] },
      { ar: 'مكة المكرمة', en: 'Makkah', cities: ['جدة', 'مكة المكرمة', 'الطائف', 'رابغ', 'القنفذة', 'الليث'] },
      { ar: 'المنطقة الشرقية', en: 'Eastern Province', cities: ['الدمام', 'الخبر', 'الظهران', 'الجبيل', 'الأحساء', 'القطيف', 'حفر الباطن'] },
      { ar: 'المدينة المنورة', en: 'Madinah', cities: ['المدينة المنورة', 'ينبع', 'العلا', 'بدر'] },
      { ar: 'القصيم', en: 'Qassim', cities: ['بريدة', 'عنيزة', 'الرس', 'البكيرية'] },
      { ar: 'عسير', en: 'Asir', cities: ['أبها', 'خميس مشيط', 'بيشة', 'محايل عسير'] },
      { ar: 'تبوك', en: 'Tabuk', cities: ['تبوك', 'ضباء', 'الوجه', 'أملج', 'نيوم'] },
      { ar: 'حائل', en: 'Hail', cities: ['حائل', 'بقعاء'] },
      { ar: 'جازان', en: 'Jazan', cities: ['جازان', 'صبيا', 'أبو عريش', 'صامطة'] },
      { ar: 'نجران', en: 'Najran', cities: ['نجران', 'شرورة'] },
      { ar: 'الباحة', en: 'Al Bahah', cities: ['الباحة', 'بلجرشي'] },
      { ar: 'الجوف', en: 'Al Jawf', cities: ['سكاكا', 'القريات', 'دومة الجندل'] },
      { ar: 'الحدود الشمالية', en: 'Northern Borders', cities: ['عرعر', 'رفحاء', 'طريف'] }
    ],
    AE: [
      { ar: 'دبي', en: 'Dubai', cities: ['وسط مدينة دبي', 'دبي مارينا', 'البرشاء', 'ديرة', 'بر دبي', 'جميرا', 'مردف', 'واحة دبي للسيليكون'] },
      { ar: 'أبو ظبي', en: 'Abu Dhabi', cities: ['مدينة أبو ظبي', 'العين', 'مدينة زايد', 'جزيرة ياس', 'جزيرة السعديات', 'الريف', 'بني ياس'] },
      { ar: 'الشارقة', en: 'Sharjah', cities: ['مدينة الشارقة', 'المجاز', 'النهدة', 'مويلح', 'خورفكان', 'كلباء'] },
      { ar: 'عجمان', en: 'Ajman', cities: ['مدينة عجمان', 'النعيمية', 'الجرف', 'الراشدية'] },
      { ar: 'رأس الخيمة', en: 'Ras Al Khaimah', cities: ['مدينة رأس الخيمة', 'النخيل', 'الجزيرة الحمراء'] },
      { ar: 'الفجيرة', en: 'Fujairah', cities: ['مدينة الفجيرة', 'دبا الفجيرة'] },
      { ar: 'أم القيوين', en: 'Umm Al Quwain', cities: ['مدينة أم القيوين'] }
    ],
    KW: [
      { ar: 'العاصمة', en: 'Al Asimah', cities: ['مدينة الكويت', 'الشامية', 'كيفان', 'الدسمة', 'بنيد القار', 'شرق'] },
      { ar: 'حولي', en: 'Hawalli', cities: ['حولي', 'السالمية', 'الجابرية', 'بيان', 'مشرف', 'سلوى'] },
      { ar: 'الفروانية', en: 'Al Farwaniya', cities: ['الفروانية', 'خيطان', 'جليب الشيوخ', 'العارضية', 'إشبيلية'] },
      { ar: 'الأحمدي', en: 'Al Ahmadi', cities: ['الأحمدي', 'الفحيحيل', 'المنقف', 'المهبولة', 'أبو حليفة'] },
      { ar: 'الجهراء', en: 'Al Jahra', cities: ['الجهراء', 'سعد العبد الله', 'القصر'] },
      { ar: 'مبارك الكبير', en: 'Mubarak Al-Kabeer', cities: ['صباح السالم', 'القرين', 'العدان', 'القصور'] }
    ],
    QA: [
      { ar: 'الدوحة', en: 'Doha', cities: ['الدوحة', 'اللؤلؤة', 'الدفنة', 'السد', 'مشيرب', 'المطار القديم'] },
      { ar: 'الريان', en: 'Al Rayyan', cities: ['الريان', 'لوسيل', 'الغرافة', 'أبو هامور', 'معيذر'] },
      { ar: 'الوكرة', en: 'Al Wakrah', cities: ['الوكرة', 'الوكير'] },
      { ar: 'الخور', en: 'Al Khor', cities: ['الخور', 'الذخيرة'] }
    ],
    BH: [
      { ar: 'العاصمة', en: 'Capital', cities: ['المنامة', 'الجفير', 'السيف', 'عدلية', 'سترة'] },
      { ar: 'المحرق', en: 'Muharraq', cities: ['المحرق', 'الحد', 'البسيتين', 'جزر أمواج'] },
      { ar: 'الشمالية', en: 'Northern', cities: ['مدينة حمد', 'البديع', 'سار'] },
      { ar: 'الجنوبية', en: 'Southern', cities: ['الرفاع الشرقي', 'الرفاع الغربي', 'مدينة عيسى', 'عوالي'] }
    ],
    OM: [
      { ar: 'مسقط', en: 'Muscat', cities: ['مسقط', 'مطرح', 'بوشر', 'السيب', 'العامرات', 'قريات'] },
      { ar: 'ظفار', en: 'Dhofar', cities: ['صلالة', 'طاقة', 'مرباط'] },
      { ar: 'الباطنة', en: 'Al Batinah', cities: ['صحار', 'بركاء', 'الرستاق', 'السويق'] },
      { ar: 'الداخلية', en: 'Ad Dakhiliyah', cities: ['نزوى', 'بهلاء', 'سمائل'] }
    ],
    JO: [
      { ar: 'عمّان', en: 'Amman', cities: ['وسط البلد', 'عبدون', 'خلدا', 'تلاع العلي', 'الجبيهة', 'الصويفية', 'ماركا', 'الدوار السابع'] },
      { ar: 'إربد', en: 'Irbid', cities: ['إربد', 'الرمثا', 'بني كنانة'] },
      { ar: 'الزرقاء', en: 'Zarqa', cities: ['الزرقاء', 'الرصيفة', 'الأزرق'] },
      { ar: 'العقبة', en: 'Aqaba', cities: ['العقبة'] },
      { ar: 'البلقاء', en: 'Balqa', cities: ['السلط', 'الفحيص', 'الشونة الجنوبية'] },
      { ar: 'مادبا والكرك', en: 'Madaba & Karak', cities: ['مادبا', 'الكرك', 'الطفيلة', 'معان'] }
    ]
  };

  function getCountries() {
    if (Array.isArray(window.LUXURY_COUNTRIES) && window.LUXURY_COUNTRIES.length > 0) {
      return window.LUXURY_COUNTRIES;
    }
    return [{ iso: 'EG', dial: '20', ar: 'مصر', en: 'Egypt', flagUrl: '/flags/eg.svg', arab: true }];
  }

  function escapeAttr(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderFlag(country, sizeKey) {
    if (typeof window.renderLuxuryFlagHtml === 'function') {
      return window.renderLuxuryFlagHtml(country, sizeKey || 'sm');
    }
    const iso = String((country && country.iso) || 'EG').toLowerCase();
    return `<img src="/flags/${iso}.svg" width="18" height="13" alt="${escapeAttr((country && country.ar) || iso)}" class="w-[18px] h-[13px] object-cover rounded-[2px] border border-slate-300 shrink-0">`;
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .trim();
  }

  function getRegionsForCountry(iso) {
    const upper = String(iso || 'EG').toUpperCase();
    if (upper === 'EG') return EGYPT_GOVERNORATES;
    return OTHER_COUNTRY_REGIONS[upper] || null;
  }

  function formatLabelBilingual(ar, en) {
    if (!ar && !en) return '';
    if (!en || ar === en) return ar;
    return `${ar} — ${en}`;
  }

  function attachAddressPicker(config) {
    const hostInput = config.input;
    if (!hostInput || hostInput.dataset.addressPickerAttached === '1') {
      return hostInput && hostInput.__addressPickerApi ? hostInput.__addressPickerApi : null;
    }
    hostInput.dataset.addressPickerAttached = '1';

    const required = config.required !== false;
    const startCollapsed = Boolean(config.startCollapsed);
    const title = config.title || 'معلومات العنوان';
    const onChange = typeof config.onChange === 'function' ? config.onChange : null;

    const countries = getCountries();
    const defaultCountry = countries.find((c) => c.iso === (config.defaultIso || 'EG')) || countries[0];

    const state = {
      country: defaultCountry,
      governorate: null, // object {ar, en, cities} or null
      governorateText: '',
      city: null, // object {ar, en, centers} or {ar, en} or null
      cityText: '',
      centerText: '',
      street: '',
      street2: '',
      landmark: '',
      collapsed: startCollapsed,
      legacyRaw: ''
    };

    // Hide the original flat input so it remains synced for form compatibility
    hostInput.classList.add('hidden');
    hostInput.removeAttribute('required');
    hostInput.removeAttribute('minlength');

    const root = document.createElement('div');
    root.dir = 'rtl';
    root.className = 'w-full bg-white border border-slate-200 rounded-2xl shadow-sm overflow-visible';

    const headerBtn = document.createElement('button');
    headerBtn.type = 'button';
    headerBtn.setAttribute('aria-expanded', startCollapsed ? 'false' : 'true');
    headerBtn.className = 'w-full flex items-center justify-between gap-3 px-4 py-3 text-right bg-slate-50/80 hover:bg-slate-100/80 transition-colors rounded-t-2xl';
    headerBtn.innerHTML = `
      <span class="flex items-center gap-2 min-w-0">
        <svg class="w-4 h-4 text-sky-700 shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
        <span class="text-xs sm:text-sm font-bold text-slate-900">${escapeAttr(title)}</span>
        <span data-addr-summary-badge class="hidden text-[11px] font-medium text-sky-800 truncate max-w-[180px] sm:max-w-[260px]"></span>
      </span>
      <svg data-addr-chevron class="w-4 h-4 text-slate-600 shrink-0 transition-transform ${startCollapsed ? 'rotate-180' : ''}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"/></svg>
    `;

    const body = document.createElement('div');
    body.className = `${startCollapsed ? 'hidden ' : ''}p-4 border-t border-slate-200 space-y-4`;

    body.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
        <!-- Country -->
        <div class="relative" data-field="country">
          <label class="block text-[11px] font-bold text-slate-600 mb-0.5">الدولة (Country) ${required ? '<span class="text-rose-600">*</span>' : ''}</label>
          <div class="flex items-center gap-1.5 h-9 border-b border-slate-300 focus-within:border-sky-700 transition-colors" data-ctrl-row="country">
            <span data-country-flag-slot class="shrink-0"></span>
            <input type="text" data-input="country" autocomplete="off" placeholder="اختر الدولة..." class="flex-1 min-w-0 h-full bg-transparent text-xs font-bold text-slate-900 focus:outline-none">
            <button type="button" data-clear="country" title="مسح الدولة" class="hidden w-5 h-5 items-center justify-center text-slate-400 hover:text-slate-700 text-sm leading-none shrink-0">×</button>
            <button type="button" data-toggle="country" title="عرض قائمة الدول" class="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-800 shrink-0">
              <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"/></svg>
            </button>
          </div>
          <div data-dd="country" class="hidden absolute left-0 right-0 top-[calc(100%+4px)] z-[110] bg-white border border-slate-300 rounded-xl shadow-2xl max-h-60 overflow-y-auto"></div>
        </div>

        <!-- Governorate / State -->
        <div class="relative" data-field="governorate">
          <label data-label="governorate" class="block text-[11px] font-bold text-slate-600 mb-0.5">المحافظة (Governorate) ${required ? '<span class="text-rose-600">*</span>' : ''}</label>
          <div class="flex items-center gap-1.5 h-9 border-b border-slate-300 focus-within:border-sky-700 transition-colors" data-ctrl-row="governorate">
            <input type="text" data-input="governorate" autocomplete="off" placeholder="اختر المحافظة..." class="flex-1 min-w-0 h-full bg-transparent text-xs font-bold text-slate-900 focus:outline-none">
            <button type="button" data-clear="governorate" title="مسح المحافظة" class="hidden w-5 h-5 items-center justify-center text-slate-400 hover:text-slate-700 text-sm leading-none shrink-0">×</button>
            <button type="button" data-toggle="governorate" title="عرض المحافظات" class="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-800 shrink-0">
              <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"/></svg>
            </button>
          </div>
          <div data-dd="governorate" class="hidden absolute left-0 right-0 top-[calc(100%+4px)] z-[110] bg-white border border-slate-300 rounded-xl shadow-2xl max-h-60 overflow-y-auto"></div>
        </div>

        <!-- City / Area -->
        <div class="relative" data-field="city">
          <label data-label="city" class="block text-[11px] font-bold text-slate-600 mb-0.5">المدينة / المنطقة (City) ${required ? '<span class="text-rose-600">*</span>' : ''}</label>
          <div class="flex items-center gap-1.5 h-9 border-b border-slate-300 focus-within:border-sky-700 transition-colors" data-ctrl-row="city">
            <input type="text" data-input="city" autocomplete="off" placeholder="اختر المحافظة أولاً..." class="flex-1 min-w-0 h-full bg-transparent text-xs font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:text-slate-400 disabled:cursor-not-allowed">
            <button type="button" data-clear="city" title="مسح المنطقة" class="hidden w-5 h-5 items-center justify-center text-slate-400 hover:text-slate-700 text-sm leading-none shrink-0">×</button>
            <button type="button" data-toggle="city" title="عرض المناطق" class="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-800 shrink-0 disabled:text-slate-300">
              <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"/></svg>
            </button>
          </div>
          <div data-dd="city" class="hidden absolute left-0 right-0 top-[calc(100%+4px)] z-[110] bg-white border border-slate-300 rounded-xl shadow-2xl max-h-60 overflow-y-auto"></div>
        </div>

        <!-- Center / District -->
        <div class="relative" data-field="center">
          <label class="block text-[11px] font-bold text-slate-600 mb-0.5">المركز / الحي (Center)</label>
          <div class="flex items-center gap-1.5 h-9 border-b border-dashed border-slate-300 focus-within:border-solid focus-within:border-sky-700 transition-colors" data-ctrl-row="center">
            <input type="text" data-input="center" autocomplete="off" placeholder="اختر المدينة أولاً..." class="flex-1 min-w-0 h-full bg-transparent text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:text-slate-400 disabled:cursor-not-allowed">
            <button type="button" data-clear="center" title="مسح المركز" class="hidden w-5 h-5 items-center justify-center text-slate-400 hover:text-slate-700 text-sm leading-none shrink-0">×</button>
            <button type="button" data-toggle="center" title="عرض الأحياء المقترحة" class="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-slate-700 shrink-0 disabled:text-slate-300">
              <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"/></svg>
            </button>
          </div>
          <div data-dd="center" class="hidden absolute left-0 right-0 top-[calc(100%+4px)] z-[110] bg-white border border-slate-300 rounded-xl shadow-2xl max-h-56 overflow-y-auto"></div>
        </div>

        <!-- Street -->
        <div>
          <label class="block text-[11px] font-bold text-slate-600 mb-0.5">الشارع (Street) ${required ? '<span class="text-rose-600">*</span>' : ''}</label>
          <input type="text" data-input="street" maxlength="80" placeholder="اسم الشارع..." class="w-full h-9 bg-transparent border-b border-slate-300 focus:border-sky-700 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none">
        </div>

        <!-- Street 2 -->
        <div>
          <label class="block text-[11px] font-bold text-slate-600 mb-0.5">العنوان التفصيلي (Street 2)</label>
          <input type="text" data-input="street2" maxlength="60" placeholder="عمارة / دور / شقة (اختياري)..." class="w-full h-9 bg-transparent border-b border-slate-300 focus:border-sky-700 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none">
        </div>

        <!-- Landmark -->
        <div class="sm:col-span-2">
          <label class="block text-[11px] font-bold text-slate-600 mb-0.5">علامة مميزة (Landmark)</label>
          <input type="text" data-input="landmark" maxlength="60" placeholder="بجوار مسجد / أمام صيدلية / كمبوند (اختياري)..." class="w-full h-9 bg-transparent border-b border-slate-300 focus:border-sky-700 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none">
        </div>
      </div>

      <!-- Formatted Preview -->
      <div data-addr-preview-box class="hidden bg-sky-50/70 border border-sky-200 rounded-xl px-3 py-2 text-[11px] text-sky-950 flex items-start gap-2">
        <svg class="w-3.5 h-3.5 text-sky-700 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        <div class="min-w-0">
          <span class="font-bold">العنوان المسجل: </span>
          <span data-addr-preview-text class="font-medium break-words"></span>
        </div>
      </div>
    `;

    root.appendChild(headerBtn);
    root.appendChild(body);
    hostInput.parentNode.insertBefore(root, hostInput);

    const els = {
      summaryBadge: headerBtn.querySelector('[data-addr-summary-badge]'),
      chevron: headerBtn.querySelector('[data-addr-chevron]'),
      countryFlagSlot: body.querySelector('[data-country-flag-slot]'),
      countryInput: body.querySelector('[data-input="country"]'),
      countryClear: body.querySelector('[data-clear="country"]'),
      countryToggle: body.querySelector('[data-toggle="country"]'),
      countryDd: body.querySelector('[data-dd="country"]'),
      govLabel: body.querySelector('[data-label="governorate"]'),
      govInput: body.querySelector('[data-input="governorate"]'),
      govClear: body.querySelector('[data-clear="governorate"]'),
      govToggle: body.querySelector('[data-toggle="governorate"]'),
      govDd: body.querySelector('[data-dd="governorate"]'),
      cityLabel: body.querySelector('[data-label="city"]'),
      cityInput: body.querySelector('[data-input="city"]'),
      cityClear: body.querySelector('[data-clear="city"]'),
      cityToggle: body.querySelector('[data-toggle="city"]'),
      cityDd: body.querySelector('[data-dd="city"]'),
      centerRow: body.querySelector('[data-ctrl-row="center"]'),
      centerInput: body.querySelector('[data-input="center"]'),
      centerClear: body.querySelector('[data-clear="center"]'),
      centerToggle: body.querySelector('[data-toggle="center"]'),
      centerDd: body.querySelector('[data-dd="center"]'),
      streetInput: body.querySelector('[data-input="street"]'),
      street2Input: body.querySelector('[data-input="street2"]'),
      landmarkInput: body.querySelector('[data-input="landmark"]'),
      previewBox: body.querySelector('[data-addr-preview-box]'),
      previewText: body.querySelector('[data-addr-preview-text]')
    };

    function setCollapsed(collapsed) {
      state.collapsed = Boolean(collapsed);
      body.classList.toggle('hidden', state.collapsed);
      headerBtn.setAttribute('aria-expanded', state.collapsed ? 'false' : 'true');
      els.chevron.classList.toggle('rotate-180', state.collapsed);
      headerBtn.classList.toggle('rounded-b-2xl', state.collapsed);
      if (state.collapsed) closeAllDds();
    }

    headerBtn.addEventListener('click', () => setCollapsed(!state.collapsed));

    function closeAllDds() {
      [els.countryDd, els.govDd, els.cityDd, els.centerDd].forEach((dd) => dd.classList.add('hidden'));
    }

    function toggleClearBtn(btn, hasVal) {
      btn.classList.toggle('hidden', !hasVal);
      btn.classList.toggle('flex', Boolean(hasVal));
    }

    function getComposedAddress() {
      const countryName = state.country ? state.country.ar : '';
      const govName = state.governorate ? state.governorate.ar : state.governorateText.trim();
      const cityName = state.city ? state.city.ar : state.cityText.trim();
      const centerName = state.centerText.trim();
      const streetName = state.street.trim();
      const street2Name = state.street2.trim();
      const landmarkName = state.landmark.trim();

      const parts = [];
      if (countryName && (govName || cityName || streetName)) parts.push(countryName);
      if (govName) parts.push(govName);
      if (cityName && cityName !== govName) parts.push(cityName);
      if (centerName && centerName !== cityName) parts.push(centerName);
      if (streetName) parts.push(streetName);
      if (street2Name) parts.push(street2Name);
      if (landmarkName) parts.push(`بجوار ${landmarkName.replace(/^بجوار\s+/, '')}`);

      if (parts.length <= 1 && state.legacyRaw) {
        return state.legacyRaw.slice(0, 200);
      }
      return parts.join(' - ').slice(0, 200);
    }

    function hasAnyDetail() {
      return Boolean(
        state.governorate ||
        state.governorateText.trim() ||
        state.city ||
        state.cityText.trim() ||
        state.centerText.trim() ||
        state.street.trim() ||
        state.street2.trim() ||
        state.landmark.trim()
      );
    }

    function syncHostAndPreview() {
      const composed = hasAnyDetail() ? getComposedAddress() : (state.legacyRaw || '');
      hostInput.value = composed;
      if (composed) {
        els.previewBox.classList.remove('hidden');
        els.previewText.textContent = composed;
        els.summaryBadge.textContent = composed;
        els.summaryBadge.classList.remove('hidden');
      } else {
        els.previewBox.classList.add('hidden');
        els.previewText.textContent = '';
        els.summaryBadge.textContent = '';
        els.summaryBadge.classList.add('hidden');
      }
      if (onChange) onChange(composed, state);
    }

    function syncFieldAvailability() {
      const regions = state.country ? getRegionsForCountry(state.country.iso) : null;
      const isEgypt = state.country && state.country.iso === 'EG';

      // Country UI
      if (state.country) {
        els.countryFlagSlot.innerHTML = renderFlag(state.country, 'sm');
        toggleClearBtn(els.countryClear, true);
      } else {
        els.countryFlagSlot.innerHTML = '';
        toggleClearBtn(els.countryClear, false);
      }

      // Governorate / State UI
      const reqStar = required ? ' <span class="text-rose-600">*</span>' : '';
      els.govLabel.innerHTML = (isEgypt ? 'المحافظة (Governorate)' : 'المحافظة / الولاية (State)') + reqStar;
      els.govInput.disabled = !state.country;
      els.govToggle.classList.toggle('hidden', !regions);
      els.govInput.placeholder = !state.country
        ? 'اختر الدولة أولاً...'
        : (isEgypt ? 'اختر المحافظة (27 محافظة)...' : (regions ? 'اختر المنطقة / الإمارة...' : 'اكتب الولاية / المحافظة...'));
      toggleClearBtn(els.govClear, Boolean(els.govInput.value));

      // City UI
      const hasGov = Boolean(state.governorate || state.governorateText.trim());
      const citiesList = state.governorate && Array.isArray(state.governorate.cities) ? state.governorate.cities : null;
      els.cityLabel.innerHTML = (isEgypt ? 'المدينة / المنطقة (City)' : 'المدينة (City)') + reqStar;
      els.cityInput.disabled = !state.country || (Boolean(regions) && !hasGov);
      els.cityToggle.classList.toggle('hidden', !citiesList);
      els.cityToggle.disabled = !citiesList;
      els.cityInput.placeholder = !state.country
        ? 'اختر الدولة أولاً...'
        : (regions && !hasGov
            ? (isEgypt ? 'اختر المحافظة أولاً...' : 'اختر المنطقة أولاً...')
            : (citiesList ? 'اختر المدينة أو المنطقة...' : 'اكتب المدينة / المنطقة...'));
      toggleClearBtn(els.cityClear, Boolean(els.cityInput.value));

      // Center UI (mirrors screenshot: muted dashed until City is picked)
      const hasCity = Boolean(state.city || state.cityText.trim());
      const centersList = state.city && Array.isArray(state.city.centers) && state.city.centers.length > 0 ? state.city.centers : null;
      els.centerInput.disabled = !hasCity;
      els.centerToggle.disabled = !centersList;
      els.centerToggle.classList.toggle('hidden', !centersList);
      els.centerRow.classList.toggle('border-dashed', !hasCity);
      els.centerInput.placeholder = hasCity
        ? (centersList ? 'اختر الحي / المركز أو اكتبه...' : 'اكتب الحي / المركز (اختياري)...')
        : 'اختر المدينة أولاً...';
      toggleClearBtn(els.centerClear, Boolean(els.centerInput.value));
    }

    function openCountryDropdown(filterQuery) {
      closeAllDds();
      const q = normalizeText(filterQuery);
      const list = countries.filter((c) => {
        if (!q) return true;
        return normalizeText(c.ar).includes(q) || normalizeText(c.en).includes(q) || c.iso.toLowerCase().includes(q);
      });
      const arab = list.filter((c) => c.arab);
      const world = list.filter((c) => !c.arab);

      const renderRow = (c) => `
        <button type="button" data-pick-country="${c.iso}" class="w-full flex items-center justify-between gap-2 px-3 py-2 text-right text-xs hover:bg-sky-50 border-b border-slate-100 last:border-b-0">
          <span class="flex items-center gap-2 min-w-0">
            ${renderFlag(c, 'sm')}
            <span class="font-bold text-slate-900 truncate">${escapeAttr(c.ar)}</span>
            <span class="text-[11px] text-slate-400 truncate">${escapeAttr(c.en)}</span>
          </span>
        </button>
      `;

      let html = '';
      if (arab.length) {
        html += `<div class="px-3 py-1 bg-slate-100 text-[10px] font-bold text-slate-600 sticky top-0">الدول العربية (${arab.length})</div>`;
        html += arab.map(renderRow).join('');
      }
      if (world.length) {
        html += `<div class="px-3 py-1 bg-slate-100 text-[10px] font-bold text-slate-600 sticky top-0">كل دول العالم (${world.length})</div>`;
        html += world.map(renderRow).join('');
      }
      if (!html) {
        html = `<div class="px-3 py-4 text-center text-xs text-slate-500">لا توجد دولة مطابقة للبحث.</div>`;
      }
      els.countryDd.innerHTML = html;
      els.countryDd.classList.remove('hidden');
    }

    function openGovDropdown(filterQuery) {
      const regions = state.country ? getRegionsForCountry(state.country.iso) : null;
      if (!regions) return;
      closeAllDds();
      const q = normalizeText(filterQuery);
      const list = regions.filter((r) => {
        if (!q) return true;
        return normalizeText(r.ar).includes(q) || normalizeText(r.en).includes(q);
      });
      els.govDd.innerHTML = list.length
        ? list.map((r) => `
            <button type="button" data-pick-gov="${escapeAttr(r.ar)}" class="w-full flex items-center justify-between gap-2 px-3 py-2 text-right text-xs hover:bg-sky-50 border-b border-slate-100 last:border-b-0">
              <span class="font-bold text-slate-900">${escapeAttr(r.ar)}</span>
              <span class="text-[11px] text-slate-400">${escapeAttr(r.en)}</span>
            </button>
          `).join('')
        : `<div class="px-3 py-4 text-center text-xs text-slate-500">لا توجد محافظة مطابقة — يمكنك كتابتها مباشرةً.</div>`;
      els.govDd.classList.remove('hidden');
    }

    function openCityDropdown(filterQuery) {
      const cities = state.governorate && Array.isArray(state.governorate.cities) ? state.governorate.cities : null;
      if (!cities) return;
      closeAllDds();
      const q = normalizeText(filterQuery);
      const list = cities.filter((ct) => {
        const ar = typeof ct === 'string' ? ct : ct.ar;
        const en = typeof ct === 'string' ? '' : (ct.en || '');
        if (!q) return true;
        return normalizeText(ar).includes(q) || normalizeText(en).includes(q);
      });
      els.cityDd.innerHTML = list.length
        ? list.map((ct) => {
            const ar = typeof ct === 'string' ? ct : ct.ar;
            const en = typeof ct === 'string' ? '' : (ct.en || '');
            return `
              <button type="button" data-pick-city="${escapeAttr(ar)}" class="w-full flex items-center justify-between gap-2 px-3 py-2 text-right text-xs hover:bg-sky-50 border-b border-slate-100 last:border-b-0">
                <span class="font-bold text-slate-900">${escapeAttr(ar)}</span>
                ${en ? `<span class="text-[11px] text-slate-400">${escapeAttr(en)}</span>` : ''}
              </button>
            `;
          }).join('')
        : `<div class="px-3 py-4 text-center text-xs text-slate-500">لا توجد منطقة مطابقة — يمكنك كتابتها يدوياً.</div>`;
      els.cityDd.classList.remove('hidden');
    }

    const ARABIC_DISTRICT_NUMS = {
      'الاول': 1,
      'الثاني': 2,
      'الثالث': 3,
      'الرابع': 4,
      'الخامس': 5,
      'السادس': 6,
      'السابع': 7,
      'الثامن': 8,
      'التاسع': 9,
      'العاشر': 10,
      'الحادي عشر': 11,
      'الثاني عشر': 12,
      'الثالث عشر': 13,
      'الرابع عشر': 14,
      'الخامس عشر': 15
    };

    function extractDistrictNumber(label) {
      const norm = normalizeText(label);
      const digitMatch = norm.match(/^الحي\s+(\d+)$/);
      if (digitMatch) return parseInt(digitMatch[1], 10);
      const wordMatch = norm.match(/^الحي\s+(.+)$/);
      if (wordMatch && Object.prototype.hasOwnProperty.call(ARABIC_DISTRICT_NUMS, wordMatch[1])) {
        return ARABIC_DISTRICT_NUMS[wordMatch[1]];
      }
      return null;
    }

    function openCenterDropdown(filterQuery) {
      const centers = state.city && Array.isArray(state.city.centers) ? state.city.centers : null;
      if (!centers || centers.length === 0) return;
      closeAllDds();
      const q = normalizeText(filterQuery);

      const numbered = [];
      const others = [];
      centers.forEach((x) => {
        const num = extractDistrictNumber(x);
        const matches = !q ||
          normalizeText(x).includes(q) ||
          (num !== null && (String(num) === q || 'الاحياء'.includes(q) || 'احياء'.includes(q)));
        if (!matches) return;
        if (num !== null) numbered.push({ num, label: x });
        else others.push(x);
      });

      numbered.sort((a, b) => a.num - b.num);

      let html = '';
      if (numbered.length > 0) {
        const numsSummary = numbered.map((d) => d.num).join('-');
        const chips = numbered.map((d) => {
          const isSelected = normalizeText(state.centerText) === normalizeText(d.label);
          const chipCls = isSelected
            ? 'bg-sky-700 text-white border-sky-700 shadow-xs'
            : 'bg-white text-slate-900 border-slate-300 hover:bg-sky-100 hover:border-sky-500';
          return `<button type="button" data-pick-center="${escapeAttr(d.label)}" title="${escapeAttr(d.label)}" aria-label="${escapeAttr(d.label)}" class="min-w-[30px] h-7 px-2 rounded-lg border text-xs font-mono font-bold transition-colors ${chipCls}">${d.num}</button>`;
        }).join('');
        html += `
          <div class="px-3 py-2.5 bg-sky-50/70 border-b border-slate-200">
            <div class="text-[11px] font-bold text-sky-900 mb-1.5">الأحياء (${numsSummary})</div>
            <div class="flex flex-wrap items-center gap-1.5">${chips}</div>
          </div>
        `;
      }

      if (others.length > 0) {
        html += others.map((x) => `
          <button type="button" data-pick-center="${escapeAttr(x)}" class="w-full text-right px-3 py-2 text-xs font-medium text-slate-900 hover:bg-sky-50 border-b border-slate-100 last:border-b-0">${escapeAttr(x)}</button>
        `).join('');
      }

      els.centerDd.innerHTML = html || `<div class="px-3 py-3 text-center text-xs text-slate-500">يمكنك كتابة اسم الحي مباشرةً.</div>`;
      els.centerDd.classList.remove('hidden');
    }

    function selectCountry(c) {
      state.country = c;
      state.governorate = null;
      state.governorateText = '';
      state.city = null;
      state.cityText = '';
      state.centerText = '';
      state.legacyRaw = '';
      els.countryInput.value = formatLabelBilingual(c.ar, c.en);
      els.govInput.value = '';
      els.cityInput.value = '';
      els.centerInput.value = '';
      closeAllDds();
      syncFieldAvailability();
      syncHostAndPreview();
    }

    function selectGovernorate(govObj) {
      state.governorate = govObj;
      state.governorateText = govObj ? govObj.ar : '';
      state.city = null;
      state.cityText = '';
      state.centerText = '';
      state.legacyRaw = '';
      els.govInput.value = govObj ? formatLabelBilingual(govObj.ar, govObj.en) : '';
      els.cityInput.value = '';
      els.centerInput.value = '';
      closeAllDds();
      syncFieldAvailability();
      syncHostAndPreview();
    }

    function selectCity(cityObj) {
      const normalized = typeof cityObj === 'string' ? { ar: cityObj, en: '', centers: [] } : cityObj;
      state.city = normalized;
      state.cityText = normalized ? normalized.ar : '';
      state.centerText = '';
      state.legacyRaw = '';
      els.cityInput.value = normalized ? (normalized.en ? formatLabelBilingual(normalized.ar, normalized.en) : normalized.ar) : '';
      els.centerInput.value = '';
      closeAllDds();
      syncFieldAvailability();
      syncHostAndPreview();
    }

    // Wire Country Events
    els.countryInput.addEventListener('focus', () => openCountryDropdown(''));
    els.countryInput.addEventListener('input', () => {
      state.legacyRaw = '';
      openCountryDropdown(els.countryInput.value);
    });
    els.countryToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (els.countryDd.classList.contains('hidden')) openCountryDropdown('');
      else els.countryDd.classList.add('hidden');
    });
    els.countryClear.addEventListener('click', (e) => {
      e.stopPropagation();
      state.country = null;
      state.governorate = null;
      state.governorateText = '';
      state.city = null;
      state.cityText = '';
      state.centerText = '';
      els.countryInput.value = '';
      els.govInput.value = '';
      els.cityInput.value = '';
      els.centerInput.value = '';
      syncFieldAvailability();
      syncHostAndPreview();
      els.countryInput.focus();
      openCountryDropdown('');
    });
    els.countryDd.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-country]');
      if (!btn) return;
      const found = countries.find((c) => c.iso === btn.dataset.pickCountry);
      if (found) selectCountry(found);
    });

    // Wire Governorate Events
    els.govInput.addEventListener('focus', () => {
      if (state.country && getRegionsForCountry(state.country.iso)) openGovDropdown('');
    });
    els.govInput.addEventListener('input', () => {
      state.governorate = null;
      state.governorateText = els.govInput.value.trim();
      state.legacyRaw = '';
      const regions = state.country ? getRegionsForCountry(state.country.iso) : null;
      if (regions) {
        const exact = regions.find((r) => normalizeText(r.ar) === normalizeText(state.governorateText));
        if (exact) state.governorate = exact;
        openGovDropdown(els.govInput.value);
      }
      syncFieldAvailability();
      syncHostAndPreview();
    });
    els.govToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (els.govDd.classList.contains('hidden')) openGovDropdown('');
      else els.govDd.classList.add('hidden');
    });
    els.govClear.addEventListener('click', (e) => {
      e.stopPropagation();
      selectGovernorate(null);
      els.govInput.focus();
      openGovDropdown('');
    });
    els.govDd.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-gov]');
      if (!btn) return;
      const regions = state.country ? getRegionsForCountry(state.country.iso) : null;
      const found = regions && regions.find((r) => r.ar === btn.dataset.pickGov);
      if (found) {
        selectGovernorate(found);
        setTimeout(() => {
          els.cityInput.focus();
          openCityDropdown('');
        }, 20);
      }
    });

    // Wire City Events
    els.cityInput.addEventListener('focus', () => {
      if (state.governorate && Array.isArray(state.governorate.cities)) openCityDropdown('');
    });
    els.cityInput.addEventListener('input', () => {
      state.city = null;
      state.cityText = els.cityInput.value.trim();
      state.legacyRaw = '';
      const cities = state.governorate && Array.isArray(state.governorate.cities) ? state.governorate.cities : null;
      if (cities) {
        const exact = cities.find((ct) => normalizeText(typeof ct === 'string' ? ct : ct.ar) === normalizeText(state.cityText));
        if (exact) state.city = typeof exact === 'string' ? { ar: exact, en: '', centers: [] } : exact;
        openCityDropdown(els.cityInput.value);
      }
      syncFieldAvailability();
      syncHostAndPreview();
    });
    els.cityToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (els.cityInput.disabled) return;
      if (els.cityDd.classList.contains('hidden')) openCityDropdown('');
      else els.cityDd.classList.add('hidden');
    });
    els.cityClear.addEventListener('click', (e) => {
      e.stopPropagation();
      selectCity(null);
      els.cityInput.focus();
      openCityDropdown('');
    });
    els.cityDd.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-city]');
      if (!btn) return;
      const cities = state.governorate && Array.isArray(state.governorate.cities) ? state.governorate.cities : null;
      const found = cities && cities.find((ct) => (typeof ct === 'string' ? ct : ct.ar) === btn.dataset.pickCity);
      if (found) {
        selectCity(found);
      }
    });

    // Wire Center Events
    els.centerInput.addEventListener('focus', () => {
      if (state.city && Array.isArray(state.city.centers) && state.city.centers.length) {
        openCenterDropdown('');
      }
    });
    els.centerInput.addEventListener('input', () => {
      state.centerText = els.centerInput.value.trim();
      state.legacyRaw = '';
      if (state.city && Array.isArray(state.city.centers) && state.city.centers.length) {
        openCenterDropdown(els.centerInput.value);
      }
      syncFieldAvailability();
      syncHostAndPreview();
    });
    els.centerToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (els.centerInput.disabled) return;
      if (els.centerDd.classList.contains('hidden')) openCenterDropdown('');
      else els.centerDd.classList.add('hidden');
    });
    els.centerClear.addEventListener('click', (e) => {
      e.stopPropagation();
      state.centerText = '';
      els.centerInput.value = '';
      syncFieldAvailability();
      syncHostAndPreview();
      els.centerInput.focus();
    });
    els.centerDd.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-center]');
      if (!btn) return;
      state.centerText = btn.dataset.pickCenter;
      els.centerInput.value = state.centerText;
      closeAllDds();
      syncFieldAvailability();
      syncHostAndPreview();
    });

    // Wire Free Text Inputs
    els.streetInput.addEventListener('input', () => {
      state.street = els.streetInput.value;
      state.legacyRaw = '';
      syncHostAndPreview();
    });
    els.street2Input.addEventListener('input', () => {
      state.street2 = els.street2Input.value;
      state.legacyRaw = '';
      syncHostAndPreview();
    });
    els.landmarkInput.addEventListener('input', () => {
      state.landmark = els.landmarkInput.value;
      state.legacyRaw = '';
      syncHostAndPreview();
    });

    document.addEventListener('click', (e) => {
      if (!root.contains(e.target)) closeAllDds();
    });

    // Initial render
    els.countryInput.value = formatLabelBilingual(defaultCountry.ar, defaultCountry.en);
    syncFieldAvailability();
    syncHostAndPreview();

    function reset() {
      state.country = defaultCountry;
      state.governorate = null;
      state.governorateText = '';
      state.city = null;
      state.cityText = '';
      state.centerText = '';
      state.street = '';
      state.street2 = '';
      state.landmark = '';
      state.legacyRaw = '';
      els.countryInput.value = formatLabelBilingual(defaultCountry.ar, defaultCountry.en);
      els.govInput.value = '';
      els.cityInput.value = '';
      els.centerInput.value = '';
      els.streetInput.value = '';
      els.street2Input.value = '';
      els.landmarkInput.value = '';
      setBorderError(false);
      syncFieldAvailability();
      syncHostAndPreview();
    }

    function setValue(rawAddress) {
      reset();
      const raw = String(rawAddress || '').replace(/\s+/g, ' ').trim();
      if (!raw) return;

      const tokens = raw.split(/\s*-\s*/).map((t) => t.trim()).filter(Boolean);
      let idx = 0;

      // Match country if first token matches any country
      if (tokens[idx]) {
        const matchedCountry = countries.find(
          (c) => normalizeText(c.ar) === normalizeText(tokens[idx]) || normalizeText(c.en) === normalizeText(tokens[idx])
        );
        if (matchedCountry) {
          state.country = matchedCountry;
          els.countryInput.value = formatLabelBilingual(matchedCountry.ar, matchedCountry.en);
          idx++;
        }
      }

      const regions = state.country ? getRegionsForCountry(state.country.iso) : null;
      // Try matching governorate
      if (tokens[idx] && regions) {
        const matchedGov = regions.find(
          (r) => normalizeText(r.ar) === normalizeText(tokens[idx]) || normalizeText(r.en) === normalizeText(tokens[idx])
        );
        if (matchedGov) {
          state.governorate = matchedGov;
          state.governorateText = matchedGov.ar;
          els.govInput.value = formatLabelBilingual(matchedGov.ar, matchedGov.en);
          idx++;
        }
      }

      // Try matching city
      if (tokens[idx] && state.governorate && Array.isArray(state.governorate.cities)) {
        const matchedCity = state.governorate.cities.find((ct) => {
          const ar = typeof ct === 'string' ? ct : ct.ar;
          const en = typeof ct === 'string' ? '' : (ct.en || '');
          return normalizeText(ar) === normalizeText(tokens[idx]) || (en && normalizeText(en) === normalizeText(tokens[idx]));
        });
        if (matchedCity) {
          const norm = typeof matchedCity === 'string' ? { ar: matchedCity, en: '', centers: [] } : matchedCity;
          state.city = norm;
          state.cityText = norm.ar;
          els.cityInput.value = norm.en ? formatLabelBilingual(norm.ar, norm.en) : norm.ar;
          idx++;
        }
      }

      // Try matching center if preset exists
      if (tokens[idx] && state.city && Array.isArray(state.city.centers)) {
        const matchedCenter = state.city.centers.find((x) => normalizeText(x) === normalizeText(tokens[idx]));
        if (matchedCenter) {
          state.centerText = matchedCenter;
          els.centerInput.value = matchedCenter;
          idx++;
        }
      }

      const rest = tokens.slice(idx);
      // Extract landmark if last token starts with بجوار
      if (rest.length > 0 && /^بجوار\s+/.test(rest[rest.length - 1])) {
        const lm = rest.pop().replace(/^بجوار\s+/, '');
        state.landmark = lm;
        els.landmarkInput.value = lm;
      }

      if (rest.length === 1) {
        state.street = rest[0];
        els.streetInput.value = rest[0];
      } else if (rest.length >= 2) {
        state.street = rest[0];
        els.streetInput.value = rest[0];
        state.street2 = rest.slice(1).join(' - ');
        els.street2Input.value = state.street2;
      } else if (!state.governorate && !state.city) {
        // Legacy unstructured address
        state.legacyRaw = raw;
        state.street = raw;
        els.streetInput.value = raw;
      }

      syncFieldAvailability();
      syncHostAndPreview();
    }

    function setBorderError(isError) {
      root.classList.toggle('border-rose-500', Boolean(isError));
      root.classList.toggle('border-slate-200', !isError);
    }

    function validate(showBorder) {
      if (!required && !hasAnyDetail() && !state.legacyRaw) {
        if (showBorder) setBorderError(false);
        return { valid: true, empty: true, address: '', message: '' };
      }

      if (!state.country) {
        if (showBorder) setBorderError(true);
        setCollapsed(false);
        return { valid: false, empty: false, address: '', message: 'يرجى اختيار الدولة من قائمة العنوان.', focusEl: els.countryInput };
      }

      const govVal = state.governorate ? state.governorate.ar : state.governorateText.trim();
      if (!govVal) {
        if (showBorder) setBorderError(true);
        setCollapsed(false);
        return {
          valid: false,
          empty: false,
          address: '',
          message: state.country.iso === 'EG' ? 'يرجى اختيار المحافظة (Governorate).' : 'يرجى اختيار أو كتابة المحافظة / الولاية.',
          focusEl: els.govInput
        };
      }

      const cityVal = state.city ? state.city.ar : state.cityText.trim();
      if (!cityVal) {
        if (showBorder) setBorderError(true);
        setCollapsed(false);
        return { valid: false, empty: false, address: '', message: 'يرجى اختيار أو كتابة المدينة / المنطقة (City).', focusEl: els.cityInput };
      }

      const streetVal = state.street.trim();
      if (!streetVal || streetVal.length < 3 || (streetVal.match(/\p{L}/gu) || []).length < 2) {
        if (showBorder) setBorderError(true);
        setCollapsed(false);
        return { valid: false, empty: false, address: '', message: 'يرجى كتابة اسم الشارع بشكل صحيح (3 أحرف على الأقل).', focusEl: els.streetInput };
      }

      const composed = getComposedAddress();
      if (composed.length < 5) {
        if (showBorder) setBorderError(true);
        setCollapsed(false);
        return { valid: false, empty: false, address: '', message: 'يرجى استكمال تفاصيل العنوان بشكل صحيح.', focusEl: els.streetInput };
      }

      if (showBorder) setBorderError(false);
      return { valid: true, empty: false, address: composed, message: '' };
    }

    const api = {
      getValue: () => (hasAnyDetail() ? getComposedAddress() : (state.legacyRaw || '')),
      setValue,
      reset,
      validate,
      setCollapsed,
      setCountryByIso: (iso) => {
        const found = countries.find((c) => c.iso === String(iso || '').toUpperCase());
        if (found) selectCountry(found);
      },
      focus: () => {
        setCollapsed(false);
        if (!state.country) els.countryInput.focus();
        else if (!state.governorate && !state.governorateText.trim()) els.govInput.focus();
        else if (!state.city && !state.cityText.trim()) els.cityInput.focus();
        else els.streetInput.focus();
      }
    };

    hostInput.__addressPickerApi = api;
    return api;
  }

  window.EGYPT_GOVERNORATES = EGYPT_GOVERNORATES;
  window.attachAddressPicker = attachAddressPicker;
})();
