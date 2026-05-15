/* ===================== STATE ===================== */
const state = {
  parkings: [],
  lang: localStorage.getItem('prepark_lang') || 'en',
  currentBookingId: null,
  selectedPaymentMethod: 'cash',
  socket: null
};

/* ===================== TRANSLATIONS ===================== */
const t = {
  en: {
    nav_home: 'Home', nav_parkings: 'Parkings', nav_booking: 'Booking', nav_contact: 'Contact',
    hero_badge: 'Modern Smart Parking – Agadir',
    hero_title1: 'Book your parking', hero_title2: 'in one click',
    hero_sub: 'Reserve your spot online. Access via QR code. Pay at exit.',
    hero_btn1: 'Book Now', hero_btn2: 'View Parkings',
    stat_spots: 'Total Spots', stat_available: 'Available Now', stat_parkings: 'Parking Lots',
    hiw_title: 'How It Works', hiw_sub: 'From booking to exit in 4 simple steps',
    hiw1_title: 'Book Online', hiw1_desc: 'Fill in your name, vehicle plate and choose your parking lot with arrival time.',
    hiw2_title: 'Get Your QR Code', hiw2_desc: 'Receive your unique entry QR code instantly after confirming your reservation.',
    hiw3_title: 'Scan & Enter', hiw3_desc: 'At the barrier, scan your QR code. The ESP32 validates it and opens the gate automatically.',
    hiw4_title: 'Pay & Exit', hiw4_desc: 'Generate your exit QR, scan it at the exit gate, pay the fee and drive out.',
    parkings_title: 'Our Parkings',
    booking_title: 'Secure Your Spot', booking_sub: 'Fill out the form to book via WhatsApp instantly.',
    form_name: 'Full Name', form_plate: 'Vehicle Plate', form_phone: 'Phone Number',
    form_parking: 'Parking', form_datetime: 'Arrival Date & Time', form_submit: 'Book via WhatsApp',
    about_tag: 'About PrePark', about_title: 'Smart Parking for Agadir',
    about_desc: 'PrePark connects your phone to the parking barrier. Book online, get your QR code, and drive in without stopping — the ESP32 handles everything automatically.',
    about_f1: 'Instant online reservation', about_f2: 'Unique QR code per visit',
    about_f3: 'Automatic ESP32 barrier control', about_f4: 'Real-time spot availability', about_f5: 'Simple payment at exit',
    diag_title: 'System Flow', diag_book: 'Book', diag_qr: 'QR Code', diag_scan: 'Scan',
    diag_enter: 'Enter', diag_inside: 'Inside', diag_park: 'Park', diag_pay: 'Pay', diag_exit: 'Exit',
    social_title: 'Follow Us', social_sub: 'Stay updated with PrePark on social media',
    arrow_book: 'Book your parking spot now',
    find_title: 'Find My Booking', find_sub: 'Enter your phone number to retrieve your bookings and generate your exit QR.',
    find_btn: 'Search',
    contact_title: 'Contact Us', contact_addr: 'Address', contact_phone: 'Phone', contact_wa: 'Available 24/7\nfor booking support',
    footer_tagline: 'Modern solution for Agadir',
    modal_booked_title: 'Booking Confirmed!', modal_booked_sub: 'Show this QR code at the parking entrance.',
    qr_entry_label: '🔵 ENTRY QR CODE – Do not share', qr_exit_label: '🔴 EXIT QR CODE – Valid once',
    modal_exit_title: 'Exit QR Code', modal_exit_sub: 'Show this QR at the exit barrier.',
    modal_close_btn: 'Got it, thanks!',
    modal_pay_title: 'Payment', modal_pay_sub: 'Choose your payment method to exit.',
    pay_total: 'Total Amount', pay_btn: 'Confirm Payment',
    spots_available: 'available', spots_full: 'FULL', btn_book_here: 'Book Here',
    booking_status_reserved: 'Reserved', booking_status_active: 'Active',
    booking_status_pending_payment: 'Awaiting Payment', booking_status_completed: 'Completed',
    exit_qr_btn: 'Get Exit QR', pay_now_btn: 'Pay Now',
    no_bookings: 'No bookings found for this number.',
    err_fields: 'Please fill all required fields.',
    err_network: 'Connection error. Is the server running?',
    booking_label: 'Booking', parking_label: 'Parking',
    plate_label: 'Plate', datetime_label: 'Arrival',
  },
  fr: {
    nav_home: 'Accueil', nav_parkings: 'Parkings', nav_booking: 'Réservation', nav_contact: 'Contact',
    hero_badge: 'Parking Intelligent Moderne – Agadir',
    hero_title1: 'Réservez votre place', hero_title2: 'dans un seul clic',
    hero_sub: 'Service de réservation de parking moderne via WhatsApp. Gagnez du temps et assurez votre place.',
    hero_btn1: 'Réserver maintenant', hero_btn2: 'Voir les parkings',
    stat_spots: 'Places Totales', stat_available: 'Disponibles', stat_parkings: 'Parkings',
    hiw_title: 'Comment ça marche', hiw_sub: 'De la réservation à la sortie en 4 étapes',
    hiw1_title: 'Réservez en ligne', hiw1_desc: 'Remplissez vos informations et choisissez votre parking avec l\'heure d\'arrivée.',
    hiw2_title: 'Obtenez votre QR', hiw2_desc: 'Recevez votre QR code d\'entrée unique après confirmation.',
    hiw3_title: 'Scannez & Entrez', hiw3_desc: 'À la barrière, scannez votre QR. L\'ESP32 le valide et ouvre automatiquement.',
    hiw4_title: 'Payez & Sortez', hiw4_desc: 'Générez votre QR de sortie, scannez-le à la barrière, payez et partez.',
    parkings_title: 'Nos Parkings',
    booking_title: 'Réserver votre place', booking_sub: 'Remplissez le formulaire pour réserver via WhatsApp.',
    form_name: 'Nom Complet', form_plate: 'Matricule', form_phone: 'Téléphone',
    form_parking: 'Parking', form_datetime: 'Date & Heure d\'arrivée', form_submit: 'Réserver via WhatsApp',
    about_tag: 'À Propos', about_title: 'Parking Intelligent pour Agadir',
    about_desc: 'PrePark connecte votre téléphone à la barrière du parking. Réservez en ligne, obtenez votre QR code, et entrez sans attendre — l\'ESP32 gère tout automatiquement.',
    about_f1: 'Réservation en ligne instantanée', about_f2: 'QR code unique par visite',
    about_f3: 'Barrière automatique via ESP32', about_f4: 'Disponibilité en temps réel', about_f5: 'Paiement simple à la sortie',
    diag_title: 'Fonctionnement', diag_book: 'Réserver', diag_qr: 'QR Code', diag_scan: 'Scanner',
    diag_enter: 'Entrer', diag_inside: 'Garé', diag_park: 'Parking', diag_pay: 'Payer', diag_exit: 'Sortir',
    social_title: 'Suivez-Nous', social_sub: 'Restez informé des actualités PrePark',
    arrow_book: 'Réservez votre place maintenant',
    find_title: 'Trouver Ma Réservation', find_sub: 'Entrez votre numéro de téléphone pour retrouver vos réservations.',
    find_btn: 'Rechercher',
    contact_title: 'Contactez-Nous', contact_addr: 'Adresse', contact_phone: 'Téléphone', contact_wa: 'Disponible 24h/24\npour le support',
    footer_tagline: 'Solution moderne pour Agadir',
    modal_booked_title: 'Réservation Confirmée!', modal_booked_sub: 'Présentez ce QR code à l\'entrée du parking.',
    qr_entry_label: '🔵 QR D\'ENTRÉE – Ne pas partager', qr_exit_label: '🔴 QR DE SORTIE – Valide une fois',
    modal_exit_title: 'QR Code de Sortie', modal_exit_sub: 'Présentez ce QR à la barrière de sortie.',
    modal_close_btn: 'Compris, merci!',
    modal_pay_title: 'Paiement', modal_pay_sub: 'Choisissez votre mode de paiement pour sortir.',
    pay_total: 'Montant Total', pay_btn: 'Confirmer le Paiement',
    spots_available: 'disponibles', spots_full: 'COMPLET', btn_book_here: 'Réserver ici',
    booking_status_reserved: 'Réservé', booking_status_active: 'Actif',
    booking_status_pending_payment: 'Paiement en attente', booking_status_completed: 'Terminé',
    exit_qr_btn: 'QR de Sortie', pay_now_btn: 'Payer maintenant',
    no_bookings: 'Aucune réservation trouvée pour ce numéro.',
    err_fields: 'Veuillez remplir tous les champs obligatoires.',
    err_network: 'Erreur de connexion. Le serveur est-il démarré?',
    booking_label: 'Réservation', parking_label: 'Parking',
    plate_label: 'Matricule', datetime_label: 'Arrivée',
  },
  ar: {
    nav_home: 'الرئيسية', nav_parkings: 'المواقف', nav_booking: 'الحجز', nav_contact: 'اتصل بنا',
    hero_badge: 'موقف سيارات ذكي حديث – أكادير',
    hero_title1: 'احجز موقف سيارتك', hero_title2: 'بنقرة واحدة',
    hero_sub: 'احجز مكانك عبر الإنترنت. ادخل برمز QR. ادفع عند الخروج.',
    hero_btn1: 'احجز الآن', hero_btn2: 'عرض المواقف',
    stat_spots: 'إجمالي الأماكن', stat_available: 'متاح الآن', stat_parkings: 'مواقف',
    hiw_title: 'كيف يعمل', hiw_sub: 'من الحجز إلى الخروج في 4 خطوات',
    hiw1_title: 'احجز عبر الإنترنت', hiw1_desc: 'أدخل اسمك ورقم لوحة سيارتك واختر الموقف مع وقت الوصول.',
    hiw2_title: 'احصل على رمز QR', hiw2_desc: 'استلم رمز QR الفريد للدخول فوراً بعد تأكيد الحجز.',
    hiw3_title: 'امسح وادخل', hiw3_desc: 'عند الحاجز، امسح رمز QR. يتحقق ESP32 منه ويفتح البوابة تلقائياً.',
    hiw4_title: 'ادفع واخرج', hiw4_desc: 'أنشئ رمز QR للخروج، امسحه عند بوابة الخروج، ادفع الرسوم وانطلق.',
    parkings_title: 'مواقفنا',
    booking_title: 'احجز مكانك', booking_sub: 'أكمل النموذج للحصول على رمز QR الخاص بك فوراً.',
    form_name: 'الاسم الكامل', form_plate: 'رقم اللوحة', form_phone: 'رقم الهاتف',
    form_parking: 'الموقف', form_datetime: 'تاريخ ووقت الوصول', form_submit: 'تأكيد الحجز',
    about_tag: 'عن PrePark', about_title: 'موقف ذكي لأكادير',
    about_desc: 'يربط PrePark هاتفك ببوابة الموقف. احجز عبر الإنترنت، واحصل على رمز QR، وادخل دون توقف — يتولى ESP32 كل شيء تلقائياً.',
    about_f1: 'حجز فوري عبر الإنترنت', about_f2: 'رمز QR فريد لكل زيارة',
    about_f3: 'بوابة تلقائية عبر ESP32', about_f4: 'تتبع الأماكن المتاحة لحظياً', about_f5: 'دفع بسيط عند الخروج',
    diag_title: 'آلية العمل', diag_book: 'الحجز', diag_qr: 'رمز QR', diag_scan: 'المسح',
    diag_enter: 'الدخول', diag_inside: 'داخل', diag_park: 'الموقف', diag_pay: 'الدفع', diag_exit: 'الخروج',
    social_title: 'تابعونا', social_sub: 'ابق على اطلاع بآخر أخبار PrePark',
    arrow_book: 'احجز مكانك الآن',
    find_title: 'ابحث عن حجزي', find_sub: 'أدخل رقم هاتفك لاسترداد حجوزاتك وإنشاء رمز QR للخروج.',
    find_btn: 'بحث',
    contact_title: 'اتصل بنا', contact_addr: 'العنوان', contact_phone: 'الهاتف', contact_wa: 'متاح 24/7 للدعم والحجز',
    footer_tagline: 'حل حديث لأكادير',
    modal_booked_title: 'تم تأكيد الحجز!', modal_booked_sub: 'اعرض رمز QR هذا عند مدخل الموقف.',
    qr_entry_label: '🔵 رمز QR للدخول – لا تشاركه', qr_exit_label: '🔴 رمز QR للخروج – صالح مرة واحدة',
    modal_exit_title: 'رمز QR للخروج', modal_exit_sub: 'اعرض رمز QR هذا عند بوابة الخروج.',
    modal_close_btn: 'حسناً، شكراً!',
    modal_pay_title: 'الدفع', modal_pay_sub: 'اختر طريقة الدفع للخروج.',
    pay_total: 'المبلغ الإجمالي', pay_btn: 'تأكيد الدفع',
    spots_available: 'متاح', spots_full: 'ممتلئ', btn_book_here: 'احجز هنا',
    booking_status_reserved: 'محجوز', booking_status_active: 'نشط',
    booking_status_pending_payment: 'في انتظار الدفع', booking_status_completed: 'مكتمل',
    exit_qr_btn: 'رمز QR للخروج', pay_now_btn: 'ادفع الآن',
    no_bookings: 'لا توجد حجوزات لهذا الرقم.',
    err_fields: 'يرجى ملء جميع الحقول المطلوبة.',
    err_network: 'خطأ في الاتصال. هل الخادم يعمل؟',
    booking_label: 'الحجز', parking_label: 'الموقف',
    plate_label: 'اللوحة', datetime_label: 'الوصول',
  }
};

