import {formatNewYorkEvent,plainDexName,parseCustomAmount,geckoTerminalPoolUrl,dailyAssetIds,makeDailySnapshot,validDailySnapshot,compareDailySnapshot,formatCurrencyInput,formatCountdown,exitEstimate,validSolanaAddress,movingAverage,upcomingAgenda,sinceLastCloseDrift,poolGapPer1000,ema,rsi,macd,bollinger,vwap} from '/lib.mjs';
const T={
id:{eyebrow:'Lampu lalu lintas 30 detik untuk saham token di Solana',title:'Harganya <span>masuk akal</span> atau lagi melenceng?',lede:'Token saham tetap diperdagangkan setelah bursa AS tutup. Sebelum swap, Bell Weather memberi satu lampu — tenang, bergejolak, atau tunggu — dari tujuh cek terbuka soal harga, uang di pool, dan jam pasar. Bukan ramalan, tanpa connect wallet.',ritualTitle:'Cek 30 detik setiap hari',ritual:'Pilih sahamnya. Baca lampunya. Lihat ketujuh ceknya.',refresh:'Perbarui',pick:'Mau cek apa hari ini?',learnTitle:'Kenapa harga token bisa beda?',l1t:'Bursa tutup, token jalan terus',l1:'Saat New York tutup, harga token bergerak tanpa harga saham asli yang aktif sebagai jangkar.',l2t:'Pool-nya bisa dangkal',l2:'Likuiditas kecil berarti pembelian biasa pun dapat menggeser harga lebih jauh.',l3t:'Tiap tempat punya harga',l3:'Beberapa pool Solana dapat menunjukkan harga berbeda pada menit yang sama. Kami membandingkannya.',fine:'Bell Weather membaca kondisi harga saat ini; ini bukan ramalan, bukan saran investasi, dan bukan tempat membeli. Skor dan label dihitung oleh Bell Weather dari aturan terbuka di kode, bukan bidang CoinGecko. Jadwal pasar memakai jam reguler New York serta hari libur dan penutupan awal NYSE terjadwal 2026–2028; penutupan tak terjadwal tidak termasuk. Token saham bukan saham biasa; hak, penerbit, dan aturan wilayahnya bisa berbeda.',open:'Bursa AS buka',closed:'Bursa AS tutup',updated:'Data diambil',loading:'Mengambil pool Solana…',error:'Data belum bisa diambil. Coba perbarui lagi.',calm:'Sedang tenang.',careful:'Agak bergejolak — pelan-pelan.',wait:'Lebih baik tunggu.',score:'dari 7 poin cek Bell Weather',price:'Harga pool utama',refRwa:'dibanding harga token gabungan CoinGecko',refPool:'dibanding rata-rata pool Solana, pool besar dihitung lebih berat',liquidity:'Uang di pool utama',agreement:'Selisih antar-pool',market:'Pasar aslinya',amount:'Kalau beli sebesar…',pressure:'tekanan ukuran terhadap pool utama',pressureNote:'Perkiraan kasar dari ukuran pool, bukan kutipan harga dan bukan slippage pasti.',pools:'Harga di tempat lain',watch:'Pantau tiap hari',watching:'Sedang dipantau ✓',mint:'Alamat token Solana',volume:'volume 24 jam semua pool yang ditampilkan',public:'Mode data publik',analyst:'Mode CoinGecko Analyst',docTitle:'Bell Weather — cek harga saham token sebelum beli',attribution:'Data dari CoinGecko API · Data pool Solana onchain via GeckoTerminal',stock:'SAHAM',etf:'ETF',h24:'24 jam',unavailable:'Data belum tersedia',language:'Bahasa',stale:'data baik terakhir',tokenRange:'Rentang harga token gabungan 24 jam',sparkline:'Harga token gabungan CoinGecko, 7 hari',chart30:'30 hari terakhir, harga token gabungan',range30:'Terendah–tertinggi 30 hari',rangeToday:'posisi hari ini di rentang itu',change30:'dalam 30 hari',venuesTitle:'Solana dibanding tempat lain',venuesMedian:'harga tengah dari {n} tempat aktif',vsMedian:'pool utama Solana dibanding harga tengah itu',venuesNote:'Harga CoinGecko dari banyak chain; tempat rusak dan basi dibuang.',
reasons:{price_close:'Harga pool utama dekat dengan pembandingnya.',price_watch:'Harga pool utama mulai menjauh dari pembandingnya.',price_far:'Harga pool utama jauh dari pembandingnya.',liquidity_deep:'Pool utama cukup dalam untuk pembelian harian biasa.',liquidity_ok:'Likuiditas ada, tetapi jangan masuk terlalu besar sekaligus.',liquidity_thin:'Pool utama dangkal; harga mudah tergeser.',pools_agree:'Pool-pool Solana hampir sepakat soal harga.',pools_mixed:'Harga antar-pool belum sepenuhnya sepakat.',pools_disagree:'Pool-pool Solana berbeda harga cukup jauh.',market_open:'Bursa AS sedang buka, jadi ada jangkar harga aktif.',market_closed:'Bursa AS tutup; token bergerak tanpa jangkar harga aktif.'}},
en:{eyebrow:'A 30-second traffic light for tokenized stocks on Solana',title:'Is the price <span>fair</span> or drifting?',lede:'Stock tokens keep trading after the closing bell. Before any swap, Bell Weather gives you one traffic light — calm, choppy, or wait — from seven open checks on price, money in the pools, and market hours. Not a forecast, no wallet needed.',ritualTitle:'A 30-second daily check',ritual:'Pick a stock. Read the light. See all seven checks.',refresh:'Refresh',pick:'What are you checking today?',learnTitle:'Why can a token price be off?',l1t:'Market closed, token still trading',l1:'When the regular New York session ends, the token keeps moving without a live stock price to anchor it.',l2t:'There may not be much money in the pool',l2:'When liquidity is thin, even an ordinary purchase can push the price around.',l3t:'Every pool has its own price',l3:'Different Solana pools can show different prices in the same minute. Bell Weather compares them.',fine:'Bell Weather describes price conditions right now. It is not a forecast, not investment advice, and you cannot buy anything here. Its scores and labels come from open rules in the code, not from CoinGecko. Market status follows regular New York hours plus scheduled NYSE holidays and early closes for 2026–2028; unscheduled closures are excluded. A stock token is not an ordinary share — the issuer, your rights, and the rules where you live may differ.',open:'US market open',closed:'US market closed',updated:'Data fetched',loading:'Fetching Solana pools…',error:'We could not load the data. Try refreshing in a moment.',calm:'Calm right now.',careful:'A little choppy — go slowly.',wait:'Better to wait.',score:'out of 7 on Bell Weather’s check',price:'Main pool price',refRwa:'vs. CoinGecko’s combined token price',refPool:'vs. the average Solana pool price, bigger pools counting more',liquidity:'Money in the main pool',agreement:'Gap between pools',market:'US market',amount:'If you buy…',pressure:'size pressure on the main pool',pressureNote:'A rough estimate based on pool size — not a quote, and not the exact slippage you would get.',pools:'Prices in other pools',watch:'Check it daily',watching:'On your daily list ✓',mint:'Solana token address',volume:'24-hour volume across the pools shown',public:'Public data mode',analyst:'CoinGecko Analyst mode',docTitle:'Bell Weather — check a tokenized stock price before you buy',attribution:'Data by CoinGecko API · Solana onchain pool data via GeckoTerminal',stock:'STOCK',etf:'ETF',h24:'24h',unavailable:'Data unavailable',language:'Language',stale:'last good data',tokenRange:'Combined token price range, 24h',sparkline:'CoinGecko combined token price, 7 days',chart30:'Last 30 days, combined token price',range30:'30-day low–high',rangeToday:'today in that range',change30:'in 30 days',venuesTitle:'Solana vs. everywhere else',venuesMedian:'middle price of {n} live places',vsMedian:'main Solana pool vs. that middle price',venuesNote:'CoinGecko prices from many chains, with broken and stale places removed.',
reasons:{price_close:'The main pool price is close to its reference price.',price_watch:'The main pool price is starting to drift from its reference price.',price_far:'The main pool price is far from its reference price.',liquidity_deep:'The main pool is deep enough for ordinary purchase sizes.',liquidity_ok:'There is liquidity, but a large order could move the price.',liquidity_thin:'The main pool is shallow, so the price moves easily.',pools_agree:'The Solana pools broadly agree on the price.',pools_mixed:'The pools do not fully agree on the price.',pools_disagree:'The Solana pools disagree by a wide margin.',market_open:'The regular US session is open, so there is a live price to anchor to.',market_closed:'The regular US session is closed, so there is no live stock price to anchor to.'}},
es:{eyebrow:'Un semáforo de 30 segundos para acciones tokenizadas en Solana',title:'¿El precio es <span>justo</span> o se está desviando?',lede:'Los tokens de acciones siguen cotizando tras el cierre en EE. UU. Antes de cualquier cambio, Bell Weather te da un semáforo — tranquilo, agitado o espera — con siete revisiones abiertas de precio, dinero en los pools y horario. No es un pronóstico y no necesitas cartera.',ritualTitle:'Una revisión diaria de 30 segundos',ritual:'Elige una acción. Lee el semáforo. Mira las siete revisiones.',refresh:'Actualizar',pick:'¿Qué quieres revisar hoy?',learnTitle:'¿Por qué puede desviarse el precio de un token?',l1t:'Mercado cerrado, token en movimiento',l1:'Cuando termina la sesión regular de Nueva York, el token sigue moviéndose sin un precio bursátil en vivo que lo ancle.',l2t:'Puede haber poco dinero en el pool',l2:'Cuando la liquidez es escasa, incluso una compra normal puede mover el precio.',l3t:'Cada pool tiene su propio precio',l3:'Distintos pools de Solana pueden mostrar precios diferentes en el mismo minuto. Bell Weather los compara.',fine:'Bell Weather describe las condiciones del precio ahora mismo. No es un pronóstico, no es asesoramiento de inversión y aquí no puedes comprar nada. Sus puntuaciones y etiquetas salen de reglas abiertas en el código, no de CoinGecko. El estado del mercado sigue el horario regular de Nueva York y los festivos y cierres anticipados programados de NYSE para 2026–2028; no incluye cierres no programados. Un token de acciones no es una acción ordinaria: el emisor, tus derechos y las normas de tu país pueden ser distintos.',open:'Mercado de EE. UU. abierto',closed:'Mercado de EE. UU. cerrado',updated:'Datos obtenidos',loading:'Obteniendo los pools de Solana…',error:'No pudimos cargar los datos. Intenta actualizar en un momento.',calm:'Calma por ahora.',careful:'Algo revuelto: ve con calma.',wait:'Mejor esperar.',score:'de 7 en la revisión de Bell Weather',price:'Precio del pool principal',refRwa:'frente al precio combinado del token en CoinGecko',refPool:'frente al precio medio de los pools de Solana, con más peso para los grandes',liquidity:'Dinero en el pool principal',agreement:'Diferencia entre pools',market:'Mercado de EE. UU.',amount:'Si compras…',pressure:'presión del tamaño sobre el pool principal',pressureNote:'Una estimación aproximada según el tamaño del pool: no es una cotización ni el deslizamiento exacto que obtendrías.',pools:'Precios en otros pools',watch:'Revisarlo a diario',watching:'En tu lista diaria ✓',mint:'Dirección del token en Solana',volume:'de volumen en 24 horas en los pools mostrados',public:'Modo de datos públicos',analyst:'Modo CoinGecko Analyst',docTitle:'Bell Weather — revisa el precio de una acción tokenizada antes de comprar',attribution:'Datos de CoinGecko API · Datos de pools de Solana onchain vía GeckoTerminal',stock:'ACCIÓN',etf:'ETF',h24:'24 h',unavailable:'Datos no disponibles',language:'Idioma',stale:'últimos datos válidos',tokenRange:'Rango del precio combinado del token, 24 h',sparkline:'Precio combinado del token en CoinGecko, 7 días',chart30:'Últimos 30 días, precio combinado del token',range30:'Mínimo–máximo de 30 días',rangeToday:'hoy dentro de ese rango',change30:'en 30 días',venuesTitle:'Solana frente a los demás lugares',venuesMedian:'precio del medio entre {n} lugares activos',vsMedian:'pool principal de Solana frente a ese precio del medio',venuesNote:'Precios de CoinGecko en muchas cadenas, sin lugares rotos ni obsoletos.',
reasons:{price_close:'El precio del pool principal está cerca de su precio de referencia.',price_watch:'El precio del pool principal empieza a alejarse de su precio de referencia.',price_far:'El precio del pool principal está lejos de su precio de referencia.',liquidity_deep:'El pool principal es lo bastante profundo para compras de tamaño normal.',liquidity_ok:'Hay liquidez, pero una orden grande podría mover el precio.',liquidity_thin:'El pool principal es poco profundo, así que el precio se mueve con facilidad.',pools_agree:'Los pools de Solana coinciden en general en el precio.',pools_mixed:'Los pools no coinciden del todo en el precio.',pools_disagree:'Los pools de Solana discrepan por un margen amplio.',market_open:'La sesión regular de EE. UU. está abierta, así que hay un precio en vivo al que anclarse.',market_closed:'La sesión regular de EE. UU. está cerrada, así que no hay un precio bursátil en vivo al que anclarse.'}},
pt:{eyebrow:'Um semáforo de 30 segundos para ações tokenizadas na Solana',title:'O preço está <span>justo</span> ou saindo do lugar?',lede:'Tokens de ações continuam sendo negociados depois do fechamento nos EUA. Antes de qualquer troca, o Bell Weather dá um semáforo — calmo, agitado ou espere — com sete checagens abertas de preço, dinheiro nas pools e horário. Não é previsão e não precisa de carteira.',ritualTitle:'Uma checagem diária de 30 segundos',ritual:'Escolha uma ação. Leia o semáforo. Veja as sete checagens.',refresh:'Atualizar',pick:'O que você quer conferir hoje?',learnTitle:'Por que o preço de um token pode sair do lugar?',l1t:'Mercado fechado, token em movimento',l1:'Quando a sessão regular de Nova York termina, o token continua se movendo sem um preço de bolsa ao vivo como âncora.',l2t:'Pode haver pouco dinheiro na pool',l2:'Quando a liquidez é baixa, até uma compra comum pode empurrar o preço.',l3t:'Cada pool tem o seu preço',l3:'Pools diferentes da Solana podem mostrar preços diferentes no mesmo minuto. O Bell Weather compara todos.',fine:'O Bell Weather descreve as condições do preço agora. Não é previsão, não é recomendação de investimento, e você não compra nada aqui. As notas e os rótulos vêm de regras abertas no código, não da CoinGecko. O estado do mercado segue o horário regular de Nova York e os feriados e fechamentos antecipados programados da NYSE para 2026–2028; fechamentos não programados ficam de fora. Um token de ação não é uma ação comum: o emissor, os seus direitos e as regras do seu país podem ser diferentes.',open:'Mercado dos EUA aberto',closed:'Mercado dos EUA fechado',updated:'Dados obtidos',loading:'Buscando as pools da Solana…',error:'Não conseguimos carregar os dados. Tente atualizar daqui a pouco.',calm:'Calmo por agora.',careful:'Um pouco agitado — vá com calma.',wait:'Melhor esperar.',score:'de 7 na checagem do Bell Weather',price:'Preço da pool principal',refRwa:'em relação ao preço combinado do token na CoinGecko',refPool:'em relação ao preço médio das pools da Solana, com mais peso para as grandes',liquidity:'Dinheiro na pool principal',agreement:'Diferença entre as pools',market:'Mercado dos EUA',amount:'Se você comprar…',pressure:'de pressão do tamanho sobre a pool principal',pressureNote:'Uma estimativa grosseira com base no tamanho da pool — não é uma cotação nem a derrapagem exata que você teria.',pools:'Preços em outras pools',watch:'Conferir todo dia',watching:'Na sua lista diária ✓',mint:'Endereço do token na Solana',volume:'de volume em 24 horas nas pools mostradas',public:'Modo de dados públicos',analyst:'Modo CoinGecko Analyst',docTitle:'Bell Weather — confira o preço de uma ação tokenizada antes de comprar',attribution:'Dados da CoinGecko API · Dados de pools da Solana onchain via GeckoTerminal',stock:'AÇÃO',etf:'ETF',h24:'24 h',unavailable:'Dados indisponíveis',language:'Idioma',stale:'últimos dados válidos',tokenRange:'Faixa do preço combinado do token, 24 h',sparkline:'Preço combinado do token na CoinGecko, 7 dias',chart30:'Últimos 30 dias, preço combinado do token',range30:'Mínima–máxima de 30 dias',rangeToday:'hoje dentro dessa faixa',change30:'em 30 dias',venuesTitle:'Solana em relação aos outros lugares',venuesMedian:'preço do meio entre {n} lugares ativos',vsMedian:'pool principal da Solana em relação a esse preço do meio',venuesNote:'Preços da CoinGecko em muitas redes, sem lugares quebrados nem desatualizados.',
reasons:{price_close:'O preço da pool principal está perto do preço de referência.',price_watch:'O preço da pool principal está começando a se afastar do preço de referência.',price_far:'O preço da pool principal está longe do preço de referência.',liquidity_deep:'A pool principal é profunda o bastante para compras de tamanho comum.',liquidity_ok:'Há liquidez, mas uma ordem grande pode mover o preço.',liquidity_thin:'A pool principal é rasa, então o preço se move com facilidade.',pools_agree:'As pools da Solana concordam, no geral, sobre o preço.',pools_mixed:'As pools não concordam totalmente sobre o preço.',pools_disagree:'As pools da Solana discordam por uma margem larga.',market_open:'A sessão regular dos EUA está aberta, então há um preço ao vivo como âncora.',market_closed:'A sessão regular dos EUA está fechada, então não há preço de bolsa ao vivo como âncora.'}},
vi:{eyebrow:'Đèn giao thông 30 giây cho cổ phiếu mã hóa trên Solana',title:'Giá này có <span>hợp lý</span> hay đang lệch?',lede:'Token cổ phiếu vẫn giao dịch sau giờ đóng cửa ở Mỹ. Trước bất kỳ hoán đổi nào, Bell Weather cho bạn một đèn — yên, chao đảo hoặc chờ — từ bảy kiểm tra mở về giá, tiền trong pool và giờ thị trường. Không phải dự báo, không cần kết nối ví.',ritualTitle:'Kiểm tra 30 giây mỗi ngày',ritual:'Chọn một cổ phiếu. Đọc đèn. Xem cả bảy kiểm tra.',refresh:'Làm mới',pick:'Hôm nay bạn muốn kiểm tra gì?',learnTitle:'Vì sao giá token có thể bị lệch?',l1t:'Thị trường đóng, token vẫn chạy',l1:'Khi phiên giao dịch thường lệ ở New York kết thúc, token vẫn biến động mà không có giá cổ phiếu trực tiếp để neo theo.',l2t:'Pool có thể có ít tiền',l2:'Khi thanh khoản mỏng, ngay cả một lệnh mua bình thường cũng có thể đẩy giá đi.',l3t:'Mỗi pool có một mức giá',l3:'Các pool khác nhau trên Solana có thể hiện giá khác nhau trong cùng một phút. Bell Weather so sánh chúng.',fine:'Bell Weather mô tả điều kiện giá hiện tại. Đây không phải dự báo, không phải lời khuyên đầu tư, và bạn không thể mua gì ở đây. Điểm số và nhãn đến từ các quy tắc mở trong mã, không phải từ CoinGecko. Trạng thái thị trường theo giờ thường lệ ở New York cùng ngày nghỉ và giờ đóng sớm NYSE đã lên lịch 2026–2028; không gồm đóng cửa ngoài lịch. Token cổ phiếu không phải cổ phiếu thông thường — nhà phát hành, quyền của bạn và quy định nơi bạn sống có thể khác nhau.',open:'Thị trường Mỹ đang mở',closed:'Thị trường Mỹ đã đóng',updated:'Dữ liệu lấy lúc',loading:'Đang lấy các pool Solana…',error:'Chúng tôi chưa tải được dữ liệu. Hãy thử làm mới sau ít phút.',calm:'Hiện đang yên.',careful:'Hơi chao đảo — hãy đi chậm lại.',wait:'Tốt hơn là chờ.',score:'trên 7 điểm kiểm tra của Bell Weather',price:'Giá pool chính',refRwa:'so với giá token gộp của CoinGecko',refPool:'so với giá pool Solana trung bình, pool lớn tính nặng hơn',liquidity:'Tiền trong pool chính',agreement:'Chênh lệch giữa các pool',market:'Thị trường Mỹ',amount:'Nếu bạn mua…',pressure:'áp lực quy mô lên pool chính',pressureNote:'Ước tính thô dựa trên quy mô pool — không phải báo giá, cũng không phải mức trượt giá chính xác bạn sẽ nhận.',pools:'Giá ở các pool khác',watch:'Kiểm tra mỗi ngày',watching:'Trong danh sách hằng ngày ✓',mint:'Địa chỉ token Solana',volume:'khối lượng 24 giờ trên các pool được hiển thị',public:'Chế độ dữ liệu công khai',analyst:'Chế độ CoinGecko Analyst',docTitle:'Bell Weather — kiểm tra giá cổ phiếu mã hóa trước khi mua',attribution:'Dữ liệu từ CoinGecko API · Dữ liệu pool Solana onchain qua GeckoTerminal',stock:'CỔ PHIẾU',etf:'ETF',h24:'24 giờ',unavailable:'Chưa có dữ liệu',language:'Ngôn ngữ',stale:'dữ liệu tốt gần nhất',tokenRange:'Biên độ giá token gộp, 24 giờ',sparkline:'Giá token gộp CoinGecko, 7 ngày',chart30:'30 ngày qua, giá token gộp',range30:'Thấp–cao 30 ngày',rangeToday:'vị trí hôm nay trong biên độ đó',change30:'trong 30 ngày',venuesTitle:'Solana so với các nơi khác',venuesMedian:'giá ở giữa của {n} nơi đang hoạt động',vsMedian:'pool chính Solana so với giá ở giữa đó',venuesNote:'Giá CoinGecko từ nhiều chuỗi, đã loại nơi hỏng và cũ.',
reasons:{price_close:'Giá pool chính gần với giá tham chiếu.',price_watch:'Giá pool chính đang bắt đầu lệch khỏi giá tham chiếu.',price_far:'Giá pool chính ở xa giá tham chiếu.',liquidity_deep:'Pool chính đủ sâu cho các lệnh mua thông thường.',liquidity_ok:'Có thanh khoản, nhưng một lệnh lớn có thể làm giá biến động.',liquidity_thin:'Pool chính mỏng, nên giá dễ biến động.',pools_agree:'Các pool Solana nhìn chung đồng thuận về giá.',pools_mixed:'Các pool chưa hoàn toàn đồng thuận về giá.',pools_disagree:'Các pool Solana chênh nhau khá nhiều.',market_open:'Phiên giao dịch thường lệ của Mỹ đang mở, nên có giá trực tiếp để neo theo.',market_closed:'Phiên giao dịch thường lệ của Mỹ đã đóng, nên không có giá cổ phiếu trực tiếp để neo theo.'}}
};
const EXTRA={
en:{allAssets:'All assets',watchlistTab:'★ Watchlist',watchEmpty:'Nothing on your watchlist yet. Open an asset and add it.',watch:'☆ Add to watchlist',watching:'★ On watchlist — tap to remove',rulesTitle:'The 7 points, one by one',check_price_near:'Main pool within 1% of its reference',check_price_tight:'Within 0.35% — really close',check_liquidity_present:'At least $100k in the main pool',check_liquidity_deep_check:'At least $500k — deep',check_pools_close:'Solana pools within 2% of each other',check_pools_tight:'Within 0.75% — in agreement',check_market_open_check:'Regular US session open',bestPool:'Lowest pool price',cheaper:'{x} per token below the main pool',samePool:'The main pool is already the lowest shown',poolGap:'Cheapest-to-dearest pool gap: {x} per token',jupiter:'Open this token on Jupiter ↗',jupiterNote:'Jupiter may route through a different pool, so its price can differ from the cheapest pool above. Bell Weather shows no quote — check the price there before any swap.',afterHoursTitle:'After-hours gap',afterText:'{p} ({x} per token) versus the reference while the regular session is closed. That gap can vanish or widen at the open.',opensIn:'Opens in',closesIn:'Closes in',totalLiquidity:'all pools shown',turnover:'how busy the pools were: one day of trading compared with the money in them',poolsShown:'{n} pools shown · {e} with at least $1k · {i} found for this token',justNow:'data just fetched',minAgo:'data {n} min old',copyMint:'Copy token address',copied:'Copied ✓',amountLabel:'Amount in dollars',aggVsMedian:'Two different yardsticks: the reference is CoinGecko’s combined token price; this is simply the middle live place. Neither is the live stock price.',notQuote:'Not a live stock price, not advice, not a quote.',mainShare:'of shown liquidity is in the main pool',glance:'Your 30-second traffic light',glanceNote:'Before any swap: one light, seven checks, and the cheapest Solana pool.',seeChecks:'See the 7 checks ↓',ladderTitle:'The four prices, in order',ladderMain:'1 · Main price',ladderMainNote:'The biggest Solana pool. This is the price the light judges.',ladderRef:'2 · Reference price',ladderRefRwa:'CoinGecko’s combined token price from many places — not the live stock price.',ladderRefPool:'Average of the Solana pools, bigger pools counting more.',ladderMiddle:'3 · Middle price elsewhere',ladderMiddleNote:'The middle of {n} live places, so one wild price cannot move it.',ladderMiddleNone:'Not available in public data mode.',ladderLow:'4 · Cheapest Solana pool'},
id:{allAssets:'Semua aset',watchlistTab:'★ Pantauan',watchEmpty:'Belum ada di pantauan. Buka aset lalu tambahkan.',watch:'☆ Tambah ke pantauan',watching:'★ Di pantauan — ketuk untuk hapus',rulesTitle:'7 poinnya, satu per satu',check_price_near:'Pool utama dalam 1% dari pembanding',check_price_tight:'Dalam 0,35% — benar-benar dekat',check_liquidity_present:'Minimal $100 rb di pool utama',check_liquidity_deep_check:'Minimal $500 rb — dalam',check_pools_close:'Pool Solana dalam 2% satu sama lain',check_pools_tight:'Dalam 0,75% — sepakat',check_market_open_check:'Sesi reguler AS buka',bestPool:'Harga pool terendah',cheaper:'{x} per token di bawah pool utama',samePool:'Pool utama sudah yang terendah',poolGap:'Selisih pool termurah–termahal: {x} per token',jupiter:'Buka token ini di Jupiter ↗',jupiterNote:'Jupiter bisa lewat pool lain, jadi harganya bisa beda dari pool termurah di atas. Bell Weather tidak menampilkan quote — cek harga di sana sebelum swap.',afterHoursTitle:'Selisih di luar jam bursa',afterText:'{p} ({x} per token) dibanding pembanding saat sesi reguler tutup. Selisih itu bisa hilang atau melebar saat buka.',opensIn:'Buka dalam',closesIn:'Tutup dalam',totalLiquidity:'semua pool yang ditampilkan',turnover:'seberapa ramai pool-nya: perdagangan sehari dibanding uang di dalamnya',poolsShown:'{n} pool ditampilkan · {e} minimal $1 rb · {i} ditemukan untuk token ini',justNow:'data baru diambil',minAgo:'data berumur {n} menit',copyMint:'Salin alamat token',copied:'Tersalin ✓',amountLabel:'Jumlah dalam dolar',aggVsMedian:'Dua patokan berbeda: pembanding adalah harga token gabungan CoinGecko; yang ini sekadar tempat aktif di tengah. Keduanya bukan harga saham live.',notQuote:'Bukan harga saham live, bukan nasihat, bukan quote.',mainShare:'likuiditas yang ditampilkan ada di pool utama',glance:'Lampu lalu lintas 30 detikmu',glanceNote:'Sebelum swap: satu lampu, tujuh cek, dan pool Solana termurah.',seeChecks:'Lihat 7 ceknya ↓',ladderTitle:'Empat harga, berurutan',ladderMain:'1 · Harga utama',ladderMainNote:'Pool Solana terbesar. Harga inilah yang dinilai lampunya.',ladderRef:'2 · Harga pembanding',ladderRefRwa:'Harga token gabungan CoinGecko dari banyak tempat — bukan harga saham live.',ladderRefPool:'Rata-rata pool Solana, pool besar dihitung lebih berat.',ladderMiddle:'3 · Harga tengah di tempat lain',ladderMiddleNote:'Yang di tengah dari {n} tempat aktif, jadi satu harga liar tidak bisa menggesernya.',ladderMiddleNone:'Tidak tersedia di mode data publik.',ladderLow:'4 · Pool Solana termurah'},
es:{allAssets:'Todos',watchlistTab:'★ Favoritos',watchEmpty:'Aún no hay favoritos. Abre un activo y añádelo.',watch:'☆ Añadir a favoritos',watching:'★ En favoritos — toca para quitar',rulesTitle:'Los 7 puntos, uno a uno',check_price_near:'Pool principal a menos del 1 % de su referencia',check_price_tight:'A menos del 0,35 %: muy cerca',check_liquidity_present:'Al menos $100 mil en el pool principal',check_liquidity_deep_check:'Al menos $500 mil: profundo',check_pools_close:'Pools de Solana a menos del 2 % entre sí',check_pools_tight:'A menos del 0,75 %: de acuerdo',check_market_open_check:'Sesión regular de EE. UU. abierta',bestPool:'Precio de pool más bajo',cheaper:'{x} por token por debajo del pool principal',samePool:'El pool principal ya es el más bajo',poolGap:'Brecha entre el pool más barato y el más caro: {x} por token',jupiter:'Abrir este token en Jupiter ↗',jupiterNote:'Jupiter puede usar otro pool, así que su precio puede diferir del pool más barato de arriba. Bell Weather no muestra cotización: revisa el precio allí antes de cambiar.',afterHoursTitle:'Brecha fuera de horario',afterText:'{p} ({x} por token) frente a la referencia con la sesión regular cerrada. Esa brecha puede desaparecer o crecer al abrir.',opensIn:'Abre en',closesIn:'Cierra en',totalLiquidity:'todos los pools mostrados',turnover:'qué tan activos estuvieron los pools: un día de operaciones frente al dinero en ellos',poolsShown:'{n} pools mostrados · {e} con al menos $1 mil · {i} encontrados para este token',justNow:'datos recién obtenidos',minAgo:'datos de hace {n} min',copyMint:'Copiar dirección del token',copied:'Copiado ✓',amountLabel:'Cantidad en dólares',aggVsMedian:'Dos referencias distintas: la referencia es el precio combinado del token de CoinGecko; esta es simplemente el lugar activo del medio. Ninguna es el precio bursátil en vivo.',notQuote:'No es precio bursátil en vivo, ni consejo, ni cotización.',mainShare:'de la liquidez mostrada está en el pool principal',glance:'Tu semáforo de 30 segundos',glanceNote:'Antes de cualquier cambio: una luz, siete revisiones y el pool de Solana más barato.',seeChecks:'Ver las 7 revisiones ↓',ladderTitle:'Los cuatro precios, en orden',ladderMain:'1 · Precio principal',ladderMainNote:'El pool de Solana más grande. Es el precio que juzga el semáforo.',ladderRef:'2 · Precio de referencia',ladderRefRwa:'Precio combinado del token de CoinGecko desde muchos lugares: no es el precio bursátil en vivo.',ladderRefPool:'Promedio de los pools de Solana, con más peso para los grandes.',ladderMiddle:'3 · Precio del medio en otros lugares',ladderMiddleNote:'El del medio entre {n} lugares activos, así un precio extremo no lo mueve.',ladderMiddleNone:'No disponible en modo de datos públicos.',ladderLow:'4 · Pool de Solana más barato'},
pt:{allAssets:'Todos',watchlistTab:'★ Favoritos',watchEmpty:'Ainda sem favoritos. Abra um ativo e adicione.',watch:'☆ Adicionar aos favoritos',watching:'★ Nos favoritos — toque para remover',rulesTitle:'Os 7 pontos, um a um',check_price_near:'Pool principal a menos de 1% da referência',check_price_tight:'A menos de 0,35% — bem perto',check_liquidity_present:'Pelo menos $100 mil na pool principal',check_liquidity_deep_check:'Pelo menos $500 mil — profunda',check_pools_close:'Pools da Solana a menos de 2% entre si',check_pools_tight:'A menos de 0,75% — de acordo',check_market_open_check:'Sessão regular dos EUA aberta',bestPool:'Menor preço de pool',cheaper:'{x} por token abaixo da pool principal',samePool:'A pool principal já é a mais baixa',poolGap:'Diferença da pool mais barata à mais cara: {x} por token',jupiter:'Abrir este token no Jupiter ↗',jupiterNote:'O Jupiter pode usar outra pool, então o preço pode diferir da pool mais barata acima. O Bell Weather não mostra cotação — confira o preço lá antes de trocar.',afterHoursTitle:'Diferença fora do horário',afterText:'{p} ({x} por token) em relação à referência com a sessão regular fechada. Essa diferença pode sumir ou crescer na abertura.',opensIn:'Abre em',closesIn:'Fecha em',totalLiquidity:'todas as pools mostradas',turnover:'quão movimentadas estavam as pools: um dia de negociações comparado ao dinheiro nelas',poolsShown:'{n} pools mostradas · {e} com pelo menos $1 mil · {i} encontradas para este token',justNow:'dados recém-obtidos',minAgo:'dados de {n} min atrás',copyMint:'Copiar endereço do token',copied:'Copiado ✓',amountLabel:'Valor em dólares',aggVsMedian:'Duas réguas diferentes: a referência é o preço combinado do token da CoinGecko; esta é simplesmente o lugar ativo do meio. Nenhuma é o preço de bolsa ao vivo.',notQuote:'Não é preço de bolsa ao vivo, nem recomendação, nem cotação.',mainShare:'da liquidez mostrada está na pool principal',glance:'Seu semáforo de 30 segundos',glanceNote:'Antes de qualquer troca: uma luz, sete checagens e a pool mais barata da Solana.',seeChecks:'Ver as 7 checagens ↓',ladderTitle:'Os quatro preços, em ordem',ladderMain:'1 · Preço principal',ladderMainNote:'A maior pool da Solana. É o preço que o semáforo avalia.',ladderRef:'2 · Preço de referência',ladderRefRwa:'Preço combinado do token da CoinGecko de muitos lugares — não é o preço de bolsa ao vivo.',ladderRefPool:'Média das pools da Solana, com mais peso para as grandes.',ladderMiddle:'3 · Preço do meio em outros lugares',ladderMiddleNote:'O do meio entre {n} lugares ativos, então um preço extremo não o move.',ladderMiddleNone:'Indisponível no modo de dados públicos.',ladderLow:'4 · Pool mais barata da Solana'},
vi:{allAssets:'Tất cả',watchlistTab:'★ Theo dõi',watchEmpty:'Chưa có mục theo dõi. Mở một tài sản và thêm vào.',watch:'☆ Thêm vào theo dõi',watching:'★ Đang theo dõi — chạm để bỏ',rulesTitle:'7 điểm, từng điểm một',check_price_near:'Pool chính trong vòng 1% so với tham chiếu',check_price_tight:'Trong vòng 0,35% — rất gần',check_liquidity_present:'Ít nhất $100 nghìn trong pool chính',check_liquidity_deep_check:'Ít nhất $500 nghìn — sâu',check_pools_close:'Các pool Solana trong vòng 2% với nhau',check_pools_tight:'Trong vòng 0,75% — đồng thuận',check_market_open_check:'Phiên thường lệ của Mỹ đang mở',bestPool:'Giá pool thấp nhất',cheaper:'Thấp hơn pool chính {x} mỗi token',samePool:'Pool chính đã là thấp nhất',poolGap:'Chênh lệch pool rẻ nhất–đắt nhất: {x} mỗi token',jupiter:'Mở token này trên Jupiter ↗',jupiterNote:'Jupiter có thể đi qua pool khác, nên giá có thể khác pool rẻ nhất ở trên. Bell Weather không hiện báo giá — hãy kiểm tra giá ở đó trước khi hoán đổi.',afterHoursTitle:'Chênh lệch ngoài giờ',afterText:'{p} ({x} mỗi token) so với tham chiếu khi phiên thường lệ đã đóng. Chênh lệch đó có thể biến mất hoặc rộng ra khi mở cửa.',opensIn:'Mở sau',closesIn:'Đóng sau',totalLiquidity:'mọi pool được hiển thị',turnover:'pool bận đến đâu: một ngày giao dịch so với tiền trong đó',poolsShown:'{n} pool hiển thị · {e} có ít nhất $1 nghìn · {i} tìm thấy cho token này',justNow:'dữ liệu vừa lấy',minAgo:'dữ liệu cách đây {n} phút',copyMint:'Sao chép địa chỉ token',copied:'Đã sao chép ✓',amountLabel:'Số tiền đô la',aggVsMedian:'Hai thước đo khác nhau: tham chiếu là giá token gộp của CoinGecko; đây chỉ là nơi đang hoạt động ở giữa. Cả hai đều không phải giá cổ phiếu trực tiếp.',notQuote:'Không phải giá cổ phiếu trực tiếp, không phải lời khuyên, không phải báo giá.',mainShare:'thanh khoản hiển thị nằm trong pool chính',glance:'Đèn giao thông 30 giây của bạn',glanceNote:'Trước bất kỳ hoán đổi nào: một đèn, bảy kiểm tra và pool Solana rẻ nhất.',seeChecks:'Xem 7 kiểm tra ↓',ladderTitle:'Bốn mức giá, theo thứ tự',ladderMain:'1 · Giá chính',ladderMainNote:'Pool Solana lớn nhất. Đây là giá mà đèn đánh giá.',ladderRef:'2 · Giá tham chiếu',ladderRefRwa:'Giá token gộp của CoinGecko từ nhiều nơi — không phải giá cổ phiếu trực tiếp.',ladderRefPool:'Trung bình các pool Solana, pool lớn tính nặng hơn.',ladderMiddle:'3 · Giá ở giữa ở nơi khác',ladderMiddleNote:'Nơi ở giữa trong {n} nơi đang hoạt động, nên một giá bất thường không làm lệch được.',ladderMiddleNone:'Không có ở chế độ dữ liệu công khai.',ladderLow:'4 · Pool Solana rẻ nhất'}};
for(const k of Object.keys(EXTRA)) Object.assign(T[k],EXTRA[k]);
const MORE={
en:{customAmount:'Custom amount',amountError:'Please enter an amount between $10 and $100,000.',dataPowered:'Data powered by',onchainPowered:'On-chain data powered by',sourceCode:'GitHub — source code',refreshing:'Refreshing…',retry:'Try again',refreshFailed:'Refresh failed, so the last data loaded is still on screen.',staleNotice:'Some figures are the last good copy and are labelled stale. Nothing was invented to fill the gap.',chartHint:'Drag, hover, or use ← → keys',low30:'30-day low',today:'Today',high30:'30-day high',amountHint:'$10 to $100,000. The slider is logarithmic, so everyday amounts get more room.',approxTokens:'≈ {n} tokens at the main pool price',copyFailed:'Copy failed — select the address above',poolCol:'Pool',priceCol:'Price',liquidityCol:'Liquidity',volumeCol:'24h volume',mainBadge:'main',lowestBadge:'lowest',chart7:'Last 7 days, combined token price'},
id:{customAmount:'Nominal custom',amountError:'Masukkan nominal antara $10 dan $100.000 ya.',dataPowered:'Data dari',onchainPowered:'Data on-chain dari',sourceCode:'GitHub — kode sumber',refreshing:'Memperbarui…',retry:'Coba lagi',refreshFailed:'Gagal memperbarui, jadi data terakhir yang termuat tetap ditampilkan.',staleNotice:'Sebagian angka adalah salinan baik terakhir dan ditandai basi. Tidak ada yang dikarang untuk mengisi celah.',chartHint:'Geser, arahkan, atau pakai tombol ← →',low30:'Terendah 30 hari',today:'Hari ini',high30:'Tertinggi 30 hari',amountHint:'$10 sampai $100.000. Slider-nya logaritmik, jadi jumlah harian dapat ruang lebih besar.',approxTokens:'≈ {n} token pada harga pool utama',copyFailed:'Gagal menyalin — pilih alamat di atas',poolCol:'Pool',priceCol:'Harga',liquidityCol:'Likuiditas',volumeCol:'Volume 24 jam',mainBadge:'utama',lowestBadge:'terendah',chart7:'7 hari terakhir, harga token gabungan'},
es:{customAmount:'Cantidad personalizada',amountError:'Escribe una cantidad entre $10 y $100.000.',dataPowered:'Datos de',onchainPowered:'Datos on-chain de',sourceCode:'GitHub — código fuente',refreshing:'Actualizando…',retry:'Intentar de nuevo',refreshFailed:'La actualización falló, así que siguen en pantalla los últimos datos cargados.',staleNotice:'Algunas cifras son la última copia válida y están marcadas como antiguas. No se inventó nada.',chartHint:'Arrastra, pasa el cursor o usa ← →',low30:'Mínimo de 30 días',today:'Hoy',high30:'Máximo de 30 días',amountHint:'De $10 a $100.000. El control es logarítmico, así los montos diarios tienen más espacio.',approxTokens:'≈ {n} tokens al precio del pool principal',copyFailed:'No se pudo copiar: selecciona la dirección de arriba',poolCol:'Pool',priceCol:'Precio',liquidityCol:'Liquidez',volumeCol:'Volumen 24 h',mainBadge:'principal',lowestBadge:'más bajo',chart7:'Últimos 7 días, precio combinado del token'},
pt:{customAmount:'Valor personalizado',amountError:'Digite um valor entre $10 e $100.000.',dataPowered:'Dados de',onchainPowered:'Dados on-chain de',sourceCode:'GitHub — código-fonte',refreshing:'Atualizando…',retry:'Tentar de novo',refreshFailed:'A atualização falhou, então os últimos dados carregados continuam na tela.',staleNotice:'Alguns números são a última cópia válida e estão marcados como antigos. Nada foi inventado.',chartHint:'Arraste, passe o cursor ou use ← →',low30:'Mínima de 30 dias',today:'Hoje',high30:'Máxima de 30 dias',amountHint:'De $10 a $100.000. O controle é logarítmico, então valores do dia a dia têm mais espaço.',approxTokens:'≈ {n} tokens ao preço da pool principal',copyFailed:'Não foi possível copiar — selecione o endereço acima',poolCol:'Pool',priceCol:'Preço',liquidityCol:'Liquidez',volumeCol:'Volume 24 h',mainBadge:'principal',lowestBadge:'menor',chart7:'Últimos 7 dias, preço combinado do token'},
vi:{customAmount:'Số tiền tùy chỉnh',amountError:'Hãy nhập số tiền từ $10 đến $100.000.',dataPowered:'Dữ liệu từ',onchainPowered:'Dữ liệu on-chain từ',sourceCode:'GitHub — mã nguồn',refreshing:'Đang làm mới…',retry:'Thử lại',refreshFailed:'Làm mới thất bại, nên dữ liệu tải gần nhất vẫn ở trên màn hình.',staleNotice:'Một số số liệu là bản tốt gần nhất và được ghi là cũ. Không có gì bị bịa ra.',chartHint:'Kéo, di chuột hoặc dùng phím ← →',low30:'Thấp nhất 30 ngày',today:'Hôm nay',high30:'Cao nhất 30 ngày',amountHint:'$10 đến $100.000. Thanh trượt theo logarit, nên số tiền hằng ngày có nhiều chỗ hơn.',approxTokens:'≈ {n} token theo giá pool chính',copyFailed:'Sao chép thất bại — hãy chọn địa chỉ ở trên',poolCol:'Pool',priceCol:'Giá',liquidityCol:'Thanh khoản',volumeCol:'Khối lượng 24 giờ',mainBadge:'chính',lowestBadge:'thấp nhất',chart7:'7 ngày qua, giá token gộp'}};
for(const k of Object.keys(MORE)) Object.assign(T[k],MORE[k]);

