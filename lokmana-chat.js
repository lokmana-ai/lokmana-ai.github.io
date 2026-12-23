/*
  Lokmana AI website assistant (no third-party chatbot).
  - Answers only from the facts in KB below (same facts as the website), never invents prices.
  - Anything it can't answer goes to Jonathan's WhatsApp with the question pre-filled.
  - Bahasa Indonesia by default, English when the site is in English or the visitor writes in English.
  To change a price or fact: edit PRICE / the answer text below, then commit.
*/
(function () {
  'use strict';

  var WA = '628114447990';
  var PRICE = {
    intro: 'Rp 1.500.000', normal: 'Rp 2.000.000', branch: 'Rp 1.000.000',
    direct: 'Rp 3.500.000', directMonthly: 'Rp 250.000', bundleSave: 'Rp 3.000.000', bundleUsual: 'Rp 1.750.000'
  };

  // Live numbers from the website's data dashboard (falls back to safe text if missing)
  function D(k, fb) { try { var v = window.DATA && window.DATA[k]; return v === undefined ? fb : v; } catch (e) { return fb; } }

  /* ---------------- UI text ---------------- */
  var UI = {
    id: {
      title: 'Lokmana AI <em>Chatbot</em>', sub: 'Online · jawaban instan, 24/7', open: 'Buka chat', close: 'Tutup chat',
      reset: 'Mulai ulang', ph: 'Tulis pertanyaan Anda…', send: 'Kirim', waTop: 'Chat Jonathan di WhatsApp',
      foot: 'Bot ini tidak menebak. Pertanyaan di luar info kami diteruskan ke Jonathan.',
      nudge: 'Mau tahu harga chatbot untuk hotel Anda? Tanya di sini.', you: 'Anda', bot: 'Lokmana AI',
      waBtn: 'Lanjut chat dengan Jonathan', see: 'Lihat di halaman', skip: 'Lewati'
    },
    en: {
      title: 'Lokmana AI <em>Chatbot</em>', sub: 'Online · instant answers, 24/7', open: 'Open chat', close: 'Close chat',
      reset: 'Start over', ph: 'Type your question…', send: 'Send', waTop: 'Chat with Jonathan on WhatsApp',
      foot: "This bot doesn't guess. Anything outside our info goes to Jonathan.",
      nudge: 'Want chatbot pricing for your hotel? Ask here.', you: 'You', bot: 'Lokmana AI',
      waBtn: 'Continue with Jonathan', see: 'See on page', skip: 'Skip'
    }
  };

  // Quick-reply chips: [label id, label en, intent]
  var CHIP = {
    price: ['Harga & paket', 'Pricing & plans', 'pricing'],
    included: ['Isi paket chatbot', "What's included", 'included'],
    how: ['Cara kerjanya', 'How it works', 'how'],
    bundle: ['Paket Lengkap', 'Complete Package', 'bundle'],
    direct: ['Website hotel', 'Hotel website', 'direct'],
    demo: ['Minta demo gratis', 'Get a free demo', 'demo'],
    proof: ['Sudah dipakai di mana?', 'Who uses it?', 'proof'],
    contract: ['Kontrak & garansi', 'Contract & guarantee', 'contract'],
    staff: ['Staf perlu belajar?', 'Does staff need training?', 'staffapp'],
    unknown: ['Kalau bot tidak tahu?', "If the bot doesn't know?", 'unknown'],
    human: ['Chat dengan Jonathan', 'Talk to Jonathan', 'human'],
    branch: ['Hotel lebih dari 1', 'More than 1 hotel', 'branch'],
    rates: ['Harga kamar berubah?', 'Room rates change?', 'rates']
  };

  function li(arr) { return '<ul>' + arr.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }

  /* ---------------- Knowledge base ----------------
     Each intent: kw = [[pattern, weight]] (pattern ending with * = word prefix),
     a = {id, en} answer (HTML we control), chips, wa = topic for the pre-filled WhatsApp message,
     see = page anchor, yes = intent to run if the visitor replies "iya/yes".            */
  var KB = {
    greet: {
      kw: [['halo', 3], ['hallo', 3], ['hai', 3], ['hi', 3], ['hello', 3], ['hey', 3], ['pagi', 2], ['siang', 2], ['sore', 2], ['selamat malam', 2], ['permisi', 2], ['assalamualaikum', 3], ['tabe', 3], ['p', 1], ['test', 1], ['tes', 1]],
      a: {
        id: 'Halo! Saya asisten Lokmana AI. Saya bisa jelaskan harga, isi paket, dan cara kerja AI chatbot untuk hotel. Mau tanya apa?',
        en: "Hi! I'm the Lokmana AI assistant. I can explain pricing, what's included and how the AI chatbot for hotels works. What would you like to know?"
      },
      chips: ['price', 'how', 'demo', 'proof']
    },

    pricing: {
      kw: [['harga*', 3], ['biaya*', 3], ['tarif*', 3], ['berapa', 2], ['paket*', 3], ['price*', 3], ['pricing', 3], ['cost*', 3], ['how much', 3], ['fee*', 2], ['mahal', 2], ['murah', 2], ['langganan', 2], ['per bulan', 2], ['bulanan', 2], ['package*', 2], ['plan*', 2], ['juta', 1], ['rp', 1], ['bayar*', 1], ['budget', 2]],
      a: {
        id: 'Ada 3 pilihan:' + li([
          '<b>AI Chatbot Hotel</b>: ' + PRICE.intro + '/bulan per hotel, tanpa biaya setup. Ini harga perkenalan untuk 5 hotel pertama (normal ' + PRICE.normal + ').',
          '<b>Lokmana Direct</b> (website hotel + booking engine): mulai ' + PRICE.direct + ' sekali bayar, lalu ' + PRICE.directMonthly + '/bulan untuk domain, hosting & update.',
          '<b>Paket Lengkap</b> (chatbot + website): biaya pembuatan website mulai ' + PRICE.direct + ', lalu cukup ' + PRICE.intro + '/bulan. Biaya bulanan website digratiskan.'
        ]) + 'Semuanya bayar bulanan tanpa kontrak panjang, dengan garansi uang kembali 2 bulan.',
        en: 'There are 3 options:' + li([
          '<b>AI Hotel Chatbot</b>: ' + PRICE.intro + '/month per hotel, no setup fee. This is the launch price for the first 5 hotels (normally ' + PRICE.normal + ').',
          '<b>Lokmana Direct</b> (hotel website + booking engine): from ' + PRICE.direct + ' one-off, then ' + PRICE.directMonthly + '/month for domain, hosting & updates.',
          '<b>Complete Package</b> (chatbot + website): website build from ' + PRICE.direct + ', then just ' + PRICE.intro + '/month. The website monthly fee is waived.'
        ]) + 'All monthly, no long contract, with a 2-month money-back guarantee.'
      },
      chips: ['included', 'bundle', 'contract', 'demo'], wa: 'harga', see: '#harga'
    },

    included: {
      kw: [['isi paket*', 5], ['dapat apa', 5], ['dapatnya apa', 5], ['apa saja yang', 3], ['termasuk', 4], ['include*', 4], ['what do i get', 5], ['whats included', 5], ['what is included', 5], ['sudah termasuk', 5], ['fasilitas paket', 5], ['benefit*', 3], ['keuntungan', 2]],
      a: {
        id: '<b>AI Chatbot Hotel</b> (' + PRICE.intro + '/bulan per hotel, tanpa biaya setup) sudah termasuk:' + li([
          'AI chatbot WhatsApp dengan nomor khusus untuk hotel Anda',
          'AI chatbot di website hotel',
          'Reservasi otomatis tercatat di Google Sheets',
          'Notifikasi email instan ke front office',
          'Tamu dialihkan ke staf saat diperlukan',
          'Update harga kamar & promo kapan saja, tanpa biaya tambahan',
          'Laporan mingguan & support lewat WhatsApp'
        ]) + 'Cabang tambahan ' + PRICE.branch + '/bulan per cabang.',
        en: '<b>AI Hotel Chatbot</b> (' + PRICE.intro + '/month per hotel, no setup fee) includes:' + li([
          'WhatsApp AI chatbot on a dedicated number for your hotel',
          'AI chatbot on your hotel website',
          'Reservations logged automatically in Google Sheets',
          'Instant email alerts to the front office',
          'Guests handed to your staff when needed',
          'Room rate & promo updates anytime, at no extra cost',
          'Weekly report & support over WhatsApp'
        ]) + 'Extra branches ' + PRICE.branch + '/month each.'
      },
      chips: ['how', 'bundle', 'demo'], wa: 'isi paket AI Chatbot Hotel', see: '#harga'
    },

    setupfee: {
      kw: [['setup', 4], ['set up', 4], ['biaya awal', 6], ['biaya pasang*', 6], ['biaya pembuatan', 4], ['uang muka', 5], ['dp', 3], ['down payment', 5], ['upfront', 5], ['di awal', 3], ['one off', 3], ['sekali bayar', 3]],
      a: {
        id: 'Untuk <b>AI Chatbot Hotel</b> tidak ada biaya setup. Anda cukup bayar ' + PRICE.intro + '/bulan per hotel.<br><br>Biaya di awal hanya ada kalau Anda ambil website (<b>Lokmana Direct</b>): pembuatan website + booking engine mulai ' + PRICE.direct + ' sekali bayar.',
        en: 'The <b>AI Hotel Chatbot</b> has no setup fee. You just pay ' + PRICE.intro + '/month per hotel.<br><br>There is only an upfront cost if you add a website (<b>Lokmana Direct</b>): website + booking engine from ' + PRICE.direct + ' one-off.'
      },
      chips: ['included', 'direct', 'demo'], wa: 'biaya setup', see: '#harga'
    },

    discount: {
      kw: [['diskon*', 5], ['discount*', 5], ['nego*', 5], ['promo', 3], ['potongan', 4], ['bisa kurang', 5], ['lebih murah', 4], ['cheaper', 4], ['harga normal', 5], ['perkenalan', 4], ['intro price', 5], ['launch price', 5], ['5 hotel pertama', 6], ['first 5', 5], ['kenapa 1 5', 4]],
      a: {
        id: 'Harga ' + PRICE.intro + '/bulan sudah harga perkenalan, khusus untuk 5 hotel pertama. Harga normalnya ' + PRICE.normal + '/bulan.<br><br>Kalau Anda punya beberapa hotel atau kebutuhan khusus, silakan bicarakan langsung dengan Jonathan.',
        en: PRICE.intro + '/month is already the launch price, only for the first 5 hotels. The normal price is ' + PRICE.normal + '/month.<br><br>If you run several hotels or have special needs, please talk to Jonathan directly.'
      },
      chips: ['branch', 'contract', 'human'], wa: 'harga untuk hotel saya', see: '#harga'
    },

    branch: {
      kw: [['cabang*', 6], ['branch*', 6], ['hotel kedua', 5], ['lebih dari satu hotel', 6], ['lebih dari 1 hotel', 6], ['beberapa hotel', 5], ['banyak hotel', 5], ['grup hotel', 4], ['group of hotels', 5], ['multiple hotels', 6], ['more than one hotel', 6], ['several hotels', 6]],
      a: {
        id: 'Bisa. Hotel pertama ' + PRICE.intro + '/bulan (harga perkenalan), lalu setiap <b>cabang tambahan ' + PRICE.branch + '/bulan</b> per cabang.<br><br>Untuk grup dengan banyak hotel, Jonathan bisa bantu hitungkan langsung.',
        en: 'Yes. The first hotel is ' + PRICE.intro + '/month (launch price), then each <b>extra branch is ' + PRICE.branch + '/month</b>.<br><br>For a group with many hotels, Jonathan can work out the numbers with you.'
      },
      chips: ['included', 'demo', 'human'], wa: 'harga untuk beberapa cabang hotel', see: '#harga'
    },

    direct: {
      kw: [['lokmana direct', 7], ['direct', 4], ['website*', 3], ['web', 3], ['situs', 3], ['landing page', 3], ['booking engine', 6], ['mesin booking', 6], ['domain', 4], ['hosting', 4], ['bikin web*', 5], ['buat web*', 5], ['buat website', 5]],
      a: {
        id: '<b>Lokmana Direct</b> adalah website hotel + booking engine. Harganya mulai <b>' + PRICE.direct + ' sekali bayar</b>, lalu ' + PRICE.directMonthly + '/bulan untuk domain, hosting & update.' + li([
          'Website hotel yang cepat dan nyaman di HP',
          'Booking engine agar tamu bisa pesan langsung ke hotel',
          'Kurangi ketergantungan pada OTA dan komisinya',
          'Bisa digabung dengan chatbot Lokmana AI'
        ]) + 'Langganan booking engine dibayar hotel langsung ke provider. Kalau diambil bersama chatbot, biaya bulanan ' + PRICE.directMonthly + ' digratiskan.',
        en: '<b>Lokmana Direct</b> is a hotel website + booking engine. It starts at <b>' + PRICE.direct + ' one-off</b>, then ' + PRICE.directMonthly + '/month for domain, hosting & updates.' + li([
          'A fast hotel website that works well on phones',
          'A booking engine so guests can book directly with you',
          'Less reliance on OTAs and their commission',
          'Can be combined with the Lokmana AI chatbot'
        ]) + 'The booking engine subscription is paid by the hotel directly to the provider. Taken together with the chatbot, the ' + PRICE.directMonthly + ' monthly fee is waived.'
      },
      chips: ['bundle', 'price', 'human'], wa: 'Lokmana Direct (website hotel)', see: '#harga', yes: 'bundle'
    },

    bundle: {
      kw: [['paket lengkap', 8], ['complete package', 8], ['bundle*', 7], ['bundling', 7], ['sekaligus', 4], ['keduanya', 4], ['dua duanya', 4], ['both', 3], ['gabung*', 3], ['digabung', 4], ['combine*', 4], ['hemat', 3], ['save', 2]],
      a: {
        id: '<b>Paket Lengkap</b> = AI Chatbot Hotel + website Lokmana Direct.' + li([
          'Di awal: pembuatan website + booking engine mulai <b>' + PRICE.direct + '</b> (sekali bayar)',
          'Per bulan: cukup <b>' + PRICE.intro + '</b>, biasanya ' + PRICE.bundleUsual,
          'Biaya bulanan website ' + PRICE.directMonthly + ' digratiskan selama chatbot aktif, jadi hemat ' + PRICE.bundleSave + ' per tahun'
        ]) + 'Tamu menemukan hotel Anda di website, AI menjawab pertanyaannya, lalu tamu pesan langsung ke hotel. Garansi uang kembali 2 bulan tetap berlaku.',
        en: '<b>Complete Package</b> = AI Hotel Chatbot + Lokmana Direct website.' + li([
          'Upfront: website + booking engine from <b>' + PRICE.direct + '</b> (one-off)',
          'Monthly: just <b>' + PRICE.intro + '</b>, usually ' + PRICE.bundleUsual,
          'The ' + PRICE.directMonthly + ' website monthly fee is waived while the chatbot is active, saving ' + PRICE.bundleSave + ' a year'
        ]) + 'Guests find your hotel on the website, the AI answers their questions, and they book directly with you. The 2-month money-back guarantee still applies.'
      },
      chips: ['demo', 'contract', 'human'], wa: 'Paket Lengkap (chatbot + website)', see: '#paket', yes: 'demo'
    },

    contract: {
      kw: [['kontrak*', 6], ['contract*', 6], ['komitmen', 5], ['commitment', 5], ['berhenti', 4], ['stop', 3], ['batal*', 4], ['cancel*', 5], ['terikat', 5], ['minimum', 3], ['minimal', 3], ['garansi', 6], ['guarantee', 6], ['refund*', 6], ['uang kembali', 6], ['money back', 6], ['tidak puas', 5], ['not happy', 5], ['not satisfied', 5], ['jaminan', 5], ['risiko', 3], ['risk', 3]],
      a: {
        id: 'Tidak ada kontrak jangka panjang. Anda bayar bulanan dan bisa berhenti kapan saja, tanpa komitmen 6 bulan di muka.<br><br>Ada juga <b>garansi uang kembali 2 bulan</b>: kalau dalam 2 bulan pertama Anda tidak puas, uang dikembalikan penuh.',
        en: 'There is no long-term contract. You pay monthly and can stop anytime, with no 6-month commitment upfront.<br><br>There is also a <b>2-month money-back guarantee</b>: if you are not happy within the first 2 months, you get a full refund.'
      },
      chips: ['price', 'demo', 'proof'], wa: 'kontrak dan garansi', see: '#faq', yes: 'demo'
    },

    how: {
      kw: [['cara kerja*', 7], ['how it works', 7], ['how does', 5], ['how do', 3], ['bagaimana cara*', 3], ['bagaimana', 1], ['kerjanya', 5], ['bisa apa', 5], ['ngapain', 3], ['apa itu', 3], ['what is', 3], ['what does', 3], ['kegunaan', 5], ['manfaat', 5], ['fungsi*', 5], ['fitur*', 4], ['feature*', 4], ['jelaskan', 2], ['explain', 2], ['chatbot', 2], ['bot', 1], ['lokmana ai', 2]],
      a: {
        id: 'Lokmana AI adalah AI chatbot di WhatsApp dan website hotel yang bekerja seperti asisten front office:' + li([
          '<b>Jawab pertanyaan</b> tamu dalam hitungan detik, 24/7, sesuai harga kamar, fasilitas, dan aturan hotel Anda',
          '<b>Rangkum reservasi</b>: menanyakan tanggal, tipe kamar, paket, dan jumlah tamu, lalu membuat ringkasan',
          '<b>Oper ke staf</b> untuk pesanan grup, komplain, atau pertanyaan di luar info hotel',
          '<b>Notifikasi FO</b>: reservasi langsung dikirim ke email front office dan tercatat di Google Sheets'
        ]) + 'Setiap minggu Anda juga dapat laporan: apa yang ditanya tamu, jam ramai, dan apa yang perlu diperbaiki.',
        en: "Lokmana AI is an AI chatbot on your hotel's WhatsApp and website that works like a front office assistant:" + li([
          "<b>Answers guests</b> in seconds, 24/7, based on your room rates, facilities and hotel rules",
          '<b>Summarises bookings</b>: asks for dates, room type, package and number of guests, then builds a summary',
          '<b>Hands over to staff</b> for group bookings, complaints, or anything outside your hotel info',
          '<b>Alerts the front office</b>: bookings go straight to the FO email and into Google Sheets'
        ]) + 'Every week you also get a report: what guests asked, busy hours, and what to improve.'
      },
      chips: ['included', 'proof', 'staff', 'demo'], wa: 'cara kerja chatbot', see: '#fitur'
    },

    booking: {
      kw: [['reservasi*', 5], ['reservation*', 5], ['booking', 3], ['pesan kamar', 5], ['rangkum*', 5], ['ringkasan', 4], ['google sheet*', 5], ['sheets', 4], ['spreadsheet', 4], ['airtable', 5], ['notifikasi', 5], ['notification*', 5], ['overbooking', 5], ['allotment', 5], ['catat*', 4], ['dicatat', 4], ['email ke', 3], ['masuk ke mana', 4]],
      a: {
        id: 'Alur reservasinya begini:' + li([
          'Bot menanyakan tanggal, tipe kamar, paket, dan jumlah tamu satu per satu. Bahasa sehari-hari seperti "besok" atau "2 malam" dipahami.',
          'Tamu mengecek ringkasan, lalu tinggal bilang "iya".',
          'Reservasi tercatat otomatis di Google Sheets (atau Airtable) dan langsung dikirim ke email front office, lengkap dengan pengingat untuk menutup allotment OTA.'
        ]) + 'Staf tinggal konfirmasi. Tidak ada salin manual.',
        en: 'The booking flow works like this:' + li([
          'The bot asks for dates, room type, package and number of guests one at a time. Everyday words like "tomorrow" or "2 nights" are understood.',
          'The guest checks the summary and simply says "yes".',
          'The booking is logged automatically in Google Sheets (or Airtable) and emailed to the front office, with a reminder to close OTA allotment.'
        ]) + 'Your staff just confirm it. No manual copying.'
      },
      chips: ['staff', 'unknown', 'demo'], wa: 'alur reservasi chatbot', see: '#fitur'
    },

    unknown: {
      kw: [['tidak tahu', 5], ['tidak bisa jawab', 6], ['tidak bisa menjawab', 6], ['salah jawab', 5], ['jawaban salah', 5], ['ngarang', 5], ['mengarang', 5], ['halusinasi', 5], ['hallucinat*', 5], ['komplain', 4], ['complain*', 4], ['oper*', 3], ['doesnt know', 6], ['does not know', 6], ['dont know', 4], ['wrong answer', 5], ['make things up', 5], ['akurat', 4], ['accurate', 4], ['salah', 2]],
      a: {
        id: 'Bot tidak menebak. Pertanyaan di luar info hotel, pesanan grup, atau komplain langsung dioper ke WhatsApp staf. Setelah itu infonya kami tambahkan ke bot, supaya berikutnya bisa dijawab sendiri.<br><br>Asisten di website ini juga bekerja dengan prinsip yang sama.',
        en: "The bot doesn't guess. Anything outside your hotel info, group bookings, or complaints go straight to your staff's WhatsApp. We then add that info to the bot so it can answer next time.<br><br>This website assistant works the same way."
      },
      chips: ['staff', 'how', 'demo'], wa: 'cara bot menangani pertanyaan yang tidak diketahui', see: '#faq'
    },

    staffapp: {
      kw: [['aplikasi baru', 7], ['new app', 6], ['belajar', 4], ['learn*', 4], ['ribet', 4], ['repot', 4], ['susah', 3], ['training', 4], ['pelatihan', 4], ['install*', 3], ['instal', 3], ['download*', 2], ['staf', 2], ['staff', 2], ['karyawan', 2], ['resepsionis', 2], ['receptionist', 2]],
      a: {
        id: 'Tidak perlu aplikasi baru. Reservasi masuk ke email dan Google Sheets yang sudah biasa dipakai. Kalau tamu perlu dibantu manusia, bot mengarahkan mereka ke WhatsApp staf seperti biasa.',
        en: 'No new app needed. Bookings arrive in the email and Google Sheets your team already uses. When a guest needs a person, the bot points them to your staff\'s WhatsApp as usual.'
      },
      chips: ['unknown', 'how', 'demo'], wa: 'cara kerja untuk staf', see: '#faq'
    },

    wanumber: {
      kw: [['nomor baru', 6], ['nomor lama', 6], ['nomor hotel', 5], ['nomor whatsapp', 4], ['nomor wa', 4], ['nomor yang', 3], ['nomor*', 2], ['number', 2], ['whatsapp business', 5], ['business api', 5], ['waba', 5], ['which number', 6], ['nomor mana', 6], ['pakai nomor', 6]],
      a: {
        id: 'Bot memakai nomor WhatsApp baru khusus untuk bot, terdaftar resmi di WhatsApp Business API (Meta). Nomor staf yang lama tetap jalan sebagai cadangan.',
        en: "The bot uses a new WhatsApp number just for the bot, officially registered on the WhatsApp Business API (Meta). Your staff's existing number keeps working as a backup."
      },
      chips: ['staff', 'included', 'demo'], wa: 'nomor WhatsApp untuk bot', see: '#faq'
    },

    rates: {
      kw: [['harga berubah', 7], ['harga kamar berubah', 8], ['ubah harga', 6], ['ganti harga', 6], ['update harga', 6], ['update promo', 6], ['promo baru', 6], ['berubah', 3], ['perbarui', 3], ['update*', 3], ['rates change', 7], ['change the rates', 7], ['change*', 2], ['edit', 2], ['musim', 3], ['season*', 3], ['high season', 4]],
      a: {
        id: 'Gampang. Kirim harga atau promo baru lewat WhatsApp, kami update di bot tanpa biaya tambahan. Ini sudah termasuk dalam biaya bulanan.',
        en: 'Easy. Send the new rates or promos over WhatsApp and we update the bot at no extra cost. It is included in the monthly fee.'
      },
      chips: ['included', 'staff', 'demo'], wa: 'update harga kamar di bot', see: '#faq'
    },

    lang: {
      kw: [['bahasa', 5], ['inggris', 5], ['english', 4], ['language*', 5], ['mandarin', 4], ['multilingual', 6], ['bule', 4], ['tamu asing', 5], ['foreign guest*', 5], ['international guest*', 5]],
      a: {
        id: 'Bot menyesuaikan bahasa tamu: Bahasa Indonesia santai dengan sapaan "kak", sampai bahasa Inggris untuk tamu asing.',
        en: 'The bot follows the guest\'s language: casual Bahasa Indonesia (with "kak"), through to English for international guests.'
      },
      chips: ['how', 'proof', 'demo'], wa: 'bahasa yang didukung bot', see: '#fitur'
    },

    speed: {
      kw: [['waktu balas', 7], ['berapa detik', 6], ['seberapa cepat', 6], ['cepat', 3], ['response time', 6], ['reply time', 6], ['how fast', 6], ['fast', 3], ['24 jam', 4], ['24 7', 5], ['balas*', 2], ['respon*', 3], ['tengah malam', 4], ['malam malam', 4], ['at night', 4], ['jam 4 pagi', 5], ['nonstop', 4]],
      a: {
        id: function () { return 'Bot membalas 24/7, termasuk jam 4 pagi. Di Avira Hotel Makassar, rata-rata waktu balasnya di bawah 10 detik, dan ' + D('night', 51) + ' pesan tamu yang masuk jam 22.00–06.00 tetap dibalas dalam hitungan detik.'; },
        en: function () { return 'The bot replies 24/7, including at 4 a.m. At Avira Hotel Makassar the average reply time is under 10 seconds, and ' + D('night', 51) + ' guest messages that arrived between 10 p.m. and 6 a.m. were still answered within seconds.'; }
      },
      chips: ['proof', 'how', 'demo'], wa: 'kecepatan balas bot', see: '#data'
    },

    proof: {
      kw: [['avira', 7], ['bukti', 6], ['proof', 6], ['klien*', 5], ['client*', 5], ['pelanggan', 4], ['customer*', 3], ['sudah dipakai', 6], ['dipakai di mana', 7], ['siapa yang pakai', 7], ['who uses', 7], ['portfolio', 6], ['portofolio', 6], ['testimoni*', 6], ['studi kasus', 6], ['case study', 6], ['contoh', 3], ['example*', 3], ['hasil*', 3], ['result*', 4], ['data', 3], ['video', 3], ['referensi', 5], ['reference*', 5]],
      a: {
        id: function () {
          return 'Lokmana AI sudah berjalan di <b>Avira Hotel Makassar</b>, dengan dua chatbot: satu di WhatsApp, satu di website. Sejak 21 Nov 2026, bot WhatsApp-nya sudah menjawab <b>' + D('msgs', 238) + ' pesan tamu</b> dari ' + D('contacts', 48) + ' kontak, dengan rata-rata balasan di bawah 10 detik.<br><br>Demo juga pernah dibuat untuk Grand Citihub Hotel Panakkukang, Collins Barbershop, Emerge Martial Arts, Kim Sun Young Salon, dan Kita Dental.';
        },
        en: function () {
          return 'Lokmana AI is live at <b>Avira Hotel Makassar</b>, with two chatbots: one on WhatsApp, one on the website. Since 21 Nov 2026 the WhatsApp bot has answered <b>' + D('msgs', 238) + ' guest messages</b> from ' + D('contacts', 48) + ' contacts, with an average reply under 10 seconds.<br><br>Demos have also been built for Grand Citihub Hotel Panakkukang, Collins Barbershop, Emerge Martial Arts, Kim Sun Young Salon and Kita Dental.';
        }
      },
      chips: ['how', 'price', 'demo'], wa: 'contoh chatbot yang sudah berjalan', see: '#data', yes: 'demo'
    },

    ota: {
      kw: [['ota', 5], ['traveloka', 6], ['tiket com', 6], ['agoda', 6], ['booking com', 6], ['expedia', 6], ['komisi', 6], ['commission*', 6], ['pesan langsung', 4], ['direct booking*', 6], ['book direct*', 6]],
      a: {
        id: 'Setiap booking lewat OTA dipotong komisi, padahal tamunya bisa pesan langsung ke hotel. Ada dua cara Lokmana membantu:' + li([
          '<b>AI Chatbot Hotel</b> menjawab tamu di WhatsApp dalam hitungan detik, jadi tamu tidak keburu pindah dan pesan di aplikasi lain.',
          '<b>Lokmana Direct</b> memberi hotel Anda website dengan booking engine, supaya tamu bisa pesan langsung.'
        ]) + 'Paling hemat kalau diambil sekaligus lewat Paket Lengkap.',
        en: 'Every OTA booking loses a commission, even though the guest could have booked directly. Lokmana helps in two ways:' + li([
          'The <b>AI Hotel Chatbot</b> answers guests on WhatsApp within seconds, so they don\'t give up and book on another app.',
          '<b>Lokmana Direct</b> gives your hotel a website with a booking engine so guests can book directly.'
        ]) + 'Best value when taken together as the Complete Package.'
      },
      chips: ['bundle', 'direct', 'demo'], wa: 'mengurangi komisi OTA', see: '#harga', yes: 'bundle'
    },

    tech: {
      kw: [['teknologi', 6], ['technology', 6], ['tech stack', 6], ['pakai apa', 4], ['chatgpt', 6], ['openai', 6], ['gpt', 5], ['n8n', 6], ['botpress', 5], ['platform', 4], ['meta', 3], ['cloud api', 5], ['ai apa', 5], ['which ai', 6], ['what ai', 6], ['integrasi', 3], ['integration*', 3]],
      a: {
        id: 'Bot berjalan di WhatsApp Business API (Meta Cloud API) dan di website hotel. Otaknya memakai AI dari OpenAI, alurnya diatur dengan n8n, lalu data reservasi disimpan di Google Sheets atau Airtable dan dikirim lewat email.<br><br>Yang penting untuk hotel: semuanya kami urus, staf Anda tidak perlu menyentuh sistemnya.',
        en: 'The bot runs on the WhatsApp Business API (Meta Cloud API) and on your hotel website. It uses AI from OpenAI, the flow is orchestrated with n8n, and bookings are stored in Google Sheets or Airtable and sent by email.<br><br>What matters for the hotel: we handle all of it, your staff never need to touch the system.'
      },
      chips: ['how', 'staff', 'demo'], wa: 'teknologi yang dipakai'
    },

    pms: {
      kw: [['pms', 7], ['channel manager', 7], ['property management', 7], ['power pro', 7], ['sistem hotel', 5], ['hotel system', 5], ['cek ketersediaan otomatis', 6], ['real time', 4], ['realtime', 4], ['ketersediaan kamar', 4], ['availability', 4], ['sinkron*', 5], ['sync*', 5], ['connect*', 3]],
      a: {
        id: 'Saat ini reservasi dari bot masuk ke email front office dan Google Sheets (atau Airtable), lalu staf mengecek ketersediaan dan mengonfirmasi.<br><br>Untuk sambungan langsung ke PMS atau channel manager yang dipakai hotel Anda, silakan diskusikan dengan Jonathan, karena tergantung sistemnya.',
        en: 'Right now bookings from the bot go to the front office email and Google Sheets (or Airtable), then your staff check availability and confirm.<br><br>For a direct connection to the PMS or channel manager your hotel uses, please discuss it with Jonathan, as it depends on the system.'
      },
      chips: ['how', 'human', 'demo'], wa: 'integrasi dengan PMS / channel manager hotel saya'
    },

    channels: {
      kw: [['instagram dm', 7], ['dm instagram', 7], ['facebook', 4], ['messenger', 5], ['telegram', 5], ['line', 2], ['tiktok', 4], ['channel*', 4], ['selain whatsapp', 7], ['other than whatsapp', 7], ['besides whatsapp', 7]],
      a: {
        id: 'AI Chatbot Hotel saat ini berjalan di <b>WhatsApp</b> dan di <b>website hotel</b>. Untuk channel lain seperti Instagram atau Facebook, silakan tanyakan langsung ke Jonathan.',
        en: 'The AI Hotel Chatbot currently runs on <b>WhatsApp</b> and your <b>hotel website</b>. For other channels such as Instagram or Facebook, please ask Jonathan directly.'
      },
      chips: ['included', 'human', 'demo'], wa: 'chatbot untuk channel selain WhatsApp'
    },

    reports: {
      kw: [['laporan', 6], ['report*', 6], ['analitik', 5], ['analytics', 5], ['statistik', 5], ['statistic*', 5], ['dashboard', 4], ['mingguan', 3], ['weekly', 3]],
      a: {
        id: 'Setiap minggu Anda dapat laporan: apa yang paling sering ditanya tamu, jam ramai, dan apa yang perlu diperbaiki. Contoh datanya bisa dilihat di bagian "Data nyata" dari bot Avira Hotel.',
        en: 'Every week you get a report: what guests ask most, busy hours, and what to improve. You can see an example in the "Real data" section from the Avira Hotel bot.'
      },
      chips: ['proof', 'included', 'demo'], wa: 'laporan mingguan', see: '#data'
    },

    privacy: {
      kw: [['privasi', 6], ['privacy', 6], ['keamanan', 5], ['security', 5], ['aman', 3], ['secure', 4], ['data tamu', 6], ['data pribadi', 6], ['personal data', 6], ['bocor', 5], ['leak*', 5], ['dijual', 4], ['sell*', 3]],
      a: {
        id: 'Data tamu (nomor WhatsApp, nama profil, dan isi pesan) hanya dipakai untuk menjawab tamu dan meneruskan permintaannya ke staf hotel. Data tidak dijual dan tidak dipakai untuk iklan, dan tamu bisa minta datanya dihapus kapan saja.<br><br>Detail lengkapnya ada di <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a>.',
        en: "Guest data (WhatsApp number, profile name and messages) is used only to reply to guests and pass their request to hotel staff. It is never sold or used for advertising, and guests can ask for deletion at any time.<br><br>Full details are in the <a href=\"privacy.html\" target=\"_blank\" rel=\"noopener\">Privacy Policy</a>."
      },
      chips: ['how', 'unknown', 'human'], wa: 'keamanan data'
    },

    demo: {
      kw: [['demo', 6], ['trial', 6], ['uji coba', 6], ['coba*', 3], ['try', 3], ['gratis', 3], ['free', 3], ['tertarik', 5], ['interested', 5], ['mau pakai', 5], ['mau pasang', 5], ['mau langganan', 6], ['mau daftar', 6], ['daftar', 4], ['sign up', 5], ['get started', 6], ['mulai', 3], ['beli', 4], ['order', 4], ['subscribe', 5], ['ambil', 2]],
      flow: true,
      chips: []
    },

    human: {
      kw: [['manusia', 5], ['human', 6], ['real person', 7], ['orang asli', 6], ['admin', 5], ['customer service', 6], ['cs', 3], ['bicara dengan', 4], ['ngobrol*', 4], ['orangnya', 4], ['sama orang', 4], ['bicara*', 2], ['talk to', 4], ['speak to', 4], ['chat jonathan', 8], ['jonathan', 4], ['owner', 3], ['pemilik', 3], ['telepon', 3], ['telpon', 3], ['call', 3], ['agent', 3], ['konsultasi', 5], ['consult*', 5], ['meeting', 4], ['ketemu', 4], ['zoom', 4]],
      a: {
        id: 'Tentu. Jonathan, pembuat Lokmana AI, bisa dihubungi langsung lewat WhatsApp dan biasanya membalas dalam 24 jam. Tekan tombol di bawah, pesannya sudah saya siapkan.',
        en: 'Of course. Jonathan, who builds Lokmana AI, is on WhatsApp and usually replies within 24 hours. Tap the button below, the message is ready for you.'
      },
      chips: ['price', 'demo'], wa: 'konsultasi', waAlways: true
    },

    contact: {
      kw: [['kontak', 6], ['contact', 6], ['hubungi', 6], ['email', 3], ['instagram', 4], ['ig', 3], ['alamat email', 6], ['nomor jonathan', 7], ['whatsapp jonathan', 7], ['nomor kamu', 6], ['nomor anda', 6], ['nomor lokmana', 7], ['phone number', 5], ['your number', 6], ['social media', 5], ['sosmed', 5]],
      a: {
        id: 'Anda bisa menghubungi Lokmana AI lewat:' + li([
          'WhatsApp: <a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">+62 811-4447-990</a> (Jonathan, dibalas dalam 24 jam)',
          'Email: <a href="mailto:lokmana.agency@gmail.com">lokmana.agency@gmail.com</a>',
          'Instagram: <a href="https://instagram.com/lokmana.ai" target="_blank" rel="noopener">@lokmana.ai</a>'
        ]),
        en: 'You can reach Lokmana AI on:' + li([
          'WhatsApp: <a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">+62 811-4447-990</a> (Jonathan, replies within 24 hours)',
          'Email: <a href="mailto:lokmana.agency@gmail.com">lokmana.agency@gmail.com</a>',
          'Instagram: <a href="https://instagram.com/lokmana.ai" target="_blank" rel="noopener">@lokmana.ai</a>'
        ])
      },
      chips: ['price', 'demo'], wa: 'konsultasi', waAlways: true
    },

    about: {
      kw: [['founder', 6], ['pendiri', 6], ['pembuat*', 5], ['yang buat', 5], ['who made', 6], ['who built', 6], ['tentang lokmana', 7], ['about lokmana', 7], ['about you', 4], ['tentang', 2], ['about', 2], ['perusahaan', 4], ['company', 4], ['pengalaman', 4], ['experience', 4], ['bmihms', 6], ['sydney', 4], ['australia', 4], ['tim', 3], ['team', 3], ['siapa jonathan', 7], ['who is jonathan', 7]],
      a: {
        id: 'Lokmana AI dibangun oleh <b>Jonathan</b>, mahasiswa Hotel Management di BMIHMS yang bekerja di hotel internasional di Sydney, dari keluarga Makassar yang menjalankan hotel sendiri. Jadi sistemnya dibuat oleh orang hotel, untuk hotel.<br><br>Support langsung dari orang yang membangun sistem Anda, lewat WhatsApp.',
        en: 'Lokmana AI is built by <b>Jonathan</b>, a Hotel Management student at BMIHMS who works at an international hotel in Sydney, from a Makassar family that runs its own hotel. It is made by hotel people, for hotels.<br><br>Support comes straight from the person who builds your system, over WhatsApp.'
      },
      chips: ['proof', 'how', 'human'], wa: 'Lokmana AI'
    },

    botid: {
      kw: [['kamu bot', 7], ['kamu siapa', 7], ['anda siapa', 7], ['ini bot', 6], ['are you a bot', 8], ['are you human', 8], ['who are you', 7], ['robot', 4], ['kamu manusia', 7], ['ai ya', 4]],
      a: {
        id: 'Saya asisten otomatis di website Lokmana AI. Saya hanya menjawab dari info resmi Lokmana, jadi kalau ada yang tidak saya tahu, saya teruskan ke Jonathan di WhatsApp.',
        en: "I'm the automated assistant on the Lokmana AI website. I only answer from official Lokmana info, so anything I don't know goes to Jonathan on WhatsApp."
      },
      chips: ['price', 'how', 'human']
    },

    location: {
      kw: [['lokasi', 5], ['location', 5], ['kota', 4], ['city', 4], ['luar makassar', 7], ['outside makassar', 7], ['jakarta', 5], ['bali', 5], ['surabaya', 5], ['bandung', 5], ['manado', 5], ['seluruh indonesia', 6], ['kantor', 5], ['where are you', 6], ['based', 3], ['di mana kalian', 6], ['makassar', 1]],
      a: {
        id: 'Lokmana AI berbasis di Makassar dan dibuat khusus untuk hotel di Indonesia. Saat ini sudah berjalan di Avira Hotel Makassar.<br><br>Karena chatbot berjalan online di WhatsApp dan website, untuk hotel di kota Anda silakan konfirmasi langsung ke Jonathan.',
        en: 'Lokmana AI is based in Makassar and built specifically for hotels in Indonesia. It is already live at Avira Hotel Makassar.<br><br>Since the chatbot runs online on WhatsApp and the website, please confirm with Jonathan for a hotel in your city.'
      },
      chips: ['proof', 'price', 'human'], wa: 'chatbot untuk hotel di kota saya'
    },

    otherbiz: {
      kw: [['restoran', 6], ['restaurant*', 6], ['resto', 6], ['cafe', 6], ['kafe', 6], ['coffee', 4], ['salon', 6], ['barbershop', 6], ['klinik', 6], ['clinic', 6], ['dental', 5], ['gym', 5], ['toko', 5], ['online shop', 6], ['bisnis lain', 7], ['usaha lain', 7], ['selain hotel', 7], ['other business*', 7], ['bukan hotel', 7], ['not a hotel', 7], ['umkm', 5], ['f b', 4], ['fnb', 4]],
      a: {
        id: 'Fokus utama Lokmana AI adalah hotel, dan harga di website ini untuk hotel. Tapi chatbot serupa pernah dibuat untuk bisnis lain: Collins Barbershop (booking potong rambut), Emerge Martial Arts (jadwal kelas), Kim Sun Young Salon (layanan & appointment), dan Kita Dental (pertanyaan pasien & jadwal).<br><br>Untuk bisnis Anda, silakan diskusikan kebutuhan dan harganya langsung dengan Jonathan.',
        en: "Lokmana AI focuses on hotels, and the prices on this site are for hotels. Similar chatbots have been built for other businesses too: Collins Barbershop (haircut bookings), Emerge Martial Arts (class schedules), Kim Sun Young Salon (services & appointments) and Kita Dental (patient questions & appointments).<br><br>For your business, please discuss your needs and pricing directly with Jonathan."
      },
      chips: ['how', 'human'], wa: 'chatbot untuk bisnis saya (bukan hotel)', waAlways: true
    },

    lodging: {
      kw: [['villa', 6], ['guest house', 6], ['guesthouse', 6], ['homestay', 6], ['kos', 4], ['kost', 5], ['penginapan', 5], ['resort', 4], ['apartemen', 5], ['apartment', 5], ['losmen', 6], ['hostel', 6], ['wisma', 6]],
      a: {
        id: 'Chatbot Lokmana dibuat untuk alur hotel: harga kamar, fasilitas, early check-in, dan reservasi. Penginapan seperti villa, guest house, atau homestay biasanya punya alur yang mirip, jadi bisa didiskusikan.<br><br>Ceritakan jenis penginapan Anda ke Jonathan, nanti dicek apakah paket hotel cocok.',
        en: 'The Lokmana chatbot is built for hotel flows: room rates, facilities, early check-in and bookings. Villas, guest houses and homestays usually work in a similar way, so it can be discussed.<br><br>Tell Jonathan about your property and he will check whether the hotel plan fits.'
      },
      chips: ['price', 'how', 'human'], wa: 'chatbot untuk penginapan saya', waAlways: true
    },

    payment: {
      kw: [['cara bayar*', 7], ['cara pembayaran', 7], ['metode pembayaran', 7], ['pembayaran', 5], ['payment*', 5], ['transfer', 5], ['invoice', 6], ['faktur', 6], ['kuitansi', 6], ['pajak', 5], ['ppn', 6], ['tax', 4], ['kartu kredit', 5], ['credit card', 5], ['qris', 6], ['tagihan', 5], ['billing', 5]],
      a: {
        id: 'Pembayaran AI Chatbot Hotel dilakukan bulanan. Untuk metode pembayaran, invoice, dan pajak, Jonathan akan jelaskan langsung supaya sesuai kebutuhan administrasi hotel Anda.',
        en: 'The AI Hotel Chatbot is paid monthly. For payment methods, invoices and tax, Jonathan will explain directly so it fits your hotel\'s admin needs.'
      },
      chips: ['price', 'contract', 'human'], wa: 'cara pembayaran dan invoice', waAlways: true
    },

    setuptime: {
      kw: [['berapa lama', 6], ['how long', 6], ['berapa hari', 6], ['berapa minggu', 6], ['kapan bisa jalan', 7], ['kapan bisa mulai', 7], ['kapan jadi', 6], ['waktu pemasangan', 7], ['proses pemasangan', 6], ['durasi', 5], ['timeline', 6], ['go live', 6], ['siap pakai', 5], ['langkah*', 4], ['tahap*', 4], ['onboarding', 6], ['proses*', 2]],
      a: {
        id: 'Langkah pertama selalu <b>demo gratis</b>: Jonathan membuat chatbot contoh memakai info hotel Anda sendiri, Anda coba dulu, baru putuskan.<br><br>Lama pemasangan tergantung kebutuhan hotel (misalnya pendaftaran nomor WhatsApp Business API dan website), jadi jadwal pastinya akan Jonathan sampaikan langsung.',
        en: 'The first step is always a <b>free demo</b>: Jonathan builds a sample chatbot using your own hotel info, you try it, then decide.<br><br>Setup time depends on your hotel (for example registering the WhatsApp Business API number and the website), so Jonathan will give you the exact timeline directly.'
      },
      chips: ['demo', 'price', 'human'], wa: 'berapa lama pemasangan chatbot', waAlways: true, yes: 'demo'
    },

    fit: {
      kw: [['cocok', 4], ['bintang', 4], ['hotel kecil', 6], ['hotel melati', 6], ['budget hotel', 5], ['small hotel', 6], ['hotel besar', 5], ['suitable', 4], ['fit for', 4], ['kamar sedikit', 6], ['jumlah kamar', 4]],
      a: {
        id: 'Chatbot ini tidak bergantung pada kelas bintang atau ukuran hotel. Yang dibutuhkan hanya info hotel Anda: harga kamar, fasilitas, dan aturan hotel. Dari situ bot menjawab tamu dan merangkum reservasi.<br><br>Cara paling pasti: coba <b>demo gratis</b> memakai info hotel Anda sendiri, lalu putuskan.',
        en: "The chatbot doesn't depend on your hotel's star rating or size. All it needs is your hotel info: room rates, facilities and rules. From that it answers guests and summarises bookings.<br><br>The surest way to know: try a <b>free demo</b> built with your own hotel info, then decide."
      },
      chips: ['demo', 'proof', 'price'], wa: 'apakah chatbot cocok untuk hotel saya', yes: 'demo'
    },

    custom: {
      kw: [['custom*', 6], ['kustom*', 6], ['sesuai kebutuhan', 5], ['fitur tambahan', 6], ['request fitur', 6], ['tambah fitur', 6], ['disesuaikan', 5], ['personalisasi', 5], ['customi*', 6], ['tailor*', 5], ['extra feature*', 6]],
      a: {
        id: 'Bot selalu disesuaikan dengan hotel Anda: harga kamar, fasilitas, aturan hotel, dan alur reservasinya. Update harga dan promo juga gratis.<br><br>Untuk fitur tambahan di luar paket, silakan ceritakan kebutuhannya ke Jonathan supaya bisa dicek.',
        en: "The bot is always tailored to your hotel: room rates, facilities, hotel rules and the booking flow. Rate and promo updates are free too.<br><br>For extra features beyond the plan, tell Jonathan what you need so he can check it."
      },
      chips: ['included', 'human', 'demo'], wa: 'fitur tambahan / custom untuk hotel saya', waAlways: true
    },

    thanks: {
      kw: [['terima kasih', 6], ['terimakasih', 6], ['makasih', 6], ['thanks', 6], ['thank you', 6], ['thx', 6], ['tq', 4], ['mantap', 3], ['oke', 2], ['ok', 2], ['okay', 2], ['sip', 3], ['siap', 2], ['bye', 5], ['dadah', 5], ['sampai jumpa', 5], ['noted', 3]],
      a: {
        id: 'Sama-sama! Kalau mau lanjut, Jonathan siap bantu langsung di WhatsApp.',
        en: "You're welcome! If you'd like to go further, Jonathan is happy to help on WhatsApp."
      },
      chips: ['demo', 'human']
    }
  };

  var SLANG = {
    brp: 'berapa', brapa: 'berapa', hrg: 'harga', hrgnya: 'harganya', gmn: 'bagaimana', gimana: 'bagaimana', gmana: 'bagaimana', bgmn: 'bagaimana',
    ga: 'tidak', gak: 'tidak', nggak: 'tidak', ngga: 'tidak', engga: 'tidak', enggak: 'tidak', tdk: 'tidak', gk: 'tidak', g: 'tidak',
    yg: 'yang', dg: 'dengan', dgn: 'dengan', sy: 'saya', aku: 'saya', gw: 'saya', gue: 'saya', bs: 'bisa', tp: 'tapi', utk: 'untuk', untk: 'untuk',
    krn: 'karena', tau: 'tahu', tw: 'tahu', taunya: 'tahu', aja: 'saja', sj: 'saja', ap: 'apa', apaan: 'apa', bln: 'bulan', bulannya: 'bulan', perbulan: 'per bulan', thn: 'tahun', jt: 'juta',
    kak: '', ka: '', kk: '', min: '', mas: '', mba: '', mbak: '', pak: '', bu: '', bang: '', ya: '', yah: '', nih: '', dong: '', sih: '', deh: '', kah: '',
    wa: 'whatsapp', whatsap: 'whatsapp', watsap: 'whatsapp', webnya: 'website', websitenya: 'website', webiste: 'website', websit: 'website',
    chatbotnya: 'chatbot', botnya: 'bot', cb: 'chatbot', paketnya: 'paket', harganya: 'harga', biayanya: 'biaya', kontraknya: 'kontrak',
    tks: 'thanks', ty: 'thanks', makasi: 'makasih', trims: 'makasih', mksh: 'makasih', whats: 'whats', dl: 'dulu', blm: 'belum', sdh: 'sudah', udh: 'sudah', udah: 'sudah',
    gratisan: 'gratis', diskonnya: 'diskon', reservasinya: 'reservasi', bookingnya: 'booking', cabangnya: 'cabang', 'tiket.com': 'tiket com'
  };

  function norm(s) {
    s = String(s || '').toLowerCase();
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    s = s.replace(/booking\.com/g, 'booking com').replace(/tiket\.com/g, 'tiket com').replace(/24\/7/g, '24 7').replace(/what'?s/g, 'whats').replace(/n't/g, 'nt').replace(/don'?t/g, 'dont');
    s = s.replace(/rp\.?\s?(\d)/g, 'rp $1').replace(/(\d)[.,](\d)/g, '$1 $2');
    s = s.replace(/[^a-z0-9+\s]/g, ' ');
    var t = s.split(/\s+/).filter(Boolean).map(function (w) { return SLANG.hasOwnProperty(w) ? SLANG[w] : w; }).join(' ');
    return ' ' + t.replace(/\s+/g, ' ').trim() + ' ';
  }
  function has(n, p) {
    if (p.charAt(p.length - 1) === '*') return n.indexOf(' ' + p.slice(0, -1)) !== -1;
    return n.indexOf(' ' + p + ' ') !== -1;
  }
  function score(n) {
    var res = {};
    Object.keys(KB).forEach(function (k) {
      var sc = 0; (KB[k].kw || []).forEach(function (pw) { if (has(n, pw[0])) sc += pw[1]; });
      res[k] = sc;
    });
    // chatbot + website together = bundle
    var bot = has(n, 'chatbot') || has(n, 'bot') || has(n, 'ai'), web = has(n, 'website') || has(n, 'web') || has(n, 'situs');
    if (bot && web && (has(n, 'dan') || has(n, 'and') || has(n, '+') || has(n, 'plus') || has(n, 'sama') || has(n, 'sekaligus') || has(n, 'with') || has(n, 'dengan') || has(n, 'keduanya') || has(n, 'both'))) res.bundle += 6;
    // "chatbot di website" is the chatbot itself, not Lokmana Direct
    if (bot && web && !res.bundle) res.direct -= 3;
    // "nomor Jonathan / nomor kamu" is contact, not the bot's number
    if (has(n, 'nomor') && (has(n, 'jonathan') || has(n, 'kamu') || has(n, 'anda') || has(n, 'kalian') || has(n, 'lokmana') || has(n, 'admin'))) res.contact += 5;
    // price words + a product → that product wins
    var priceWord = res.pricing > 0;
    if (priceWord && res.direct >= 3) res.direct += 3;
    if (priceWord && res.bundle >= 4) res.bundle += 3;
    if (priceWord && res.branch >= 5) res.branch += 3;
    if (priceWord && res.lodging >= 5) res.lodging += 2;
    if (priceWord && res.otherbiz >= 5) res.otherbiz += 2;
    if (priceWord && (res.setupfee >= 4)) res.setupfee += 3;
    if (has(n, 'instagram') && (bot || has(n, 'dm') || has(n, 'bisa'))) res.channels += 4;
    if (has(n, 'staf') && (has(n, 'tidak tahu') || has(n, 'oper'))) res.unknown += 2;
    if (/ (\d+|dua|tiga|empat|lima|beberapa|banyak) (hotel|cabang|properti|property|hotels|branches) /.test(n) && !/ (1|satu) hotel /.test(n)) res.branch += 6;
    if ((has(n, 'berubah') || has(n, 'ganti') || has(n, 'update')) && (has(n, 'harga') || has(n, 'rate*') || has(n, 'promo'))) res.rates += 4;
    if (res.rates >= 6) res.pricing -= 3;
    return res;
  }
  var ORDER = ['bundle', 'direct', 'branch', 'setupfee', 'discount', 'included', 'pricing', 'contract', 'demo', 'human', 'contact', 'botid'];
  function classify(text) {
    var n = norm(text), sc = score(n), best = null, bs = 0;
    Object.keys(sc).forEach(function (k) {
      var v = sc[k];
      if (v > bs || (v === bs && v > 0 && best && ORDER.indexOf(k) !== -1 && (ORDER.indexOf(best) === -1 || ORDER.indexOf(k) < ORDER.indexOf(best)))) { best = k; bs = v; }
    });
    // greetings/thanks only win when nothing else matched
    if (best === 'greet' || best === 'thanks') {
      var other = Object.keys(sc).filter(function (k) { return k !== 'greet' && k !== 'thanks' && sc[k] >= 3; });
      if (other.length) { best = other.sort(function (a, b) { return sc[b] - sc[a]; })[0]; bs = sc[best]; }
    }
    return { intent: bs >= 2 ? best : null, score: bs, n: n };
  }

  var EN_W = ['the', 'how', 'what', 'is', 'are', 'do', 'does', 'price', 'much', 'can', 'you', 'your', 'my', 'website', 'want', 'need', 'hello', 'hi', 'please', 'thanks', 'of', 'for', 'with', 'i', 'we', 'it', 'have', 'there', 'which', 'when', 'about'];
  var ID_W = ['apa', 'berapa', 'bagaimana', 'saya', 'bisa', 'ada', 'tidak', 'yang', 'untuk', 'harga', 'mau', 'kalau', 'dengan', 'dan', 'ini', 'itu', 'saja', 'halo', 'kami', 'hotelnya', 'sudah', 'belum', 'biaya', 'apakah', 'gratis', 'paket', 'makasih', 'terima', 'kasih'];
  function detectLang(n, fallback) {
    var e = 0, i = 0;
    EN_W.forEach(function (w) { if (n.indexOf(' ' + w + ' ') !== -1) e++; });
    ID_W.forEach(function (w) { if (n.indexOf(' ' + w + ' ') !== -1) i++; });
    if (e >= 2 && e > i) return 'en';
    if (i >= 1 && i >= e) return 'id';
    return fallback;
  }
  var YES = /^\s*(iya|iyaa|ya|yaa|yes|yep|boleh|mau|ok|oke|okay|okee|sure|lanjut|gas|siap|bisa|tentu)\b/i;
  var NO = /^\s*(tidak|nggak|ga|gak|enggak|no|nope|belum|nanti|ngga)\b/i;

  /* ---------------- styles ---------------- */
  var css = [
    '#lk-chat{--lk-bg:#0b0f1a;--lk-bg2:#121829;--lk-line:rgba(255,255,255,.09);--lk-ink:#eef1f7;--lk-ink2:#a3abbd;--lk-ink3:#6c7487;--lk-gold:#d9b46c;--lk-gold2:#f1d9a2;--lk-accent:#f1d9a2;--lk-t1:#f1d9a2;--lk-t2:#d9b46c;font-family:"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--lk-ink);-webkit-font-smoothing:antialiased}',
    ':where(#lk-chat) *{box-sizing:border-box;margin:0;padding:0}',
    ':where(#lk-chat) button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}',
    '.lk-launch{position:fixed;right:24px;bottom:24px;z-index:80;width:62px;height:62px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(150deg,var(--lk-gold2),var(--lk-gold) 55%,#b98d45);color:#141007 !important;box-shadow:0 14px 40px -8px rgba(217,180,108,.55),0 0 0 1px rgba(255,255,255,.18) inset;transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s}',
    '.lk-launch:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 18px 50px -8px rgba(217,180,108,.7),0 0 0 1px rgba(255,255,255,.25) inset}',
    '.lk-launch:focus-visible,.lk-x:focus-visible,.lk-chip:focus-visible,.lk-send:focus-visible,.lk-ib:focus-visible,.lk-wa:focus-visible{outline:2px solid var(--lk-gold2);outline-offset:3px}',
    '.lk-launch svg{width:28px;height:28px;transition:transform .35s,opacity .25s;position:absolute}',
    '.lk-launch .lk-i2{opacity:0;transform:rotate(-90deg) scale(.6)}',
    '#lk-chat.open .lk-launch .lk-i1{opacity:0;transform:rotate(90deg) scale(.6)}',
    '#lk-chat.open .lk-launch .lk-i2{opacity:1;transform:none}',
    '.lk-launch::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:1px solid rgba(217,180,108,.5);animation:lkpulse 2.6s ease-out infinite;pointer-events:none}',
    '#lk-chat.open .lk-launch::after,#lk-chat.seen .lk-launch::after{display:none}',
    '@keyframes lkpulse{0%{transform:scale(.9);opacity:.9}100%{transform:scale(1.35);opacity:0}}',
    '.lk-dot{position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:#4ade80;border:2px solid #06080e}',
    '#lk-chat.open .lk-dot,#lk-chat.seen .lk-dot{display:none}',
    '.lk-nudge{position:fixed;right:24px;bottom:100px;z-index:80;max-width:260px;background:rgba(18,24,41,.96);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid var(--lk-line);border-radius:16px 16px 4px 16px;padding:13px 34px 13px 15px;font-size:14px;line-height:1.45;color:var(--lk-ink);box-shadow:0 20px 50px -15px rgba(0,0,0,.7);opacity:0;transform:translateY(10px);pointer-events:none;transition:opacity .4s,transform .4s cubic-bezier(.2,.7,.2,1);cursor:pointer}',
    '.lk-nudge.on{opacity:1;transform:none;pointer-events:auto}',
    '.lk-nudge .lk-x{position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;color:var(--lk-ink3)}',
    '.lk-nudge .lk-x:hover{color:var(--lk-ink);background:rgba(255,255,255,.06)}',
    '.lk-panel{position:fixed;right:24px;bottom:100px;z-index:81;width:392px;height:min(640px,calc(100vh - 130px));display:flex;flex-direction:column;background:linear-gradient(180deg,#0e1322,#090c16);border:1px solid var(--lk-line);border-radius:22px;overflow:hidden;box-shadow:0 40px 90px -20px rgba(0,0,0,.85),0 0 0 1px rgba(217,180,108,.06);opacity:0;transform:translateY(16px) scale(.97);transform-origin:100% 100%;pointer-events:none;visibility:hidden;transition:opacity .32s,transform .4s cubic-bezier(.2,.7,.2,1),visibility 0s .4s}',
    '#lk-chat.open .lk-panel{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition:opacity .32s,transform .4s cubic-bezier(.2,.7,.2,1),visibility 0s}',
    '.lk-head{position:relative;display:flex;align-items:center;gap:12px;padding:16px 14px 16px 18px;border-bottom:1px solid var(--lk-line);background:radial-gradient(120% 140% at 0% 0%,rgba(217,180,108,.16),transparent 55%),rgba(255,255,255,.02)}',
    '.lk-av{position:relative;flex:0 0 auto;width:40px;height:40px;border-radius:12px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.12)}',
    '.lk-av img{width:100%;height:100%;display:block}',
    '.lk-av::after{content:"";position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;background:#4ade80;border:2px solid #0e1322}',
    '.lk-ht{flex:1;min-width:0}',
    '.lk-ht b{display:block;font-family:"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif;font-weight:700;font-size:16.5px;line-height:1.2;letter-spacing:-.015em;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.lk-ht b em{font-style:normal;font-weight:700;background:linear-gradient(120deg,var(--lk-t1),var(--lk-t2));-webkit-background-clip:text;background-clip:text;color:transparent}',
    '.lk-ht span{display:block;font-size:12px;color:var(--lk-ink2);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.lk-ib{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;color:var(--lk-ink2);transition:background .2s,color .2s}',
    '.lk-ib:hover{background:rgba(255,255,255,.07);color:var(--lk-ink)}',
    '.lk-ib svg{width:18px;height:18px}',
    '.lk-ib.lk-wai{color:#25d366}',
    '.lk-body{flex:1;overflow-y:auto;padding:18px 16px 8px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}',
    '.lk-body::-webkit-scrollbar{width:6px}.lk-body::-webkit-scrollbar-thumb{background:rgba(255,255,255,.1);border-radius:6px}',
    '.lk-m{max-width:88%;font-size:14.5px;line-height:1.55;padding:11px 14px;border-radius:16px;animation:lkin .35s cubic-bezier(.2,.7,.2,1) both;word-wrap:break-word;overflow-wrap:anywhere}',
    '@keyframes lkin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
    '.lk-m.b{align-self:flex-start;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.06);border-bottom-left-radius:5px}',
    '.lk-m.u{align-self:flex-end;background:linear-gradient(150deg,#263c7d,#1b2c5e);border:1px solid rgba(120,150,255,.18);border-bottom-right-radius:5px;white-space:pre-wrap}',
    '.lk-m b{font-weight:600;color:#fff}',
    '.lk-m ul{margin:8px 0 8px;padding-left:0;list-style:none;display:flex;flex-direction:column;gap:6px}',
    '.lk-m li{position:relative;padding-left:16px}',
    '.lk-m li::before{content:"";position:absolute;left:2px;top:.62em;width:5px;height:5px;border-radius:50%;background:var(--lk-gold)}',
    '.lk-m a{color:var(--lk-accent);text-decoration:underline;text-underline-offset:2px}',
    '.lk-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}',
    '.lk-wa{display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:99px;background:#25d366;color:#06240f !important;font-weight:600;font-size:13.5px;text-decoration:none !important;box-shadow:0 8px 22px -8px rgba(37,211,102,.6);transition:transform .2s,filter .2s}',
    '.lk-wa:hover{transform:translateY(-1px);filter:brightness(1.06)}',
    '.lk-wa svg{width:17px;height:17px}',
    '.lk-see{display:inline-flex;align-items:center;gap:6px;padding:9px 12px;border-radius:99px;border:1px solid rgba(255,255,255,.14);color:var(--lk-ink2) !important;font-size:13px;text-decoration:none !important;transition:border-color .2s,color .2s}',
    '.lk-see:hover{border-color:var(--lk-gold);color:var(--lk-ink) !important}',
    '.lk-typing{align-self:flex-start;display:flex;gap:4px;padding:14px 16px;border-radius:16px;border-bottom-left-radius:5px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.06)}',
    '.lk-typing i{width:6px;height:6px;border-radius:50%;background:var(--lk-ink2);animation:lkdot 1.2s infinite}',
    '.lk-typing i:nth-child(2){animation-delay:.15s}.lk-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes lkdot{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}',
    '.lk-chips{display:flex;flex-wrap:wrap;gap:7px;padding:2px 0 4px;animation:lkin .4s .05s cubic-bezier(.2,.7,.2,1) both}',
    '.lk-chip{padding:8px 13px;border-radius:99px;font-size:13px;line-height:1.2;border:1px solid rgba(217,180,108,.35);color:var(--lk-accent);background:rgba(217,180,108,.06);transition:background .2s,border-color .2s,transform .2s}',
    '.lk-chip:hover{background:rgba(217,180,108,.14);border-color:var(--lk-gold);transform:translateY(-1px)}',
    '.lk-chip.wa{border-color:rgba(37,211,102,.4);color:#7ee2a5;background:rgba(37,211,102,.06)}',
    '.lk-in{display:flex;align-items:flex-end;gap:8px;padding:10px 12px 8px;border-top:1px solid var(--lk-line);background:rgba(255,255,255,.015)}',
    '.lk-in textarea{flex:1;resize:none;max-height:110px;min-height:44px;padding:11px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:var(--lk-ink);font:inherit;font-size:16px;line-height:1.4;outline:none;overflow-y:hidden;scrollbar-width:thin;transition:border-color .2s,background .2s}',
    '.lk-in textarea::placeholder{color:var(--lk-ink3)}',
    '.lk-in textarea:focus{border-color:rgba(217,180,108,.55);background:rgba(255,255,255,.06)}',
    '.lk-send{flex:0 0 auto;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(150deg,var(--lk-gold2),var(--lk-gold));color:#141007 !important;transition:opacity .2s,transform .2s}',
    '.lk-send:disabled{opacity:.35;cursor:default}',
    '.lk-send:not(:disabled):hover{transform:translateY(-1px)}',
    '.lk-send svg{width:19px;height:19px}',
    '.lk-foot{padding:0 16px 12px;font-size:11.5px;color:var(--lk-ink3);text-align:center;line-height:1.4;background:rgba(255,255,255,.015)}',
    /* light theme (follows the website's data-theme) */
    'html[data-theme="light"] #lk-chat{--lk-line:rgba(24,28,44,.1);--lk-ink:#10131c;--lk-ink2:#4a5163;--lk-ink3:#656b7c;--lk-accent:#7a5312;--lk-t1:#a8792b;--lk-t2:#7a5312}',
    'html[data-theme="light"] .lk-panel{background:linear-gradient(180deg,#fffdf8,#f6f3ec);box-shadow:0 40px 90px -25px rgba(40,32,15,.35),0 0 0 1px rgba(168,121,43,.08)}',
    'html[data-theme="light"] .lk-head{background:radial-gradient(120% 140% at 0% 0%,rgba(217,180,108,.2),transparent 55%),rgba(24,28,44,.02)}',
    'html[data-theme="light"] .lk-av::after{border-color:#fffdf8}',
    'html[data-theme="light"] .lk-ht b{color:#10131c}',
    'html[data-theme="light"] .lk-ib:hover{background:rgba(24,28,44,.06)}',
    'html[data-theme="light"] .lk-ib.lk-wai{color:#128c4a}',
    'html[data-theme="light"] .lk-m.b,html[data-theme="light"] .lk-typing{background:#fff;border-color:rgba(24,28,44,.09);box-shadow:0 6px 18px -12px rgba(40,32,15,.35)}',
    'html[data-theme="light"] .lk-m.b b{color:#10131c}',
    'html[data-theme="light"] .lk-see{border-color:rgba(24,28,44,.16)}',
    'html[data-theme="light"] .lk-chip{border-color:rgba(168,121,43,.42);background:rgba(217,180,108,.12)}',
    'html[data-theme="light"] .lk-chip:hover{background:rgba(217,180,108,.22)}',
    'html[data-theme="light"] .lk-in,html[data-theme="light"] .lk-foot{background:rgba(24,28,44,.02)}',
    'html[data-theme="light"] .lk-in textarea{background:#fff;border-color:rgba(24,28,44,.14)}',
    'html[data-theme="light"] .lk-in textarea:focus{border-color:rgba(168,121,43,.6);background:#fff}',
    'html[data-theme="light"] .lk-body::-webkit-scrollbar-thumb{background:rgba(24,28,44,.15)}',
    'html[data-theme="light"] .lk-nudge{background:rgba(255,255,255,.97);box-shadow:0 20px 50px -18px rgba(40,32,15,.4)}',
    'html[data-theme="light"] .lk-nudge .lk-x:hover{background:rgba(24,28,44,.06)}',
    '@media (max-width:560px){',
    '.lk-launch{right:16px;bottom:16px;width:58px;height:58px}',
    '.lk-nudge{right:16px;bottom:88px;max-width:min(260px,calc(100vw - 32px))}',
    '.lk-panel{inset:0;right:0;bottom:0;width:100%;height:100%;height:100dvh;border-radius:0;border:0;transform:translateY(24px)}',
    '#lk-chat.open .lk-launch{opacity:0;pointer-events:none;transform:scale(.6)}',
    '.lk-head{padding-top:max(16px,env(safe-area-inset-top))}',
    '.lk-foot{padding-bottom:max(12px,env(safe-area-inset-bottom))}',
    '}',
    '@media (prefers-reduced-motion:reduce){#lk-chat *{animation:none !important;transition:none !important}}',
    'html.lk-lock,html.lk-lock body{overflow:hidden}'
  ].join('\n');

  var ICON = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 9h8M8 13h5"/><path d="M12 21l-3-3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-3z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11A8.1 8.1 0 0 0 4.5 9M4 5v4h4"/><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14 21 3M21 3l-6.5 18a.55.55 0 0 1-1 0L10 14l-7-3.5a.55.55 0 0 1 0-1z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zm8.4-18.2C18.1 1.3 15.2.1 12 .1 5.5.1.2 5.4.2 11.9c0 2.1.5 4.1 1.6 5.9L.1 24l6.3-1.7c1.7.9 3.7 1.4 5.6 1.4 6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.2-6.1-3.4-8.3z"/></svg>',
    arrow: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M18 13l-6 6-6-6"/></svg>'
  };

  /* ---------------- state ---------------- */
  var root, body, input, sendBtn, nudge, ttl, sub, footEl, lastIntent = null, pending = null, flow = null, busy = false, started = false, userCount = 0, userTyped = false;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function siteLang() { return (document.documentElement.lang || 'id').indexOf('en') === 0 ? 'en' : 'id'; }
  var L = siteLang();
  function ui(k) { return UI[L][k]; }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  function waLink(topic, extra, lang) {
    var t;
    if (lang === 'en') t = 'Hi Jonathan, I found Lokmana AI on your website. ' + (extra || ("I'd like to ask about " + (topic || 'the AI chatbot for my hotel') + '.'));
    else t = 'Halo Jonathan, saya dari website Lokmana AI. ' + (extra || ('Saya mau tanya soal ' + (topic || 'AI chatbot untuk hotel saya') + '.'));
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
  }
  function waButton(href, lang) {
    return '<a class="lk-wa" href="' + href + '" target="_blank" rel="noopener">' + ICON.wa + '<span>' + UI[lang].waBtn + '</span></a>';
  }

  function scrollDown() { body.scrollTop = body.scrollHeight; }
  function addMsg(html, who) {
    var m = document.createElement('div'); m.className = 'lk-m ' + who;
    if (who === 'u') m.textContent = html; else m.innerHTML = html;
    body.appendChild(m); scrollDown(); return m;
  }
  function clearChips() { body.querySelectorAll('.lk-chips').forEach(function (c) { c.remove(); }); }
  function addChips(list, lang, extraWa) {
    clearChips();
    if ((!list || !list.length) && !extraWa) return;
    var w = document.createElement('div'); w.className = 'lk-chips';
    (list || []).forEach(function (k) {
      var c = CHIP[k]; if (!c) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'lk-chip'; b.textContent = lang === 'en' ? c[1] : c[0];
      b.addEventListener('click', function () { if (busy) return; userSay(b.textContent, c[2]); });
      w.appendChild(b);
    });
    if (extraWa) {
      var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'lk-chip'; b2.textContent = extraWa.label;
      b2.addEventListener('click', function () { if (busy) return; extraWa.fn(b2.textContent); });
      w.appendChild(b2);
    }
    body.appendChild(w); scrollDown();
  }

  function botSay(html, opts, cb) {
    opts = opts || {}; busy = true; clearChips();
    var ty = document.createElement('div'); ty.className = 'lk-typing'; ty.setAttribute('aria-hidden', 'true'); ty.innerHTML = '<i></i><i></i><i></i>';
    body.appendChild(ty); scrollDown();
    var plain = html.replace(/<[^>]+>/g, '');
    var wait = reduce ? 120 : Math.min(450 + plain.length * 4, 1300);
    setTimeout(function () {
      ty.remove();
      var extra = '';
      if (opts.wa || opts.see) {
        extra = '<div class="lk-acts">' + (opts.wa ? waButton(opts.wa, opts.lang) : '') + (opts.see ? '<a class="lk-see" href="' + opts.see + '" data-see>' + UI[opts.lang].see + ICON.arrow + '</a>' : '') + '</div>';
      }
      var m = addMsg(html + extra, 'b');
      // long answers: show their beginning, not their end
      if (m.offsetHeight > body.clientHeight * 0.55) body.scrollTop = Math.max(0, m.offsetTop - body.offsetTop - 12);
      m.querySelectorAll('[data-see]').forEach(function (a) { a.addEventListener('click', function () { if (window.innerWidth <= 560) setOpen(false); }); });
      busy = false;
      var tall = m.offsetHeight > body.clientHeight * 0.55;
      if (opts.chips || opts.custom) addChips(opts.chips, opts.lang, opts.custom);
      if (tall) body.scrollTop = Math.max(0, m.offsetTop - body.offsetTop - 12);
      if (cb) cb();
    }, wait);
  }

  function answer(intent, lang, rawText) {
    var it = KB[intent];
    if (it.flow) return startDemo(lang);
    var a = it.a[lang]; if (typeof a === 'function') a = a();
    var wa = null;
    if (intent !== 'greet' && intent !== 'botid') {
      if (lang === 'en') wa = waLink(null, rawText && userTyped ? 'I have a question: "' + String(rawText).trim().slice(0, 300) + '"' : null, 'en');
      else wa = waLink(it.wa || null, null, 'id');
    }
    var see = it.see && document.querySelector(it.see) ? it.see : null;
    var chips = (it.chips || []).filter(function (c) { return CHIP[c] && CHIP[c][2] !== intent; }).slice(0, 4);
    lastIntent = intent; pending = it.yes || null;
    botSay(a, { lang: lang, wa: wa, see: see, chips: chips });
  }

  function fallback(text, lang) {
    var q = String(text).trim().slice(0, 300);
    var msg = lang === 'en'
      ? "I don't have a confirmed answer for that, and I'd rather not guess. Jonathan can answer it directly on WhatsApp, usually within 24 hours. Your question is already in the message."
      : 'Untuk pertanyaan itu saya belum punya jawaban yang pasti, dan saya tidak mau menebak. Jonathan bisa jawab langsung di WhatsApp, biasanya dalam 24 jam. Pertanyaan Anda sudah saya masukkan ke pesannya.';
    var wa = lang === 'en' ? waLink(null, 'I have a question: "' + q + '"', 'en') : waLink(null, 'Saya mau tanya: "' + q + '"', 'id');
    pending = null; lastIntent = null;
    botSay(msg, { lang: lang, wa: wa, chips: ['price', 'how', 'demo'] });
  }

  /* demo lead flow: hotel name → city → WhatsApp with everything filled in */
  function startDemo(lang) {
    flow = { step: 'hotel', lang: lang, hotel: '', city: '' }; pending = null; lastIntent = 'demo';
    var msg = lang === 'en'
      ? 'Great! Jonathan will build a <b>free demo chatbot</b> using your own hotel info, no commitment. Two quick questions so your WhatsApp message is ready.<br><br>What is your hotel called?'
      : 'Siap! Jonathan akan buatkan <b>demo chatbot gratis</b> memakai info hotel Anda sendiri, tanpa komitmen. Dua pertanyaan singkat supaya pesan WhatsApp Anda langsung siap.<br><br>Apa nama hotel Anda?';
    botSay(msg, { lang: lang, custom: { label: UI[lang].skip, fn: function (t) { flowInput(t, true); } } }, function () { input.focus(); });
  }
  function flowInput(text, skipped) {
    var lang = flow.lang;
    addMsg(text, 'u'); userCount++;
    if (flow.step === 'hotel') {
      flow.hotel = skipped ? '' : text.trim().slice(0, 80); flow.step = 'city';
      var q = lang === 'en' ? 'And which city is it in?' : 'Hotelnya di kota mana?';
      botSay(q, { lang: lang, custom: { label: UI[lang].skip, fn: function (t) { flowInput(t, true); } } }, function () { input.focus(); });
      return;
    }
    if (flow.step === 'city') {
      flow.city = skipped ? '' : text.trim().slice(0, 60);
      var h = flow.hotel, c = flow.city, extra;
      if (lang === 'en') extra = "I'd like a free demo of the AI chatbot for my hotel" + (h ? ', ' + h : '') + (c ? ' in ' + c : '') + '.';
      else extra = 'Saya mau demo gratis AI chatbot untuk hotel saya' + (h ? ', ' + h : '') + (c ? ' di ' + c : '') + '.';
      var who = h ? '<b>' + esc(h) + '</b>' + (c ? ' (' + esc(c) + ')' : '') : '';
      var msg = lang === 'en'
        ? 'Thank you! ' + (who ? 'Demo for ' + who + ' noted. ' : '') + 'Tap the button below to send it to Jonathan on WhatsApp. He usually replies within 24 hours.'
        : 'Terima kasih! ' + (who ? 'Demo untuk ' + who + ' sudah saya catat. ' : '') + 'Tekan tombol di bawah untuk mengirimnya ke Jonathan di WhatsApp. Biasanya dibalas dalam 24 jam.';
      flow = null;
      botSay(msg, { lang: lang, wa: waLink(null, extra, lang), chips: ['price', 'included', 'contract'] });
    }
  }

  function handle(text, forced) {
    var lang = detectLang(norm(text), L);
    if (flow && !forced) {
      var c0 = classify(text);
      // a clear question escapes the flow; anything else is the answer to our question
      if (!(c0.intent && (c0.score >= 6 || /\?\s*$/.test(text)))) return flowInput(text, false);
      flow = null;
    }
    addMsg(text, 'u'); userCount++;
    if (forced) return answer(forced, lang, text);
    var n = norm(text);
    var c = classify(text);
    if (pending && YES.test(text) && c.score < 4 && n.split(' ').filter(Boolean).length <= 4) { var p = pending; pending = null; return answer(p, lang, text); }
    if (pending && NO.test(text) && c.score < 4 && n.split(' ').filter(Boolean).length <= 3) {
      pending = null;
      return botSay(lang === 'en' ? 'No problem. Anything else I can help with?' : 'Tidak apa-apa. Ada lagi yang bisa saya bantu?', { lang: lang, chips: ['price', 'how', 'proof', 'human'] });
    }
    var it = c.intent;
    // follow-up like "berapa?" right after talking about a product
    if (it === 'pricing' && c.score <= 3 && lastIntent && ['direct', 'bundle', 'branch', 'setupfee', 'included'].indexOf(lastIntent) !== -1) it = lastIntent === 'included' ? 'pricing' : lastIntent;
    if (!it) return fallback(text, lang);
    answer(it, lang, text);
  }
  function userSay(text, forcedIntent) {
    if (busy) return;
    userTyped = !forcedIntent;
    if (flow && !forcedIntent) return handle(text);
    if (forcedIntent) { flow = null; }
    handle(text, forcedIntent);
  }

  function welcome() {
    body.innerHTML = ''; lastIntent = null; pending = null; flow = null; userCount = 0;
    var lang = L;
    var a = lang === 'en'
      ? "Hi! I'm the Lokmana AI assistant. Ask me about pricing, what's included, or how the AI chatbot works for your hotel."
      : 'Halo! Saya asisten Lokmana AI. Silakan tanya soal harga, isi paket, atau cara kerja AI chatbot untuk hotel Anda.';
    addMsg(a, 'b');
    addChips(['price', 'how', 'bundle', 'proof', 'demo'], lang);
    started = true;
  }

  function setOpen(on) {
    root.classList.toggle('open', on);
    root.querySelector('.lk-launch').setAttribute('aria-expanded', on ? 'true' : 'false');
    root.querySelector('.lk-launch').setAttribute('aria-label', on ? ui('close') : ui('open'));
    root.querySelector('.lk-panel').setAttribute('aria-hidden', on ? 'false' : 'true');
    document.documentElement.classList.toggle('lk-lock', on && window.innerWidth <= 560);
    if (on) {
      root.classList.add('seen'); ss('lk_seen', '1'); hideNudge();
      if (!started) welcome();
      setTimeout(function () { if (window.innerWidth > 560) input.focus(); }, 300);
    }
  }
  function hideNudge() { if (nudge) nudge.classList.remove('on'); }

  function applyLang() {
    var nl = siteLang(); if (nl === L && root.dataset.lang === nl) return;
    var onlyWelcome = !userCount; L = nl; root.dataset.lang = nl;
    ttl.innerHTML = ui('title'); sub.textContent = ui('sub'); input.placeholder = ui('ph'); footEl.textContent = ui('foot');
    sendBtn.setAttribute('aria-label', ui('send')); input.setAttribute('aria-label', ui('ph'));
    root.querySelector('.lk-reset').setAttribute('aria-label', ui('reset')); root.querySelector('.lk-reset').title = ui('reset');
    root.querySelector('.lk-close').setAttribute('aria-label', ui('close'));
    var top = root.querySelector('.lk-wai'); top.setAttribute('aria-label', ui('waTop')); top.title = ui('waTop'); top.href = waLink(null, null, L);
    root.querySelector('.lk-launch').setAttribute('aria-label', root.classList.contains('open') ? ui('close') : ui('open'));
    nudge.querySelector('span').textContent = ui('nudge');
    nudge.querySelector('.lk-x').setAttribute('aria-label', ui('close'));
    if (started && onlyWelcome) welcome();
  }

  function build() {
    var s = document.createElement('style'); s.id = 'lk-chat-css'; s.textContent = css; document.head.appendChild(s);
    root = document.createElement('div'); root.id = 'lk-chat';
    root.innerHTML =
      '<div class="lk-nudge" role="status"><span></span><button type="button" class="lk-x">' + ICON.close + '</button></div>' +
      '<div class="lk-panel" role="dialog" aria-modal="false" aria-labelledby="lk-ttl" aria-hidden="true">' +
        '<div class="lk-head"><div class="lk-av"><img src="logo.png" alt="" width="40" height="40"></div>' +
          '<div class="lk-ht"><b id="lk-ttl"></b><span></span></div>' +
          '<a class="lk-ib lk-wai" target="_blank" rel="noopener">' + ICON.wa + '</a>' +
          '<button type="button" class="lk-ib lk-reset">' + ICON.reset + '</button>' +
          '<button type="button" class="lk-ib lk-close">' + ICON.close + '</button>' +
        '</div>' +
        '<div class="lk-body" role="log" aria-live="polite"></div>' +
        '<form class="lk-in" autocomplete="off"><textarea rows="1" maxlength="500"></textarea><button type="submit" class="lk-send" disabled>' + ICON.send + '</button></form>' +
        '<div class="lk-foot"></div>' +
      '</div>' +
      '<button type="button" class="lk-launch" aria-expanded="false" aria-haspopup="dialog">' + ICON.chat.replace('<svg ', '<svg class="lk-i1" ') + ICON.close.replace('<svg ', '<svg class="lk-i2" ') + '<span class="lk-dot"></span></button>';
    document.body.appendChild(root);

    body = root.querySelector('.lk-body'); input = root.querySelector('textarea'); sendBtn = root.querySelector('.lk-send');
    nudge = root.querySelector('.lk-nudge'); ttl = root.querySelector('#lk-ttl'); sub = root.querySelector('.lk-ht span'); footEl = root.querySelector('.lk-foot');
    if (ss('lk_seen')) root.classList.add('seen');

    root.querySelector('.lk-launch').addEventListener('click', function () { setOpen(!root.classList.contains('open')); });
    root.querySelector('.lk-close').addEventListener('click', function () { setOpen(false); root.querySelector('.lk-launch').focus(); });
    root.querySelector('.lk-reset').addEventListener('click', function () { if (!busy) welcome(); });
    nudge.addEventListener('click', function (e) { if (e.target.closest('.lk-x')) { hideNudge(); ss('lk_nudged', '1'); e.stopPropagation(); return; } setOpen(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('open')) { setOpen(false); root.querySelector('.lk-launch').focus(); } });

    function grow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 110) + 'px'; input.style.overflowY = input.scrollHeight > 110 ? 'auto' : 'hidden'; sendBtn.disabled = !input.value.trim(); }
    input.addEventListener('input', grow);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); } });
    function submit() { var v = input.value.trim(); if (!v || busy) return; input.value = ''; grow(); userSay(v); }
    root.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); submit(); });

    applyLang();
    new MutationObserver(applyLang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    window.addEventListener('resize', function () { document.documentElement.classList.toggle('lk-lock', root.classList.contains('open') && window.innerWidth <= 560); });

    // gentle nudge once per visit, after the visitor has had time to look around
    if (!ss('lk_seen') && !ss('lk_nudged')) {
      setTimeout(function () { if (!root.classList.contains('open')) { nudge.classList.add('on'); ss('lk_nudged', '1'); setTimeout(hideNudge, 12000); } }, 9000);
    }
  }

  // exposed for testing
  window.LokmanaChat = { classify: classify, norm: norm, open: function () { setOpen(true); }, say: function (t) { userSay(t); } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