function tr(key) {
  return (t[state.lang] && t[state.lang][key]) || key;
}

/* ===================== LANGUAGE ===================== */
function setLang(lang) {
  state.lang = lang;
  localStorage.setItem('prepark_lang', lang);
  document.getElementById('lang-display').textContent = lang.toUpperCase();

  const isRtl = lang === 'ar';
  document.documentElement.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
  document.documentElement.setAttribute('lang', lang);
  document.body.classList.toggle('rtl', isRtl);

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    const val = tr(key);
    if (val && val !== key) el.textContent = val;
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = tr(el.dataset.i18nPlaceholder);
  });
  renderParkings();
}

/* ===================== INIT ===================== */
document.addEventListener('DOMContentLoaded', () => {
  setLang(state.lang);
  initSocket();
  loadParkings();
  initDateTime();
  initScrollTop();
});

/* ===================== SOCKET.IO ===================== */
function initSocket() {
  try {
    state.socket = io();
    state.socket.on('parking_updated', (parking) => {
      updateParkingCard(parking);
      updateHeroStats();
    });
    state.socket.on('exit_scan', (data) => {
      if (state.currentBookingId === data.booking_id) {
        openPaymentModal(data.booking_id, data.total_amount, data.duration_hours);
      }
    });
  } catch (e) {
    console.warn('Socket.io not available');
  }
}