const PASS2={
en:{days7:'7D',days30:'30D',chartRange:'Chart range',change7:'in 7 days',vsMain:'vs main',showAllPools:'Show all {n} pools',showFewerPools:'Show top 5 only',onePool:'Only one eligible Solana pool is shown, so there is no pool-to-pool comparison.',noPools:'No eligible Solana pool data is available for this asset right now. Try refreshing in a moment.',impactLow:'Low size pressure',impactModerate:'Moderate size pressure',impactHigh:'High size pressure',closedCeiling:'US market closed: 6/7 is the highest possible score right now.'},
id:{days7:'7H',days30:'30H',chartRange:'Rentang chart',change7:'dalam 7 hari',vsMain:'vs utama',showAllPools:'Tampilkan semua {n} pool',showFewerPools:'Tampilkan 5 teratas saja',onePool:'Hanya satu pool Solana yang memenuhi syarat, jadi tidak ada perbandingan antar-pool.',noPools:'Data pool Solana yang memenuhi syarat belum tersedia untuk aset ini. Coba perbarui lagi nanti.',impactLow:'Tekanan ukuran rendah',impactModerate:'Tekanan ukuran sedang',impactHigh:'Tekanan ukuran tinggi',closedCeiling:'Bursa AS tutup: 6/7 adalah skor tertinggi yang mungkin sekarang.'},
es:{days7:'7D',days30:'30D',chartRange:'Rango del gráfico',change7:'en 7 días',vsMain:'vs. principal',showAllPools:'Mostrar los {n} pools',showFewerPools:'Mostrar solo los 5 primeros',onePool:'Solo hay un pool de Solana elegible, así que no hay comparación entre pools.',noPools:'Ahora no hay datos de pools de Solana elegibles para este activo. Intenta actualizar en un momento.',impactLow:'Presión de tamaño baja',impactModerate:'Presión de tamaño moderada',impactHigh:'Presión de tamaño alta',closedCeiling:'Mercado de EE. UU. cerrado: 6/7 es la puntuación máxima posible ahora.'},
pt:{days7:'7D',days30:'30D',chartRange:'Período do gráfico',change7:'em 7 dias',vsMain:'vs. principal',showAllPools:'Mostrar todas as {n} pools',showFewerPools:'Mostrar só as 5 primeiras',onePool:'Só há uma pool da Solana elegível, então não há comparação entre pools.',noPools:'Não há dados de pools da Solana elegíveis para este ativo agora. Tente atualizar daqui a pouco.',impactLow:'Pressão de tamanho baixa',impactModerate:'Pressão de tamanho moderada',impactHigh:'Pressão de tamanho alta',closedCeiling:'Mercado dos EUA fechado: 6/7 é a maior nota possível agora.'},
vi:{days7:'7N',days30:'30N',chartRange:'Khoảng biểu đồ',change7:'trong 7 ngày',vsMain:'so với pool chính',showAllPools:'Hiện tất cả {n} pool',showFewerPools:'Chỉ hiện 5 pool đầu',onePool:'Chỉ có một pool Solana đủ điều kiện, nên không thể so sánh giữa các pool.',noPools:'Hiện chưa có dữ liệu pool Solana đủ điều kiện cho tài sản này. Hãy thử làm mới sau ít phút.',impactLow:'Áp lực quy mô thấp',impactModerate:'Áp lực quy mô vừa',impactHigh:'Áp lực quy mô cao',closedCeiling:'Thị trường Mỹ đã đóng: 6/7 là điểm cao nhất có thể lúc này.'}};
for(const k of Object.keys(PASS2)) Object.assign(T[k],PASS2[k]);

const PASS3={
en:{amountError:'Enter a positive amount. Very large amounts are fine, up to what can be calculated safely.',amountHint:'Custom amount has no $100,000 cap. The slider is just a quick $10–$100,000 control.',sliderAbove:'Above the slider range — your custom amount is kept exactly as entered.',sliderBelow:'Below the slider range — your custom amount is kept exactly as entered.',poolTooSmall:'This is larger than the money available on the token side of the main pool. It could not be filled there at anything like the price shown; the token figure is only paper math, not a quote.'},
id:{amountError:'Masukkan nominal positif. Nominal sangat besar boleh, sampai batas yang masih aman dihitung.',amountHint:'Nominal custom tidak mentok $100.000. Slider cuma alat cepat $10–$100.000.',sliderAbove:'Di atas rentang slider — nominal custom tetap seperti yang kamu masukkan.',sliderBelow:'Di bawah rentang slider — nominal custom tetap seperti yang kamu masukkan.',poolTooSmall:'Ini lebih besar dari uang di sisi token pool utama. Order sebesar ini tidak bisa terisi di sana mendekati harga yang ditampilkan; angka tokennya cuma hitungan di atas kertas, bukan quote.'},
es:{amountError:'Escribe una cantidad positiva. Las cantidades muy grandes valen, hasta lo que se puede calcular con seguridad.',amountHint:'La cantidad personalizada no tiene tope de $100.000. El control es solo un atajo de $10–$100.000.',sliderAbove:'Por encima del control: tu cantidad se mantiene tal como la escribiste.',sliderBelow:'Por debajo del control: tu cantidad se mantiene tal como la escribiste.',poolTooSmall:'Esto supera el dinero del lado del token en el pool principal. No podría ejecutarse allí cerca del precio mostrado; los tokens son solo matemática en papel, no una cotización.'},
pt:{amountError:'Digite um valor positivo. Valores muito grandes valem, até o que dá para calcular com segurança.',amountHint:'O valor personalizado não tem teto de $100.000. O controle é só um atalho de $10–$100.000.',sliderAbove:'Acima do controle — seu valor fica exatamente como digitado.',sliderBelow:'Abaixo do controle — seu valor fica exatamente como digitado.',poolTooSmall:'Isso é maior que o dinheiro do lado do token na pool principal. Não seria executado lá perto do preço mostrado; os tokens são só conta no papel, não uma cotação.'},
vi:{amountError:'Hãy nhập số tiền dương. Số tiền rất lớn vẫn được, tới mức còn tính an toàn.',amountHint:'Số tiền tùy chỉnh không bị chặn ở $100.000. Thanh trượt chỉ là lối tắt $10–$100.000.',sliderAbove:'Trên khoảng thanh trượt — số tiền của bạn được giữ nguyên.',sliderBelow:'Dưới khoảng thanh trượt — số tiền của bạn được giữ nguyên.',poolTooSmall:'Số này lớn hơn tiền ở phía token của pool chính. Lệnh như vậy không thể khớp ở đó gần giá hiển thị; số token chỉ là phép tính trên giấy, không phải báo giá.'}};
for(const k of Object.keys(PASS3)) Object.assign(T[k],PASS3[k]);

const PASS4={
en:{mint:'Official Solana token address',copyMint:'Copy token address',mintNote:'Use it to check this exact token on Jupiter or a Solana explorer. It is the token address, not a wallet.'},
id:{mint:'Alamat token Solana resmi',copyMint:'Salin alamat token',mintNote:'Buat cek token yang persis ini di Jupiter atau explorer Solana. Ini alamat token, bukan wallet.'},
es:{mint:'Dirección oficial del token en Solana',copyMint:'Copiar dirección del token',mintNote:'Sirve para comprobar este token exacto en Jupiter o un explorador de Solana. Es la dirección del token, no una cartera.'},
pt:{mint:'Endereço oficial do token na Solana',copyMint:'Copiar endereço do token',mintNote:'Use para conferir este token exato no Jupiter ou num explorador da Solana. É o endereço do token, não uma carteira.'},
vi:{mint:'Địa chỉ token Solana chính thức',copyMint:'Sao chép địa chỉ token',mintNote:'Dùng để kiểm tra đúng token này trên Jupiter hoặc trình khám phá Solana. Đây là địa chỉ token, không phải ví.'}};
for(const k of Object.keys(PASS4)) Object.assign(T[k],PASS4[k]);

const PASS5={en:{viewPool:'View this pool on GeckoTerminal'},id:{viewPool:'Lihat pool ini di GeckoTerminal'},es:{viewPool:'Ver este pool en GeckoTerminal'},pt:{viewPool:'Ver esta pool no GeckoTerminal'},vi:{viewPool:'Xem pool này trên GeckoTerminal'}};
for(const k of Object.keys(PASS5)) Object.assign(T[k],PASS5[k]);

const PASS6={
en:{stocksTab:'Stocks',etfsTab:'ETFs',searchAssets:'Search name or ticker',noResults:'No asset matches that search.',assetCol:'Asset',lightCol:'Light',gapCol:'Pool gap',sortBy:'Sort by',range24h:'24H',range7d:'7D',range30d:'30D',range90d:'90D',range1y:'1Y',rangeAll:'All',chartTitle:'Combined token price',inRange:'in this range',rangeLow:'Range low',rangeHigh:'Range high',chartLoading:'Loading this range…',chartError:'That range could not be loaded. The 30-day chart is still here.',historySince:'CoinGecko history for this asset starts {d}, so this is everything available — nothing was stretched to fill the range.',poolsCount:'Solana pools',referenceGap:'vs reference'},
id:{stocksTab:'Saham',etfsTab:'ETF',searchAssets:'Cari nama atau ticker',noResults:'Tidak ada aset yang cocok.',assetCol:'Aset',lightCol:'Lampu',gapCol:'Selisih pool',sortBy:'Urutkan',range24h:'24J',range7d:'7H',range30d:'30H',range90d:'90H',range1y:'1T',rangeAll:'Semua',chartTitle:'Harga token gabungan',inRange:'di rentang ini',rangeLow:'Terendah rentang',rangeHigh:'Tertinggi rentang',chartLoading:'Memuat rentang ini…',chartError:'Rentang itu belum bisa dimuat. Chart 30 hari tetap ditampilkan.',historySince:'Riwayat CoinGecko aset ini mulai {d}, jadi inilah semua yang tersedia — tidak ada yang diregangkan untuk mengisi rentang.',poolsCount:'Pool Solana',referenceGap:'vs pembanding'},
es:{stocksTab:'Acciones',etfsTab:'ETF',searchAssets:'Buscar nombre o ticker',noResults:'Ningún activo coincide.',assetCol:'Activo',lightCol:'Luz',gapCol:'Brecha de pools',sortBy:'Ordenar por',range24h:'24H',range7d:'7D',range30d:'30D',range90d:'90D',range1y:'1A',rangeAll:'Todo',chartTitle:'Precio combinado del token',inRange:'en este rango',rangeLow:'Mínimo del rango',rangeHigh:'Máximo del rango',chartLoading:'Cargando este rango…',chartError:'No se pudo cargar ese rango. El gráfico de 30 días sigue aquí.',historySince:'El historial de CoinGecko para este activo empieza el {d}: esto es todo lo disponible, sin estirar nada.',poolsCount:'Pools de Solana',referenceGap:'vs. referencia'},
pt:{stocksTab:'Ações',etfsTab:'ETFs',searchAssets:'Buscar nome ou ticker',noResults:'Nenhum ativo corresponde.',assetCol:'Ativo',lightCol:'Luz',gapCol:'Diferença das pools',sortBy:'Ordenar por',range24h:'24H',range7d:'7D',range30d:'30D',range90d:'90D',range1y:'1A',rangeAll:'Tudo',chartTitle:'Preço combinado do token',inRange:'neste período',rangeLow:'Mínima do período',rangeHigh:'Máxima do período',chartLoading:'Carregando este período…',chartError:'Não foi possível carregar esse período. O gráfico de 30 dias continua aqui.',historySince:'O histórico da CoinGecko deste ativo começa em {d}: é tudo o que existe, sem esticar nada.',poolsCount:'Pools da Solana',referenceGap:'vs. referência'},
vi:{stocksTab:'Cổ phiếu',etfsTab:'ETF',searchAssets:'Tìm tên hoặc mã',noResults:'Không có tài sản nào khớp.',assetCol:'Tài sản',lightCol:'Đèn',gapCol:'Chênh lệch pool',sortBy:'Sắp xếp theo',range24h:'24G',range7d:'7N',range30d:'30N',range90d:'90N',range1y:'1 năm',rangeAll:'Tất cả',chartTitle:'Giá token gộp',inRange:'trong khoảng này',rangeLow:'Thấp nhất khoảng',rangeHigh:'Cao nhất khoảng',chartLoading:'Đang tải khoảng này…',chartError:'Không tải được khoảng đó. Biểu đồ 30 ngày vẫn ở đây.',historySince:'Lịch sử CoinGecko của tài sản này bắt đầu từ {d}: đây là toàn bộ dữ liệu có sẵn, không có gì bị kéo giãn.',poolsCount:'Pool Solana',referenceGap:'so với tham chiếu'}};
for(const k of Object.keys(PASS6)) Object.assign(T[k],PASS6[k]);
const LANGUAGES=[['en','English','EN','us'],['id','Bahasa Indonesia','ID','id'],['es','Español','ES','es'],['pt','Português','PT','br'],['vi','Tiếng Việt','VI','vn']];
const CURRENCIES=[['USD','us'],['IDR','id'],['EUR','eu'],['GBP','gb'],['JPY','jp'],['BRL','br'],['VND','vn'],['SOL',null],['USDC',null]];
const curIcon=c=>flagImg(CURRENCIES.find(x=>x[0]===c)?.[1])||`<span class="cur-chip" aria-hidden="true">${c==='SOL'?'◎':c==='USDC'?'$':c.slice(0,1)}</span>`;
const flagImg=f=>f?`<img class="flag" src="/flags/${f}.svg" alt="" width="22" height="15" decoding="async">`:'';
const PASS8={
en:{currency:'Currency',share:'Copy link to this asset',linkCopied:'Link copied ✓',spark7:'7 days',fxNote:'Rates by CoinGecko',swapUnits:'Swap currency and token amounts',check_liquidity_present:'At least {x} in the main pool',check_liquidity_deep_check:'At least {x} — deep',poolsShown:'{n} pools shown · {e} with at least {x} · {i} found for this token',amountHint:'Custom amount has no {b} cap. The slider is just a quick {a}–{b} control.'},
id:{currency:'Mata uang',share:'Salin link aset ini',linkCopied:'Link disalin ✓',spark7:'7 hari',fxNote:'Kurs dari CoinGecko',swapUnits:'Tukar nominal mata uang dan token',check_liquidity_present:'Minimal {x} di pool utama',check_liquidity_deep_check:'Minimal {x} — dalam',poolsShown:'{n} pool ditampilkan · {e} minimal {x} · {i} ditemukan untuk token ini',amountHint:'Nominal custom tidak mentok {b}. Slider cuma alat cepat {a}–{b}.'},
es:{currency:'Moneda',share:'Copiar enlace de este activo',linkCopied:'Enlace copiado ✓',spark7:'7 días',fxNote:'Tipos de cambio de CoinGecko',swapUnits:'Intercambiar moneda y tokens',check_liquidity_present:'Al menos {x} en el pool principal',check_liquidity_deep_check:'Al menos {x}: profundo',poolsShown:'{n} pools mostrados · {e} con al menos {x} · {i} encontrados para este token',amountHint:'La cantidad personalizada no tiene tope de {b}. El control es solo un atajo de {a}–{b}.'},
pt:{currency:'Moeda',share:'Copiar link deste ativo',linkCopied:'Link copiado ✓',spark7:'7 dias',fxNote:'Câmbio da CoinGecko',swapUnits:'Trocar moeda e tokens',check_liquidity_present:'Pelo menos {x} na pool principal',check_liquidity_deep_check:'Pelo menos {x} — profunda',poolsShown:'{n} pools mostradas · {e} com pelo menos {x} · {i} encontradas para este token',amountHint:'O valor personalizado não tem teto de {b}. O controle é só um atalho de {a}–{b}.'},
vi:{currency:'Tiền tệ',share:'Sao chép liên kết tài sản này',linkCopied:'Đã sao chép liên kết ✓',spark7:'7 ngày',fxNote:'Tỷ giá từ CoinGecko',swapUnits:'Đổi tiền tệ và token',check_liquidity_present:'Ít nhất {x} trong pool chính',check_liquidity_deep_check:'Ít nhất {x} — sâu',poolsShown:'{n} pool hiển thị · {e} có ít nhất {x} · {i} tìm thấy cho token này',amountHint:'Số tiền tùy chỉnh không bị chặn ở {b}. Thanh trượt chỉ là lối tắt {a}–{b}.'}};
for(const k of Object.keys(PASS8)) Object.assign(T[k],PASS8[k]);
const CHART_RANGES=['30m','1h','6h','24h','7d','30d','90d','1y','all'];
const LOCAL_LOGOS=new Set(['tsla','aapl','nvda','googl','amzn','mstr','spy','qqq','msft','meta','crcl','coin','gld','slv']);

const PASS7={
en:{youPay:'You pay (estimate)',youGet:'You get (estimate)',swapUnits:'Swap USD and token amounts',mintSource:'xStocks Solana mint used for the CoinGecko pool data above. Check the full address before any swap — same-name tokens exist.',viewExplorer:'Solana explorer ↗',viewJupiter:'Jupiter ↗'},
id:{youPay:'Kamu bayar (estimasi)',youGet:'Kamu dapat (estimasi)',swapUnits:'Tukar nominal USD dan token',mintSource:'Mint Solana xStocks yang dipakai untuk data pool CoinGecko di atas. Cek alamat lengkapnya sebelum swap — token bernama sama itu ada.',viewExplorer:'Explorer Solana ↗',viewJupiter:'Jupiter ↗'},
es:{youPay:'Pagas (estimación)',youGet:'Recibes (estimación)',swapUnits:'Intercambiar USD y tokens',mintSource:'Mint de xStocks en Solana usado para los datos de pools de CoinGecko. Revisa la dirección completa antes de cambiar: existen tokens con el mismo nombre.',viewExplorer:'Explorador de Solana ↗',viewJupiter:'Jupiter ↗'},
pt:{youPay:'Você paga (estimativa)',youGet:'Você recebe (estimativa)',swapUnits:'Trocar USD e tokens',mintSource:'Mint xStocks na Solana usado nos dados de pools da CoinGecko. Confira o endereço completo antes de trocar — existem tokens com o mesmo nome.',viewExplorer:'Explorador da Solana ↗',viewJupiter:'Jupiter ↗'},
vi:{youPay:'Bạn trả (ước tính)',youGet:'Bạn nhận (ước tính)',swapUnits:'Đổi USD và token',mintSource:'Mint xStocks trên Solana dùng cho dữ liệu pool CoinGecko ở trên. Hãy kiểm tra toàn bộ địa chỉ trước khi hoán đổi — token trùng tên có tồn tại.',viewExplorer:'Trình khám phá Solana ↗',viewJupiter:'Jupiter ↗'}};
for(const k of Object.keys(PASS7)) Object.assign(T[k],PASS7[k]);

const PASS9={
en:{jupiterNote:'Jupiter may split the order across several pools or route elsewhere, so its price can differ from any single pool above. Bell Weather shows no quote — check the price there before any swap.',actual:'now'},
id:{jupiterNote:'Jupiter bisa membagi order ke beberapa pool atau lewat jalur lain, jadi harganya bisa beda dari pool mana pun di atas. Bell Weather tidak menampilkan quote — cek harga di sana sebelum swap.',actual:'sekarang'},
es:{jupiterNote:'Jupiter puede dividir la orden entre varios pools o usar otra ruta, así que su precio puede diferir de cualquier pool de arriba. Bell Weather no muestra cotización: revisa el precio allí antes de cambiar.',actual:'ahora'},
pt:{jupiterNote:'O Jupiter pode dividir a ordem entre várias pools ou usar outra rota, então o preço pode diferir de qualquer pool acima. O Bell Weather não mostra cotação — confira o preço lá antes de trocar.',actual:'agora'},
vi:{jupiterNote:'Jupiter có thể chia lệnh qua nhiều pool hoặc đi tuyến khác, nên giá có thể khác bất kỳ pool nào ở trên. Bell Weather không hiện báo giá — hãy kiểm tra giá ở đó trước khi hoán đổi.',actual:'hiện tại'}};
for(const k of Object.keys(PASS9)) Object.assign(T[k],PASS9[k]);
const PASS10={
en:{breadth:'Right now across {n} tokens',calmN:'calm',carefulN:'choppy',waitN:'better to wait',autoNote:'Refreshes itself every 2 minutes while this tab is open.'},
id:{breadth:'Saat ini di {n} token',calmN:'tenang',carefulN:'bergejolak',waitN:'lebih baik tunggu',autoNote:'Memperbarui sendiri tiap 2 menit selama tab ini terbuka.'},
es:{breadth:'Ahora mismo en {n} tokens',calmN:'en calma',carefulN:'agitados',waitN:'mejor esperar',autoNote:'Se actualiza solo cada 2 minutos mientras esta pestaña está abierta.'},
pt:{breadth:'Agora em {n} tokens',calmN:'calmos',carefulN:'agitados',waitN:'melhor esperar',autoNote:'Atualiza sozinho a cada 2 minutos enquanto esta aba está aberta.'},
vi:{breadth:'Hiện tại trên {n} token',calmN:'yên ổn',carefulN:'biến động',waitN:'nên chờ',autoNote:'Tự làm mới mỗi 2 phút khi tab này đang mở.'}};
for(const k of Object.keys(PASS10)) Object.assign(T[k],PASS10[k]);