/* ===================== PARKINGS ===================== */
async function loadParkings() {
  try {
    const res = await fetch('/api/parkings');
    if (!res.ok) throw new Error('Network error');
    const data = await res.json();
    state.parkings = data.parkings || [];
    renderParkings();
    populateParkingSelect();
    updateHeroStats();
  } catch (err) {
    console.error('Failed to load parkings:', err);
    document.getElementById('parkings-grid').innerHTML =
      '<div style="text-align:center;color:#94a3b8;grid-column:1/-1;padding:40px;">⚠️ Could not load parkings. Is the server running?</div>';
  }
}

function renderParkings() {
  const grid = document.getElementById('parkings-grid');
  if (!state.parkings.length) return;

  grid.innerHTML = state.parkings.map(p => {
    const avail = parseInt(p.available_spots);
    const total = parseInt(p.total_spots);
    const isFull = avail <= 0;
    const name = state.lang === 'fr' ? p.name_fr : p.name;
    return `
    <div class="parking-card" data-id="${p.id}">
      <div class="parking-card-top" style="background: linear-gradient(135deg, ${p.gradient_start}, ${p.gradient_end})">
        <div class="parking-availability">
          <span class="availability-dot ${isFull ? 'full' : ''}"></span>
          ${isFull ? tr('spots_full') : `${avail} ${tr('spots_available')}`}
        </div>
        <div class="parking-card-name">${escHtml(name)}</div>
      </div>
      <div class="parking-card-body">
        <div class="parking-card-info">
          <div class="parking-price">${p.price_per_hour} MAD <span>/ hour</span></div>
          <div class="parking-spots">🚗 ${total} spots</div>
        </div>
        <button class="btn-book-here" onclick="scrollToBooking(${p.id})">${tr('btn_book_here')}</button>
      </div>
    </div>`;
  }).join('');
}

function updateParkingCard(parking) {
  const idx = state.parkings.findIndex(p => p.id === parking.id);
  if (idx !== -1) state.parkings[idx] = { ...state.parkings[idx], ...parking };
  renderParkings();
  populateParkingSelect();
}

function updateHeroStats() {
  const total = state.parkings.reduce((s, p) => s + parseInt(p.total_spots), 0);
  const avail = state.parkings.reduce((s, p) => s + parseInt(p.available_spots), 0);
  const statEl = document.getElementById('stat-spots');
  const availEl = document.getElementById('stat-available');
  if (statEl) statEl.textContent = total;
  if (availEl) availEl.textContent = avail;
}

function populateParkingSelect() {
  const sel = document.getElementById('f-parking');
  const current = sel.value;
  sel.innerHTML = '<option value="" disabled selected>Choisir un parking</option>';
  state.parkings.forEach(p => {
    const name = state.lang === 'fr' ? p.name_fr : p.name;
    const disabled = parseInt(p.available_spots) <= 0;
    sel.innerHTML += `<option value="${p.id}" ${disabled ? 'disabled' : ''}>
      ${escHtml(name)} (${p.available_spots} spots) – ${p.price_per_hour} MAD/h
    </option>`;
  });
  if (current) sel.value = current;
}