const PASS11={
en:{sessionBrief:'Today’s session briefing',sessionWindow:'Regular US session 09:30–{close} ET',nyNow:'New York {time}',sinceTitle:'Since your last check',sinceFirst:'First check saved. Come back in at least 4 hours and this card will show what changed.',sinceSoon:'Your saved check is under 4 hours old, so the baseline is being kept instead of calling small moves a daily change.',sinceMeta:'{ago} ago · {time}',defaultDaily:'No watchlist yet — showing TSLA, NVDA and SPY.',dailyLocal:'Saved only in this browser.',pinnedTitle:'Pinned until Calm',pinCalm:'◉ Pin until Calm',unpinCalm:'◉ Pinned — tap to remove',pinnedEmpty:'Pin an asset below and it will stay here until its light turns Calm.',pinNotPush:'A local reminder only — no push notifications. Open Bell Weather again to check.',pinReached:'Calm now ✓',pinWaiting:'Still {light}',lightCalm:'Calm',lightCareful:'Choppy',lightWait:'Wait'},
id:{sessionBrief:'Briefing sesi hari ini',sessionWindow:'Sesi reguler AS 09:30–{close} ET',nyNow:'New York {time}',sinceTitle:'Sejak cek terakhirmu',sinceFirst:'Cek pertama tersimpan. Balik lagi minimal 4 jam lagi dan kartu ini menunjukkan yang berubah.',sinceSoon:'Cek tersimpanmu belum 4 jam, jadi patokannya dipertahankan dan gerakan kecil tidak disebut perubahan harian.',sinceMeta:'{ago} lalu · {time}',defaultDaily:'Belum ada pantauan — menampilkan TSLA, NVDA, dan SPY.',dailyLocal:'Tersimpan hanya di browser ini.',pinnedTitle:'Dipin sampai Tenang',pinCalm:'◉ Pin sampai Tenang',unpinCalm:'◉ Dipin — ketuk untuk lepas',pinnedEmpty:'Pin aset di bawah dan aset itu tetap di sini sampai lampunya Tenang.',pinNotPush:'Pengingat lokal saja — bukan notifikasi push. Buka Bell Weather lagi untuk mengecek.',pinReached:'Tenang sekarang ✓',pinWaiting:'Masih {light}',lightCalm:'Tenang',lightCareful:'Bergejolak',lightWait:'Tunggu'},
es:{sessionBrief:'Resumen de la sesión de hoy',sessionWindow:'Sesión regular de EE. UU. 09:30–{close} ET',nyNow:'Nueva York {time}',sinceTitle:'Desde tu última visita',sinceFirst:'Primera visita guardada. Vuelve dentro de al menos 4 horas y esta tarjeta mostrará qué cambió.',sinceSoon:'Tu visita guardada tiene menos de 4 horas, así que se conserva la referencia en vez de llamar cambio diario a movimientos pequeños.',sinceMeta:'hace {ago} · {time}',defaultDaily:'Aún no hay favoritos: se muestran TSLA, NVDA y SPY.',dailyLocal:'Guardado solo en este navegador.',pinnedTitle:'Fijados hasta Calma',pinCalm:'◉ Fijar hasta Calma',unpinCalm:'◉ Fijado — toca para quitar',pinnedEmpty:'Fija un activo abajo y se quedará aquí hasta que su luz sea Calma.',pinNotPush:'Solo un recordatorio local, sin notificaciones push. Abre Bell Weather otra vez para comprobarlo.',pinReached:'Calma ahora ✓',pinWaiting:'Sigue en {light}',lightCalm:'Calma',lightCareful:'Agitado',lightWait:'Esperar'},
pt:{sessionBrief:'Resumo da sessão de hoje',sessionWindow:'Sessão regular dos EUA 09:30–{close} ET',nyNow:'Nova York {time}',sinceTitle:'Desde a sua última visita',sinceFirst:'Primeira visita salva. Volte em pelo menos 4 horas e este cartão mostrará o que mudou.',sinceSoon:'A sua visita salva tem menos de 4 horas, por isso a referência é mantida em vez de chamar pequenos movimentos de mudança diária.',sinceMeta:'há {ago} · {time}',defaultDaily:'Ainda sem favoritos — mostrando TSLA, NVDA e SPY.',dailyLocal:'Salvo apenas neste navegador.',pinnedTitle:'Fixados até Calmo',pinCalm:'◉ Fixar até Calmo',unpinCalm:'◉ Fixado — toque para remover',pinnedEmpty:'Fixe um ativo abaixo e ele fica aqui até a luz ficar Calmo.',pinNotPush:'Apenas um lembrete local — sem notificações push. Abra o Bell Weather de novo para conferir.',pinReached:'Calmo agora ✓',pinWaiting:'Ainda {light}',lightCalm:'Calmo',lightCareful:'Agitado',lightWait:'Esperar'},
vi:{sessionBrief:'Tóm tắt phiên hôm nay',sessionWindow:'Phiên Mỹ thường 09:30–{close} ET',nyNow:'New York {time}',sinceTitle:'Từ lần kiểm tra trước',sinceFirst:'Đã lưu lần kiểm tra đầu tiên. Quay lại sau ít nhất 4 giờ để thẻ này cho thấy điều gì đã đổi.',sinceSoon:'Lần kiểm tra đã lưu chưa đủ 4 giờ, nên mốc cũ được giữ thay vì gọi biến động nhỏ là thay đổi hằng ngày.',sinceMeta:'{ago} trước · {time}',defaultDaily:'Chưa có danh sách theo dõi — đang hiện TSLA, NVDA và SPY.',dailyLocal:'Chỉ lưu trong trình duyệt này.',pinnedTitle:'Ghim đến khi Yên ổn',pinCalm:'◉ Ghim đến khi Yên ổn',unpinCalm:'◉ Đã ghim — chạm để bỏ',pinnedEmpty:'Ghim một tài sản bên dưới và nó sẽ ở đây đến khi đèn chuyển Yên ổn.',pinNotPush:'Chỉ là nhắc cục bộ — không có thông báo đẩy. Hãy mở lại Bell Weather để kiểm tra.',pinReached:'Yên ổn lúc này ✓',pinWaiting:'Vẫn {light}',lightCalm:'Yên ổn',lightCareful:'Biến động',lightWait:'Chờ'}};
for(const k of Object.keys(PASS11)) Object.assign(T[k],PASS11[k]);
const PASS12={en:{dailyTracking:'Tracking'},id:{dailyTracking:'Dipantau'},es:{dailyTracking:'Siguiendo'},pt:{dailyTracking:'Acompanhando'},vi:{dailyTracking:'Đang theo dõi'}};
for(const k of Object.keys(PASS12)) Object.assign(T[k],PASS12[k]);

const PASS13={
en:{walletTitle:'Check a wallet, read-only',walletNote:'Paste a public Solana address. No connect, no signature, nothing stored — we only read which of these 14 tokens it holds.',walletPlaceholder:'Public Solana address',walletCheck:'Check holdings',walletChecking:'Reading Solana…',walletBad:'That is not a valid Solana public address.',walletError:'Solana RPC is unavailable right now. Try again.',walletNone:'None of these 14 tokens in that wallet.',walletClear:'Clear',owned:'held',paperValue:'paper value',exitRough:'rough one-pool exit',exitNote:'Exit is a constant-product estimate for the main pool alone, before fees — not a quote. Jupiter may split routes and do better.',shareResult:'Share result',resultCopied:'Result copied ✓',shareText:'{token} on Bell Weather: {light} {points}/7 · main pool {price} · {market}. Not a forecast:'},
id:{walletTitle:'Cek wallet, read-only',walletNote:'Tempel alamat publik Solana. Tanpa connect, tanpa tanda tangan, tidak disimpan — kami hanya membaca token mana dari 14 ini yang dimiliki.',walletPlaceholder:'Alamat publik Solana',walletCheck:'Cek kepemilikan',walletChecking:'Membaca Solana…',walletBad:'Itu bukan alamat publik Solana yang valid.',walletError:'RPC Solana sedang tidak tersedia. Coba lagi.',walletNone:'Tidak ada satu pun dari 14 token ini di wallet itu.',walletClear:'Bersihkan',owned:'dimiliki',paperValue:'nilai kertas',exitRough:'perkiraan keluar satu pool',exitNote:'Keluar adalah perkiraan constant-product untuk pool utama saja, sebelum biaya — bukan kutipan. Jupiter bisa memecah rute dan lebih baik.',shareResult:'Bagikan hasil',resultCopied:'Hasil tersalin ✓',shareText:'{token} di Bell Weather: {light} {points}/7 · pool utama {price} · {market}. Bukan ramalan:'},
es:{walletTitle:'Revisa una wallet, solo lectura',walletNote:'Pega una dirección pública de Solana. Sin conectar, sin firma, nada guardado: solo leemos cuáles de estos 14 tokens tiene.',walletPlaceholder:'Dirección pública de Solana',walletCheck:'Revisar tenencias',walletChecking:'Leyendo Solana…',walletBad:'Esa no es una dirección pública válida de Solana.',walletError:'El RPC de Solana no está disponible ahora. Inténtalo otra vez.',walletNone:'Ninguno de estos 14 tokens en esa wallet.',walletClear:'Limpiar',owned:'en wallet',paperValue:'valor en papel',exitRough:'salida aprox. de un pool',exitNote:'La salida es una estimación de producto constante solo para el pool principal, antes de comisiones; no es una cotización. Jupiter puede dividir rutas y mejorarla.',shareResult:'Compartir resultado',resultCopied:'Resultado copiado ✓',shareText:'{token} en Bell Weather: {light} {points}/7 · pool principal {price} · {market}. No es un pronóstico:'},
pt:{walletTitle:'Verifique uma wallet, só leitura',walletNote:'Cole um endereço público da Solana. Sem conectar, sem assinatura, nada salvo — só lemos quais destes 14 tokens ela tem.',walletPlaceholder:'Endereço público da Solana',walletCheck:'Verificar saldos',walletChecking:'Lendo a Solana…',walletBad:'Esse não é um endereço público válido da Solana.',walletError:'O RPC da Solana está indisponível agora. Tente de novo.',walletNone:'Nenhum destes 14 tokens nessa wallet.',walletClear:'Limpar',owned:'na wallet',paperValue:'valor no papel',exitRough:'saída aprox. de um pool',exitNote:'A saída é uma estimativa de produto constante só do pool principal, antes de taxas — não é uma cotação. O Jupiter pode dividir rotas e melhorar.',shareResult:'Compartilhar resultado',resultCopied:'Resultado copiado ✓',shareText:'{token} no Bell Weather: {light} {points}/7 · pool principal {price} · {market}. Não é uma previsão:'},
vi:{walletTitle:'Kiểm tra ví, chỉ đọc',walletNote:'Dán địa chỉ Solana công khai. Không kết nối, không chữ ký, không lưu gì — chúng tôi chỉ đọc ví giữ token nào trong 14 token này.',walletPlaceholder:'Địa chỉ Solana công khai',walletCheck:'Kiểm tra số dư',walletChecking:'Đang đọc Solana…',walletBad:'Đó không phải địa chỉ Solana công khai hợp lệ.',walletError:'RPC Solana hiện không khả dụng. Hãy thử lại.',walletNone:'Ví đó không có token nào trong 14 token này.',walletClear:'Xóa',owned:'đang giữ',paperValue:'giá trị trên giấy',exitRough:'ước tính thoát một pool',exitNote:'Thoát là ước tính constant-product chỉ cho pool chính, trước phí — không phải báo giá. Jupiter có thể chia tuyến và tốt hơn.',shareResult:'Chia sẻ kết quả',resultCopied:'Đã sao chép kết quả ✓',shareText:'{token} trên Bell Weather: {light} {points}/7 · pool chính {price} · {market}. Không phải dự báo:'}};
for(const k of Object.keys(PASS13)) Object.assign(T[k],PASS13[k]);
let walletAddr='',walletHoldings=null,walletState='idle';

const PASS14={en:{navToday:'Today',navMarket:'Market',navAsset:'Asset',navWatch:'Watch'},id:{navToday:'Hari ini',navMarket:'Pasar',navAsset:'Aset',navWatch:'Pantauan'},es:{navToday:'Hoy',navMarket:'Mercado',navAsset:'Activo',navWatch:'Favoritos'},pt:{navToday:'Hoje',navMarket:'Mercado',navAsset:'Ativo',navWatch:'Favoritos'},vi:{navToday:'Hôm nay',navMarket:'Thị trường',navAsset:'Tài sản',navWatch:'Theo dõi'}};
for(const k of Object.keys(PASS14)) Object.assign(T[k],PASS14[k]);

// Learn/method page, per-asset FAQ and full footer. Own copy throughout:
// every FAQ number is this app's own live reading, never another site's.
const PASS15={
en:{navLearn:'Learn',learnPageTitle:'Learn the light',learnIntro:'What Bell Weather measures, where the numbers come from, and what it cannot tell you.',methodTitle:'How the light is calculated',methodIntro:'Seven open points. Six or more is Calm, four or five is Choppy, three or fewer is Wait. The rules live in the public code; CoinGecko does not score anything.',sourcesTitle:'Where the data comes from',sourcesBody:'CoinGecko supplies the combined token price, history, other venues and currency rates. GeckoTerminal data supplies the Solana pools. The wallet check reads a public address from a public Solana RPC. Market hours follow the regular New York session and scheduled NYSE holidays.',limitsTitle:'What this cannot tell you',limitsBody:'The reference is a combined token price, not a live share price, so a small gap is not proof of a bargain. Pool figures can be minutes old, the simulator is paper maths before fees, and nothing here predicts a price or tells you to buy.',privacyTitle:'Privacy, kept local',privacyBody:'No account and no wallet connection. Your watchlist, pins, language, currency and last-check snapshot stay in this browser. A wallet address you paste is used only to read its public balances and is not stored by the app.',faqTitle:'Questions about {token}',faqClosedQ:'Can {token} trade when the US market is closed?',faqClosedA:'Solana pools do not follow NYSE hours, so {token} can keep trading at night and on weekends. Right now: {status}. Without a live share price as an anchor, watch the gap — the main pool is currently {gap} from its reference.',faqLiqQ:'How much money is behind {token}?',faqLiqA:'{total} across the {n} Solana pools shown, with {main} ({share}%) in the main pool. Compare your order with that main pool before trusting its price; the simulator above does exactly that.',faqTokenQ:'Is {token} the same as owning the share?',faqTokenA:'No. {token} is a Solana token that tracks {name}; it is not an ordinary share in a brokerage account. The issuer, your rights, dividends and the rules where you live can all differ — check the issuer before buying.',faqDataQ:'Where do these numbers come from?',faqDataA:'{ref} Pools come from Solana onchain data via GeckoTerminal. This reading was fetched at {time} ({mode}) and can be minutes old; it is not a quote.',otherAssets:'The other tokens right now',footTagline:'A 30-second check before you swap a tokenized stock.',footApp:'App',footData:'Data and places',footAbout:'Bell Weather',footMethod:'Method',footPrivacy:'Local privacy',footLimits:'Limits'},
id:{navLearn:'Belajar',learnPageTitle:'Pahami lampunya',learnIntro:'Apa yang diukur Bell Weather, dari mana angkanya, dan apa yang tidak bisa diberitahukannya.',methodTitle:'Cara lampu dihitung',methodIntro:'Tujuh poin terbuka. Enam atau lebih berarti Tenang, empat atau lima Bergejolak, tiga atau kurang Tunggu. Aturannya ada di kode publik; CoinGecko tidak memberi skor apa pun.',sourcesTitle:'Dari mana datanya',sourcesBody:'CoinGecko menyediakan harga token gabungan, histori, tempat lain, dan kurs mata uang. Data GeckoTerminal menyediakan pool Solana. Cek wallet membaca alamat publik dari RPC publik Solana. Jam pasar mengikuti sesi reguler New York dan hari libur NYSE terjadwal.',limitsTitle:'Yang tidak bisa diberitahu alat ini',limitsBody:'Pembandingnya harga token gabungan, bukan harga saham live, jadi selisih kecil bukan bukti murah. Angka pool bisa berumur beberapa menit, simulator hanya hitungan kertas sebelum biaya, dan tidak ada di sini yang meramal harga atau menyuruhmu membeli.',privacyTitle:'Privasi, tetap lokal',privacyBody:'Tanpa akun dan tanpa connect wallet. Pantauan, pin, bahasa, mata uang, dan snapshot cek terakhirmu tetap di browser ini. Alamat wallet yang kamu tempel hanya dipakai membaca saldo publiknya dan tidak disimpan app.',faqTitle:'Pertanyaan soal {token}',faqClosedQ:'Bisakah {token} diperdagangkan saat bursa AS tutup?',faqClosedA:'Pool Solana tidak mengikuti jam NYSE, jadi {token} bisa tetap diperdagangkan malam dan akhir pekan. Saat ini: {status}. Tanpa harga saham live sebagai jangkar, perhatikan selisihnya — pool utama sekarang {gap} dari pembandingnya.',faqLiqQ:'Berapa uang di belakang {token}?',faqLiqA:'{total} di {n} pool Solana yang ditampilkan, dengan {main} ({share}%) di pool utama. Bandingkan ordermu dengan pool utama itu sebelum percaya harganya; simulator di atas melakukan persis itu.',faqTokenQ:'Apakah {token} sama dengan memiliki sahamnya?',faqTokenA:'Tidak. {token} adalah token Solana yang mengikuti {name}; bukan saham biasa di akun broker. Penerbit, hakmu, dividen, dan aturan tempat tinggalmu bisa berbeda — cek penerbitnya sebelum membeli.',faqDataQ:'Dari mana angka-angka ini?',faqDataA:'{ref} Pool berasal dari data onchain Solana via GeckoTerminal. Bacaan ini diambil pukul {time} ({mode}) dan bisa berumur beberapa menit; ini bukan kutipan harga.',otherAssets:'Token lain saat ini',footTagline:'Cek 30 detik sebelum menukar saham token.',footApp:'App',footData:'Data dan tempat',footAbout:'Bell Weather',footMethod:'Metode',footPrivacy:'Privasi lokal',footLimits:'Batasan'},
es:{navLearn:'Aprende',learnPageTitle:'Entiende el semáforo',learnIntro:'Qué mide Bell Weather, de dónde salen los números y qué no puede decirte.',methodTitle:'Cómo se calcula el semáforo',methodIntro:'Siete puntos abiertos. Seis o más es Calma, cuatro o cinco Agitado, tres o menos Esperar. Las reglas viven en el código público; CoinGecko no puntúa nada.',sourcesTitle:'De dónde salen los datos',sourcesBody:'CoinGecko aporta el precio combinado del token, el historial, otros lugares y los tipos de cambio. Los datos de GeckoTerminal aportan los pools de Solana. La revisión de wallet lee una dirección pública desde un RPC público de Solana. El horario sigue la sesión regular de Nueva York y los festivos programados de NYSE.',limitsTitle:'Lo que esto no puede decirte',limitsBody:'La referencia es un precio combinado del token, no un precio bursátil en vivo, así que una diferencia pequeña no prueba una ganga. Las cifras de los pools pueden tener minutos, el simulador es matemática en papel antes de comisiones y nada aquí predice un precio ni te dice que compres.',privacyTitle:'Privacidad, en local',privacyBody:'Sin cuenta y sin conectar la wallet. Tus favoritos, fijados, idioma, moneda y la foto de tu última visita quedan en este navegador. Una dirección que pegues solo se usa para leer sus saldos públicos y la app no la guarda.',faqTitle:'Preguntas sobre {token}',faqClosedQ:'¿Puede {token} cotizar con el mercado de EE. UU. cerrado?',faqClosedA:'Los pools de Solana no siguen el horario de NYSE, así que {token} puede seguir cotizando de noche y en fin de semana. Ahora mismo: {status}. Sin un precio bursátil en vivo como ancla, mira la diferencia: el pool principal está {gap} de su referencia.',faqLiqQ:'¿Cuánto dinero hay detrás de {token}?',faqLiqA:'{total} entre los {n} pools de Solana mostrados, con {main} ({share}%) en el pool principal. Compara tu orden con ese pool principal antes de fiarte de su precio; el simulador de arriba hace justo eso.',faqTokenQ:'¿Es {token} lo mismo que tener la acción?',faqTokenA:'No. {token} es un token de Solana que sigue a {name}; no es una acción ordinaria en una cuenta de bróker. El emisor, tus derechos, los dividendos y las normas de tu país pueden ser distintos: revisa el emisor antes de comprar.',faqDataQ:'¿De dónde salen estos números?',faqDataA:'{ref} Los pools salen de datos onchain de Solana vía GeckoTerminal. Esta lectura se obtuvo a las {time} ({mode}) y puede tener minutos; no es una cotización.',otherAssets:'Los demás tokens ahora',footTagline:'Una revisión de 30 segundos antes de cambiar una acción tokenizada.',footApp:'App',footData:'Datos y lugares',footAbout:'Bell Weather',footMethod:'Método',footPrivacy:'Privacidad local',footLimits:'Límites'},
pt:{navLearn:'Aprenda',learnPageTitle:'Entenda o semáforo',learnIntro:'O que o Bell Weather mede, de onde vêm os números e o que ele não pode dizer.',methodTitle:'Como o semáforo é calculado',methodIntro:'Sete pontos abertos. Seis ou mais é Calmo, quatro ou cinco Agitado, três ou menos Esperar. As regras vivem no código público; a CoinGecko não dá nota a nada.',sourcesTitle:'De onde vêm os dados',sourcesBody:'A CoinGecko fornece o preço combinado do token, o histórico, outros lugares e os câmbios. Os dados da GeckoTerminal fornecem as pools da Solana. A verificação de wallet lê um endereço público de um RPC público da Solana. O horário segue a sessão regular de Nova York e os feriados programados da NYSE.',limitsTitle:'O que isto não pode dizer',limitsBody:'A referência é um preço combinado do token, não um preço de bolsa ao vivo, então uma diferença pequena não prova pechincha. Os números das pools podem ter minutos, o simulador é conta no papel antes das taxas, e nada aqui prevê preço nem manda você comprar.',privacyTitle:'Privacidade, tudo local',privacyBody:'Sem conta e sem conectar a wallet. Favoritos, fixados, idioma, moeda e a foto da última visita ficam neste navegador. Um endereço colado só é usado para ler os saldos públicos e não é salvo pelo app.',faqTitle:'Perguntas sobre {token}',faqClosedQ:'{token} pode ser negociado com o mercado dos EUA fechado?',faqClosedA:'As pools da Solana não seguem o horário da NYSE, então {token} pode continuar à noite e no fim de semana. Agora: {status}. Sem um preço de bolsa ao vivo como âncora, olhe a diferença — a pool principal está {gap} da referência.',faqLiqQ:'Quanto dinheiro há por trás de {token}?',faqLiqA:'{total} nas {n} pools da Solana mostradas, com {main} ({share}%) na pool principal. Compare a sua ordem com essa pool principal antes de confiar no preço; o simulador acima faz exatamente isso.',faqTokenQ:'{token} é o mesmo que ter a ação?',faqTokenA:'Não. {token} é um token da Solana que acompanha {name}; não é uma ação comum numa conta de corretora. O emissor, os seus direitos, dividendos e as regras do seu país podem ser diferentes — confira o emissor antes de comprar.',faqDataQ:'De onde vêm estes números?',faqDataA:'{ref} As pools vêm de dados onchain da Solana via GeckoTerminal. Esta leitura foi obtida às {time} ({mode}) e pode ter minutos; não é uma cotação.',otherAssets:'Os outros tokens agora',footTagline:'Uma checagem de 30 segundos antes de trocar uma ação tokenizada.',footApp:'App',footData:'Dados e lugares',footAbout:'Bell Weather',footMethod:'Método',footPrivacy:'Privacidade local',footLimits:'Limites'},
vi:{navLearn:'Cách tính',learnPageTitle:'Hiểu đèn tín hiệu',learnIntro:'Bell Weather đo gì, các con số đến từ đâu, và điều gì nó không thể cho bạn biết.',methodTitle:'Đèn được tính thế nào',methodIntro:'Bảy điểm mở. Sáu trở lên là Yên, bốn hoặc năm là Chao đảo, ba trở xuống là Chờ. Các quy tắc nằm trong mã công khai; CoinGecko không chấm điểm gì cả.',sourcesTitle:'Dữ liệu đến từ đâu',sourcesBody:'CoinGecko cung cấp giá token gộp, lịch sử, các nơi khác và tỷ giá tiền tệ. Dữ liệu GeckoTerminal cung cấp các pool Solana. Kiểm tra ví đọc một địa chỉ công khai từ RPC Solana công khai. Giờ thị trường theo phiên thường lệ New York và ngày nghỉ NYSE đã lên lịch.',limitsTitle:'Điều công cụ này không thể nói',limitsBody:'Tham chiếu là giá token gộp, không phải giá cổ phiếu trực tiếp, nên chênh lệch nhỏ không chứng minh là rẻ. Số liệu pool có thể cũ vài phút, trình mô phỏng chỉ là tính toán trên giấy trước phí, và không có gì ở đây dự báo giá hay bảo bạn mua.',privacyTitle:'Riêng tư, giữ tại chỗ',privacyBody:'Không tài khoản, không kết nối ví. Danh sách theo dõi, ghim, ngôn ngữ, tiền tệ và ảnh chụp lần kiểm tra trước ở lại trong trình duyệt này. Địa chỉ ví bạn dán chỉ dùng để đọc số dư công khai và không được ứng dụng lưu lại.',faqTitle:'Câu hỏi về {token}',faqClosedQ:'{token} có giao dịch được khi thị trường Mỹ đóng cửa không?',faqClosedA:'Các pool Solana không theo giờ NYSE, nên {token} có thể tiếp tục giao dịch ban đêm và cuối tuần. Hiện tại: {status}. Không có giá cổ phiếu trực tiếp làm neo, hãy nhìn chênh lệch — pool chính hiện {gap} so với tham chiếu.',faqLiqQ:'Có bao nhiêu tiền phía sau {token}?',faqLiqA:'{total} trên {n} pool Solana được hiển thị, với {main} ({share}%) trong pool chính. Hãy so lệnh của bạn với pool chính đó trước khi tin giá của nó; trình mô phỏng phía trên làm đúng việc đó.',faqTokenQ:'{token} có giống sở hữu cổ phiếu không?',faqTokenA:'Không. {token} là token Solana theo dõi {name}; không phải cổ phiếu thông thường trong tài khoản môi giới. Nhà phát hành, quyền của bạn, cổ tức và quy định nơi bạn sống đều có thể khác — hãy kiểm tra nhà phát hành trước khi mua.',faqDataQ:'Các con số này đến từ đâu?',faqDataA:'{ref} Các pool đến từ dữ liệu onchain Solana qua GeckoTerminal. Lần đọc này lấy lúc {time} ({mode}) và có thể cũ vài phút; đây không phải báo giá.',otherAssets:'Các token khác lúc này',footTagline:'Kiểm tra 30 giây trước khi hoán đổi cổ phiếu mã hóa.',footApp:'Ứng dụng',footData:'Dữ liệu và nơi chốn',footAbout:'Bell Weather',footMethod:'Phương pháp',footPrivacy:'Riêng tư tại chỗ',footLimits:'Giới hạn'}};
for(const k of Object.keys(PASS15)) Object.assign(T[k],PASS15[k]);


const PASS16={
en:{range30m:'30m',range1h:'1H',range6h:'6H',chartVolume:'24h volume',expandChart:'Expand chart',shrinkChart:'Shrink chart'},
id:{range30m:'30m',range1h:'1J',range6h:'6J',chartVolume:'volume 24 jam',expandChart:'Perbesar chart',shrinkChart:'Perkecil chart'},
es:{range30m:'30m',range1h:'1H',range6h:'6H',chartVolume:'volumen 24 h',expandChart:'Ampliar gráfico',shrinkChart:'Reducir gráfico'},
pt:{range30m:'30m',range1h:'1H',range6h:'6H',chartVolume:'volume 24 h',expandChart:'Ampliar gráfico',shrinkChart:'Reduzir gráfico'},
vi:{range30m:'30p',range1h:'1G',range6h:'6G',chartVolume:'khối lượng 24 giờ',expandChart:'Phóng to biểu đồ',shrinkChart:'Thu nhỏ biểu đồ'}};
for(const k of Object.keys(PASS16)) Object.assign(T[k],PASS16[k]);
let chartExpanded=false;

const PASS17={
en:{modeArea:'Area',modeCandle:'Candles',candleTitle:'Pool candles',candleSource:'CoinGecko onchain OHLCV · this token’s most liquid pool ({base}/{quote}) — one Solana pool, not the combined price above, and it may differ from the main pool we score. Intervals without swaps are skipped.',candleLoading:'Loading candles…',candleError:'Candles could not be loaded for this interval. Nothing was invented; try another interval.',maToggle:'MA7/MA25',volInterval:'volume',int1m:'1m',int5m:'5m',int15m:'15m',int1h:'1H',int4h:'4H',int12h:'12H',int1d:'1D'},
id:{modeArea:'Area',modeCandle:'Candle',candleTitle:'Candle pool',candleSource:'OHLCV onchain CoinGecko · pool paling likuid token ini ({base}/{quote}) — satu pool Solana, bukan harga gabungan di atas, dan bisa beda dari pool utama yang kami skor. Interval tanpa swap dilewati.',candleLoading:'Memuat candle…',candleError:'Candle interval ini belum bisa dimuat. Tidak ada yang dikarang; coba interval lain.',maToggle:'MA7/MA25',volInterval:'volume',int1m:'1m',int5m:'5m',int15m:'15m',int1h:'1J',int4h:'4J',int12h:'12J',int1d:'1H'},
es:{modeArea:'Área',modeCandle:'Velas',candleTitle:'Velas del pool',candleSource:'OHLCV onchain de CoinGecko · el pool más líquido de este token ({base}/{quote}): un solo pool de Solana, no el precio combinado de arriba, y puede diferir del pool principal que puntuamos. Los intervalos sin swaps se omiten.',candleLoading:'Cargando velas…',candleError:'No se pudieron cargar las velas de este intervalo. No se inventó nada; prueba otro intervalo.',maToggle:'MA7/MA25',volInterval:'volumen',int1m:'1m',int5m:'5m',int15m:'15m',int1h:'1H',int4h:'4H',int12h:'12H',int1d:'1D'},
pt:{modeArea:'Área',modeCandle:'Candles',candleTitle:'Candles da pool',candleSource:'OHLCV onchain da CoinGecko · a pool mais líquida deste token ({base}/{quote}) — uma só pool da Solana, não o preço combinado acima, e pode diferir da pool principal que pontuamos. Intervalos sem swaps são pulados.',candleLoading:'Carregando candles…',candleError:'Não foi possível carregar os candles deste intervalo. Nada foi inventado; tente outro intervalo.',maToggle:'MA7/MA25',volInterval:'volume',int1m:'1m',int5m:'5m',int15m:'15m',int1h:'1H',int4h:'4H',int12h:'12H',int1d:'1D'},
vi:{modeArea:'Vùng',modeCandle:'Nến',candleTitle:'Nến của pool',candleSource:'OHLCV onchain CoinGecko · pool thanh khoản nhất của token này ({base}/{quote}) — một pool Solana duy nhất, không phải giá gộp phía trên, và có thể khác pool chính chúng tôi chấm. Khoảng không có swap được bỏ qua.',candleLoading:'Đang tải nến…',candleError:'Không tải được nến của khoảng này. Không có gì bị bịa; hãy thử khoảng khác.',maToggle:'MA7/MA25',volInterval:'khối lượng',int1m:'1p',int5m:'5p',int15m:'15p',int1h:'1G',int4h:'4G',int12h:'12G',int1d:'1N'}};
for(const k of Object.keys(PASS17)) Object.assign(T[k],PASS17[k]);
const CANDLE_INTERVALS=['1m','5m','15m','1h','4h','12h','1d'];
let chartMode='area',candleInterval='15m',candleLoading=false,candleError=false,showMA=true;
const candleCache=new Map();

const PASS18={
en:{curSuggested:'Suggested',curFiat:'Fiat',curCrypto:'Crypto',curCommodity:'Commodities',searchCurrency:'Search currency'},
id:{curSuggested:'Disarankan',curFiat:'Fiat',curCrypto:'Kripto',curCommodity:'Komoditas',searchCurrency:'Cari mata uang'},
es:{curSuggested:'Sugeridas',curFiat:'Fiduciarias',curCrypto:'Cripto',curCommodity:'Materias primas',searchCurrency:'Buscar moneda'},
pt:{curSuggested:'Sugeridas',curFiat:'Fiduciárias',curCrypto:'Cripto',curCommodity:'Commodities',searchCurrency:'Buscar moeda'},
vi:{curSuggested:'Gợi ý',curFiat:'Tiền pháp định',curCrypto:'Tiền mã hóa',curCommodity:'Hàng hóa',searchCurrency:'Tìm tiền tệ'}};
for(const k of Object.keys(PASS18)) Object.assign(T[k],PASS18[k]);
const CUR_SUGGESTED=['USD','IDR','EUR','GBP','JPY','BRL','VND','SOL','USDC','BTC','ETH'];
const CUR_FLAGS=Object.fromEntries(CURRENCIES);
const curMeta=c=>data?.fx?.meta?.[c]||{name:c,type:c==='USD'?'fiat':'crypto',unit:c};
function currencyGroups(){
 const codes=Object.keys(data?.fx?.rates||{USD:1}).filter(c=>c==='USD'||data.fx.rates[c]>0);
 const suggested=CUR_SUGGESTED.filter(c=>codes.includes(c));
 const rest=codes.filter(c=>!suggested.includes(c))
  .sort((a,b)=>curMeta(a).name.localeCompare(curMeta(b).name));
 return [['curSuggested',suggested],
  ['curFiat',rest.filter(c=>curMeta(c).type==='fiat')],
  ['curCrypto',rest.filter(c=>curMeta(c).type==='crypto')],
  ['curCommodity',rest.filter(c=>curMeta(c).type==='commodity')]].filter(([,l])=>l.length);
}
function currencyMenuHTML(attr){
 const t=T[lang];
 return `<input class="cur-search" type="search" placeholder="${esc(t.searchCurrency)}" aria-label="${esc(t.searchCurrency)}" autocomplete="off">`
  +currencyGroups().map(([label,codes])=>`<div class="cur-group"><p class="cur-group-label">${t[label]}</p>`
   +codes.map(c=>{const m=curMeta(c);
     return `<button type="button" class="lang-option ${c===cur()?'on':''}" role="option" aria-selected="${c===cur()}" ${attr}="${c}" data-search="${esc((c+' '+m.name).toLocaleLowerCase())}"><span class="lang-check" aria-hidden="true">${c===cur()?'✓':''}</span><span class="opt-name">${curIcon(c)}${esc(m.name)}</span><small>${c}</small></button>`}).join('')
   +'</div>').join('')
  +(data?.fx?`<p class="fx-note">${t.fxNote} · ${new Date(data.fx.fetchedAt).toLocaleTimeString(LOCALES[lang],{hour:'2-digit',minute:'2-digit'})}</p>`:'');
}
function wireCurrencySearch(menu){
 const input=menu?.querySelector('.cur-search');if(!input)return;
 input.oninput=()=>{const q=input.value.trim().toLocaleLowerCase();
  menu.querySelectorAll('.lang-option').forEach(o=>o.hidden=!!q&&!o.dataset.search.includes(q));
  menu.querySelectorAll('.cur-group').forEach(g=>g.hidden=![...g.querySelectorAll('.lang-option')].some(o=>!o.hidden))};
 input.onclick=e=>e.stopPropagation();
}

const PASS21={
en:{whyTitle:'Why this light',afterNote:'{x} per token vs the reference — can vanish or widen at the open'},
id:{whyTitle:'Kenapa lampunya begini',afterNote:'{x} per token dibanding pembanding — bisa hilang atau melebar saat buka'},
es:{whyTitle:'Por qué este semáforo',afterNote:'{x} por token frente a la referencia: puede desaparecer o crecer al abrir'},
pt:{whyTitle:'Por que este semáforo',afterNote:'{x} por token em relação à referência — pode sumir ou crescer na abertura'},
vi:{whyTitle:'Vì sao đèn có màu này',afterNote:'{x} mỗi token so với tham chiếu — có thể biến mất hoặc rộng ra khi mở cửa'}};
for(const k of Object.keys(PASS21)) Object.assign(T[k],PASS21[k]);
// Clean stroke icons (own paths): status, actions and bottom nav. No glyph
// characters, which render differently on every phone.
const svgIcon=(d,filled=false)=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="${filled?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON={
 good:svgIcon('<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>'),
 mid:svgIcon('<circle cx="12" cy="12" r="9"/><path d="M12 7.5V13M12 16.5v.1"/>'),
 bad:svgIcon('<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>'),
 check:svgIcon('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
 cross:svgIcon('<path d="m6 6 12 12M18 6 6 18"/>'),
 star:svgIcon('<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z"/>'),
 starOn:svgIcon('<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z"/>',true),
 pin:svgIcon('<path d="M9 4h6l-1 6 3 3H7l3-3Z"/><path d="M12 13v7"/>'),
 link:svgIcon('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/>'),
 share:svgIcon('<path d="M12 15V4M8 7.5 12 3.5l4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'),
 today:svgIcon('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19"/>'),
 market:svgIcon('<path d="M4 20V10M9.3 20V4M14.7 20v-8M20 20V7"/>'),
 asset:svgIcon('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/>'),
 watch:svgIcon('<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z"/>'),
 ext:svgIcon('<path d="M14 4h6v6M20 4 11 13M9 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"/>'),
 learn:svgIcon('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M4 18V5.5M20 18H6.5"/>')};