function scrollToBooking(parkingId) {
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => {
    const sel = document.getElementById('f-parking');
    sel.value = parkingId;
  }, 500);
}

/* ===================== BOOKING FORM ===================== */
function initDateTime() {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 15);
  const formatted = now.toISOString().slice(0, 16);
  const dtInput = document.getElementById('f-datetime');
  if (dtInput) {
    dtInput.value = formatted;
    dtInput.min = new Date().toISOString().slice(0, 16);
  }
}

async function submitBooking(e) {
  e.preventDefault();

  const name = document.getElementById('f-name').value.trim();
  const plate = document.getElementById('f-plate').value.trim();
  const phone = document.getElementById('f-phone').value.trim();
  const parkingId = document.getElementById('f-parking').value;
  const datetime = document.getElementById('f-datetime').value;

  if (!name || !plate || !phone || !parkingId || !datetime) {
    showToast(tr('err_fields'), 'error');
    return;
  }

  const btn = document.getElementById('submit-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="loading-spinner"></div>';

  try {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: name,
        matricule: plate,
        phone,
        parking_id: parkingId,
        start_datetime: new Date(datetime).toISOString()
      })
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      showToast(data.message || 'Booking failed', 'error');
      return;
    }

    // Success: show QR modal
    state.currentBookingId = data.booking.id;
    showBookingModal(data);

    document.getElementById('booking-form').reset();
    initDateTime();
  } catch (err) {
    console.error(err);
    showToast(tr('err_network'), 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<span>📲</span><span>${tr('form_submit')}</span>`;
  }
}

function showBookingModal(data) {
  document.getElementById('entry-qr-img').src = data.entry_qr;
  document.getElementById('qr-entry-label') && (document.getElementById('qr-entry-label').textContent = tr('qr_entry_label'));

  const dtg = document.getElementById('booking-details-grid');
  const b = data.booking;
  const dt = new Date(b.start_datetime).toLocaleString();
  dtg.innerHTML = `
    <div class="detail-item"><div class="detail-label">${tr('booking_label')} ID</div><div class="detail-value" style="font-size:.8rem">${b.id.slice(0,8)}…</div></div>
    <div class="detail-item"><div class="detail-label">${tr('parking_label')}</div><div class="detail-value">${escHtml(b.parking_name)}</div></div>
    <div class="detail-item"><div class="detail-label">${tr('plate_label')}</div><div class="detail-value">${escHtml(b.matricule)}</div></div>
    <div class="detail-item"><div class="detail-label">${tr('datetime_label')}</div><div class="detail-value" style="font-size:.82rem">${dt}</div></div>
  `;
  openModal('modal-booking');
}

/* ===================== FIND BOOKING ===================== */
async function findBookings() {
  const phone = document.getElementById('find-phone').value.trim();
  if (!phone) { showToast('Enter a phone number', 'warning'); return; }

  const container = document.getElementById('find-results');
  container.innerHTML = '<div style="text-align:center;padding:20px;color:#94a3b8">Searching...</div>';

  try {
    const res = await fetch(`/api/bookings/phone/${encodeURIComponent(phone)}`);
    const data = await res.json();

    if (!data.success || !data.bookings.length) {
      container.innerHTML = `<p style="text-align:center;color:#94a3b8;margin-top:20px">${tr('no_bookings')}</p>`;
      return;
    }

    container.innerHTML = '<div class="booking-list">' +
      data.bookings.map(b => {
        const statusKey = `booking_status_${b.status}`;
        const dt = new Date(b.start_datetime).toLocaleString();
        const parkingName = state.lang === 'fr' ? (b.parking_name_fr || b.parking_name) : b.parking_name;

        let actions = '';
        if (b.status === 'active') {
          actions = `<button class="btn btn-blue" style="padding:8px 16px;font-size:.85rem" onclick="getExitQR('${b.id}')">📤 ${tr('exit_qr_btn')}</button>`;
        } else if (b.status === 'pending_payment') {
          actions = `<button class="btn btn-green" style="padding:8px 16px;font-size:.85rem;border-radius:8px" onclick="openPaymentModal('${b.id}','${b.total_amount}','${b.duration_hours}')">💳 ${tr('pay_now_btn')}</button>`;
        }

        return `
        <div class="booking-list-item">
          <div>
            <div style="font-weight:700;font-size:.95rem">${escHtml(parkingName)}</div>
            <div style="font-size:.82rem;color:#64748b;margin-top:3px">${escHtml(b.matricule)} · ${dt}</div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end">
            <span class="status-badge badge-${b.status}">${tr(statusKey)}</span>
            ${actions}
          </div>
        </div>`;
      }).join('') + '</div>';
  } catch (err) {
    container.innerHTML = `<p style="text-align:center;color:#ef4444">${tr('err_network')}</p>`;
  }
}

/* ===================== EXIT QR ===================== */
async function getExitQR(bookingId) {
  try {
    const res = await fetch(`/api/bookings/${bookingId}/exit-qr`);
    const data = await res.json();
    if (!data.success) {
      showToast(data.message, 'error');
      return;
    }
    document.getElementById('exit-qr-img').src = data.exit_qr;
    state.currentBookingId = bookingId;
    openModal('modal-exit-qr');
  } catch (err) {
    showToast(tr('err_network'), 'error');
  }
}

/* ===================== PAYMENT ===================== */
function selectPayment(method, el) {
  state.selectedPaymentMethod = method;
  document.querySelectorAll('.payment-method').forEach(e => e.classList.remove('selected'));
  el.classList.add('selected');
}

function openPaymentModal(bookingId, amount, durationHours) {
  state.currentBookingId = bookingId;
  document.getElementById('pay-amount').textContent = `${parseFloat(amount).toFixed(2)} MAD`;
  document.getElementById('pay-duration').textContent = `${durationHours}h parked`;
  openModal('modal-payment');
}

async function confirmPayment() {
  if (!state.currentBookingId) return;

  const btn = document.getElementById('pay-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="loading-spinner"></div>';

  try {
    const res = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        booking_id: state.currentBookingId,
        method: state.selectedPaymentMethod
      })
    });
    const data = await res.json();

    if (data.success) {
      closeModal('modal-payment');
      showToast(`✅ Payment of ${data.amount} MAD confirmed. Exit barrier opening!`, 'success');
      // Refresh bookings if visible
      const phone = document.getElementById('find-phone').value.trim();
      if (phone) setTimeout(() => findBookings(), 1000);
    } else {
      showToast(data.message || 'Payment failed', 'error');
    }
  } catch (err) {
    showToast(tr('err_network'), 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<span>✓</span> <span>${tr('pay_btn')}</span>`;
  }
}

/* ===================== MODAL HELPERS ===================== */
function openModal(id) {
  document.getElementById(id).classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = '';
}

document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

/* ===================== NAVBAR ===================== */
function toggleMenu() {
  document.getElementById('navbar-nav').classList.toggle('open');
}

document.querySelectorAll('.navbar-nav a').forEach(a => {
  a.addEventListener('click', () => {
    document.getElementById('navbar-nav').classList.remove('open');
  });
});

/* ===================== SCROLL TOP ===================== */
function initScrollTop() {
  const btn = document.getElementById('scroll-top');
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  });
}

/* ===================== TOAST ===================== */
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${escHtml(msg)}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hiding');
    toast.addEventListener('animationend', () => toast.remove());
  }, 4000);
}

/* ===================== UTILS ===================== */
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