const cleanLabel=v=>String(v||'').replace(/^[☆★◉↗]\s*/,'');
const PASS19={
en:{newsTitle:'News',newsNote:'Original headlines from CoinGecko News — Solana and tokenized-stock stories first, then the latest crypto. Headlines are the publishers’, not Bell Weather’s view.',newsLoading:'Loading headlines…',newsError:'Headlines could not be loaded right now.',newsRelevant:'Solana / RWA',newsAgo:'{ago} ago'},
id:{newsTitle:'Berita',newsNote:'Judul asli dari CoinGecko News — berita Solana dan saham token dulu, lalu kripto terbaru. Judul adalah milik penerbitnya, bukan pandangan Bell Weather.',newsLoading:'Memuat berita…',newsError:'Berita belum bisa dimuat sekarang.',newsRelevant:'Solana / RWA',newsAgo:'{ago} lalu'},
es:{newsTitle:'Noticias',newsNote:'Titulares originales de CoinGecko News: primero Solana y acciones tokenizadas, después lo último en cripto. Los titulares son de sus editores, no la opinión de Bell Weather.',newsLoading:'Cargando titulares…',newsError:'No se pudieron cargar los titulares ahora.',newsRelevant:'Solana / RWA',newsAgo:'hace {ago}'},
pt:{newsTitle:'Notícias',newsNote:'Manchetes originais da CoinGecko News — Solana e ações tokenizadas primeiro, depois o mais recente em cripto. As manchetes são dos editores, não a opinião do Bell Weather.',newsLoading:'Carregando manchetes…',newsError:'Não foi possível carregar as manchetes agora.',newsRelevant:'Solana / RWA',newsAgo:'há {ago}'},
vi:{newsTitle:'Tin tức',newsNote:'Tiêu đề gốc từ CoinGecko News — tin Solana và cổ phiếu token trước, rồi tin tiền mã hóa mới nhất. Tiêu đề thuộc về nhà xuất bản, không phải quan điểm của Bell Weather.',newsLoading:'Đang tải tin…',newsError:'Hiện không tải được tin tức.',newsRelevant:'Solana / RWA',newsAgo:'{ago} trước'}};
for(const k of Object.keys(PASS19)) Object.assign(T[k],PASS19[k]);
const newsClient=new Map();let newsState='';
function renderNews(){
 const box=document.querySelector('#news');if(!box)return;const t=T[lang];
 const d=newsClient.get(lang);
 if(!d){
  box.innerHTML=newsState==='error:'+lang
   ?`<div class="news-head"><h2>${t.newsTitle}</h2></div><p class="hint">${t.newsError}</p>`
   :`<div class="news-head"><h2>${t.newsTitle}</h2></div><p class="hint" role="status">${t.newsLoading}</p>`;
  if(newsState!=='loading:'+lang&&newsState!=='error:'+lang){
   newsState='loading:'+lang;const want=lang;
   fetch('/api/news?lang='+encodeURIComponent(want)).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()})
    .then(x=>{newsClient.set(want,x);newsState='';if(lang===want){if(view==='asset'&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'')){const y=scrollY;render();scrollTo(0,y)}else renderNews()}})
    .catch(()=>{newsState='error:'+want;if(lang===want)renderNews()});
  }
  return;
 }
 box.innerHTML=`<div class="news-head"><h2>${t.newsTitle}</h2><span>CoinGecko News</span></div>
  <div class="news-grid">${d.items.map(a=>`<a class="news-card" target="_blank" rel="noopener noreferrer" href="${esc(a.url)}">
   ${a.image?`<img src="${esc(a.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}
   <span class="news-meta"><b>${esc(a.source)}</b> · ${fill(t.newsAgo,{ago:countdown(Math.max(0,Math.round((Date.now()-Date.parse(a.postedAt))/60000)))})} · <em class="news-tag">${a.relevant?t.newsRelevant:t.newsLatest}</em> <span class="news-ext">${ICON.ext}</span></span>
   <strong>${esc(a.title)}</strong></a>`).join('')}</div>
  <p class="pool-note">${t.newsNote}</p>`;
}

const PASS20={
en:{agendaTitle:'Market agenda',agendaNote:'Official dates only — Federal Reserve, BLS and the NYSE calendar in our code. No forecasts, no predictions. FOMC dates are tentative until the Fed confirms them.',agendaTentative:'tentative',agendaYourTime:'your time',agendaIn:'in {ago}',
 evFomc:'FOMC rate decision',evFomcWhy:'Rate decisions move US stocks fast, and token pools often lag the first minutes.',
 evCpi:'US CPI inflation',evCpiWhy:'Inflation prints can swing stock futures before the bell while tokens keep trading.',
 evNfp:'US jobs report (Employment Situation)',evNfpWhy:'Jobs data is a classic gap-maker at the open; check the pool gap after it lands.',
 evHoliday:'NYSE holiday — market closed',evHolidayWhy:'No live stock anchor all day, so token prices can drift further than usual.',
 evEarly:'NYSE early close 13:00 ET',evEarlyWhy:'A short session means a longer unanchored stretch for tokens afterwards.'},
id:{agendaTitle:'Agenda pasar',agendaNote:'Tanggal resmi saja — Federal Reserve, BLS, dan kalender NYSE di kode kami. Tanpa forecast, tanpa prediksi. Tanggal FOMC tentatif sampai dikonfirmasi Fed.',agendaTentative:'tentatif',agendaYourTime:'waktumu',agendaIn:'{ago} lagi',
 evFomc:'Keputusan suku bunga FOMC',evFomcWhy:'Keputusan suku bunga menggerakkan saham AS cepat, dan pool token sering tertinggal di menit pertama.',
 evCpi:'Inflasi CPI AS',evCpiWhy:'Rilis inflasi bisa mengayunkan futures saham sebelum bursa buka sementara token tetap diperdagangkan.',
 evNfp:'Laporan pekerjaan AS (Employment Situation)',evNfpWhy:'Data pekerjaan klasik bikin gap saat buka; cek selisih pool sesudah rilis.',
 evHoliday:'Libur NYSE — bursa tutup',evHolidayWhy:'Seharian tanpa jangkar saham live, jadi harga token bisa melenceng lebih jauh dari biasa.',
 evEarly:'NYSE tutup awal 13:00 ET',evEarlyWhy:'Sesi pendek berarti rentang tanpa jangkar yang lebih panjang buat token sesudahnya.'},
es:{agendaTitle:'Agenda del mercado',agendaNote:'Solo fechas oficiales: Reserva Federal, BLS y el calendario NYSE de nuestro código. Sin previsiones ni predicciones. Las fechas del FOMC son tentativas hasta que la Fed las confirme.',agendaTentative:'tentativa',agendaYourTime:'tu hora',agendaIn:'en {ago}',
 evFomc:'Decisión de tasas del FOMC',evFomcWhy:'Las decisiones de tasas mueven rápido las acciones de EE. UU. y los pools suelen ir detrás los primeros minutos.',
 evCpi:'Inflación CPI de EE. UU.',evCpiWhy:'La inflación puede mover los futuros antes de la apertura mientras los tokens siguen cotizando.',
 evNfp:'Informe de empleo de EE. UU. (Employment Situation)',evNfpWhy:'El empleo suele abrir huecos al inicio; revisa la brecha del pool después.',
 evHoliday:'Feriado NYSE — mercado cerrado',evHolidayWhy:'Sin ancla bursátil todo el día, los tokens pueden desviarse más de lo normal.',
 evEarly:'Cierre anticipado NYSE 13:00 ET',evEarlyWhy:'Una sesión corta deja un tramo más largo sin ancla para los tokens.'},
pt:{agendaTitle:'Agenda do mercado',agendaNote:'Só datas oficiais — Federal Reserve, BLS e o calendário da NYSE no nosso código. Sem previsões. As datas do FOMC são tentativas até o Fed confirmar.',agendaTentative:'tentativa',agendaYourTime:'seu horário',agendaIn:'em {ago}',
 evFomc:'Decisão de juros do FOMC',evFomcWhy:'Decisões de juros movem as ações dos EUA rápido, e as pools costumam atrasar nos primeiros minutos.',
 evCpi:'Inflação CPI dos EUA',evCpiWhy:'A inflação pode balançar os futuros antes da abertura enquanto os tokens seguem negociando.',
 evNfp:'Relatório de empregos dos EUA (Employment Situation)',evNfpWhy:'Empregos clássicos abrem gaps na abertura; confira a diferença da pool depois.',
 evHoliday:'Feriado NYSE — mercado fechado',evHolidayWhy:'Sem âncora da bolsa o dia todo, os tokens podem desviar mais que o normal.',
 evEarly:'Fechamento antecipado NYSE 13:00 ET',evEarlyWhy:'Sessão curta significa um trecho maior sem âncora para os tokens depois.'},
vi:{agendaTitle:'Lịch thị trường',agendaNote:'Chỉ ngày chính thức — Cục Dự trữ Liên bang, BLS và lịch NYSE trong mã của chúng tôi. Không dự báo. Ngày FOMC là dự kiến cho đến khi Fed xác nhận.',agendaTentative:'dự kiến',agendaYourTime:'giờ của bạn',agendaIn:'sau {ago}',
 evFomc:'Quyết định lãi suất FOMC',evFomcWhy:'Quyết định lãi suất làm cổ phiếu Mỹ biến động nhanh, và pool token thường chậm hơn vài phút đầu.',
 evCpi:'Lạm phát CPI Mỹ',evCpiWhy:'Số liệu lạm phát có thể làm hợp đồng tương lai dao động trước giờ mở cửa trong khi token vẫn giao dịch.',
 evNfp:'Báo cáo việc làm Mỹ (Employment Situation)',evNfpWhy:'Dữ liệu việc làm thường tạo khoảng trống khi mở cửa; hãy kiểm tra chênh lệch pool sau đó.',
 evHoliday:'Ngày lễ NYSE — thị trường đóng',evHolidayWhy:'Cả ngày không có neo cổ phiếu trực tiếp nên giá token có thể lệch nhiều hơn thường lệ.',
 evEarly:'NYSE đóng sớm 13:00 ET',evEarlyWhy:'Phiên ngắn nghĩa là quãng không neo dài hơn cho token sau đó.'}};
for(const k of Object.keys(PASS20)) Object.assign(T[k],PASS20[k]);
function renderAgenda(){
 const box=document.querySelector('#agenda');if(!box)return;const t=T[lang];
 const events=upcomingAgenda(new Date(),6);
 const name={fomc:t.evFomc,cpi:t.evCpi,nfp:t.evNfp,holiday:t.evHoliday,early:t.evEarly};
 const why={fomc:t.evFomcWhy,cpi:t.evCpiWhy,nfp:t.evNfpWhy,holiday:t.evHolidayWhy,early:t.evEarlyWhy};
 box.innerHTML=`<div class="news-head"><h2>${t.agendaTitle}</h2><span>Fed · BLS · NYSE</span></div>
  <ol class="agenda-list">${events.map(e=>{const d=new Date(e.at);
   return `<li class="agenda-item"><div class="agenda-when"><b>${d.toLocaleDateString(LOCALES[lang],{timeZone:'America/New_York',weekday:'short',month:'short',day:'numeric'})}</b>
    <span>${e.et?e.et+' ET':'ET'}${e.et?` · ${d.toLocaleString(LOCALES[lang],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})} ${t.agendaYourTime}`:''}</span>
    <em>${fill(t.agendaIn,{ago:countdown(e.inMinutes)})}</em></div>
   <div><span class="impact-pill ${['fomc','cpi','nfp'].includes(e.kind)?'high':'session'}">${['fomc','cpi','nfp'].includes(e.kind)?t.impactHigh:t.impactSession}</span><strong>${name[e.kind]}${e.tentative?` <small>(${t.agendaTentative})</small>`:''}</strong>
    <p>${why[e.kind]}</p>${e.source?`<a target="_blank" rel="noopener noreferrer" href="${e.source}">${new URL(e.source).hostname}</a>`:''}</div></li>`}).join('')}</ol>
  <p class="pool-note">${t.agendaNote}</p>`;
}
const PASS22={
en:{thinBadge:'Very thin pool',thinNote:'Monitored, not hidden: the main Solana pool holds only {x}. Prices here can jump on tiny swaps — read the light, not the decimals.',driftLine:'Since the last US close: combined token price {p} (CoinGecko point {time} ET → latest).',soonLine:'Within 48 hours: {name} · {when} · in {ago}',impactHigh:'Major release',impactSession:'Session',newsLatest:'Latest',fxFooter:'Currencies are indicative CoinGecko conversions for reading only; Solana pools settle in USDC/SOL and Bell Weather scores in USD.',hideBalances:'Hide balances',showBalances:'Show balances',walletSafe:'Public address only — never enter a seed phrase or private key. No connect, no signature.',poolGap1000:'Cheapest-to-dearest gap is about {x} on {y} of tokens on paper — not a quote.',activityTitle:'Pool activity',lastSwap:'Last main-pool swap',swaps24:'swaps in 24h (main pool)',holdersN:'token holders',noRecentSwap:'No recent swap returned for the main pool',buyWord:'buy',sellWord:'sell',activityNote:'CoinGecko pool trades and token info. Activity is context, not a signal.',watchlistTitle:'Your watchlist'},
id:{thinBadge:'Pool sangat tipis',thinNote:'Dipantau, tidak disembunyikan: pool utama Solana cuma {x}. Harga di sini bisa lompat karena swap kecil — baca lampunya, bukan desimalnya.',driftLine:'Sejak bursa AS terakhir tutup: harga token gabungan {p} (titik CoinGecko {time} ET → terbaru).',soonLine:'Dalam 48 jam: {name} · {when} · {ago} lagi',impactHigh:'Rilis besar',impactSession:'Sesi',newsLatest:'Terbaru',fxFooter:'Mata uang adalah konversi indikatif CoinGecko untuk membaca saja; pool Solana settle di USDC/SOL dan skor Bell Weather dalam USD.',hideBalances:'Sembunyikan saldo',showBalances:'Tampilkan saldo',walletSafe:'Alamat publik saja — jangan pernah masukkan seed phrase atau private key. Tanpa connect, tanpa tanda tangan.',poolGap1000:'Selisih termurah–termahal sekitar {x} per {y} token di kertas — bukan quote.',activityTitle:'Aktivitas pool',lastSwap:'Swap terakhir pool utama',swaps24:'swap dalam 24 jam (pool utama)',holdersN:'pemegang token',noRecentSwap:'Tidak ada swap terbaru yang dikembalikan untuk pool utama',buyWord:'beli',sellWord:'jual',activityNote:'Trades pool dan info token CoinGecko. Aktivitas adalah konteks, bukan sinyal.',watchlistTitle:'Pantauanmu'},
es:{thinBadge:'Pool muy fino',thinNote:'Vigilado, no oculto: el pool principal de Solana solo tiene {x}. El precio puede saltar con swaps pequeños: lee el semáforo, no los decimales.',driftLine:'Desde el último cierre de EE. UU.: precio combinado del token {p} (punto CoinGecko {time} ET → último).',soonLine:'En 48 horas: {name} · {when} · en {ago}',impactHigh:'Dato importante',impactSession:'Sesión',newsLatest:'Último',fxFooter:'Las monedas son conversiones indicativas de CoinGecko solo para leer; los pools liquidan en USDC/SOL y la puntuación es en USD.',hideBalances:'Ocultar saldos',showBalances:'Mostrar saldos',walletSafe:'Solo dirección pública: nunca escribas una frase semilla ni clave privada. Sin conectar ni firmar.',poolGap1000:'La brecha entre el más barato y el más caro es de unos {x} por {y} en papel, no una cotización.',activityTitle:'Actividad del pool',lastSwap:'Último swap del pool principal',swaps24:'swaps en 24 h (pool principal)',holdersN:'titulares del token',noRecentSwap:'Sin swap reciente para el pool principal',buyWord:'compra',sellWord:'venta',activityNote:'Trades del pool e info del token de CoinGecko. Contexto, no señal.',watchlistTitle:'Tus favoritos'},
pt:{thinBadge:'Pool muito fina',thinNote:'Monitorado, não escondido: a pool principal da Solana tem só {x}. O preço pode pular com swaps pequenos — leia o semáforo, não os decimais.',driftLine:'Desde o último fechamento dos EUA: preço combinado do token {p} (ponto CoinGecko {time} ET → mais recente).',soonLine:'Em 48 horas: {name} · {when} · em {ago}',impactHigh:'Dado importante',impactSession:'Sessão',newsLatest:'Recente',fxFooter:'Moedas são conversões indicativas da CoinGecko só para leitura; as pools liquidam em USDC/SOL e a pontuação é em USD.',hideBalances:'Ocultar saldos',showBalances:'Mostrar saldos',walletSafe:'Só endereço público — nunca digite frase-semente ou chave privada. Sem conectar, sem assinatura.',poolGap1000:'A diferença da mais barata à mais cara é de cerca de {x} por {y} no papel — não é cotação.',activityTitle:'Atividade da pool',lastSwap:'Último swap da pool principal',swaps24:'swaps em 24 h (pool principal)',holdersN:'detentores do token',noRecentSwap:'Nenhum swap recente retornado para a pool principal',buyWord:'compra',sellWord:'venda',activityNote:'Trades da pool e info do token da CoinGecko. Contexto, não sinal.',watchlistTitle:'Seus favoritos'},
vi:{thinBadge:'Pool rất mỏng',thinNote:'Được theo dõi, không giấu: pool Solana chính chỉ có {x}. Giá có thể nhảy vì swap nhỏ — hãy đọc đèn, không phải số thập phân.',driftLine:'Từ lần đóng cửa Mỹ gần nhất: giá token gộp {p} (điểm CoinGecko {time} ET → mới nhất).',soonLine:'Trong 48 giờ: {name} · {when} · sau {ago}',impactHigh:'Số liệu lớn',impactSession:'Phiên',newsLatest:'Mới nhất',fxFooter:'Tiền tệ là quy đổi tham khảo của CoinGecko chỉ để đọc; pool Solana thanh toán bằng USDC/SOL và điểm tính theo USD.',hideBalances:'Ẩn số dư',showBalances:'Hiện số dư',walletSafe:'Chỉ địa chỉ công khai — đừng bao giờ nhập cụm từ hạt giống hay khóa riêng. Không kết nối, không chữ ký.',poolGap1000:'Chênh lệch rẻ nhất–đắt nhất khoảng {x} trên {y} token trên giấy — không phải báo giá.',activityTitle:'Hoạt động pool',lastSwap:'Swap gần nhất của pool chính',swaps24:'swap trong 24 giờ (pool chính)',holdersN:'người giữ token',noRecentSwap:'Không có swap gần đây cho pool chính',buyWord:'mua',sellWord:'bán',activityNote:'Trades pool và thông tin token CoinGecko. Là bối cảnh, không phải tín hiệu.',watchlistTitle:'Danh sách theo dõi'}};
for(const k of Object.keys(PASS22)) Object.assign(T[k],PASS22[k]);
let hideBalances=false;const activityClient=new Map();let activityState='';
function renderActivity(a){
 const box=document.querySelector('#activity');if(!box)return;const t=T[lang];
 const d=activityClient.get(a.id);
 if(!d){
  if(activityState!=='loading:'+a.id&&activityState!=='error:'+a.id){
   activityState='loading:'+a.id;const want=a.id;
   fetch('/api/activity?asset='+encodeURIComponent(want)).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()})
    .then(x=>{activityClient.set(want,x);activityState='';if(selected===want)renderActivity(a)})
    .catch(()=>{activityState='error:'+want;if(selected===want)renderActivity(a)});}
  box.innerHTML='';return;
 }
 const ih=document.querySelector('#infoHolders');if(ih&&d.holders)ih.textContent=Number(d.holders).toLocaleString(LOCALES[lang]);
 const ca=document.querySelector('#changedActivity');if(ca&&d.lastSwap)ca.textContent=`${t.lastSwap}: ${money(d.lastSwap.volumeUsd)} · ${new Date(d.lastSwap.at).toLocaleString(LOCALES[lang],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}`;
 const when=d.lastSwap?new Date(d.lastSwap.at).toLocaleString(LOCALES[lang],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
 box.innerHTML=`<div class="activity"><h3>${t.activityTitle}</h3><div class="activity-rows">
  <span><small>${t.lastSwap}</small><b>${d.lastSwap?`${money(d.lastSwap.volumeUsd)} · ${d.lastSwap.kind==='buy'?t.buyWord:d.lastSwap.kind==='sell'?t.sellWord:''} · ${when}`:t.noRecentSwap}</b></span>
  <span><small>${t.swaps24}</small><b>${Number(d.swaps24h||0).toLocaleString(LOCALES[lang])}</b></span>
  ${d.holders?`<span><small>${t.holdersN}</small><b>${Number(d.holders).toLocaleString(LOCALES[lang])}</b></span>`:''}
 </div>${d.holdersHistory?.length>2?`<div class="holders-spark"><small>${t.holdersTrend}</small>${sparkHTML(d.holdersHistory.map(x=>x[1]))}</div>`:''}<small>${t.activityNote}</small></div>`;
}
function renderExtras(a){const box=document.querySelector('#extras');if(!box)return;const t=T[lang];
 const d=extrasClient.get(a.id);
 if(d===undefined){extrasClient.set(a.id,null);
  fetch('/api/company?asset='+encodeURIComponent(a.id)).then(r=>r.ok?r.json():null)
   .then(x=>{extrasClient.set(a.id,x);if(selected===a.id)renderExtras(a)}).catch(()=>{});}
 box.innerHTML=`<div class="extras-card">
  <div class="quote-row"><button type="button" class="watch" id="jupQuote">${fill(t.quoteBtn,{x:money(100,0)})}</button>
  <span id="jupOut" aria-live="polite">${esc(quoteClient.get(a.id)||'')}</span></div>
  ${d?.filings?.length?`<h3>${t.filingsTitle}${d.company?' · '+esc(d.company):''}</h3>
   <ul class="filing-rows">${d.filings.map(f=>`<li><a target="_blank" rel="noopener noreferrer" href="${esc(f.url)}"><b>${esc(f.form)}</b><span>${esc(f.date)}</span></a></li>`).join('')}</ul>`:''}</div>`;
 const b=box.querySelector('#jupQuote');
 b.onclick=async()=>{b.disabled=true;const out=box.querySelector('#jupOut');
  try{const r=await fetch('/api/quote?asset='+encodeURIComponent(a.id)+'&amount=100');
   if(!r.ok)throw new Error(r.status);const q=await r.json();
   const line=fill(t.quoteLine,{n:q.tokens.toLocaleString(LOCALES[lang],{maximumFractionDigits:6}),
    token:a.token,x:money(100,0),p:q.priceImpactPct==null?'—':pct(q.priceImpactPct),
    time:new Date(q.fetchedAt).toLocaleTimeString(LOCALES[lang],{hour:'2-digit',minute:'2-digit',second:'2-digit'})});quoteClient.set(a.id,line);renderExtras(a);}
  catch{out.textContent=t.quoteErr}b.disabled=false};}
function renderSoon(){
 const box=document.querySelector('#soon');if(!box)return;const t=T[lang];
 const e=upcomingAgenda(new Date(),6).find(x=>x.inMinutes<=2880);
 if(!e||view!=='today'){box.innerHTML='';return}
 const name={fomc:t.evFomc,cpi:t.evCpi,nfp:t.evNfp,holiday:t.evHoliday,early:t.evEarly}[e.kind];
 const when=new Date(e.at).toLocaleString(LOCALES[lang],{timeZone:'America/New_York',weekday:'short',month:'short',day:'numeric',hour:e.et?'2-digit':undefined,minute:e.et?'2-digit':undefined})+(e.et?' ET':'');
 box.innerHTML=`<p class="soon-line"><span class="impact-pill ${['fomc','cpi','nfp'].includes(e.kind)?'high':'session'}">${['fomc','cpi','nfp'].includes(e.kind)?t.impactHigh:t.impactSession}</span>${fill(t.soonLine,{name,when,ago:countdown(e.inMinutes)})}</p>`;
}
const PASS23={en:{contextTitle:'Top coins · market context only — no Bell Weather light',contextUpdated:'CoinGecko updated {time}',goldName:'Gold · troy oz',goldIndicative:'indicative'},id:{contextTitle:'Coin teratas · konteks pasar saja — tanpa lampu Bell Weather',contextUpdated:'CoinGecko diperbarui {time}',goldName:'Emas · ons troy',goldIndicative:'indikatif'},es:{contextTitle:'Monedas principales · solo contexto, sin semáforo',contextUpdated:'CoinGecko actualizado {time}',goldName:'Oro · onza troy',goldIndicative:'indicativo'},pt:{contextTitle:'Principais moedas · só contexto — sem semáforo',contextUpdated:'CoinGecko atualizado {time}',goldName:'Ouro · onça troy',goldIndicative:'indicativo'},vi:{contextTitle:'Coin hàng đầu · chỉ là bối cảnh — không có đèn',contextUpdated:'CoinGecko cập nhật {time}',goldName:'Vàng · ounce troy',goldIndicative:'tham khảo'}};
for(const k of Object.keys(PASS23)) Object.assign(T[k],PASS23[k]);
const PASS24={
en:{cryptoTab:'Top crypto',cryptoNote:'CoinGecko top 50 by market cap, for context only. No Bell Weather light here — only Solana stock and ETF tokens get a verdict. A row opens the coin on CoinGecko.',marketCapCol:'Market cap',h1Col:'1h',d7Col:'7d',fxTitle:'Indicative CoinGecko rates — not a broker or trading feed',rankCol:'#'},
id:{cryptoTab:'Crypto teratas',cryptoNote:'50 teratas CoinGecko menurut market cap, untuk konteks saja. Tanpa lampu Bell Weather di sini — hanya token saham dan ETF Solana yang dapat verdict. Baris membuka coin di CoinGecko.',marketCapCol:'Market cap',h1Col:'1j',d7Col:'7h',fxTitle:'Kurs indikatif CoinGecko — bukan feed broker/trading',rankCol:'#'},
es:{cryptoTab:'Cripto principales',cryptoNote:'Top 50 de CoinGecko por capitalización, solo como contexto. Sin semáforo aquí: solo los tokens de acciones y ETF de Solana reciben veredicto. Cada fila abre la moneda en CoinGecko.',marketCapCol:'Capitalización',h1Col:'1h',d7Col:'7d',fxTitle:'Tipos indicativos de CoinGecko, no un feed de bróker',rankCol:'#'},
pt:{cryptoTab:'Cripto principais',cryptoNote:'Top 50 da CoinGecko por valor de mercado, só como contexto. Sem semáforo aqui — só tokens de ações e ETFs da Solana recebem veredito. Cada linha abre a moeda na CoinGecko.',marketCapCol:'Valor de mercado',h1Col:'1h',d7Col:'7d',fxTitle:'Taxas indicativas da CoinGecko — não é feed de corretora',rankCol:'#'},
vi:{cryptoTab:'Crypto hàng đầu',cryptoNote:'Top 50 CoinGecko theo vốn hóa, chỉ để tham khảo bối cảnh. Không có đèn Bell Weather ở đây — chỉ token cổ phiếu và ETF Solana mới có nhận định. Mỗi dòng mở coin trên CoinGecko.',marketCapCol:'Vốn hóa',h1Col:'1g',d7Col:'7n',fxTitle:'Tỷ giá tham khảo CoinGecko — không phải feed sàn giao dịch',rankCol:'#'}};
for(const k of Object.keys(PASS24)) Object.assign(T[k],PASS24[k]);
const PASS25={
en:{overviewTitle:'Market overview',totalMcap:'Total crypto market cap',volume24:'24h volume',dominance:'Dominance',summaryTitle:'What the data says',bulletBreadth:'Bell Weather now: {c} calm, {h} choppy, {w} wait across {n} Solana stock/ETF tokens; {status}.',bulletGlobal:'CoinGecko global: market cap {m} ({p} in 24h), volume {v}, BTC dominance {b}, ETH {e}.',bulletAgenda:'Next official agenda item: {name}, {when} ({source}).',askTitle:'Bell data answers',askNote:'Fixed questions answered directly from the data on this page — no AI, no prediction, no buy or sell signal.',qBreadth:'How do the tokens look?',qThin:'Which pool is thinnest?',qGap:'Which gap is widest?',qAgenda:'What is next on the agenda?',qGlobal:'How big is crypto now?',aThin:'{token} has the thinnest main pool shown: {x}, light {light} {points}/7.',aGap:'{token} has the widest pool-to-pool gap shown: {p}; main pool {g} from its reference.',aMissing:'That data is not available in the current reading.',tabSummary:'Summary',tabInfo:'Info',tabPools:'Pools',tabNews:'News',tabSimilar:'Similar',tabHistory:'History',changedTitle:'What changed in the reading',changedNote:'Descriptive data only — this does not claim why the price moved.',changedLine:'Light {light} {points}/7 · main pool {p} in 24h · {g} from reference · pools disagree by {s} · {x} in the main pool · {v} 24h pool volume.',matchingNews:'Matching CoinGecko headline',noMatchingNews:'No current CoinGecko headline matches this token by coin id or title.',infoTitle:'Token info',issuer:'Issuer / product',typeCol:'Type',network:'Network',sourceCol:'Sources',historyTitle:'Recent combined-price history',historyNote:'Last real CoinGecko point of each UTC day from the 30-day history already fetched. Volume is rolling 24h at that point, not a daily total.',dateCol:'Date (UTC)',combinedPrice:'Combined price',changeCol:'vs previous row',rollingVolume:'Rolling 24h volume',similarTitle:'Similar tokens',equiv:'≈ {b} BTC · {s} SOL'},
id:{overviewTitle:'Ringkasan pasar',totalMcap:'Total market cap crypto',volume24:'Volume 24 jam',dominance:'Dominasi',summaryTitle:'Yang dikatakan data',bulletBreadth:'Bell Weather sekarang: {c} tenang, {h} bergejolak, {w} tunggu dari {n} token saham/ETF Solana; {status}.',bulletGlobal:'Global CoinGecko: market cap {m} ({p} dalam 24 jam), volume {v}, dominasi BTC {b}, ETH {e}.',bulletAgenda:'Agenda resmi terdekat: {name}, {when} ({source}).',askTitle:'Jawaban data Bell',askNote:'Pertanyaan tetap yang dijawab langsung dari data di halaman ini — tanpa AI, tanpa prediksi, tanpa sinyal beli atau jual.',qBreadth:'Bagaimana token-tokennya?',qThin:'Pool mana paling tipis?',qGap:'Selisih mana paling lebar?',qAgenda:'Agenda berikutnya apa?',qGlobal:'Seberapa besar crypto sekarang?',aThin:'{token} punya pool utama paling tipis yang ditampilkan: {x}, lampu {light} {points}/7.',aGap:'{token} punya selisih antar-pool paling lebar yang ditampilkan: {p}; pool utama {g} dari pembandingnya.',aMissing:'Data itu tidak ada di pembacaan sekarang.',tabSummary:'Ringkasan',tabInfo:'Info',tabPools:'Pool',tabNews:'Berita',tabSimilar:'Serupa',tabHistory:'Riwayat',changedTitle:'Yang berubah di pembacaan',changedNote:'Data deskriptif saja — ini tidak mengklaim sebab harga bergerak.',changedLine:'Lampu {light} {points}/7 · pool utama {p} dalam 24 jam · {g} dari pembanding · pool beda {s} · {x} di pool utama · volume pool 24 jam {v}.',matchingNews:'Judul CoinGecko yang cocok',noMatchingNews:'Tidak ada judul CoinGecko sekarang yang cocok dengan token ini menurut coin id atau judul.',infoTitle:'Info token',issuer:'Penerbit / produk',typeCol:'Tipe',network:'Jaringan',sourceCol:'Sumber',historyTitle:'Riwayat harga gabungan terbaru',historyNote:'Titik CoinGecko nyata terakhir tiap hari UTC dari histori 30 hari yang sudah diambil. Volume adalah rolling 24 jam di titik itu, bukan total harian.',dateCol:'Tanggal (UTC)',combinedPrice:'Harga gabungan',changeCol:'vs baris sebelumnya',rollingVolume:'Volume rolling 24 jam',similarTitle:'Token serupa',equiv:'≈ {b} BTC · {s} SOL'},
es:{overviewTitle:'Resumen del mercado',totalMcap:'Capitalización cripto total',volume24:'Volumen 24 h',dominance:'Dominio',summaryTitle:'Lo que dicen los datos',bulletBreadth:'Bell Weather ahora: {c} en calma, {h} agitados, {w} esperar entre {n} tokens de acciones/ETF de Solana; {status}.',bulletGlobal:'Global CoinGecko: capitalización {m} ({p} en 24 h), volumen {v}, dominio BTC {b}, ETH {e}.',bulletAgenda:'Siguiente agenda oficial: {name}, {when} ({source}).',askTitle:'Respuestas de datos Bell',askNote:'Preguntas fijas respondidas directamente con los datos de esta página: sin IA, sin predicción y sin señal de compra o venta.',qBreadth:'¿Cómo están los tokens?',qThin:'¿Qué pool es más fino?',qGap:'¿Qué brecha es mayor?',qAgenda:'¿Qué sigue en la agenda?',qGlobal:'¿Cuánto vale cripto ahora?',aThin:'{token} tiene el pool principal más fino mostrado: {x}, luz {light} {points}/7.',aGap:'{token} tiene la mayor brecha entre pools mostrada: {p}; pool principal {g} de su referencia.',aMissing:'Ese dato no está en la lectura actual.',tabSummary:'Resumen',tabInfo:'Info',tabPools:'Pools',tabNews:'Noticias',tabSimilar:'Similares',tabHistory:'Historial',changedTitle:'Qué cambió en la lectura',changedNote:'Solo datos descriptivos: no afirma por qué se movió el precio.',changedLine:'Luz {light} {points}/7 · pool principal {p} en 24 h · {g} de la referencia · pools difieren {s} · {x} en el pool principal · volumen 24 h {v}.',matchingNews:'Titular de CoinGecko coincidente',noMatchingNews:'Ningún titular actual de CoinGecko coincide por coin id o título.',infoTitle:'Info del token',issuer:'Emisor / producto',typeCol:'Tipo',network:'Red',sourceCol:'Fuentes',historyTitle:'Historial reciente del precio combinado',historyNote:'Último punto real de CoinGecko de cada día UTC del historial de 30 días ya obtenido. El volumen es móvil de 24 h en ese punto.',dateCol:'Fecha (UTC)',combinedPrice:'Precio combinado',changeCol:'vs fila anterior',rollingVolume:'Volumen móvil 24 h',similarTitle:'Tokens similares',equiv:'≈ {b} BTC · {s} SOL'},
pt:{overviewTitle:'Resumo do mercado',totalMcap:'Valor total do mercado cripto',volume24:'Volume 24 h',dominance:'Dominância',summaryTitle:'O que os dados dizem',bulletBreadth:'Bell Weather agora: {c} calmos, {h} agitados, {w} esperar entre {n} tokens de ações/ETFs da Solana; {status}.',bulletGlobal:'Global CoinGecko: valor de mercado {m} ({p} em 24 h), volume {v}, dominância BTC {b}, ETH {e}.',bulletAgenda:'Próxima agenda oficial: {name}, {when} ({source}).',askTitle:'Respostas de dados Bell',askNote:'Perguntas fixas respondidas diretamente com os dados desta página — sem IA, sem previsão e sem sinal de compra ou venda.',qBreadth:'Como estão os tokens?',qThin:'Qual pool é mais fina?',qGap:'Qual diferença é maior?',qAgenda:'O que vem na agenda?',qGlobal:'Qual o tamanho da cripto agora?',aThin:'{token} tem a pool principal mais fina mostrada: {x}, luz {light} {points}/7.',aGap:'{token} tem a maior diferença entre pools mostrada: {p}; pool principal {g} da referência.',aMissing:'Esse dado não está na leitura atual.',tabSummary:'Resumo',tabInfo:'Info',tabPools:'Pools',tabNews:'Notícias',tabSimilar:'Semelhantes',tabHistory:'Histórico',changedTitle:'O que mudou na leitura',changedNote:'Só dados descritivos — não afirma por que o preço se moveu.',changedLine:'Luz {light} {points}/7 · pool principal {p} em 24 h · {g} da referência · pools diferem {s} · {x} na pool principal · volume 24 h {v}.',matchingNews:'Manchete CoinGecko correspondente',noMatchingNews:'Nenhuma manchete atual da CoinGecko corresponde por coin id ou título.',infoTitle:'Info do token',issuer:'Emissor / produto',typeCol:'Tipo',network:'Rede',sourceCol:'Fontes',historyTitle:'Histórico recente do preço combinado',historyNote:'Último ponto real da CoinGecko de cada dia UTC do histórico de 30 dias já obtido. O volume é móvel de 24 h nesse ponto.',dateCol:'Data (UTC)',combinedPrice:'Preço combinado',changeCol:'vs linha anterior',rollingVolume:'Volume móvel 24 h',similarTitle:'Tokens semelhantes',equiv:'≈ {b} BTC · {s} SOL'},
vi:{overviewTitle:'Tổng quan thị trường',totalMcap:'Tổng vốn hóa crypto',volume24:'Khối lượng 24 giờ',dominance:'Thống trị',summaryTitle:'Dữ liệu cho thấy gì',bulletBreadth:'Bell Weather lúc này: {c} yên ổn, {h} biến động, {w} chờ trong {n} token cổ phiếu/ETF Solana; {status}.',bulletGlobal:'Toàn cầu CoinGecko: vốn hóa {m} ({p} trong 24 giờ), khối lượng {v}, BTC thống trị {b}, ETH {e}.',bulletAgenda:'Lịch chính thức gần nhất: {name}, {when} ({source}).',askTitle:'Trả lời từ dữ liệu Bell',askNote:'Câu hỏi cố định được trả lời trực tiếp từ dữ liệu trên trang này — không AI, không dự đoán, không tín hiệu mua hay bán.',qBreadth:'Các token thế nào?',qThin:'Pool nào mỏng nhất?',qGap:'Chênh lệch nào rộng nhất?',qAgenda:'Lịch tiếp theo là gì?',qGlobal:'Crypto hiện lớn đến đâu?',aThin:'{token} có pool chính mỏng nhất được hiển thị: {x}, đèn {light} {points}/7.',aGap:'{token} có chênh lệch giữa các pool rộng nhất được hiển thị: {p}; pool chính {g} so với tham chiếu.',aMissing:'Dữ liệu đó không có trong lần đọc hiện tại.',tabSummary:'Tóm tắt',tabInfo:'Thông tin',tabPools:'Pool',tabNews:'Tin tức',tabSimilar:'Tương tự',tabHistory:'Lịch sử',changedTitle:'Điều đã đổi trong lần đọc',changedNote:'Chỉ là dữ liệu mô tả — không khẳng định vì sao giá biến động.',changedLine:'Đèn {light} {points}/7 · pool chính {p} trong 24 giờ · {g} so với tham chiếu · các pool lệch {s} · {x} trong pool chính · khối lượng 24 giờ {v}.',matchingNews:'Tiêu đề CoinGecko khớp',noMatchingNews:'Không có tiêu đề CoinGecko hiện tại khớp token này theo coin id hoặc tiêu đề.',infoTitle:'Thông tin token',issuer:'Nhà phát hành / sản phẩm',typeCol:'Loại',network:'Mạng',sourceCol:'Nguồn',historyTitle:'Lịch sử giá gộp gần đây',historyNote:'Điểm CoinGecko thật cuối cùng của mỗi ngày UTC từ lịch sử 30 ngày đã lấy. Khối lượng là rolling 24 giờ tại điểm đó.',dateCol:'Ngày (UTC)',combinedPrice:'Giá gộp',changeCol:'so với dòng trước',rollingVolume:'Khối lượng rolling 24 giờ',similarTitle:'Token tương tự',equiv:'≈ {b} BTC · {s} SOL'}};
for(const k of Object.keys(PASS25)) Object.assign(T[k],PASS25[k]);
const PASS26={en:{highlights:'Highlights',hideH:'Hide',showH:'Show',allocation:'Allocation by paper value',global30:'Global market cap and volume, 30 days'},
id:{highlights:'Sorotan',hideH:'Sembunyikan',showH:'Tampilkan',allocation:'Alokasi menurut nilai kertas',global30:'Market cap dan volume global, 30 hari'},
es:{highlights:'Destacados',hideH:'Ocultar',showH:'Mostrar',allocation:'Asignación por valor en papel',global30:'Capitalización y volumen global, 30 días'},
pt:{highlights:'Destaques',hideH:'Ocultar',showH:'Mostrar',allocation:'Alocação por valor em papel',global30:'Valor e volume global, 30 dias'},
vi:{highlights:'Nổi bật',hideH:'Ẩn',showH:'Hiện',allocation:'Phân bổ theo giá trị giấy',global30:'Vốn hóa và khối lượng toàn cầu, 30 ngày'}};
for(const k of Object.keys(PASS26))Object.assign(T[k],PASS26[k]);
let highlightsOn=true;
const PASS27={
en:{trendTitle:'Trending searches',trendNote:'Most searched on CoinGecko, last 24h',gainersTitle:'Gainers 24h',losersTitle:'Losers 24h',top50Note:'Within the CoinGecko top 50 only',fearTitle:'Fear & Greed',fearNote:'CoinGecko index, 0–100 · context, not a signal',sortMcap:'Market cap',sent_extreme_fear:'Extreme fear',sent_fear:'Fear',sent_neutral:'Neutral',sent_greed:'Greed',sent_extreme_greed:'Extreme greed'},
id:{trendTitle:'Pencarian trending',trendNote:'Paling dicari di CoinGecko, 24 jam terakhir',gainersTitle:'Naik tertinggi 24 jam',losersTitle:'Turun terdalam 24 jam',top50Note:'Hanya di dalam 50 teratas CoinGecko',fearTitle:'Fear & Greed',fearNote:'Indeks CoinGecko, 0–100 · konteks, bukan sinyal',sortMcap:'Market cap',sent_extreme_fear:'Takut ekstrem',sent_fear:'Takut',sent_neutral:'Netral',sent_greed:'Serakah',sent_extreme_greed:'Serakah ekstrem'},
es:{trendTitle:'Búsquedas en tendencia',trendNote:'Lo más buscado en CoinGecko, últimas 24 h',gainersTitle:'Mayores subidas 24 h',losersTitle:'Mayores caídas 24 h',top50Note:'Solo dentro del top 50 de CoinGecko',fearTitle:'Miedo y codicia',fearNote:'Índice de CoinGecko, 0–100 · contexto, no una señal',sortMcap:'Capitalización',sent_extreme_fear:'Miedo extremo',sent_fear:'Miedo',sent_neutral:'Neutral',sent_greed:'Codicia',sent_extreme_greed:'Codicia extrema'},
pt:{trendTitle:'Buscas em alta',trendNote:'Mais buscados na CoinGecko, últimas 24 h',gainersTitle:'Maiores altas 24 h',losersTitle:'Maiores quedas 24 h',top50Note:'Só dentro do top 50 da CoinGecko',fearTitle:'Medo e ganância',fearNote:'Índice da CoinGecko, 0–100 · contexto, não é sinal',sortMcap:'Valor de mercado',sent_extreme_fear:'Medo extremo',sent_fear:'Medo',sent_neutral:'Neutro',sent_greed:'Ganância',sent_extreme_greed:'Ganância extrema'},
vi:{trendTitle:'Tìm kiếm thịnh hành',trendNote:'Được tìm nhiều nhất trên CoinGecko, 24 giờ qua',gainersTitle:'Tăng mạnh 24 giờ',losersTitle:'Giảm sâu 24 giờ',top50Note:'Chỉ trong top 50 CoinGecko',fearTitle:'Sợ hãi & Tham lam',fearNote:'Chỉ số CoinGecko, 0–100 · bối cảnh, không phải tín hiệu',sortMcap:'Vốn hóa',sent_extreme_fear:'Sợ hãi cực độ',sent_fear:'Sợ hãi',sent_neutral:'Trung lập',sent_greed:'Tham lam',sent_extreme_greed:'Tham lam cực độ'}};
for(const k of Object.keys(PASS27))Object.assign(T[k],PASS27[k]);
let cryptoSort='mcap';
const PASS32={en:{quoteBtn:'Check Jupiter route for {x}',quoteLine:'Jupiter route quote: about {n} {token} for {x} · price impact {p} · {time}. Read-only; routes change and this is not an order.',quoteErr:'Jupiter quote is unavailable right now. The paper estimate above still works.',filingsTitle:'Official company filings (SEC EDGAR)'},
id:{quoteBtn:'Cek rute Jupiter untuk {x}',quoteLine:'Quote rute Jupiter: sekitar {n} {token} untuk {x} · dampak harga {p} · {time}. Hanya baca; rute berubah dan ini bukan order.',quoteErr:'Quote Jupiter belum tersedia. Perkiraan kertas di atas tetap jalan.',filingsTitle:'Filing resmi perusahaan (SEC EDGAR)'},
es:{quoteBtn:'Ver ruta de Jupiter para {x}',quoteLine:'Cotización de ruta Jupiter: unos {n} {token} por {x} · impacto {p} · {time}. Solo lectura; no es una orden.',quoteErr:'La cotización de Jupiter no está disponible ahora.',filingsTitle:'Documentos oficiales (SEC EDGAR)'},
pt:{quoteBtn:'Ver rota da Jupiter para {x}',quoteLine:'Cotação de rota Jupiter: cerca de {n} {token} por {x} · impacto {p} · {time}. Só leitura; não é uma ordem.',quoteErr:'A cotação da Jupiter não está disponível agora.',filingsTitle:'Documentos oficiais (SEC EDGAR)'},
vi:{quoteBtn:'Kiểm tra tuyến Jupiter cho {x}',quoteLine:'Báo giá tuyến Jupiter: khoảng {n} {token} cho {x} · tác động giá {p} · {time}. Chỉ đọc; không phải lệnh.',quoteErr:'Báo giá Jupiter hiện không có.',filingsTitle:'Hồ sơ chính thức (SEC EDGAR)'}};
for(const k of Object.keys(PASS32))Object.assign(T[k],PASS32[k]);
const PASS33={en:{jupiterNote:'Jupiter may split the order across pools, so its route can differ from any single pool above. The read-only quote below is timestamped and is not an order.'},
id:{jupiterNote:'Jupiter bisa membagi order ke beberapa pool, jadi rutenya bisa beda dari pool mana pun di atas. Quote hanya-baca di bawah bertimestamp dan bukan order.'},
es:{jupiterNote:'Jupiter puede dividir la orden entre pools; la cotización de solo lectura lleva hora y no es una orden.'},
pt:{jupiterNote:'O Jupiter pode dividir a ordem entre pools; a cotação só de leitura tem hora e não é uma ordem.'},
vi:{jupiterNote:'Jupiter có thể chia lệnh qua nhiều pool; báo giá chỉ đọc có thời gian và không phải lệnh.'}};
for(const k of Object.keys(PASS33))Object.assign(T[k],PASS33[k]);
const extrasClient=new Map(),quoteClient=new Map();
const PASS31={en:{analysis:'Analysis',analysisNote:'Optional indicators from this pool’s real OHLCV — descriptive only, not a signal. Sparse intervals disable what they cannot support.',sparseInd:'not enough candles',hline:'Line at last price'},
id:{analysis:'Analisa',analysisNote:'Indikator opsional dari OHLCV nyata pool ini — deskriptif saja, bukan sinyal. Interval jarang menonaktifkan yang tidak cukup data.',sparseInd:'candle tidak cukup',hline:'Garis di harga terakhir'},
es:{analysis:'Análisis',analysisNote:'Indicadores opcionales del OHLCV real de este pool: solo descriptivos, no una señal.',sparseInd:'velas insuficientes',hline:'Línea en el último precio'},
pt:{analysis:'Análise',analysisNote:'Indicadores opcionais do OHLCV real desta pool — só descritivos, não é sinal.',sparseInd:'candles insuficientes',hline:'Linha no último preço'},
vi:{analysis:'Phân tích',analysisNote:'Chỉ báo tùy chọn từ OHLCV thật của pool này — chỉ mô tả, không phải tín hiệu.',sparseInd:'không đủ nến',hline:'Đường tại giá cuối'}};
for(const k of Object.keys(PASS31))Object.assign(T[k],PASS31[k]);
let analysis={};
function analysisFor(id){try{return JSON.parse(store.get('bellWeatherAnalysis')||'{}')[id]||{}}catch{return {}}}
function saveAnalysis(id,v){try{const all=JSON.parse(store.get('bellWeatherAnalysis')||'{}');all[id]=v;store.set('bellWeatherAnalysis',JSON.stringify(all))}catch{}}
const PASS30={en:{fragTitle:'Pool split',fragLine:'{p} in the main pool · {n} pools',alertLine:'On your list right now: {x}'},
id:{fragTitle:'Sebaran pool',fragLine:'{p} di pool utama · {n} pool',alertLine:'Di daftar kamu sekarang: {x}'},
es:{fragTitle:'Reparto de pools',fragLine:'{p} en el pool principal · {n} pools',alertLine:'En tu lista ahora: {x}'},
pt:{fragTitle:'Divisão das pools',fragLine:'{p} na pool principal · {n} pools',alertLine:'Na sua lista agora: {x}'},
vi:{fragTitle:'Phân bổ pool',fragLine:'{p} ở pool chính · {n} pool',alertLine:'Trong danh sách của bạn lúc này: {x}'}};
for(const k of Object.keys(PASS30))Object.assign(T[k],PASS30[k]);
const PASS29={
en:{official300:'CoinGecko top 300, 24h',derivTitle:'Perpetuals context',derivNote:'Largest open interest per coin · market data, not a signal',funding:'funding',oi:'open interest',heatTitle:'Bell gap map',heatNote:'Main Solana pool vs its reference, with the 7-check light · tap a tile',recentTitle:'Recently viewed',perfTitle:'Combined price',holdersTrend:'Holders, recent snapshots'},
id:{official300:'300 teratas CoinGecko, 24 jam',derivTitle:'Konteks perpetual',derivNote:'Open interest terbesar per coin · data pasar, bukan sinyal',funding:'funding',oi:'open interest',heatTitle:'Peta selisih Bell',heatNote:'Pool utama Solana vs pembandingnya, plus lampu 7 cek · ketuk kotak',recentTitle:'Baru dilihat',perfTitle:'Harga gabungan',holdersTrend:'Holder, snapshot terbaru'},
es:{official300:'Top 300 de CoinGecko, 24 h',derivTitle:'Contexto de perpetuos',derivNote:'Mayor interés abierto por moneda · datos, no una señal',funding:'funding',oi:'interés abierto',heatTitle:'Mapa de brechas Bell',heatNote:'Pool principal de Solana vs su referencia, con la luz de 7 chequeos',recentTitle:'Vistos recientemente',perfTitle:'Precio combinado',holdersTrend:'Titulares, capturas recientes'},
pt:{official300:'Top 300 da CoinGecko, 24 h',derivTitle:'Contexto de perpétuos',derivNote:'Maior interesse aberto por moeda · dados, não é sinal',funding:'funding',oi:'interesse aberto',heatTitle:'Mapa de diferenças Bell',heatNote:'Pool principal da Solana vs referência, com a luz de 7 checagens',recentTitle:'Vistos recentemente',perfTitle:'Preço combinado',holdersTrend:'Detentores, capturas recentes'},
vi:{official300:'Top 300 CoinGecko, 24 giờ',derivTitle:'Bối cảnh perpetual',derivNote:'Open interest lớn nhất mỗi coin · dữ liệu, không phải tín hiệu',funding:'funding',oi:'open interest',heatTitle:'Bản đồ chênh lệch Bell',heatNote:'Pool chính Solana so với tham chiếu, kèm đèn 7 kiểm tra',recentTitle:'Xem gần đây',perfTitle:'Giá gộp',holdersTrend:'Người nắm giữ, snapshot gần đây'}};
for(const k of Object.keys(PASS29))Object.assign(T[k],PASS29[k]);
const PASS28={en:{theme:'Theme',themeSystem:'System',themeLight:'Light',themeDark:'Dark'},
id:{theme:'Tema',themeSystem:'Sistem',themeLight:'Terang',themeDark:'Gelap'},
es:{theme:'Tema',themeSystem:'Sistema',themeLight:'Claro',themeDark:'Oscuro'},
pt:{theme:'Tema',themeSystem:'Sistema',themeLight:'Claro',themeDark:'Escuro'},
vi:{theme:'Giao diện',themeSystem:'Hệ thống',themeLight:'Sáng',themeDark:'Tối'}};
for(const k of Object.keys(PASS28))Object.assign(T[k],PASS28[k]);

function globalChartHTML(o){const t=T[lang],mc=o.marketCapChart||[],vo=o.volumeChart||[];
 if(mc.length<3)return '';
 const W=720,H=150,vs=mc.map(x=>x[1]),mn=Math.min(...vs),mx=Math.max(...vs),vmx=Math.max(1,...vo.map(x=>x[1]));
 const X=i=>i/(mc.length-1)*(W-16)+8,Y=v=>H-28-(v-mn)/Math.max(1,mx-mn)*(H-48);
 const line=mc.map((x,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(x[1]).toFixed(1)).join(' ');
 const bars=vo.map((x,i)=>{const h=x[1]/vmx*26;return `<rect x="${(X(Math.min(i,mc.length-1))-3).toFixed(1)}" y="${(H-4-h).toFixed(1)}" width="6" height="${h.toFixed(1)}" rx="2" class="ov-bar"/>`}).join('');
 const zones=mc.map((x,i)=>{const d=new Date(x[0]).toLocaleDateString(LOCALES[lang],{month:'short',day:'numeric'});
  const tip=`${d} · ${t.totalMcap} ${compact(x[1])}${vo[i]?` · ${t.volume24} ${compact(vo[i][1])}`:''}`;
  return `<circle class="ov-zone" tabindex="0" role="img" aria-label="${esc(tip)}" data-tip="${esc(tip)}" cx="${X(i).toFixed(1)}" cy="${Y(x[1]).toFixed(1)}" r="12"><title>${esc(tip)}</title></circle>`}).join('');
 return `<figure class="ov-chart"><figcaption>${t.global30}</figcaption>
  <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(t.global30)}">${bars}<path d="${line}" class="ov-line"/>${zones}</svg>
  <p class="ov-tip" aria-live="polite"></p></figure>`;}
function mountOverview(){document.querySelectorAll('[data-highlights]').forEach(b=>b.onclick=()=>{
  highlightsOn=!highlightsOn;store.set('bellWeatherHighlights',highlightsOn?'1':'0');render()});
 document.querySelectorAll('.ov-chart').forEach(c=>{const tip=c.querySelector('.ov-tip');
  c.querySelectorAll('.ov-zone').forEach(z=>{const show=()=>{tip.textContent=z.dataset.tip;
    c.querySelectorAll('.ov-zone.on').forEach(x=>x.classList.remove('on'));z.classList.add('on')};
   z.addEventListener('pointerenter',show);z.addEventListener('focus',show);z.addEventListener('click',show)})});}
const VIEWS=['today','market','asset','watch','learn'];
const LOCALES={en:'en-US',id:'id-ID',es:'es-419',pt:'pt-BR',vi:'vi-VN'};
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
highlightsOn=store.get('bellWeatherHighlights')!=='0';
const watchIds=()=>{try{const w=JSON.parse(store.get('bellWeatherWatch')||'[]');return Array.isArray(w)?w.filter(x=>typeof x==='string'):[]}catch{return []}};
const pinIds=()=>{try{const w=JSON.parse(store.get('bellWeatherCalmPins')||'[]');return Array.isArray(w)?[...new Set(w.filter(x=>typeof x==='string'))]:[]}catch{return []}};
let dailySession=null;
function updateDailySession(fresh){
 const at=Date.parse(fresh.generatedAt)||Date.now();
 if(!dailySession){
  let stored=null;try{stored=validDailySnapshot(JSON.parse(store.get('bellWeatherDailySnapshot')||'null'))}catch{}
  const cmp=compareDailySnapshot(stored,fresh.assets,dailyAssetIds(watchIds(),fresh.assets),at);
  dailySession={state:cmp.state,baseline:cmp.baseline,baselineSaved:cmp.state!=='tooSoon'};
  // First visit seeds the baseline. A shown comparison advances it, while
  // the old snapshot stays in memory so auto-refresh cannot erase the card.
  if(cmp.state!=='tooSoon')store.set('bellWeatherDailySnapshot',JSON.stringify(makeDailySnapshot(fresh.assets,at)));
  return;
 }
 if(dailySession.state==='tooSoon'){
  const cmp=compareDailySnapshot(dailySession.baseline,fresh.assets,dailyAssetIds(watchIds(),fresh.assets),at);
  if(cmp.state==='ready'){dailySession.state='ready';
   store.set('bellWeatherDailySnapshot',JSON.stringify(makeDailySnapshot(fresh.assets,at)));}}
}
const urlQ=new URLSearchParams(location.search),urlLang=urlQ.get('lang');if(LOCALES[urlLang])store.set('bellWeatherLang',urlLang);
let filter='all',notice=null,loadState='loading',lang=LOCALES[urlLang]?urlLang:(LOCALES[store.get('bellWeatherLang')]?store.get('bellWeatherLang'):'en'),data=null,selected=/^[a-z]{2,8}$/.test(urlQ.get('asset')||'')?urlQ.get('asset'):'tsla',currency=/^[A-Z0-9]{2,10}$/.test(urlQ.get('currency')||'')?urlQ.get('currency'):(/^[A-Z0-9]{2,10}$/.test(store.get('bellWeatherCurrency')||'')?store.get('bellWeatherCurrency'):'USD'),amount=100,chartRange='30d',poolsExpanded=false,query='',sortKey='liquidity',sortDir=-1,chartLoading=false,chartError=false,loadingNow=false,view=VIEWS.includes(urlQ.get('view'))?urlQ.get('view'):'today';
const chartCache=new Map();
const $=s=>document.querySelector(s);
// Every upstream field is USD and all scoring stays USD. money()/compact()
// are the single display conversion point, using CoinGecko rates supplied
// by our server; without a rate the display honestly falls back to USD.
const cur=()=>(currency==='USD'||data?.fx?.rates?.[currency]>0)?currency:'USD';
const rate=()=>cur()==='USD'?1:data.fx.rates[cur()];
const sigNum=v=>{const a=Math.abs(v);
 if(a>0&&a<1)return new Intl.NumberFormat(LOCALES[lang],{maximumSignificantDigits:6}).format(v);
 return v.toLocaleString(LOCALES[lang],{maximumFractionDigits:a>=1000?0:a>=100?2:4})};
const fiatDigits={};
const money=(n,d=2)=>{if(n==null)return '—';const c=cur(),v=Number(n)*rate();
 if(curMeta(c).type!=='fiat'||!/^[A-Z]{3}$/.test(c))return sigNum(v)+' '+c;
 try{const def=fiatDigits[c]??=(new Intl.NumberFormat(LOCALES[lang],{style:'currency',currency:c}).resolvedOptions().maximumFractionDigits);
  const digits=d===0?0:def;
  return new Intl.NumberFormat(LOCALES[lang],{style:'currency',currency:c,currencyDisplay:'narrowSymbol',minimumFractionDigits:digits,maximumFractionDigits:digits}).format(v)}
 catch{return sigNum(v)+' '+c}};
const compact=n=>{if(n==null)return '—';const c=cur(),v=Number(n)*rate();
 if(Math.abs(v)<1)return sigNum(v)+' '+c;
 if(curMeta(c).type!=='fiat'||!/^[A-Z]{3}$/.test(c))return Intl.NumberFormat(LOCALES[lang],{notation:'compact',maximumFractionDigits:1}).format(v)+' '+c;
 try{return new Intl.NumberFormat(LOCALES[lang],{style:'currency',currency:c,currencyDisplay:'narrowSymbol',notation:'compact',maximumFractionDigits:1}).format(v)}
 catch{return Intl.NumberFormat(LOCALES[lang],{notation:'compact',maximumFractionDigits:1}).format(v)+' '+c}};
// Coin prices can be far below one unit (DOGE); keep significant digits.
const coinMoney=n=>{if(n==null)return '—';const v=Number(n)*rate();
 if(Math.abs(v)>=1)return money(n);
 try{return new Intl.NumberFormat(LOCALES[lang],{style:'currency',currency:cur(),currencyDisplay:'narrowSymbol',maximumSignificantDigits:4}).format(v)}
 catch{return sigNum(v)+' '+cur()}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct=n=>(n>0?'+':'')+Number(n).toLocaleString(LOCALES[lang],{minimumFractionDigits:2,maximumFractionDigits:2})+'%';
const fill=(str,o)=>Object.entries(o).reduce((a,[k,v])=>a.replaceAll('{'+k+'}',v),str);
const countdown=mins=>formatCountdown(mins,lang);
function text(){document.documentElement.lang=lang;document.title=T[lang].docTitle;document.querySelectorAll('[data-t]').forEach(e=>e.innerHTML=T[lang][e.dataset.t]);
 $('#langCode').textContent=lang.toUpperCase();$('#langFlag').innerHTML=flagImg(LANGUAGES.find(x=>x[0]===lang)[3]);$('#lang').setAttribute('aria-label',T[lang].language+': '+LANGUAGES.find(x=>x[0]===lang)[1]);
 $('#langMenu').setAttribute('aria-label',T[lang].language);
 $('#langMenu').innerHTML=LANGUAGES.map(([code,name,short,flag])=>`<button type="button" class="lang-option ${code===lang?'on':''}" role="option" aria-selected="${code===lang}" data-lang="${code}" tabindex="-1"><span class="lang-check" aria-hidden="true">${code===lang?'✓':''}</span><span class="opt-name">${flagImg(flag)}${name}</span><small>${short}</small></button>`).join('');

 $('#curCode').textContent=cur();$('#curFlag').innerHTML=curIcon(cur());
 $('#currency').setAttribute('aria-label',T[lang].currency+': '+cur());$('#curMenu').setAttribute('aria-label',T[lang].currency);

 $('#curMenu').innerHTML=currencyMenuHTML('data-cur');wireCurrencySearch($('#curMenu'));
 const q=$('#assetSearch');q.placeholder=T[lang].searchAssets;q.setAttribute('aria-label',T[lang].searchAssets);const hs=$('#headSearch');if(hs){hs.placeholder=T[lang].searchAssets;hs.setAttribute('aria-label',T[lang].searchAssets)}const ts=$('#themeSel');if(ts){ts.setAttribute('aria-label',T[lang].theme);ts.options[0].textContent=T[lang].themeSystem;ts.options[1].textContent=T[lang].themeLight;ts.options[2].textContent=T[lang].themeDark}}
const CHARTS=new Map();let chartSeq=0;
function chartHTML(points,label,height=250){
 const pts=(points||[]).filter(p=>Number.isFinite(p[0])&&p[1]>0);
 if(pts.length<2)return '';
 const id='chart'+(++chartSeq);CHARTS.set(id,{points:pts,label,height});
 label+=` · ${money(pts[0][1])} → ${money(pts.at(-1)[1])} · ${T[lang].rangeHigh} ${money(Math.max(...pts.map(x=>x[1])))} · ${T[lang].rangeLow} ${money(Math.min(...pts.map(x=>x[1])))}`;
 return `<div class="chart-wrap"><div class="chart-box" id="${id}" tabindex="0" role="img" aria-label="${esc(label)}"></div><div class="chart-read" id="${id}-read"></div></div>`;
}
function mountChart(el){
 const {points,label,height}=CHARTS.get(el.id);let idx=points.length-1,geom=null;
 const read=document.getElementById(el.id+'-read');
 const spanDays=(points.at(-1)[0]-points[0][0])/864e5;
 const day=ts=>spanDays<=2?new Date(ts).toLocaleTimeString(LOCALES[lang],{hour:'2-digit',minute:'2-digit'}):spanDays>400?new Date(ts).toLocaleDateString(LOCALES[lang],{month:'short',year:'numeric'}):new Date(ts).toLocaleDateString(LOCALES[lang],{month:'short',day:'numeric'});
 const full=ts=>new Date(ts).toLocaleString(LOCALES[lang],{year:spanDays>120?'numeric':undefined,month:'short',day:'numeric',hour:spanDays>120?undefined:'2-digit',minute:spanDays>120?undefined:'2-digit'});
 function draw(){
  const w=Math.max(280,el.clientWidth||320),h=height,L=74,R=12,Tp=14,B=34;
  const vs=points.map(p=>p[1]);let min=Math.min(...vs),max=Math.max(...vs);
  const pad=(max-min||max*.01||1)*.08;min-=pad;max+=pad;
  const t0=points[0][0],t1=points.at(-1)[0],span=(t1-t0)||1;
  const priceB=h-B; // no volume bars: market_chart volume is rolling 24h at each timestamp, not per-interval
  const X=ts=>L+(ts-t0)/span*(w-L-R),Y=v=>Tp+(max-v)/(max-min)*(priceB-Tp);
  const dir=vs.at(-1)>=vs[0]?'up':'down',tone=dir==='up'?'#0a7a4b':'#cf2e2e';
  geom={w,h,L,R,X,Y,t0,span};
  const ticks=[0,1,2,3].map(i=>min+(max-min)*i/3);
  const nX=w<430?3:4,xticks=Array.from({length:nX},(_,i)=>t0+span*i/(nX-1));
  const line=points.map(p=>`${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ');
  const [cts,cv]=points[idx];
  el.innerHTML=`<svg class="${dir}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
   <defs><linearGradient id="${el.id}-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${tone}" stop-opacity=".34"/><stop offset="65%" stop-color="${tone}" stop-opacity=".10"/><stop offset="100%" stop-color="${tone}" stop-opacity="0"/></linearGradient></defs>
   ${ticks.map(v=>`<line class="grid" x1="${L}" x2="${w-R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="axis" x="${L-8}" y="${Y(v)+5}" text-anchor="end">${money(v)}</text>`).join('')}
   ${xticks.map((ts,i)=>`<text class="axis" x="${X(ts)}" y="${h-8}" text-anchor="${i===0?'start':i===nX-1?'end':'middle'}">${day(ts)}</text>`).join('')}
   <polygon class="area" style="fill:url(#${el.id}-grad)" points="${L},${priceB} ${line} ${w-R},${priceB}"/>
   <line class="last-line" x1="${L}" x2="${w-R}" y1="${Y(vs.at(-1))}" y2="${Y(vs.at(-1))}"/>
   <polyline class="line" points="${line}"/>
   <circle class="last-pt" cx="${X(t1)}" cy="${Y(vs.at(-1))}" r="4"/><text class="last-label" x="${w-R-6}" y="${Math.max(14,Y(vs.at(-1))-8)}" text-anchor="end">${money(vs.at(-1))}</text>
   <line class="cross" x1="${X(cts)}" x2="${X(cts)}" y1="${Tp}" y2="${h-B}"/><line class="cross" x1="${L}" x2="${w-R}" y1="${Y(cv)}" y2="${Y(cv)}"/><circle class="pt" cx="${X(cts)}" cy="${Y(cv)}" r="5.5"/></svg>
   <span class="chart-tip"></span>`;
  const tip=el.querySelector('.chart-tip');
  const cvol=points[idx][2],cchg=(cv-vs[0])/vs[0]*100;
  tip.innerHTML=`<b>${money(cv)}</b> <span class="${cchg>=0?'up':'down'}">${pct(cchg)}</span><small>${full(cts)}${cvol>0?` · ${T[lang].chartVolume} ${compact(cvol)}`:''}</small>`;
  tip.classList.add('on');const tw=tip.offsetWidth||150;
  tip.style.left=Math.min(w-tw/2-4,Math.max(tw/2+4,X(cts)))+'px';tip.style.top=Math.max(44,Y(cv))+'px';
  tip.classList.toggle('on',el.dataset.active==='1');
  read.innerHTML=`<span>${full(cts)}</span><b>${money(cv)}</b><span>${T[lang].chartHint}</span>`;
  el.setAttribute('aria-label',`${label}. ${full(cts)}: ${money(cv)}`);
 }
 const pick=clientX=>{if(!geom)return;const r=el.getBoundingClientRect();
  const ts=geom.t0+((clientX-r.left-geom.L)/(geom.w-geom.L-geom.R))*geom.span;
  let best=0;points.forEach((p,i)=>{if(Math.abs(p[0]-ts)<Math.abs(points[best][0]-ts))best=i});
  if(best!==idx){idx=best;draw()}else draw();};
 el.addEventListener('pointerdown',e=>{el.dataset.active='1';el.setPointerCapture?.(e.pointerId);pick(e.clientX)});
 el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||el.dataset.active==='1'){el.dataset.active='1';pick(e.clientX)}});
 el.addEventListener('pointerleave',()=>{el.dataset.active='';draw()});
 el.addEventListener('pointercancel',()=>{el.dataset.active='';draw()});
 el.addEventListener('keydown',e=>{const step=e.shiftKey?10:1;let n=null;
  if(e.key==='ArrowLeft')n=idx-step;else if(e.key==='ArrowRight')n=idx+step;
  else if(e.key==='Home')n=0;else if(e.key==='End')n=points.length-1;
  if(n!=null){e.preventDefault();el.dataset.active='1';idx=Math.max(0,Math.min(points.length-1,n));draw()}});
 draw();
 if(window.ResizeObserver){let last=el.clientWidth;new ResizeObserver(()=>{if(el.clientWidth&&Math.abs(el.clientWidth-last)>4){last=el.clientWidth;draw()}}).observe(el)}
}

function candleHTML(candles,label,height=280){
 if(!candles||candles.length<2)return '';
 const id='chart'+(++chartSeq);CHARTS.set(id,{candles,label,height,candle:true});
 label+=` · ${money(candles[0][4])} → ${money(candles.at(-1)[4])} · ${T[lang].rangeHigh} ${money(Math.max(...candles.map(c=>c[2])))} · ${T[lang].rangeLow} ${money(Math.min(...candles.map(c=>c[3])))}`;
 return `<div class="chart-wrap"><div class="chart-read candle-read" id="${id}-read" aria-live="polite"></div><div class="chart-box candle-box" id="${id}" tabindex="0" role="img" aria-label="${esc(label)}"></div></div>`;
}
function mountCandle(el){
 const {candles,label,height}=CHARTS.get(el.id);let idx=candles.length-1,geom=null;
 const read=document.getElementById(el.id+'-read');
 const spanDays=(candles.at(-1)[0]-candles[0][0])/864e5;
 const day=ts=>spanDays<=2?new Date(ts).toLocaleTimeString(LOCALES[lang],{hour:'2-digit',minute:'2-digit'}):new Date(ts).toLocaleDateString(LOCALES[lang],{month:'short',day:'numeric'});
 const full=ts=>new Date(ts).toLocaleString(LOCALES[lang],{month:'short',day:'numeric',hour:spanDays>60?undefined:'2-digit',minute:spanDays>60?undefined:'2-digit'});
 function draw(){
  const w=Math.max(280,el.clientWidth||320),h=height,L=74,R=12,Tp=14,B=34;
  let min=Math.min(...candles.map(c=>c[3])),max=Math.max(...candles.map(c=>c[2]));
  const pad=(max-min||max*.01||1)*.06;min-=pad;max+=pad;
  const volH=Math.round(h*.16),priceB=h-B-volH-8,volMax=Math.max(...candles.map(c=>c[5]))||1;
  const step=(w-L-R)/candles.length,X=i=>L+step*(i+.5),Y=v=>Tp+(max-v)/(max-min)*(priceB-Tp);
  geom={w,L,step};
  const ticks=[0,1,2,3].map(i=>min+(max-min)*i/3);
  const nX=w<430?3:4,xticks=Array.from({length:nX},(_,i)=>Math.round((candles.length-1)*i/(nX-1)));
  const bw=Math.max(1.5,Math.min(14,step*.66));
  const closes=candles.map(c=>c[4]);
  const maLine=(period,cls)=>{if(!showMA||candles.length<period)return '';
   const ma=movingAverage(closes,period);
   const pts=ma.map((v,i)=>v==null?null:`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).filter(Boolean);
   return pts.length>1?`<polyline class="${cls}" points="${pts.join(' ')}"/>`:''};
  const c=candles[idx],last=candles.at(-1)[4];
  el.innerHTML=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
   ${ticks.map(v=>`<line class="grid" x1="${L}" x2="${w-R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="axis" x="${L-8}" y="${Y(v)+5}" text-anchor="end">${money(v)}</text>`).join('')}
   ${xticks.map((i,j)=>`<text class="axis" x="${X(i)}" y="${h-8}" text-anchor="${j===0?'start':j===nX-1?'end':'middle'}">${day(candles[i][0])}</text>`).join('')}
   ${candles.map((k,i)=>k[5]>0?`<rect class="vol ${k[4]>=k[1]?'up':'down'}" x="${(X(i)-bw/2).toFixed(1)}" y="${(h-B-k[5]/volMax*volH).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1,k[5]/volMax*volH).toFixed(1)}" rx="1"/>`:'').join('')}
   <line class="last-line" x1="${L}" x2="${w-R}" y1="${Y(last)}" y2="${Y(last)}"/>
   ${candles.map((k,i)=>{const up=k[4]>=k[1],y1=Y(Math.max(k[1],k[4])),y2=Y(Math.min(k[1],k[4]));
     return `<g class="candle ${up?'up':'down'}"><line x1="${X(i).toFixed(1)}" x2="${X(i).toFixed(1)}" y1="${Y(k[2]).toFixed(1)}" y2="${Y(k[3]).toFixed(1)}"/><rect x="${(X(i)-bw/2).toFixed(1)}" y="${y1.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1.2,y2-y1).toFixed(1)}" rx="1"/></g>`}).join('')}
   ${maLine(7,'ma7')}${maLine(25,'ma25')}
   ${(()=>{if(!analysis.on)return '';
     const line=(vs,cls)=>{const pts=vs.map((v,i)=>v==null?null:`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).filter(Boolean);
      return pts.length>1?`<polyline class="${cls}" points="${pts.join(' ')}"/>`:''};
     let o='';
     if(analysis.ema)o+=line(ema(closes,12),'ema12')+line(ema(closes,26),'ema26');
     if(analysis.bb){const b=bollinger(closes);o+=line(b.upper,'bb')+line(b.lower,'bb')}
     if(analysis.vwap)o+=line(vwap(candles),'vwap');
     if(analysis.fib){const hi=Math.max(...candles.map(c=>c[2])),lo=Math.min(...candles.map(c=>c[3]));
      o+=[0,.236,.382,.5,.618,.786,1].map(f=>{const v=hi-(hi-lo)*f;
       return `<line class="fib" x1="${L}" x2="${w-R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="axis fib-t" x="${w-R-2}" y="${Y(v)-3}" text-anchor="end">${(f*100).toFixed(1)}%</text>`}).join('')}
     if(analysis.hline>0)o+=`<line class="hline" x1="${L}" x2="${w-R}" y1="${Y(analysis.hline)}" y2="${Y(analysis.hline)}"/>`;
     return o})()}
   <line class="cross" x1="${X(idx)}" x2="${X(idx)}" y1="${Tp}" y2="${h-B}"/></svg>
   `;
  const chg=(c[4]-c[1])/c[1]*100; // readout lives in the chart header, never over the candles
  read.innerHTML=`<span>${full(c[0])}</span><b>O ${money(c[1])} H ${money(c[2])} L ${money(c[3])} C ${money(c[4])}</b><span class="${chg>=0?'up':'down'}">${pct(chg)}</span><span>${T[lang].volInterval} ${compact(c[5])}</span>`;
  el.setAttribute('aria-label',`${label}. ${full(c[0])}: O ${money(c[1])}, H ${money(c[2])}, L ${money(c[3])}, C ${money(c[4])}`);
 }
 const pick=clientX=>{if(!geom)return;const r=el.getBoundingClientRect();
  idx=Math.max(0,Math.min(candles.length-1,Math.floor((clientX-r.left-geom.L)/geom.step)));draw()};
 el.addEventListener('pointerdown',e=>{el.dataset.active='1';el.setPointerCapture?.(e.pointerId);pick(e.clientX)});
 el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||el.dataset.active==='1'){el.dataset.active='1';pick(e.clientX)}});
 el.addEventListener('pointerleave',()=>{el.dataset.active='';draw()});
 el.addEventListener('pointercancel',()=>{el.dataset.active='';draw()});
 el.addEventListener('keydown',e=>{const stepN=e.shiftKey?10:1;let n=null;
  if(e.key==='ArrowLeft')n=idx-stepN;else if(e.key==='ArrowRight')n=idx+stepN;
  else if(e.key==='Home')n=0;else if(e.key==='End')n=candles.length-1;
  if(n!=null){e.preventDefault();el.dataset.active='1';idx=Math.max(0,Math.min(candles.length-1,n));draw()}});
 draw();
 if(window.ResizeObserver){let lastW=el.clientWidth;new ResizeObserver(()=>{if(el.clientWidth&&Math.abs(el.clientWidth-lastW)>4){lastW=el.clientWidth;draw()}}).observe(el)}
}
function chartToolHTML(a,activeChart,chartPts,chartChange,shortHistory,rangeLabel){
 const t=T[lang],cd=candleCache.get(a.id+':'+candleInterval),candle=chartMode==='candle';analysis=analysisFor(a.id);
 const sub=candle&&cd?`<b>${money(cd.chart.lastPrice)}</b> <span class="${cd.chart.changePct>=0?'up':'down'}">${pct(cd.chart.changePct)}</span> ${t.inRange}`
  :`<b>${money(activeChart.lastPrice)}</b> <span class="${chartChange>=0?'up':'down'}">${pct(chartChange)}</span> ${t.inRange}`;
 const modeSeg=`<div class="seg mode-seg" role="group" aria-label="${esc(t.modeArea)} / ${esc(t.modeCandle)}">${[['area',t.modeArea],['candle',t.modeCandle]].map(([m2,label])=>`<button type="button" class="seg-btn ${chartMode===m2?'on':''}" data-chart-mode="${m2}" aria-pressed="${chartMode===m2}">${label}</button>`).join('')}</div>`;
 const rangeSeg=candle
  ?`<div class="seg" role="group" aria-label="${t.chartRange}">${CANDLE_INTERVALS.map(i=>`<button type="button" class="seg-btn ${candleInterval===i?'on':''}" data-interval="${i}" aria-pressed="${candleInterval===i}" ${candleLoading?'disabled':''}>${candleLoading===i?'…':t['int'+i]}</button>`).join('')}</div>`
  :`<div class="seg" role="group" aria-label="${t.chartRange}">${CHART_RANGES.map(r=>`<button type="button" class="seg-btn ${chartRange===r?'on':''}" data-range="${r}" aria-pressed="${chartRange===r}" ${chartLoading?'disabled':''}>${chartLoading===r?'…':rangeLabel(r)}</button>`).join('')}</div>`;
 const body=candle
  ?`${candleLoading?`<p class="hint" role="status">${t.candleLoading}</p>`:''}${candleError?`<p class="hint bad" role="alert">${t.candleError}</p>`:''}${cd?`${candleHTML(cd.chart.candles,t.candleTitle+' · '+t['int'+candleInterval],chartExpanded?460:300)}<div class="candle-meta"><span>${t.rangeHigh} <b>${money(cd.chart.high)}</b></span><span>${t.rangeLow} <b>${money(cd.chart.low)}</b></span><button type="button" class="watch ma-toggle ${showMA?'on':''}" id="maToggle" aria-pressed="${showMA}">${t.maToggle}</button></div>${(()=>{const cs=cd.chart.candles,closes=cs.map(c=>c[4]);
    const chip=(k,label,ok=true)=>`<button type="button" class="ask-chip ${analysis[k]?'on':''}" data-ind="${k}" aria-pressed="${!!analysis[k]}" ${ok?'':'disabled title="'+esc(t.sparseInd)+'"'}>${label}</button>`;
    const r=rsi(closes).filter(v=>v!=null).at(-1),m=macd(closes),mv=m.line.filter(v=>v!=null).at(-1);
    return `<div class="analysis-row"><button type="button" class="ask-chip ${analysis.on?'on':''}" data-ind="on" aria-pressed="${!!analysis.on}">${t.analysis}</button>
    ${analysis.on?chip('ema','EMA 12/26',cs.length>=26)+chip('bb','Bollinger',cs.length>=20)+chip('vwap','VWAP',cs.some(c=>c[5]>0))+chip('fib','Fibonacci')+chip('hline',t.hline)
      +`<span class="ind-read">RSI 14 <b>${r==null?t.sparseInd:r.toFixed(1)}</b> · MACD <b>${mv==null?t.sparseInd:mv.toFixed(3)}</b></span><small>${t.analysisNote}</small>`:''}</div>`})()}
   <p class="pool-note">${fill(t.candleSource,{base:esc(cd.base),quote:esc(cd.quote)})}</p>`:''}`
  :`${chartLoading?`<p class="hint" role="status">${t.chartLoading}</p>`:''}${chartError?`<p class="hint bad" role="alert">${t.chartError}</p>`:''}${chartHTML(chartPts,t.chartTitle+' · '+rangeLabel(chartRange),chartExpanded?460:280)}${shortHistory?`<p class="pool-note">${fill(t.historySince,{d:new Date(chartPts[0][0]).toLocaleDateString(LOCALES[lang],{year:'numeric',month:'short',day:'numeric'})})}</p>`:''}<div class="range-static" role="img" aria-label="${t.rangeLow} ${money(activeChart.low??activeChart.low30d)}, ${t.today} ${money(activeChart.lastPrice)}, ${t.rangeHigh} ${money(activeChart.high??activeChart.high30d)}"><div class="range-track"><span class="range-tick" style="left:${Math.min(100,Math.max(0,activeChart.rangePositionPct))}%"></span></div><div class="range-labels"><span>${t.rangeLow}<b>${money(activeChart.low??activeChart.low30d)}</b></span><span class="mid">${t.today} · ${Math.round(activeChart.rangePositionPct)}%<b>${money(activeChart.lastPrice)}</b></span><span class="end">${t.rangeHigh}<b>${money(activeChart.high??activeChart.high30d)}</b></span></div></div>`;
 return `<div class="tool chart-tool ${chartExpanded?'chart-expanded':''}"><div class="chart-head"><div><h3>${candle?t.candleTitle:t.chartTitle}</h3><p class="chart-sub">${sub}</p></div>${modeSeg}${rangeSeg}<button type="button" class="watch chart-expand" id="chartExpand" aria-expanded="${chartExpanded}">${chartExpanded?'⤡ '+t.shrinkChart:'⤢ '+t.expandChart}</button></div>${body}</div>`;
}
function mountCharts(){document.querySelectorAll('.chart-box').forEach(el=>CHARTS.get(el.id)?.candle?mountCandle(el):mountChart(el))}
function sparkHTML(vs){const p=(vs||[]).filter(v=>v>0);if(p.length<2)return '—';
 const step=Math.max(1,Math.floor(p.length/40)),q=p.filter((_,i)=>i%step===0||i===p.length-1);
 const min=Math.min(...q),max=Math.max(...q),span=(max-min)||1;
 const pts=q.map((v,i)=>`${(i/(q.length-1)*86+2).toFixed(1)},${(26-(v-min)/span*22).toFixed(1)}`).join(' ');
 return `<svg class="spark ${q.at(-1)>=q[0]?'up':'down'}" viewBox="0 0 90 30" width="90" height="30" aria-hidden="true"><polyline points="${pts}"/></svg>`}
function syncUrl(){try{const u=new URL(location.href);u.search=new URLSearchParams({view,asset:selected,lang,currency:cur()});history.replaceState(null,'',u)}catch{}}
function renderNotice(){
 const t=T[lang],box=$('#notice');if(!box)return;
 if(notice){box.innerHTML=`<div class="notice error" role="alert"><span>${t.refreshFailed}</span><button type="button" id="noticeRetry">${t.retry}</button></div>`;
  $('#noticeRetry').onclick=()=>load();return}
 const stale=data&&(data.rateLimited||data.assets.some(a=>a.stale));
 box.innerHTML=stale?`<div class="notice"><span>${t.staleNotice}</span></div>`:'';
}

function goView(v,focus=true){if(!VIEWS.includes(v))return;view=v;
 if(v==='watch')filter='watch';else if(v==='market'&&filter==='watch')filter='all';
 render();syncUrl();scrollTo({top:0,behavior:'instant'});
 if(focus)document.querySelector(`[data-view="${v}"]`)?.focus()}
function renderNav(){const t=T[lang];document.body.dataset.view=view;
 const items=[['today',ICON.today,t.navToday],['market',ICON.market,t.navMarket],['asset',ICON.asset,t.navAsset],['watch',ICON.watch,t.navWatch],['learn',ICON.learn,t.navLearn]];
 $('#appNav').innerHTML=items.map(([v,icon,label])=>`<button type="button" data-view="${v}" class="${view===v?'on':''}" aria-current="${view===v?'page':'false'}"><span class="nav-ico" aria-hidden="true">${icon}</span><span class="nav-label">${label}</span></button>`).join('');
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>goView(b.dataset.view))}


function renderMethod(){const t=T[lang],box=$('#method');if(!box)return;
 const checks=['price_near','price_tight','liquidity_present','liquidity_deep_check','pools_close','pools_tight','market_open_check'];
 box.innerHTML=`<div class="learn-head"><h2>${t.learnPageTitle}</h2><p>${t.learnIntro}</p></div>
 <div class="method-grid">
  <article id="methodCard"><h3>${t.methodTitle}</h3><p>${t.methodIntro}</p><ol class="method-rules">${checks.map(c=>`<li>${fill(t['check_'+c]||'',{x:compact(c==='liquidity_present'?100000:500000)})}</li>`).join('')}</ol></article>
  <article><h3>${t.sourcesTitle}</h3><p>${t.sourcesBody}</p></article>
  <article id="limitsCard"><h3>${t.limitsTitle}</h3><p>${t.limitsBody}</p></article>
  <article id="privacyCard"><h3>${t.privacyTitle}</h3><p>${t.privacyBody}</p></article>
 </div>`}
function renderFooter(){const t=T[lang],box=$('#siteFooter');if(!box)return;
 const viewBtn=(v,label)=>`<button type="button" data-foot-view="${v}">${label}</button>`;
 const anchorBtn=(id,label)=>`<button type="button" data-foot-anchor="${id}">${label}</button>`;
 const ext=(href,label)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
 box.innerHTML=`<div class="foot-grid">
  <div class="foot-brand-col"><span class="foot-brand">Bell Weather.</span><p>${t.footTagline}</p>
   <span class="attribution"><span>${t.dataPowered}</span>
   <a href="https://www.coingecko.com/en/api?utm_source=bellweather&amp;utm_medium=referral" target="_blank" rel="noopener noreferrer"><img class="cg-logo" src="/logos/coingecko-api.png" alt="CoinGecko API" width="132" height="23"></a><br>
   <span>${t.onchainPowered}</span> <a href="https://www.geckoterminal.com?utm_source=bellweather&amp;utm_medium=referral" target="_blank" rel="noopener noreferrer">GeckoTerminal</a></span></div>
  <nav aria-label="${esc(t.footApp)}"><h3>${t.footApp}</h3>${viewBtn('today',t.navToday)}${viewBtn('market',t.navMarket)}${viewBtn('asset',t.navAsset)}${viewBtn('watch',t.navWatch)}${viewBtn('learn',t.navLearn)}</nav>
  <nav aria-label="${esc(t.footData)}"><h3>${t.footData}</h3>${ext('https://www.coingecko.com/en/api?utm_source=bellweather&amp;utm_medium=referral','CoinGecko API')}${ext('https://www.geckoterminal.com?utm_source=bellweather&amp;utm_medium=referral','GeckoTerminal')}${ext('https://jup.ag/swap','Jupiter')}${ext('https://xstocks.fi/','xStocks')}</nav>
  <nav aria-label="${esc(t.footAbout)}"><h3>${t.footAbout}</h3>${anchorBtn('methodCard',t.footMethod)}${anchorBtn('limitsCard',t.footLimits)}${anchorBtn('privacyCard',t.footPrivacy)}${ext('https://github.com/zeroxfive05/bell-weather',t.sourceCode)}</nav>
 </div><p class="fx-footer">${t.fxFooter}</p>`;
 box.querySelectorAll('[data-foot-view]').forEach(b=>b.onclick=()=>goView(b.dataset.footView));
 box.querySelectorAll('[data-foot-anchor]').forEach(b=>b.onclick=()=>{goView('learn',false);requestAnimationFrame(()=>{const el=document.getElementById(b.dataset.footAnchor);if(el)scrollTo({top:el.getBoundingClientRect().top+scrollY-84,behavior:'instant'})})})}
function assetFaqHTML(a,s,m,logo){const t=T[lang];
 const q=(question,answer)=>`<article class="faq-item"><h3>${question}</h3><p>${answer}</p></article>`;
 const share=s.totalReserve?Math.round(s.main.reserve/s.totalReserve*100):0;
 const others=data.assets.filter(x=>x.id!==a.id&&x.type===a.type&&x.summary);
 return `<section class="asset-faq"><h2>${fill(t.faqTitle,{token:esc(a.token)})}</h2>
  ${q(fill(t.faqClosedQ,{token:esc(a.token)}),fill(t.faqClosedA,{token:esc(a.token),status:m.open?t.open:t.closed,gap:pct(s.deviationPct)}))}
  ${q(fill(t.faqLiqQ,{token:esc(a.token)}),fill(t.faqLiqA,{total:compact(s.totalReserve),n:s.pools.length,main:compact(s.main.reserve),share}))}
  ${q(fill(t.faqTokenQ,{token:esc(a.token)}),fill(t.faqTokenA,{token:esc(a.token),name:esc(a.name)}))}
  ${q(t.faqDataQ,fill(t.faqDataA,{ref:s.referenceKind==='coingecko_rwa_aggregate'?t.ladderRefRwa:t.ladderRefPool,time:new Date(data.generatedAt).toLocaleTimeString(LOCALES[lang],{hour:'2-digit',minute:'2-digit'}),mode:data.mode==='coingecko_analyst'?t.analyst:t.public}))}
  <h2 class="other-title" id="d-similar">${t.similarTitle}</h2>
  <div class="other-grid">${others.map(x=>{const src=logo(x);return `<button type="button" class="other-card" data-other-id="${x.id}"><span class="other-id">${src?`<img src="${esc(src)}" alt="" width="34" height="34" loading="lazy" decoding="async" onerror="this.remove()">`:''}<span><b>${esc(x.token)}</b><small>${esc(x.name)}</small></span></span><span class="other-nums"><b>${money(x.summary.main.price)}</b><small class="${x.summary.deviationPct>=0?'up':'down'}">${pct(x.summary.deviationPct)}</small><span class="score-chip ${x.summary.verdict}"><i></i>${x.summary.points}/7</span></span></button>`}).join('')}</div>
 </section>`}

function renderWallet(){
 const t=T[lang],box=$('#wallet');if(!box||!data)return;
 const hadFocus=document.activeElement?.id==='walletAddr';
 const lightName=v=>t['light'+v[0].toUpperCase()+v.slice(1)];
 const rows=walletHoldings?data.assets.filter(a=>walletHoldings[a.id]>0&&a.summary):[];
 const alloc=rows.map(a=>({a,v:walletHoldings[a.id]*a.summary.main.price})).filter(x=>x.v>0).sort((x,y)=>y.v-x.v);
 const allocTotal=alloc.reduce((n,x)=>n+x.v,0);
 const palette=['#2bd98d','#5ea8ff','#f5c451','#c792ff','#ff8a7a','#4fd1c5','#f06a9a','#a3b18a'];
 let acc=0;const stops=alloc.map((x,i)=>{const a0=acc/allocTotal*100;acc+=x.v;return `${palette[i%palette.length]} ${a0.toFixed(2)}% ${(acc/allocTotal*100).toFixed(2)}%`}).join(',');
 const donut=allocTotal>0&&!hideBalances?`<div class="donut-wrap"><div class="donut" role="img" aria-label="${esc(t.allocation)}" style="background:conic-gradient(${stops})"></div><ul class="donut-legend"><li class="donut-title">${t.allocation}</li>${alloc.map((x,i)=>`<li><i style="background:${palette[i%palette.length]}"></i><b>${esc(x.a.token)}</b><span>${(x.v/allocTotal*100).toLocaleString(LOCALES[lang],{maximumFractionDigits:1})}% · ${money(x.v)}</span></li>`).join('')}</ul></div>`:'';
 const body=walletState==='loading'?`<p role="status">${t.walletChecking}</p>`
  :walletState==='bad'?`<p class="hint bad" role="alert">${t.walletBad}</p>`
  :walletState==='error'?`<p class="hint bad" role="alert">${t.walletError}</p>`
  :walletHoldings?(rows.length?`<ul class="daily-rows wallet-rows">${rows.map(a=>{const bal=walletHoldings[a.id],ex=exitEstimate(bal,a.summary.main.price,a.summary.main.reserve);return `<li><button type="button" class="daily-asset" data-wallet-id="${a.id}"><b>${esc(a.token)}</b><span><i class="dot ${a.summary.verdict}"></i>${lightName(a.summary.verdict)} ${a.summary.points}/7 · ${hideBalances?'••••':bal.toLocaleString(LOCALES[lang],{maximumFractionDigits:6})} · ${t.paperValue} ${hideBalances?'••••':money(ex.paper)} → ${t.exitRough} <strong>${hideBalances?'••••':money(ex.rough)}</strong> (-${ex.haircutPct.toLocaleString(LOCALES[lang],{maximumFractionDigits:2})}%)</span></button></li>`}).join('')}</ul><small>${t.exitNote}</small>`:`<p>${t.walletNone}</p>`):'';
 const body2=(walletHoldings&&rows.length?donut:'')+body;
 box.innerHTML=`<article class="daily-card wallet-card"><span class="kicker">${t.walletTitle}</span><p>${t.walletNote}</p><p class="wallet-safe">${t.walletSafe}</p><div class="wallet-form"><input id="walletAddr" type="text" autocomplete="off" spellcheck="false" placeholder="${esc(t.walletPlaceholder)}" aria-label="${esc(t.walletPlaceholder)}" value="${esc(walletAddr)}"><button type="button" class="watch" id="walletCheck" ${walletState==='loading'?'disabled':''}>${t.walletCheck}</button>${walletHoldings?`<button type="button" class="watch" id="walletHide" aria-pressed="${hideBalances}">${hideBalances?t.showBalances:t.hideBalances}</button>`:''}${walletHoldings||walletAddr?`<button type="button" class="watch" id="walletClear">${t.walletClear}</button>`:''}</div>${body2}</article>`;
 const inp=$('#walletAddr');inp.oninput=()=>{walletAddr=inp.value};
 inp.onkeydown=e=>{if(e.key==='Enter')$('#walletCheck').click()};
 $('#walletCheck').onclick=async()=>{
  if(!validSolanaAddress(walletAddr)){walletState='bad';walletHoldings=null;render();$('#walletAddr')?.focus();return}
  walletState='loading';render();
  try{const r=await fetch('/api/wallet?address='+encodeURIComponent(walletAddr.trim()));if(!r.ok)throw new Error(r.status);
   const d=await r.json();walletHoldings=d.holdings||{};walletState='done'}
  catch{walletHoldings=null;walletState='error'}
  render()};
 const hd=$('#walletHide');if(hd)hd.onclick=()=>{hideBalances=!hideBalances;render()};
 const cl=$('#walletClear');if(cl)cl.onclick=()=>{walletAddr='';walletHoldings=null;walletState='idle';render();$('#walletAddr')?.focus()};
 document.querySelectorAll('[data-wallet-id]').forEach(b=>b.onclick=()=>{selected=b.dataset.walletId;poolsExpanded=false;chartError=false;goView('asset',false)});
 if(hadFocus){const n=$('#walletAddr');n.focus();n.setSelectionRange(n.value.length,n.value.length)}
}

let askKey='breadth';
function agendaBullet(){const t=T[lang],e=upcomingAgenda(new Date(),6)[0];if(!e)return null;
 const name={fomc:t.evFomc,cpi:t.evCpi,nfp:t.evNfp,holiday:t.evHoliday,early:t.evEarly}[e.kind];
 const when=new Date(e.at).toLocaleString(LOCALES[lang],{timeZone:'America/New_York',weekday:'short',month:'short',day:'numeric',hour:e.et?'2-digit':undefined,minute:e.et?'2-digit':undefined})+(e.et?' ET':'');
 let source='NYSE';try{if(e.source)source=new URL(e.source).hostname}catch{}
 return fill(t.bulletAgenda,{name,when,source});}
function breadthBullet(){const t=T[lang],vs=data.assets.map(a=>a.summary?.verdict).filter(Boolean);
 if(!vs.length)return null;const n=v=>vs.filter(x=>x===v).length;
 return fill(t.bulletBreadth,{c:n('calm'),h:n('careful'),w:n('wait'),n:vs.length,status:data.market.open?t.open:t.closed});}
function globalBullet(){const t=T[lang],o=data.overview;if(!o)return null;
 return fill(t.bulletGlobal,{m:compact(o.marketCap),p:o.marketCapChange24h==null?'—':pct(o.marketCapChange24h),
  v:compact(o.volume24h),b:o.btcDominance==null?'—':pct(o.btcDominance).replace('+',''),
  e:o.ethDominance==null?'—':pct(o.ethDominance).replace('+','')});}
function overviewHTML(){const t=T[lang],o=data.overview;if(!o)return '';
 if(!highlightsOn)return `<div class="overview-card ov-slim"><span class="context-label">${t.highlights}</span><button type="button" class="ask-chip" data-highlights aria-expanded="false">${t.showH}</button></div>`;
 const bullets=[breadthBullet(),globalBullet(),agendaBullet()].filter(Boolean);
 const stat=(label,value,extra='',chart=null)=>`<div class="ov-stat"><small>${label}</small><b>${value}</b>${extra}${chart?`<span class="ov-spark">${sparkHTML(chart.map(x=>x[1]))}</span>`:''}</div>`;
 return `<div class="overview-card"><div class="context-head"><span class="context-label">${t.overviewTitle}</span>${o.updatedAt?`<small>${fill(t.contextUpdated,{time:new Date(o.updatedAt).toLocaleString(LOCALES[lang],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})})}</small>`:''}<button type="button" class="ask-chip ov-toggle" data-highlights aria-expanded="true">${t.hideH}</button></div>
 <div class="ov-main"><div class="ov-grid">
  ${stat(t.totalMcap,compact(o.marketCap),o.marketCapChange24h==null?'':`<em class="${o.marketCapChange24h>=0?'up':'down'}">${pct(o.marketCapChange24h)} · ${t.h24}</em>`)}
  ${stat(t.volume24,compact(o.volume24h))}
  ${stat(t.dominance+' BTC',o.btcDominance==null?'—':pct(o.btcDominance).replace('+',''))}
  ${stat(t.dominance+' ETH',o.ethDominance==null?'—':pct(o.ethDominance).replace('+',''))}
 </div>
 ${globalChartHTML(o)}</div>
</div>`;}

function overviewNotesHTML(){const t=T[lang],o=data.overview;if(!o||!highlightsOn)return '';
 const bullets=[breadthBullet(),globalBullet(),agendaBullet()].filter(Boolean);
 return `<div class="ov-notes">${o.derivatives?.length?`<p class="deriv-line"><b>${t.derivTitle}</b> ${o.derivatives.map(d=>`${d.coin==='bitcoin'?'BTC':'SOL'} ${t.funding} ${d.fundingRate==null?'—':pct(d.fundingRate*100)} · ${t.oi} ${compact(d.openInterest)} <small>(${esc(d.market)})</small>`).join(' &nbsp;·&nbsp; ')}<br><small>${t.derivNote}</small></p>`:''}
 ${bullets.length?`<h3 class="ov-summary">${t.summaryTitle}</h3><ul class="ov-bullets">${bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}</div>`;}

function hlRow(c,i){return `<a class="hl-row" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer"><span class="hl-n">${i+1}</span><span class="hl-logo" aria-hidden="true">${esc((c.symbol||c.name||'?').slice(0,2))}${c.image?`<img src="${esc(c.image)}" alt="" width="24" height="24" loading="lazy" decoding="async" onerror="this.remove()">`:''}</span><span class="hl-id"><b>${esc(c.name)}</b><small>${esc(c.symbol)}${c.rank?' · #'+c.rank:''}</small></span><span class="hl-num"><b>${coinMoney(c.price)}</b><em class="${c.change24h==null?'':c.change24h>=0?'up':'down'}">${c.change24h==null?'—':pct(c.change24h)}</em></span></a>`}

// Fear & Greed gauge: semicircular zones + needle (the pattern every market
// platform uses), value and sentiment in the middle, and the real 30-day
// CoinGecko history on a fixed 0-100 scale below. No straight bar.
function fearGaugeHTML(f,t){
 const v=Math.min(100,Math.max(0,f.value)),cx=100,cy=88,r=68;
 const pt=(x,rr=r)=>{const a=Math.PI*(1-x/100);return [cx+rr*Math.cos(a),cy-rr*Math.sin(a)]};
 const arc=(a,b,c)=>{const [x1,y1]=pt(a),[x2,y2]=pt(b);
  return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${c}"/>`};
 const [nx,ny]=pt(v,r-16);
 const zones=[[0,24,'#cf2e2e'],[26,44,'#e87a2e'],[46,54,'#e8b93d'],[56,74,'#7fb069'],[76,100,'#0a7a4b']];
 const h=(f.history||[]).filter(x=>Number.isFinite(x[1]));
 let hist='';
 if(h.length>2){const W=200,H=40,pad=3;
  const lo=Math.min(...h.map(x=>x[1])),hi=Math.max(...h.map(x=>x[1])),sp=Math.max(8,hi-lo);
  const X=i=>pad+i*(W-2*pad)/(h.length-1),Y=x=>H-4-((x-lo+sp*.12)/(sp*1.24))*(H-8);
  const line=h.map((x,i)=>`${X(i).toFixed(1)},${Y(x[1]).toFixed(1)}`).join(' ');
  hist=`<div class="fear-hist"><span>${t.range30d}</span><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
   ${lo<50&&hi>50?`<line x1="0" x2="${W}" y1="${Y(50)}" y2="${Y(50)}" class="fear-mid"/>`:' '}
   <polygon points="${pad},${H} ${line} ${W-pad},${H}" class="fear-area"/>
   <polyline points="${line}" class="fear-line"/>
   <circle cx="${X(h.length-1)}" cy="${Y(h.at(-1)[1])}" r="3" class="fear-dot"/></svg></div>`}
 return `<div class="fear-gauge" role="img" aria-label="${esc(t.fearTitle)} ${v}/100 ${f.sentiment?esc(t['sent_'+f.sentiment]||''):''}">
  <svg viewBox="0 0 200 99" aria-hidden="true"><g fill="none" stroke-width="13" stroke-linecap="round">${zones.map(z=>arc(...z)).join('')}</g>
  <line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" class="fear-needle"/>
  <circle cx="${cx}" cy="${cy}" r="6" class="fear-hub"/>
  <text x="16" y="96" class="fear-tick">0</text><text x="100" y="10" text-anchor="middle" class="fear-tick">50</text><text x="184" y="96" text-anchor="end" class="fear-tick">100</text></svg>
  <div class="fear-center"><b>${v}</b><span>${f.sentiment?esc(t['sent_'+f.sentiment]||''):''}</span></div></div>${hist}`}
function highlightsHTML(){const t=T[lang],o=data.overview;if(!o||!highlightsOn)return '';
 const crypto=(data.context?.crypto||[]).filter(c=>c.change24h!=null);
 const gain=(o.gainers?.length?o.gainers:[...crypto].sort((a,b)=>b.change24h-a.change24h)).slice(0,3);
 const lose=(o.losers?.length?o.losers:[...crypto].sort((a,b)=>a.change24h-b.change24h)).slice(0,3);
 const glNote=o.gainers?.length?t.official300:t.top50Note;
 const card=(title,note,rows)=>rows.length?`<article class="hl-card"><h3>${title}</h3><p class="hl-note">${note}</p><div class="hl-rows">${rows.map(hlRow).join('')}</div></article>`:'';
 const f=o.fearGreed;
 const fear=f?`<article class="hl-card fear-card"><h3>${t.fearTitle}</h3><p class="hl-note">${t.fearNote}</p>${fearGaugeHTML(f,t)}</article>`:'';
 const html=card(t.trendTitle,t.trendNote,(o.trending||[]).slice(0,3))+card(t.gainersTitle,glNote,gain)+card(t.losersTitle,glNote,lose)+fear;
 const tiles=data.assets.filter(a=>a.summary?.deviationPct!=null).map(a=>{const c=a.summary.deviationPct;
  const k=Math.min(1,Math.abs(c)/2);
  return `<button type="button" class="heat-tile ${c>=0?'h-up':'h-down'}" style="--k:${(.12+k*.55).toFixed(2)}" data-daily-id="${a.id}"><b>${esc(a.token)}</b><span>${pct(c)}</span><small><i class="dot ${a.summary.verdict}"></i>${a.summary.points}/7</small></button>`}).join('');
 let recent=[];try{recent=JSON.parse(store.get('bellWeatherRecent')||'[]')}catch{}
 const rec=recent.map(id=>data.assets.find(a=>a.id===id)).filter(Boolean).slice(0,6);
 const heat=tiles?`<div class="hl-card heat-card"><h3>${t.heatTitle}</h3><p class="hl-note">${t.heatNote}</p><div class="heat-grid">${tiles}</div>
  ${(()=>{const ids=[...new Set([...watchIds(),...pinIds()])];
   const hot=data.assets.filter(a=>ids.includes(a.id)&&a.summary&&(Math.abs(a.summary.deviationPct)>=1||a.summary.verdict==='wait'));
   return hot.length?`<p class="recent-row alert-row">${fill(t.alertLine,{x:hot.map(a=>esc(a.token)+' '+pct(a.summary.deviationPct)+' · '+a.summary.points+'/7').join(' · ')})}</p>`:''})()}
  ${rec.length?`<p class="recent-row"><span>${t.recentTitle}</span>${rec.map(a=>`<button type="button" class="ask-chip" data-daily-id="${a.id}">${esc(a.token)}</button>`).join('')}</p>`:''}</div>`:'';
 return (html?`<div class="hl-grid">${html}</div>`:'')+heat;}
function renderGlobalStrip(){const box=$('#globalStrip');if(!box)return;const t=T[lang],o=data?.overview;
 if(!o){box.innerHTML='';return}
 const chg=o.marketCapChange24h==null?'':` <em class="${o.marketCapChange24h>=0?'up':'down'}">${pct(o.marketCapChange24h)}</em>`;
 box.innerHTML=`<div class="gstrip" tabindex="0" aria-label="${esc(t.overviewTitle)}">
  <span><small>${t.totalMcap}</small><b>${compact(o.marketCap)}</b>${chg}</span>
  <span><small>${t.volume24}</small><b>${compact(o.volume24h)}</b></span>
  <span><small>BTC ${t.dominance}</small><b>${o.btcDominance==null?'—':pct(o.btcDominance).replace('+','')}</b></span>
  <span><small>ETH ${t.dominance}</small><b>${o.ethDominance==null?'—':pct(o.ethDominance).replace('+','')}</b></span>
  ${o.fearGreed?`<span><small>${t.fearTitle}</small><b>${o.fearGreed.value}/100</b></span>`:''}
  <span class="gstrip-src">CoinGecko${o.updatedAt?' · '+new Date(o.updatedAt).toLocaleTimeString(LOCALES[lang],{hour:'2-digit',minute:'2-digit'}):''}</span></div>`;}
function renderAsk(){const box=$('#ask');if(!box||!data)return;const t=T[lang];
 if(view!=='today'){box.innerHTML='';return}
 const rows=data.assets.filter(a=>a.summary);
 const light=v=>t['light'+v[0].toUpperCase()+v.slice(1)];
 const thin=rows.length?[...rows].sort((a,b)=>a.summary.main.reserve-b.summary.main.reserve)[0]:null;
 const gap=rows.length?[...rows].sort((a,b)=>b.summary.spreadPct-a.summary.spreadPct)[0]:null;
 const answers={breadth:breadthBullet(),agenda:agendaBullet(),global:globalBullet(),
  thin:thin?fill(t.aThin,{token:thin.token,x:compact(thin.summary.main.reserve),light:light(thin.summary.verdict),points:thin.summary.points}):null,
  gap:gap?fill(t.aGap,{token:gap.token,p:pct(gap.summary.spreadPct).replace('+',''),g:pct(gap.summary.deviationPct)}):null};
 const chips=[['breadth',t.qBreadth],['thin',t.qThin],['gap',t.qGap],['agenda',t.qAgenda],['global',t.qGlobal]];
 box.innerHTML=`<div class="ask-card"><h2>${t.askTitle}</h2><p>${t.askNote}</p>
  <div class="ask-chips">${chips.map(([k,label])=>`<button type="button" class="ask-chip ${askKey===k?'on':''}" data-ask="${k}" aria-pressed="${askKey===k}">${label}</button>`).join('')}</div>
  <p class="ask-answer" aria-live="polite">${esc(answers[askKey]||t.aMissing)}</p>${overviewNotesHTML()}</div>`;
 box.querySelectorAll('[data-ask]').forEach(b=>b.onclick=()=>{askKey=b.dataset.ask;renderAsk();box.querySelector(`[data-ask="${askKey}"]`)?.focus()});}
function detailExtraHTML(a,s){const t=T[lang];
 const light=t['light'+s.verdict[0].toUpperCase()+s.verdict.slice(1)];
 const d=newsClient.get(lang);
 const rx=new RegExp('\\b('+[a.token,a.symbol,a.name].map(x=>String(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\b','i');
 const match=d?.items?.find(x=>(a.rwa?.id&&(x.relatedCoinIds||[]).includes(a.rwa.id))||rx.test(x.title));
 const act=activityClient.get(a.id);
 const row=(k,v)=>`<div class="info-row"><small>${k}</small><b>${v}</b></div>`;
 return `<section class="changed-card" id="d-news"><h3>${t.changedTitle}</h3>
  <p>${esc(fill(t.changedLine,{light,points:s.points,p:s.main.change24h==null?'—':pct(s.main.change24h),g:pct(s.deviationPct),s:pct(s.spreadPct).replace('+',''),x:compact(s.main.reserve),v:compact(s.volume24h)}))}</p>
  <p class="changed-activity" id="changedActivity">${act?.lastSwap?`${t.lastSwap}: ${money(act.lastSwap.volumeUsd)} · ${new Date(act.lastSwap.at).toLocaleString(LOCALES[lang],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}`:''}</p>
  ${match?`<a class="matching-news" target="_blank" rel="noopener noreferrer" href="${esc(match.url)}"><small>${t.matchingNews} · ${esc(match.source)}</small><strong>${esc(match.title)}</strong></a>`
    :`<p class="pool-note">${d?t.noMatchingNews:t.newsLoading}</p>`}
  <p class="pool-note">${t.changedNote}</p></section>
 <section class="info-card" id="d-info"><h3>${t.infoTitle}</h3><div class="info-grid">
  ${row(t.issuer,'xStocks · Backed')}
  ${row(t.typeCol,t[a.type]+' · '+esc(a.token))}
  ${row(t.network,'Solana')}
  ${row(t.holdersN,`<span id="infoHolders">${act?.holders?Number(act.holders).toLocaleString(LOCALES[lang]):'—'}</span>`)}
  ${row(t.mint,`<span class="info-mint">${esc(a.mint)}</span>`)}
  ${(()=>{const pts=a.chart?.points||[];if(pts.length<2)return '';
   const back=d=>{const target=pts.at(-1)[0]-d*864e5;const p=pts.reduce((b,x)=>Math.abs(x[0]-target)<Math.abs(b[0]-target)?x:b,pts[0]);
    return Math.abs(p[0]-target)<36e5*18?pct((pts.at(-1)[1]-p[1])/p[1]*100):'—'};
   return row(t.perfTitle,`7d ${back(7)} · 30d ${back(30)}`)})()}
  ${row(t.fragTitle,fill(t.fragLine,{p:s.totalReserve?Math.round(s.main.reserve/s.totalReserve*100)+'%':'—',n:s.pools.length}))}
  ${row(t.sourceCol,'CoinGecko · GeckoTerminal · Solana')}
 </div></section>`;}
function historyHTML(a){const t=T[lang],pts=a.chart?.points||[];if(pts.length<2)return '';
 const byDay=new Map();
 for(const p of pts)byDay.set(new Date(p[0]).toISOString().slice(0,10),p);
 const rows=[...byDay.entries()].slice(-8);
 return `<section class="history-card" id="d-history"><h3>${t.historyTitle}</h3>
 <div class="history-table"><div class="history-head"><span>${t.dateCol}</span><span>${t.combinedPrice}</span><span>${t.changeCol}</span><span>${t.rollingVolume}</span></div>
 ${rows.map(([day,p],i)=>{const prev=rows[i-1]?.[1],chg=prev?(p[1]-prev[1])/prev[1]*100:null;
  return `<div class="history-row"><span>${day}</span><b>${money(p[1])}</b><span class="${chg==null?'':chg>=0?'up':'down'}">${chg==null?'—':pct(chg)}</span><span>${p[2]==null?'—':compact(p[2])}</span></div>`}).join('')}</div>
 <p class="pool-note">${t.historyNote}</p></section>`;}
function render(){text();renderNav();renderMethod();renderFooter();if(!data){
  if(loadState==='error'){$('#assets').innerHTML=`<div class="notice error" role="alert"><span>${T[lang].error}</span><button type="button" id="loadRetry">${T[lang].retry}</button></div>`;$('#loadRetry').onclick=()=>load()}
  else $('#assets').innerHTML=`<div class="skeleton" role="status" aria-label="${T[lang].loading}">${'<i></i>'.repeat(6)}</div><p class="loading">${T[lang].loading}</p>`;
  return}renderNotice();const t=T[lang],m=data.market;
 $('#market').className='pill '+(m.open?'open':'');$('#market').innerHTML=`<i></i>${m.open?t.open:t.closed} · NY ${m.newYorkTime}`;
 const ageMin=Math.max(0,Math.round((Date.now()-new Date(data.generatedAt))/60000));
 $('#updated').innerHTML=`<b>${ageMin<1?t.justNow:fill(t.minAgo,{n:ageMin})}</b> · ${new Date(data.generatedAt).toLocaleTimeString(LOCALES[lang],{hour:'2-digit',minute:'2-digit'})} · ${data.mode==='coingecko_analyst'?t.analyst:t.public}`;
 {const vs=data.assets.map(a=>a.summary?.verdict).filter(Boolean),n=v=>vs.filter(x=>x===v).length;
  const lightName=v=>t['light'+v[0].toUpperCase()+v.slice(1)];
  const ids=dailyAssetIds(watchIds(),data.assets), usingDefault=!watchIds().some(id=>data.assets.some(a=>a.id===id));
  const at=Date.parse(data.generatedAt)||Date.now();
  const cmp=dailySession?.state==='ready'?compareDailySnapshot(dailySession.baseline,data.assets,ids,at):null;
  const sinceBody=cmp?.rows.length?`<p class="daily-meta">${fill(t.sinceMeta,{ago:countdown(Math.round(cmp.elapsedMs/60000)),time:new Date(cmp.baseline.at).toLocaleString(LOCALES[lang],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})})}</p><ul class="daily-rows">${cmp.rows.map(r=>`<li><button type="button" class="daily-asset" data-daily-id="${r.id}"><b>${esc(r.asset.symbol)}</b><span><i class="dot ${r.before.verdict}"></i>${lightName(r.before.verdict)} ${r.before.points}/7 → <i class="dot ${r.now.verdict}"></i><strong>${lightName(r.now.verdict)} ${r.now.points}/7</strong></span><em class="${r.pricePct>=0?'up':'down'}">${pct(r.pricePct)}</em></button></li>`).join('')}</ul>`
   :`<p>${dailySession?.state==='tooSoon'?t.sinceSoon:t.sinceFirst}</p>${usingDefault?'':`<p class="daily-tickers">${t.dailyTracking}: ${ids.map(id=>esc(data.assets.find(a=>a.id===id)?.symbol||id.toUpperCase())).join(' · ')}</p>`}`;
  const pins=pinIds().map(id=>data.assets.find(a=>a.id===id)).filter(a=>a?.summary);
  $('#breadth').innerHTML=vs.length?`<div class="daily-grid">
   <article class="daily-card session-card"><span class="kicker">${t.sessionBrief}</span><h2><i class="dot ${m.open?'calm':'careful'}"></i>${m.open?t.open:t.closed}</h2><p>${fill(t.nyNow,{time:m.newYorkTime})} · ${fill(t.sessionWindow,{close:m.closeTime})}</p>${m.nextEvent?`<p><b>${m.nextEvent.kind==='open'?t.opensIn:t.closesIn} ${countdown(m.nextEvent.inMinutes)}</b> · ${formatNewYorkEvent(m.nextEvent.at,LOCALES[lang])}</p>`:''}<div class="breadth-counts" aria-label="${esc(fill(t.breadth,{n:vs.length}))}"><span><i class="dot calm"></i>${n('calm')} ${t.calmN}</span><span><i class="dot careful"></i>${n('careful')} ${t.carefulN}</span><span><i class="dot wait"></i>${n('wait')} ${t.waitN}</span></div><small>${fill(t.breadth,{n:vs.length})} · ${t.autoNote}</small></article>
   <article class="daily-card"><span class="kicker">${t.sinceTitle}</span>${sinceBody}${usingDefault?`<small>${t.defaultDaily}</small>`:''}<small>${t.dailyLocal}</small></article>
   <article class="daily-card"><span class="kicker">${t.pinnedTitle}</span>${pins.length?`<ul class="daily-rows">${pins.map(a=>`<li><button type="button" class="daily-asset" data-daily-id="${a.id}"><b>${esc(a.symbol)}</b><span><i class="dot ${a.summary.verdict}"></i>${a.summary.verdict==='calm'?t.pinReached:fill(t.pinWaiting,{light:lightName(a.summary.verdict)})}</span><em>${a.summary.points}/7</em></button></li>`).join('')}</ul>`:`<p>${t.pinnedEmpty}</p>`}<small>${t.pinNotPush}</small></article>
  </div>`:''}
 renderWallet();renderAgenda();renderNews();renderSoon();renderAsk();
 renderGlobalStrip();
 $('#overview').innerHTML=view==='today'?overviewHTML():'';
 {const hb=$('#highlights');if(hb)hb.innerHTML=view==='today'?highlightsHTML():'';}
 {const box=$('#context'),ctx=data.context,rows=ctx?.items||[];
  box.innerHTML=view==='today'&&(rows.length||ctx.fxContext)?`<div class="context-card"><div class="context-head"><span class="context-label">${t.contextTitle}</span>${ctx.updatedAt?`<small>${fill(t.contextUpdated,{time:new Date(ctx.updatedAt).toLocaleString(LOCALES[lang],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})})}</small>`:''}</div><div class="context-strip" tabindex="0" aria-label="${esc(t.contextTitle)}">${rows.map(c=>`<span class="context-item">${c.image?`<img src="${esc(c.image)}" alt="" width="26" height="26" loading="lazy" decoding="async" onerror="this.remove()">`:''}<span class="context-copy"><b>${esc(c.symbol)}</b><small>${esc(c.name)}</small></span><span class="context-num"><b>${coinMoney(c.price)}</b><em class="${c.change24h>=0?'up':'down'}">${pct(c.change24h)}</em></span></span>`).join('')}</div>${ctx.fxContext?`<div class="fx-row"><span class="fx-label">${t.fxTitle}${ctx.fxContext.fetchedAt?' · '+new Date(ctx.fxContext.fetchedAt).toLocaleTimeString(LOCALES[lang],{hour:'2-digit',minute:'2-digit'}):''}</span><div class="fx-strip" tabindex="0" aria-label="${esc(t.fxTitle)}">${ctx.fxContext.pairs.map(x=>`<span class="fx-item"><b>${esc(x.pair)}</b> ${x.value.toLocaleString(LOCALES[lang],{minimumFractionDigits:x.value>=100?2:4,maximumFractionDigits:x.value>=100?2:4})}</span>`).join('')}</div></div>`:''}</div>`:'';}
 {const h=document.querySelector('#marketSection .section-head h2');if(h)h.textContent=view==='watch'?t.watchlistTitle:t.pick;}
 document.querySelectorAll('.tab').forEach(b=>{b.classList.toggle('on',b.dataset.filter===filter);b.setAttribute('aria-pressed',b.dataset.filter===filter);b.onclick=()=>{filter=b.dataset.filter;render();document.querySelector(`[data-filter="${filter}"]`)?.focus()}});
 const watchedNow=watchIds(), q=query.trim().toLocaleLowerCase(LOCALES[lang]);
 const sortVal=(a,k)=>k==='price'?a.summary?.main.price:k==='change'?a.summary?.main.change24h:k==='score'?a.summary?.points:k==='gap'?a.summary?.spreadPct:k==='volume'?a.summary?.volume24h:a.summary?.totalReserve;
 const visible=data.assets
  .filter(a=>view==='watch'?watchedNow.includes(a.id):filter==='all'||(filter==='watch'?watchedNow.includes(a.id):a.type===filter))
  .filter(a=>!q||`${a.name} ${a.symbol} ${a.token}`.toLocaleLowerCase(LOCALES[lang]).includes(q))
  .sort((x,y)=>{const a=sortVal(x,sortKey),b=sortVal(y,sortKey);if(a==null)return 1;if(b==null)return -1;return (a-b)*sortDir});
 const logo=a=>LOCAL_LOGOS.has(a.id)?`/logos/${a.id}.png`:(a.rwa?.image||'');
 const sortHead=(k,label,cls='')=>`<button type="button" class="sort-head ${cls} ${sortKey===k?'on':''}" data-sort="${k}" aria-label="${esc(t.sortBy)}: ${esc(label)}" aria-sort="${sortKey===k?(sortDir<0?'descending':'ascending'):'none'}">${label}<span aria-hidden="true">${sortKey===k?(sortDir<0?'↓':'↑'):'↕'}</span></button>`;
 const cryptoMode=view!=='watch'&&filter==='crypto';
 if(cryptoMode){
  const ctx=data.context||{},chg=(v,cls='')=>`<span class="m-num ${cls} ${v==null?'':v>=0?'up':'down'}">${v==null?'—':pct(v)}</span>`;
  const coins=(ctx.crypto||[]).filter(c=>!q||`${c.name} ${c.symbol}`.toLocaleLowerCase(LOCALES[lang]).includes(q));
  if(cryptoSort!=='mcap')coins.sort((a,b)=>{const x=a.change24h,y=b.change24h;if(x==null)return 1;if(y==null)return -1;return cryptoSort==='gainers'?y-x:x-y});
  const cryptoSeg=`<div class="crypto-seg" role="group" aria-label="${esc(t.sortBy)}">${[['mcap',t.sortMcap],['gainers',t.gainersTitle],['losers',t.losersTitle]].map(([k,l])=>`<button type="button" class="ask-chip ${cryptoSort===k?'on':''}" data-crypto-sort="${k}" aria-pressed="${cryptoSort===k}">${l}</button>`).join('')}<small>${t.top50Note}</small></div>`;
  $('#assets').innerHTML=(view==='today'?'':overviewHTML())+cryptoSeg+`<p class="crypto-note">${t.cryptoNote}${ctx.updatedAt?` · ${fill(t.contextUpdated,{time:new Date(ctx.updatedAt).toLocaleString(LOCALES[lang],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})})}`:''}</p>`+(coins.length?`<div class="market-table crypto-table"><div class="crypto-head"><span>${t.rankCol}</span><span>${t.assetCol}</span><span>${t.priceCol}</span><span class="c-hide">${t.h1Col}</span><span>${t.h24}</span><span class="c-hide">${t.d7Col}</span><span class="c-hide">${t.marketCapCol}</span><span class="c-hide col-vol">${t.volumeCol}</span><span class="spark-head">${t.spark7}</span></div>${coins.map(c=>`<a class="crypto-row" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(c.name)} — CoinGecko"><span class="crypto-rank">${c.rank??'—'}</span><span class="asset-id"><span class="avatar">${esc(c.symbol.slice(0,2))}${c.image?`<img src="${esc(c.image)}" alt="" width="42" height="42" loading="lazy" decoding="async" onerror="this.remove()">`:''}</span><span class="asset-name"><b>${esc(c.name)}</b><small><span class="crypto-rank-inline">#${c.rank??'—'} · </span>${esc(c.symbol)}</small><small class="crypto-sub">${t.h1Col} ${c.change1h==null?'—':pct(c.change1h)} · ${t.d7Col} ${c.change7d==null?'—':pct(c.change7d)} · ${compact(c.marketCap)}</small></span></span><span class="m-num price">${coinMoney(c.price)}</span>${chg(c.change1h,'c-hide')}${chg(c.change24h,'crypto-24')}${chg(c.change7d,'c-hide')}<span class="m-num c-hide">${compact(c.marketCap)}</span><span class="m-num c-hide col-vol">${compact(c.volume24h)}</span><span class="m-num crypto-spark">${sparkHTML(c.sparkline7d)}</span></a>`).join('')}</div>`:`<p class="loading">${t.noResults}</p>`);
 } else $('#assets').innerHTML=visible.length?`<div class="market-table"><div class="market-head"><span>${t.assetCol}</span>${sortHead('price',t.priceCol)}${sortHead('change',t.h24)}${sortHead('liquidity',t.liquidityCol,'hide-s')}${sortHead('gap',t.gapCol,'hide-s')}${sortHead('volume',t.volumeCol,'hide-s col-vol')}<span class="hide-m spark-head">${t.spark7}</span>${sortHead('score',t.lightCol)}</div>${visible.map(a=>{const s=a.summary,src=logo(a);return `<button type="button" class="asset ${a.id===selected?'active':''}" data-id="${a.id}" aria-pressed="${a.id===selected}" style="--h:${a.hue}"><span class="asset-id"><span class="avatar">${esc(a.symbol.slice(0,2))}${src?`<img src="${esc(src)}" alt="" width="42" height="42" loading="lazy" decoding="async" onerror="this.remove()">`:''}</span><span class="asset-name"><b>${watchedNow.includes(a.id)?'★ ':''}${esc(a.name)}</b><small>${esc(a.token)} · ${t[a.type]}${a.stale?' · '+t.stale:''}${walletHoldings?.[a.id]>0?' · ● '+t.owned:''}</small>${s?`<small class="m-liq">${t.liquidityCol} ${compact(s.totalReserve)}${s.veryThin?` · <em class="thin-badge">${t.thinBadge}</em>`:''}</small>`:''}</span></span><span class="m-num price">${s?money(s.main.price):'—'}</span><span class="m-num change ${s?.main.change24h>=0?'up':'down'}">${s?.main.change24h!=null?pct(s.main.change24h):'—'}</span><span class="m-num hide-s">${s?compact(s.totalReserve):'—'}</span><span class="m-num hide-s">${s?pct(s.spreadPct).replace('+',''):'—'}</span><span class="m-num hide-s col-vol">${s?compact(s.volume24h):'—'}</span><span class="m-num hide-m">${sparkHTML(a.rwa?.sparkline7d)}</span><span class="m-num"><span class="score-chip ${s?.verdict||'wait'}"><i></i>${s?s.points+'/7':'—'}</span></span></button>`}).join('')}</div>`:`<p class="loading">${(view==='watch'||filter==='watch')&&!q?t.watchEmpty:t.noResults}</p>`;
 document.querySelectorAll('[data-crypto-sort]').forEach(b=>b.onclick=()=>{cryptoSort=b.dataset.cryptoSort;render();document.querySelector(`[data-crypto-sort="${cryptoSort}"]`)?.focus()});
 document.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{const k=b.dataset.sort;if(sortKey===k)sortDir*=-1;else{sortKey=k;sortDir=-1}render();document.querySelector(`[data-sort="${k}"]`)?.focus()});
 document.querySelectorAll('.asset').forEach(b=>b.onclick=()=>{selected=b.dataset.id;poolsExpanded=false;chartError=false;goView('asset',false)});
 mountOverview();
 document.querySelectorAll('[data-daily-id]').forEach(b=>b.onclick=()=>{selected=b.dataset.dailyId;poolsExpanded=false;chartError=false;goView('asset',false)});
 const a=data.assets.find(x=>x.id===selected)||data.assets[0];if(!a){$('#glance').innerHTML='';$('#detail').innerHTML=`<p class="loading" role="status">${t.noPools}</p>`;return}
 selected=a.id;
 if(view==='asset'){try{const r=[a.id,...JSON.parse(store.get('bellWeatherRecent')||'[]').filter(x=>x!==a.id)].slice(0,6);
  store.set('bellWeatherRecent',JSON.stringify(r))}catch{}}
 const s=a.summary;if(!s){$('#glance').innerHTML='';$('#detail').innerHTML=`<p class="loading" role="status">${t.noPools}</p>`;return}
 const activeChart=chartRange==='30d'?a.chart:(chartCache.get(a.id+':'+chartRange)||a.chart);
 const chartPts=activeChart?.points||[],chartChange=chartPts.length>1?(chartPts.at(-1)[1]-chartPts[0][1])/chartPts[0][1]*100:0;
 const reqDays={'24h':1,'7d':7,'30d':30,'90d':90,'1y':365}[chartRange], chartSpan=chartPts.length>1?(chartPts.at(-1)[0]-chartPts[0][0])/864e5:0;
 const shortHistory=chartPts.length>1&&(chartRange==='all'||(reqDays&&chartSpan<reqDays*.92));
 const rangeLabel=r=>t['range'+r[0].toUpperCase()+r.slice(1)]||t[{ '30m':'range30m','1h':'range1h','6h':'range6h','24h':'range24h','7d':'range7d','30d':'range30d','90d':'range90d','1y':'range1y',all:'rangeAll'}[r]];
 const watched=watchIds(),isW=watched.includes(a.id),max=Math.max(...s.pools.map(p=>p.reserve));
 const light=v=>`<span class="lights" aria-hidden="true">${['wait','careful','calm'].map(x=>`<i class="${x} ${x===v?'on':''}"></i>`).join('')}</span>`;
 $('#glance').innerHTML=`<div class="glance ${s.verdict}"><div class="glance-top">${logo(a)?`<img class="glance-logo" src="${esc(logo(a))}" alt="" width="40" height="40" decoding="async" onerror="this.remove()">`:light(s.verdict)}<div class="glance-copy"><span class="kicker">${esc(a.name)} · ${esc(a.token)} · ${t[a.type]}</span><b>${t[s.verdict]} <span class="glance-score">${s.points}/7</span></b><small>${t.glanceNote}</small></div><div class="glance-price"><span>${t.price}</span><b>${money(s.main.price)}</b><small class="${s.main.change24h>=0?'up-l':'down-l'}">${s.main.change24h!=null?pct(s.main.change24h)+' '+t.h24:''}</small></div><button type="button" class="watch" id="seeChecks">${t.seeChecks}</button></div><div class="stats-rail"><span><small>${t.bestPool}</small><b>${money(s.bestPool.price)}</b></span><span><small>${t.referenceGap}</small><b>${pct(s.deviationPct)}</b></span><span><small>${t.liquidityCol}</small><b>${compact(s.totalReserve)}</b></span><span><small>${t.gapCol}</small><b>${pct(s.spreadPct).replace('+','')}</b></span><span><small>${t.poolsCount}</small><b>${s.pools.length}</b></span><span><small>${t.market}</small><b>${m.open?t.open:t.closed}</b></span></div></div>`;
 {const drift=sinceLastCloseDrift(a.chart?.points,new Date(data.generatedAt));
  if(drift||s.veryThin)$('#glance').insertAdjacentHTML('beforeend',
   `${drift?`<p class="drift-line">${fill(t.driftLine,{p:pct(drift.driftPct),time:new Date(drift.pointAt).toLocaleString(LOCALES[lang],{timeZone:'America/New_York',weekday:'short',hour:'2-digit',minute:'2-digit'})})}</p>`:''}${s.veryThin?`<p class="thin-line"><em class="thin-badge">${t.thinBadge}</em> ${fill(t.thinNote,{x:compact(s.main.reserve)})}</p>`:''}`);}
 $('#seeChecks').onclick=()=>{goView('asset',false);requestAnimationFrame(()=>document.querySelector('.v-checks')?.scrollIntoView({behavior:'instant',block:'start'}))};
 const reasonTone=r=>/_(close|deep|agree|open)$/.test(r)?'good':/_(far|thin|disagree)$/.test(r)?'bad':'mid';
 const whyRows=[[t.referenceGap,s.reasons[0],pct(s.deviationPct)],[t.liquidity,s.reasons[1],compact(s.main.reserve)],[t.agreement,s.reasons[2],pct(s.spreadPct).replace('+','')],[t.market,s.reasons[3],'NY '+m.newYorkTime]];
 const checkActual=c=>c.id.startsWith('price')?pct(s.deviationPct):c.id.startsWith('liquidity')?compact(s.main.reserve):c.id.startsWith('pools')?pct(s.spreadPct).replace('+',''):(m.open?t.open:t.closed);
 const ringC=2*Math.PI*34;
 const depthHTML=(a.chart||a.venues)?`<div class="depth">
  ${a.chart?chartToolHTML(a,activeChart,chartPts,chartChange,shortHistory,rangeLabel):''}
  ${a.venues?`<div class="tool"><h3>${t.venuesTitle}</h3><div class="big">${money(a.venues.medianPrice)}</div><p>${t.venuesMedian.replace('{n}',a.venues.venues)}.</p><p><b>${pct(a.venues.mainVsMedianPct)}</b> ${t.vsMedian}.</p><p><small>${t.venuesNote} ${t.aggVsMedian}</small></p></div>`:''}
 </div>`:'';
 $('#detail').innerHTML=`<nav class="crumb" aria-label="Breadcrumb"><button type="button" data-crumb>${t.navMarket}</button><span aria-hidden="true">›</span><span>${esc(a.name)}</span><span aria-hidden="true">›</span><b>${esc(a.token)}</b></nav><nav class="detail-tabs" aria-label="${esc(a.token)}">${[['d-summary',t.tabSummary],['d-info',t.tabInfo],['d-pools',t.tabPools],['d-news',t.tabNews],['d-similar',t.tabSimilar],['d-history',t.tabHistory]].map(([id,label])=>`<button type="button" data-anchor="${id}">${label}</button>`).join('')}</nav><div class="verdict vcard ${s.verdict}" id="d-summary">
  <div class="v-head"><span class="v-id">${logo(a)?`<img class="v-logo" src="${esc(logo(a))}" alt="" width="48" height="48" decoding="async" onerror="this.remove()">`:''}<span class="v-name"><b>${esc(a.name)} <small>${esc(a.token)} · ${t[a.type]}</small></b><small>${esc(a.blurb[lang])}</small></span></span>
  <span class="v-price"><small>${t.price}</small><b>${money(s.main.price)}</b><small class="${s.main.change24h>=0?'up':'down'}">${s.main.change24h!=null?pct(s.main.change24h)+' · '+t.h24:''}</small>${data.fx?.rates?.BTC>0&&data.fx?.rates?.SOL>0?`<small class="v-equiv">${fill(t.equiv,{b:sigNum(s.main.price*data.fx.rates.BTC),s:sigNum(s.main.price*data.fx.rates.SOL)})}</small>`:''}</span></div>
  <div class="v-status">${light(s.verdict)}<div class="v-status-copy"><h2>${t[s.verdict]}</h2><small>${t.score}${m.open?'':' · '+t.closedCeiling}</small></div>
  <span class="v-ring" role="img" aria-label="${s.points}/7"><svg viewBox="0 0 84 84" width="84" height="84" aria-hidden="true"><circle class="v-ring-bg" cx="42" cy="42" r="34"/><circle class="v-ring-fg" cx="42" cy="42" r="34" stroke-dasharray="${ringC}" stroke-dashoffset="${ringC*(1-s.points/7)}"/></svg><b>${s.points}<small>/7</small></b></span></div>
  ${s.veryThin?`<p class="thin-line"><em class="thin-badge">${t.thinBadge}</em> ${fill(t.thinNote,{x:compact(s.main.reserve)})}</p>`:''}
  ${depthHTML}
  <div class="v-cols">
   <div class="v-why"><h3>${t.whyTitle}</h3><ul class="v-rows">${whyRows.map(([label,reason,value])=>`<li class="${reasonTone(reason)}"><span class="v-ico">${ICON[reasonTone(reason)]}</span><span class="v-row-copy"><b>${label}</b><small>${t.reasons[reason]}</small></span><strong>${value}</strong></li>`).join('')}</ul>
   ${s.afterHours?`<div class="v-after"><span><b>${t.afterHoursTitle}</b><small>${fill(t.afterNote,{x:money(s.afterHours.premiumUsd)})}</small></span><strong class="${s.afterHours.premiumPct>=0?'up':'down'}">${pct(s.afterHours.premiumPct)}</strong></div>`:''}
   <div class="v-actions"><button type="button" class="v-btn ${isW?'on':''}" id="watch" aria-pressed="${isW}">${isW?ICON.starOn:ICON.star}<span>${cleanLabel(isW?t.watching:t.watch)}</span></button><button type="button" class="v-btn ${pinIds().includes(a.id)?'on':''}" id="pinCalm" aria-pressed="${pinIds().includes(a.id)}">${ICON.pin}<span>${cleanLabel(pinIds().includes(a.id)?t.unpinCalm:t.pinCalm)}</span></button><button type="button" class="v-btn" id="shareAsset">${ICON.link}<span>${cleanLabel(t.share)}</span></button><button type="button" class="v-btn" id="shareResult">${ICON.share}<span>${t.shareResult}</span></button></div>
   <span class="copy-status" id="shareStatus" aria-live="polite"></span><p class="notquote">${t.notQuote}</p></div>
   <div class="v-checks"><h3>${t.rulesTitle}</h3><ul class="v-check-list">${(s.checks||[]).map(c=>`<li class="${c.pass?'pass':'fail'}"><span class="v-ico">${c.pass?ICON.check:ICON.cross}</span><span class="v-row-copy">${fill(t['check_'+c.id]||'',{x:compact(c.id==='liquidity_present'?100000:500000)})}</span><strong>${checkActual(c)}</strong></li>`).join('')}</ul></div>
  </div></div>
 ${detailExtraHTML(a,s)}
 <section id="activity"></section><section id="extras"></section>
 <div class="ladder"><h3>${t.ladderTitle}</h3><div class="ladder-grid">
  <div class="rung main-rung"><span>${t.ladderMain}</span><b>${money(s.main.price)}</b><small>${esc(plainDexName(s.main.dex))} · ${t.ladderMainNote}</small></div>
  <div class="rung"><span>${t.ladderRef}</span><b>${money(s.referencePrice)}</b><small>${s.referenceKind==='coingecko_rwa_aggregate'?t.ladderRefRwa:t.ladderRefPool}</small></div>
  <div class="rung"><span>${t.ladderMiddle}</span><b>${a.venues?money(a.venues.medianPrice):'—'}</b><small>${a.venues?fill(t.ladderMiddleNote,{n:a.venues.venues}):t.ladderMiddleNone}</small></div>
  <div class="rung low-rung"><span>${t.ladderLow}</span><b>${money(s.bestPool.price)}</b><small>${esc(plainDexName(s.bestPool.dex))} · ${s.bestVsMainUsd>0.004?fill(t.cheaper,{x:money(s.bestVsMainUsd)}):t.samePool}. ${fill(t.poolGap,{x:money(s.poolRangeUsd)})}.</small></div></div>
 <p><a class="jup" target="_blank" rel="noopener noreferrer" href="https://jup.ag/swap?sell=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&buy=${encodeURIComponent(a.mint)}">${t.jupiter}</a><br><small>${t.jupiterNote}</small></p></div>
 <div class="checks">
  <div class="check"><span class="icon">◎</span><h3>${t.price}</h3><div class="big">${money(s.main.price)}</div><p><b>${pct(s.deviationPct)}</b> ${s.referenceKind==='coingecko_rwa_aggregate'?t.refRwa:t.refPool} (${money(s.referencePrice)}).</p>${a.rwa?.high24h&&a.rwa?.low24h?`<p>${t.tokenRange}: <b>${money(a.rwa.low24h)}–${money(a.rwa.high24h)}</b></p>`:''}</div>
  <div class="check"><span class="icon">≈</span><h3>${t.liquidity}</h3><div class="big">${compact(s.main.reserve)}</div><p>${compact(s.volume24h)} ${t.volume}.</p><p><b>${compact(s.totalReserve)}</b> · ${t.totalLiquidity}</p><p><b>${s.totalReserve?Math.round(s.main.reserve/s.totalReserve*100):0}%</b> ${t.mainShare}</p><p><b>${s.totalReserve?(s.volume24h/s.totalReserve).toLocaleString(LOCALES[lang],{maximumFractionDigits:2}):'—'}×</b> ${t.turnover}</p></div>
  <div class="check"><span class="icon">◷</span><h3>${t.market}</h3><div class="big">${m.open?t.open:t.closed}</div><p>${t.agreement}: <b>${pct(s.spreadPct).replace('+','')}</b> · NY ${m.newYorkTime}</p>${m.nextEvent?`<p class="countdown"><b>${m.nextEvent.kind==='open'?t.opensIn:t.closesIn} ${countdown(m.nextEvent.inMinutes)}</b><br><small>${formatNewYorkEvent(m.nextEvent.at,LOCALES[lang])}</small></p>`:''}</div></div>
 <div class="tools"><div class="tool"><h3>${t.amount}</h3><div class="amount" id="amountValue">${money(amount,0)}</div><div class="presets">${[100,500,1000,5000,25000,100000].map(v=>`<button type="button" class="preset ${amount===v?'on':''}" data-v="${v}" aria-pressed="${amount===v}">${compact(v)}</button>`).join('')}</div><input id="amount" type="range" min="0" max="1000" step="1" aria-label="${t.amountLabel}"><div class="scale-labels"><span>${compact(10)}</span><span>${compact(1000)}</span><span>${compact(100000)}</span></div><div class="swap-box"><div class="swap-field"><span>${t.youPay}</span><span class="swap-input"><input id="amountNumber" type="text" inputmode="decimal" autocomplete="off" aria-label="${esc(t.youPay)}" aria-describedby="amountHint" value="${formatCurrencyInput(amount*rate(),cur(),LOCALES[lang])}"><span class="chip-wrap"><button type="button" class="swap-chip" id="simCurChip" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(t.currency)}: ${cur()}">${curIcon(cur())}<b>${cur()}</b><span aria-hidden="true">▾</span></button><span class="lang-menu chip-menu" id="simCurMenu" role="listbox" aria-label="${esc(t.currency)}" hidden>${currencyMenuHTML('data-sim-cur')}</span></span></span></div><button type="button" class="swap-units" id="swapUnits" aria-label="${t.swapUnits}" title="${t.swapUnits}">⇅</button><div class="swap-field"><span>${t.youGet}</span><span class="swap-input"><input id="tokenNumber" type="text" inputmode="decimal" autocomplete="off" aria-label="${esc(t.youGet)}" aria-describedby="amountHint"><span class="chip-wrap"><button type="button" class="swap-chip" id="simAssetChip" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(t.assetCol)}: ${esc(a.token)}">${logo(a)?`<img class="chip-logo" src="${esc(logo(a))}" alt="" width="22" height="22">`:''}<b>${esc(a.token)}</b><span aria-hidden="true">▾</span></button><span class="lang-menu chip-menu asset-menu" id="simAssetMenu" role="listbox" aria-label="${esc(t.assetCol)}" hidden>${data.assets.map(x=>`<button type="button" class="lang-option ${x.id===a.id?'on':''}" role="option" aria-selected="${x.id===a.id}" data-sim-asset="${x.id}"><span class="lang-check">${x.id===a.id?'✓':''}</span><span class="opt-name">${logo(x)?`<img class="chip-logo" src="${esc(logo(x))}" alt="" width="24" height="24" loading="lazy">`:''}${esc(x.name)}</span><small>${esc(x.token)}</small></button>`).join('')}</span></span></span></div></div><p class="hint" id="amountHint" aria-live="polite">${t.amountHint}</p><div class="pressure-bar" aria-hidden="true"><i id="pressureBar"></i></div><p aria-live="polite"><span class="impact" id="impactBadge"></span> <b id="pressureValue"></b> ${t.pressure}.<br><span id="approxTokens"></span> <small>${t.pressureNote}</small></p><p class="pool-warning" id="poolWarning" role="alert" hidden></p><p class="mint"><b>${t.mint}</b><br>${a.mint}</p><p class="hint mint-note">${t.mintNote} ${t.mintSource}</p><div class="mint-actions"><button type="button" class="watch" id="copyMint">${t.copyMint}</button><a class="watch link-btn" target="_blank" rel="noopener noreferrer" href="https://explorer.solana.com/address/${encodeURIComponent(a.mint)}">${t.viewExplorer}</a><a class="watch link-btn" target="_blank" rel="noopener noreferrer" href="https://jup.ag/swap?sell=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&buy=${encodeURIComponent(a.mint)}">${t.viewJupiter}</a></div><span class="copy-status" id="copyStatus" aria-live="polite"></span></div>
 <div class="tool" id="d-pools"><h3>${t.pools}</h3><div class="best"><span>${t.bestPool}</span><div class="big">${money(s.bestPool.price)}</div><p><b>${esc(s.bestPool.name)}</b> · ${esc(plainDexName(s.bestPool.dex))} · ${compact(s.bestPool.reserve)}<br>${s.bestVsMainUsd>0.004?fill(t.cheaper,{x:money(s.bestVsMainUsd)}):t.samePool}.<br>${fill(t.poolGap,{x:money(s.poolRangeUsd)})}.<br>${fill(t.poolGap1000,{x:money(poolGapPer1000(s)),y:money(1000,0)})}</p></div><p><small>${fill(t.poolsShown,{n:s.pools.length,e:s.poolsEligible,i:s.poolsIndexed,x:compact(1000)})}</small></p>${s.pools.length===1?`<p class="pool-note">${t.onePool}</p>`:''}<div class="pool-list"><div class="pool-head" aria-hidden="true"><span>${t.poolCol}</span><span>${t.priceCol}</span><span>${t.liquidityCol}</span><span>${t.volumeCol}</span><span></span></div>${s.pools.map((p,i)=>{const url=geckoTerminalPoolUrl(p.address),inner=`<span class="pool-main"><span class="pool-name">${esc(p.name)}</span>${p.address===s.main.address?`<span class="badge">${t.mainBadge}</span>`:''}${p.address===s.bestPool.address&&p.address!==s.main.address?`<span class="badge low">${t.lowestBadge}</span>`:''}<small>${esc(plainDexName(p.dex))}</small><span class="bar" aria-hidden="true"><i style="width:${p.reserve/max*100}%"></i></span></span><span class="pool-stat"><small>${t.priceCol}</small><b>${money(p.price)}</b><small>${p.address===s.main.address?'—':pct((p.price-s.main.price)/s.main.price*100)+' '+t.vsMain}</small></span><span class="pool-stat"><small>${t.liquidityCol}</small><b>${compact(p.reserve)}</b></span><span class="pool-stat"><small>${t.volumeCol}</small><b>${compact(p.volume24h)}</b></span><span class="pool-go" aria-hidden="true">↗</span>`;return url?`<a class="pool-row ${i>=5&&!poolsExpanded?'pool-extra':''}" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t.viewPool)}: ${esc(p.name)}">${inner}</a>`:`<div class="pool-row ${i>=5&&!poolsExpanded?'pool-extra':''}">${inner}</div>`}).join('')}</div>${s.pools.length>5?`<button type="button" class="watch pools-toggle" id="poolsToggle" aria-expanded="${poolsExpanded}">${poolsExpanded?t.showFewerPools:fill(t.showAllPools,{n:s.pools.length})}</button>`:''}</div></div>`;
 $('#detail').insertAdjacentHTML('beforeend',historyHTML(a)+assetFaqHTML(a,s,m,logo));
 document.querySelector('[data-crumb]')?.addEventListener('click',()=>goView('market'));
 document.querySelectorAll('[data-anchor]').forEach(b=>b.onclick=()=>{const el=document.getElementById(b.dataset.anchor);if(el)setTimeout(()=>document.getElementById(b.dataset.anchor)?.scrollIntoView(),60)});
 document.querySelectorAll('[data-other-id]').forEach(b=>b.onclick=()=>{selected=b.dataset.otherId;poolsExpanded=false;chartError=false;goView('asset',false)});
 mountCharts();renderActivity(a);renderExtras(a);
 document.querySelectorAll('[data-range]').forEach(b=>b.onclick=async()=>{const r=b.dataset.range,y=scrollY;chartError=false;
  if(r==='30d'||chartCache.has(a.id+':'+r)){chartRange=r;render();scrollTo(0,y);document.querySelector(`[data-range="${r}"]`)?.focus();return}
  chartLoading=r;render();scrollTo(0,y);
  try{const res=await fetch(`/api/chart?asset=${encodeURIComponent(a.id)}&range=${encodeURIComponent(r)}`);if(!res.ok)throw new Error(res.status);
   const d=await res.json();if(!(d.chart?.points?.length>=(['30m','1h','6h'].includes(r)?4:8)))throw new Error('sparse');chartCache.set(a.id+':'+r,d.chart);chartRange=r}
  catch{chartError=true}
  chartLoading=false;render();scrollTo(0,y);document.querySelector(`[data-range="${r}"]`)?.focus()});

 const loadCandlesUI=async()=>{const key=a.id+':'+candleInterval;
  if(candleCache.has(key)){candleError=false;render();return}
  candleLoading=candleInterval;candleError=false;const y=scrollY;render();scrollTo(0,y);
  try{const res=await fetch(`/api/candles?asset=${encodeURIComponent(a.id)}&interval=${encodeURIComponent(candleInterval)}`);
   if(!res.ok)throw new Error(res.status);
   const d=await res.json();if(!(d.chart?.candles?.length>=8))throw new Error('sparse');
   candleCache.set(key,d)}
  catch{candleError=true}
  candleLoading=false;render();scrollTo(0,y)};
 document.querySelectorAll('[data-chart-mode]').forEach(b=>b.onclick=()=>{chartMode=b.dataset.chartMode;
  if(chartMode==='candle')loadCandlesUI();else{const y=scrollY;render();scrollTo(0,y)}});
 document.querySelectorAll('[data-interval]').forEach(b=>b.onclick=()=>{candleInterval=b.dataset.interval;loadCandlesUI()});
 document.querySelectorAll('[data-ind]').forEach(b=>b.onclick=()=>{const k=b.dataset.ind;
   const cd2=candleCache.get(selected+':'+candleInterval);
   analysis={...analysis,[k]:k==='hline'?(analysis.hline?null:cd2?.chart.lastPrice||null):!analysis[k]};
   saveAnalysis(selected,analysis);const y=scrollY;render();scrollTo(0,y);document.querySelector(`[data-ind="${k}"]`)?.focus()});
 const maT=$('#maToggle');if(maT)maT.onclick=()=>{showMA=!showMA;const y=scrollY;render();scrollTo(0,y);$('#maToggle')?.focus()};
 const ce=$('#chartExpand');if(ce)ce.onclick=()=>{chartExpanded=!chartExpanded;const y=scrollY;render();scrollTo(0,y);$('#chartExpand')?.focus()};
 const pt=$('#poolsToggle');if(pt)pt.onclick=()=>{poolsExpanded=!poolsExpanded;const y=scrollY;render();scrollTo(0,y)};
 const slider=$('#amount'),number=$('#amountNumber'),tokenNumber=$('#tokenNumber');
 const fromSlider=v=>{const raw=10*Math.pow(10000,v/1000),mag=Math.pow(10,Math.floor(Math.log10(raw))-1);return Math.max(10,Math.min(100000,Math.round(raw/mag)*mag))};
 const toSlider=v=>Math.round(Math.log(v/10)/Math.log(10000)*1000);
 const fmtAmount=v=>money(v,v<1?8:2);
 const setAmount=(v,keepInput=false,keepToken=false)=>{const parsed=typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=Number.MAX_SAFE_INTEGER?v:null;if(parsed==null)return;amount=parsed;
  $('#amountValue').textContent=fmtAmount(amount);
  if(!keepInput)number.value=formatCurrencyInput(amount*rate(),cur(),LOCALES[lang]);
  const hint=$('#amountHint');hint.textContent=amount>100000?t.sliderAbove:amount<10?t.sliderBelow:fill(t.amountHint,{a:compact(10),b:compact(100000)});hint.classList.remove('bad');hint.classList.toggle('outside',amount>100000||amount<10);
  number.removeAttribute('aria-invalid');
  slider.value=toSlider(Math.max(10,Math.min(100000,amount)));slider.setAttribute('aria-valuetext',fmtAmount(Math.max(10,Math.min(100000,amount))));slider.classList.toggle('outside',amount>100000||amount<10);
  const pr=amount/(s.main.reserve/2+amount)*100;
  $('#pressureValue').textContent=(pr>99.995?'>':'')+pct(Math.min(pr,99.99)).replace('+','');
  const bar=$('#pressureBar');bar.style.width=Math.min(100,pr)+'%';bar.className=pr>2?'veryhot':pr>=.5?'hot':'';
  const ib=$('#impactBadge');ib.textContent=pr<.5?t.impactLow:pr<=2?t.impactModerate:t.impactHigh;ib.className='impact '+(pr<.5?'low':pr<=2?'moderate':'high');
  const n=amount/s.main.price;
  $('#approxTokens').textContent=fill(t.approxTokens,{n:n.toLocaleString(LOCALES[lang],{maximumFractionDigits:n<1?8:2})});
  if(!keepToken)tokenNumber.value=n.toLocaleString(LOCALES[lang],{maximumFractionDigits:n<1?8:6});
  tokenNumber.removeAttribute('aria-invalid');
  const warn=$('#poolWarning');warn.hidden=amount<s.main.reserve/2;warn.textContent=warn.hidden?'':t.poolTooSmall;
  document.querySelectorAll('.preset').forEach(b=>{const on=Number(b.dataset.v)===amount;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})};
 slider.oninput=e=>setAmount(fromSlider(Number(e.target.value)));
 number.oninput=e=>{const raw=parseCustomAmount(e.target.value,LOCALES[lang]),v=raw==null?null:raw/rate();
  if(v==null){e.target.setAttribute('aria-invalid','true');
   const hint=$('#amountHint');hint.textContent=t.amountError;hint.classList.add('bad');hint.classList.remove('outside');return}
  setAmount(v,true)};
 number.onchange=()=>{const raw=parseCustomAmount(number.value,LOCALES[lang]);setAmount(raw==null?amount:raw/rate())};
 tokenNumber.oninput=e=>{const n=parseCustomAmount(e.target.value,LOCALES[lang]),v=n==null?null:n*s.main.price;
  if(v==null||!Number.isFinite(v)||v>Number.MAX_SAFE_INTEGER){e.target.setAttribute('aria-invalid','true');
   const hint=$('#amountHint');hint.textContent=t.amountError;hint.classList.add('bad');return}
  setAmount(v,false,true)};
 tokenNumber.onchange=()=>setAmount(amount);
 $('#swapUnits').onclick=()=>{const f=document.activeElement===tokenNumber?number:tokenNumber;f.focus();f.select()};
  {const menus=[['#simCurChip','#simCurMenu'],['#simAssetChip','#simAssetMenu']].map(([b,m])=>[$(b),$(m)]);
   const closeAll=(keep=null)=>menus.forEach(([b,m])=>{if(m&&m!==keep){m.hidden=true;b.setAttribute('aria-expanded','false')}});
   menus.forEach(([b,m])=>{if(!b||!m)return;b.onclick=e=>{e.stopPropagation();const open=m.hidden;closeAll();m.hidden=!open;b.setAttribute('aria-expanded',String(open));if(open)(m.querySelector('.on')||m.querySelector('button'))?.focus()};
    m.onkeydown=e=>{const o=[...m.querySelectorAll('button')].filter(x=>!x.hidden),i=o.indexOf(document.activeElement);if(!o.length&&e.key!=='Escape')return;
     if(e.key==='Escape'){e.preventDefault();closeAll();b.focus()}
     else if(e.key==='ArrowDown'){e.preventDefault();o[(i+1)%o.length].focus()}
     else if(e.key==='ArrowUp'){e.preventDefault();o[(i-1+o.length)%o.length].focus()}}});
   document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('.chip-wrap'))closeAll()});
   wireCurrencySearch($('#simCurMenu'));document.querySelectorAll('[data-sim-cur]').forEach(o=>o.onclick=()=>{currency=o.dataset.simCur;store.set('bellWeatherCurrency',currency);const y=scrollY;render();scrollTo(0,y);$('#simCurChip')?.focus()});
   document.querySelectorAll('[data-sim-asset]').forEach(o=>o.onclick=()=>{selected=o.dataset.simAsset;poolsExpanded=false;chartError=false;const y=scrollY;render();syncUrl();scrollTo(0,y);$('#simAssetChip')?.focus()});}
 document.querySelectorAll('.preset').forEach(b=>b.onclick=()=>setAmount(Number(b.dataset.v)));
 setAmount(amount);
 $('#copyMint').onclick=async e=>{const btn=e.currentTarget,st=$('#copyStatus');let ok=false;
  try{await navigator.clipboard.writeText(a.mint);ok=true}catch{try{const i=document.createElement('textarea');i.value=a.mint;i.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(i);i.focus();i.select();i.setSelectionRange(0,a.mint.length);ok=document.execCommand('copy');i.remove()}catch{}}
  btn.textContent=ok?t.copied:t.copyMint;st.textContent=ok?t.copied:t.copyFailed;
  setTimeout(()=>{if(btn.isConnected){btn.textContent=t.copyMint;st.textContent=''}},2200)};
 $('#shareAsset').onclick=async()=>{const u=new URL(location.href);u.search=new URLSearchParams({view:'asset',asset:a.id,lang,currency:cur()});history.replaceState(null,'',u);
  try{await navigator.clipboard.writeText(u.href);$('#shareStatus').textContent=t.linkCopied}catch{$('#shareStatus').textContent=u.href}};
  $('#shareResult').onclick=async()=>{const u=new URL(location.href);u.search=new URLSearchParams({view:'asset',asset:a.id,lang,currency:cur()});
   const lightName=t['light'+s.verdict[0].toUpperCase()+s.verdict.slice(1)];
   const text=fill(t.shareText,{token:a.token,light:lightName,points:s.points,price:money(s.main.price),market:m.open?t.open:t.closed})+' '+u.href;
   try{if(navigator.share){await navigator.share({text})}else{await navigator.clipboard.writeText(text);$('#shareStatus').textContent=t.resultCopied}}
   catch(e){if(e?.name!=='AbortError'){try{await navigator.clipboard.writeText(text);$('#shareStatus').textContent=t.resultCopied}catch{$('#shareStatus').textContent=text}}}};
 $('#watch').onclick=()=>{let w=watchIds();w=isW?w.filter(x=>x!==a.id):[...new Set([...w,a.id])];store.set('bellWeatherWatch',JSON.stringify(w));const y=scrollY;render();scrollTo(0,y);$('#watch')?.focus()};
 $('#pinCalm').onclick=()=>{let w=pinIds();w=w.includes(a.id)?w.filter(x=>x!==a.id):[...w,a.id];store.set('bellWeatherCalmPins',JSON.stringify(w));const y=scrollY;render();scrollTo(0,y);$('#pinCalm')?.focus()};
}
async function load(){if(loadingNow)return;loadingNow=true;
 const btn=$('#refresh'),y=scrollY,had=!!data;
 btn.disabled=true;btn.textContent=T[lang].refreshing;
 if(!had){loadState='loading';render()}
 try{
  const r=await fetch('/api/assets');if(!r.ok)throw new Error(r.status);
  const fresh=await r.json();if(!Array.isArray(fresh.assets))throw new Error('bad data');
  updateDailySession(fresh);data=fresh;notice=null;loadState='ready';render();
  if(had)requestAnimationFrame(()=>scrollTo(0,y));
 }catch{
  if(had){notice='refresh';renderNotice();requestAnimationFrame(()=>scrollTo(0,y))}
  else{loadState='error';render()}
 }finally{loadingNow=false;btn.disabled=false;btn.textContent=T[lang].refresh}
}
// Language menu: full names, checkmark, keyboard, escape, outside click.
// Deliberately not a native <select> (phones render that as a giant sheet
// of bare codes). Flags are small local SVGs, as on major market sites.
const langBtn=$('#lang'),langMenu=$('#langMenu');
function closeLang(focus=false){langMenu.hidden=true;langBtn.setAttribute('aria-expanded','false');if(focus)langBtn.focus()}
function openLang(){text();if(typeof closeCur==='function')closeCur();langMenu.hidden=false;langBtn.setAttribute('aria-expanded','true');
 langMenu.querySelectorAll('.lang-option').forEach(o=>o.onclick=()=>chooseLang(o.dataset.lang));
 (langMenu.querySelector('.on')||langMenu.firstElementChild)?.focus()}
function chooseLang(code){lang=code;store.set('bellWeatherLang',lang);const y=scrollY;closeLang();render();scrollTo(0,y);langBtn.focus()}
langBtn.onclick=()=>langMenu.hidden?openLang():closeLang();
langBtn.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();openLang()}};
langMenu.onkeydown=e=>{const opts=[...langMenu.querySelectorAll('.lang-option')],i=opts.indexOf(document.activeElement);
 if(e.key==='Escape'){e.preventDefault();closeLang(true)}
 else if(e.key==='Tab'){closeLang()}
 else if(e.key==='ArrowDown'){e.preventDefault();opts[(i+1)%opts.length].focus()}
 else if(e.key==='ArrowUp'){e.preventDefault();opts[(i-1+opts.length)%opts.length].focus()}
 else if(e.key==='Home'){e.preventDefault();opts[0].focus()}
 else if(e.key==='End'){e.preventDefault();opts.at(-1).focus()}
 else if(e.key.length===1){const hit=opts.find(o=>o.textContent.trim().toLocaleLowerCase().includes(e.key.toLocaleLowerCase()));hit?.focus()}};
const curBtn=$('#currency'),curMenu=$('#curMenu');
function closeCur(focus=false){curMenu.hidden=true;curBtn.setAttribute('aria-expanded','false');if(focus)curBtn.focus()}
function openCur(){text();closeLang();curMenu.hidden=false;curBtn.setAttribute('aria-expanded','true');
 curMenu.querySelectorAll('.lang-option').forEach(o=>o.onclick=()=>{currency=o.dataset.cur;store.set('bellWeatherCurrency',currency);const y=scrollY;closeCur();render();scrollTo(0,y);curBtn.focus()});
 (curMenu.querySelector('.on')||curMenu.querySelector('.lang-option'))?.focus()}
curBtn.onclick=()=>curMenu.hidden?openCur():closeCur();
curBtn.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();openCur()}};
curMenu.onkeydown=e=>{const opts=[...curMenu.querySelectorAll('.lang-option')].filter(o=>!o.hidden),i=opts.indexOf(document.activeElement);if(!opts.length&&e.key!=='Escape')return;
 if(e.key==='Escape'){e.preventDefault();closeCur(true)}
 else if(e.key==='Tab'){closeCur()}
 else if(e.key==='ArrowDown'){e.preventDefault();opts[(i+1)%opts.length].focus()}
 else if(e.key==='ArrowUp'){e.preventDefault();opts[(i-1+opts.length)%opts.length].focus()}
 else if(e.key==='Home'){e.preventDefault();opts[0].focus()}
 else if(e.key==='End'){e.preventDefault();opts.at(-1).focus()}};
document.addEventListener('pointerdown',e=>{if(!langMenu.hidden&&!langBtn.parentElement.contains(e.target))closeLang();if(!curMenu.hidden&&!curBtn.parentElement.contains(e.target))closeCur()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!langMenu.hidden)closeLang(true);if(!curMenu.hidden)closeCur(true)}});
$('#assetSearch').oninput=e=>{query=e.target.value;if(data){const v=e.target.value;render();const q=$('#assetSearch');q.value=v;q.focus()}};
$('#headSearch').oninput=e=>{query=e.target.value;if(!data)return;view='market';
 const q=query.trim().toLocaleLowerCase(LOCALES[lang]);
 if(q){const tok=data.assets.some(a=>`${a.name} ${a.symbol} ${a.token}`.toLocaleLowerCase(LOCALES[lang]).includes(q));
  const cry=(data.context?.crypto||[]).some(c=>`${c.name} ${c.symbol}`.toLocaleLowerCase(LOCALES[lang]).includes(q));
  filter=!tok&&cry?'crypto':(filter==='crypto'&&cry?'crypto':'all');}
 render();syncUrl();const a=$('#assetSearch');if(a)a.value=query;$('#headSearch').focus()};
function applyTheme(){const pref=['light','dark','system'].includes(store.get('bellWeatherTheme'))?store.get('bellWeatherTheme'):'system';
 const dark=pref==='dark'||(pref==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
 document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.dataset.themePref=pref;
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark?'#101114':'#ffffff');
 const sel=$('#themeSel');if(sel)sel.value=pref;}
$('#themeSel').onchange=e=>{store.set('bellWeatherTheme',e.target.value);applyTheme()};
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applyTheme);applyTheme();
$('#refresh').onclick=()=>load();text();load();
// Daily-check product: keep an open tab honest without hammering the API.
// The server caches two minutes; hidden tabs do nothing.
setInterval(()=>{if(document.visibilityState==='visible'&&navigator.onLine)load()},120000);
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'')){e.preventDefault();$('#assetSearch').focus()}});
