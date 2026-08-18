/* ==========================================================================
   Eng. Saif Al-Habsi - Corporate Executive System Logic
   Single-Page Premium Consultation Request Handler (✓ تم إرسال طلبك)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initStatsCounter();
  initModals();
  initSinglePageForm();
  initSmoothScroll();
});

/**
 * Security Audit: Helper function to sanitize user HTML input (XSS Prevention)
 * @param {string} str 
 * @returns {string} Safe string free from raw HTML tags/scripts
 */
function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* 1. Header Navbar Scroll, Mobile Toggle & Dynamic ScrollSpy */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const toggleBtn = document.querySelector('.mobile-toggle-btn');
  const navLinksContainer = document.querySelector('.nav-links-list');
  const allNavLinks = document.querySelectorAll('.nav-item-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveNavLinkOnScroll();
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      navLinksContainer.classList.toggle('active');
      const icon = toggleBtn.querySelector('i');
      if (navLinksContainer.classList.contains('active')) {
        icon.className = 'fas fa-times';
      } else {
        icon.className = 'fas fa-bars';
      }
    });
  }

  // Close mobile nav when clicking outside navbar
  document.addEventListener('click', (e) => {
    if (navLinksContainer && navLinksContainer.classList.contains('active') && !navbar.contains(e.target)) {
      navLinksContainer.classList.remove('active');
      if (toggleBtn) toggleBtn.querySelector('i').className = 'fas fa-bars';
    }
  });

  // Click active state handler: moves gold underline immediately to clicked link
  allNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      allNavLinks.forEach(item => item.classList.remove('active'));
      link.classList.add('active');

      if (navLinksContainer.classList.contains('active')) {
        navLinksContainer.classList.remove('active');
        if (toggleBtn) toggleBtn.querySelector('i').className = 'fas fa-bars';
      }
    });
  });

  // Dynamic ScrollSpy: updates gold underline as user scrolls through sections
  function updateActiveNavLinkOnScroll() {
    let scrollPosition = window.scrollY + 120; // Offset for navbar header detection

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        allNavLinks.forEach(link => {
          if (link.getAttribute('href') === `#${sectionId}`) {
            allNavLinks.forEach(item => item.classList.remove('active'));
            link.classList.add('active');
          }
        });
      }
    });
  }

  // Initial active check on load
  updateActiveNavLinkOnScroll();
}

/* 2. Interactive Animated Stats Counter */
function initStatsCounter() {
  const statNumbers = document.querySelectorAll('.stat-number-val');
  if (!statNumbers.length) return;

  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        statNumbers.forEach(stat => {
          const target = parseInt(stat.getAttribute('data-target'), 10);
          const suffix = stat.getAttribute('data-suffix') || '';
          let count = 0;
          const duration = 1800;
          const stepTime = Math.max(Math.floor(duration / target), 25);

          const timer = setInterval(() => {
            count += Math.ceil(target / (duration / stepTime));
            if (count >= target) {
              count = target;
              clearInterval(timer);
            }
            stat.innerHTML = `${count}<span>${suffix}</span>`;
          }, stepTime);
        });
      }
    });
  }, { threshold: 0.4 });

  const statsSection = document.querySelector('.stats-counter-strip');
  if (statsSection) {
    observer.observe(statsSection);
  }
}

/* 3. Ecosystem Company Modals */
const ecosystemData = {
  mawa: {
    title_ar: "مأوى للتطوير العقاري (Mawa Real Estate)",
    title_en: "Mawa Real Estate Development",
    tag_ar: "تطوير عقاري استثماري وتصميم معماري",
    tag_en: "Investment Real Estate Development",
    logo: "assets/images/mawa_logo_clean.png",
    description_ar: "شركة تطوير عقاري استثماري رائدة في سلطنة عُمان، تركز على بناء المشاريع بعقل استثماري وتخطيط هندسي دقيق يسبق مرحلة البناء لضمان الجدوى المالية واستدامة الأصول.",
    description_en: "A leading investment real estate development company in Oman, focusing on building projects with an investment mindset and engineering precision.",
    highlights_ar: [
      "تطوير المجمعات والفلل السكنية بعائد استثماري متميز",
      "إعداد الدراسات والتصاميم المعمارية المستدامة",
      "الإشراف الهندسي على جودة ومراحل البناء",
      "إدارة وتطوير المحافظ العقارية والتجارية"
    ],
    highlights_en: [
      "Developing residential complexes and villas with premium ROI",
      "Preparing sustainable architectural designs and feasibility studies",
      "Engineering supervision across all construction stages",
      "Managing and developing real estate & commercial portfolios"
    ],
    contact_ar: "إنستجرام: @mawa.oman | سلطنة عُمان",
    contact_en: "Instagram: @mawa.oman | Sultanate of Oman"
  },
  atlantic: {
    title_ar: "شركة أطلس للخرسانة الجاهزة واللوجستيات (Atlas Readymix & Group)",
    title_en: "Atlas Ready-mix Concrete & Logistics Group",
    tag_ar: "إنتاج وتوريد الخرسانة والكسارات والنقل اللوجستي",
    tag_en: "Ready-Mix Concrete, Crushers & Logistics",
    logo: "assets/images/atlantic_logo_clean.png",
    description_ar: "تُعد شركة أطلس للخرسانة الجاهزة إحدى الشركات المتخصصة في إنتاج وتوريد الخرسانة الجاهزة في سلطنة عُمان، وتستند إلى خبرة تمتد لأكثر من 30 عاماً كأكبر منظومة نقل وخدمات لوجستية في السلطنة.",
    description_en: "Atlas Ready-mix Concrete is a premier producer and supplier of concrete in Oman, backed by over 30 years of logistics expertise as the largest transport fleet in the Sultanate.",
    highlights_ar: [
      "4 مصانع في مواقع استراتيجية: (المسفاة، بركاء، عبري، وحلبان)",
      "أسطول خرسانة: 56 شاحنة خلط خرسانة، 10 مضخات خرسانة، و 6 شيولات",
      "تغطية جغرافية شاملة لمحافظات: مسقط، الداخلية، الظاهرة، والباطنة لسرعة التوريد وكفاءة المشاريع",
      "أطلس للتجارة (مشاريع طرق أطلس): أسطول متكامل يضم أكثر من 200 معدّة ومركبة لنقل المواد والكسارات والأسمنت والرمل",
      "كسارة أطلس ش.م.م في ولاية بركاء: 5 خطوط إنتاج متطورة بطاقة 200,000 طن سنوياً (ركام 10 ملم، ركام 20 ملم، مواد ABC، رمل مغسول، ومواد الردميات)"
    ],
    highlights_en: [
      "4 Strategic batching plants: Al-Masafeh, Barka, Ibri, & Halban",
      "Concrete fleet: 56 transit mixers, 10 concrete pumps, and 6 wheel loaders",
      "Comprehensive coverage for Muscat, Dakhiliyah, Dhahirah, & Batinah ensuring delivery speed and project efficiency",
      "Atlas Trading (Roads Division): Integrated logistics fleet of 200+ heavy vehicles for aggregate, cement & sand haulage",
      "Atlas Crusher L.L.C in Barka: 5 advanced production lines with 200,000 tons/yr capacity (10mm & 20mm aggregates, ABC, washed sand, and fill materials)"
    ],
    contact_ar: "للتواصل والتوريد المباشر: 77155565 (968+) | سلطنة عُمان",
    contact_en: "Direct Supply & Order Hotline: (+968) 77155565 | Sultanate of Oman"
  },
  consulting: {
    title_ar: "الاستشارات الإدارية والتنفيذية (Executive Consulting)",
    title_en: "Executive Management Consulting",
    tag_ar: "توجيه إستراتيجي لصناع القرار والشركات",
    tag_en: "Strategic Advisory for C-Suite Executives",
    logo: "assets/images/saif_avatar_crossed_arms.png",
    description_ar: "خدمات استشارية رفيعة المستوى يقدمها م. سيف الحبسي بالاعتماد على 14+ سنة من الخبرة الميدانية في قيادة الشركات وحل الأزمات وتكتيكات التفاوض وتفادي الخسائر.",
    description_en: "High-level executive consulting delivered by Eng. Saif Alhabsi based on 14+ years of real-world leadership, crisis management, and negotiation tactics.",
    highlights_ar: [
      "حل أزمات الشركات وتوجيه القرارات الصعبة",
      "تكتيكات التفاوض المتقدم وإغلاق الصفقات المعقدة",
      "إدارة المخاطر والتحكم في التكاليف التشغيلية",
      "تحسين كفاءة الهيكل التنظيمي وفرق العمل"
    ],
    highlights_en: [
      "Corporate crisis resolution and guiding critical executive decisions",
      "Advanced negotiation tactics and closing complex commercial deals",
      "Risk management and operational cost optimization",
      "Enhancing organizational hierarchy and team efficiency"
    ],
    contact_ar: "مباشرة عبر الموقع | تحت إشراف مكتب علي المالكي",
    contact_en: "Directly via Website | Supervised by Ali Al-Malki Office"
  }
};

function initModals() {
  const modalOverlay = document.getElementById('modalOverlay');
  const modalClose = document.getElementById('modalCloseBtn');
  const modalBody = document.getElementById('modalBody');

  if (!modalOverlay) return;

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
      closeModal();
    }
  });

  document.querySelectorAll('.open-ecosystem-modal').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const key = btn.getAttribute('data-company');
      const data = ecosystemData[key];
      const lang = document.documentElement.getAttribute('lang') || 'ar';

      if (data) {
        const title = lang === 'en' ? data.title_en : data.title_ar;
        const tag = lang === 'en' ? data.tag_en : data.tag_ar;
        const desc = lang === 'en' ? data.description_en : data.description_ar;
        const highlights = lang === 'en' ? data.highlights_en : data.highlights_ar;
        const contact = lang === 'en' ? data.contact_en : data.contact_ar;

        modalBody.innerHTML = `
          <div>
            <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 20px;">
              <img src="${data.logo}" style="width: 56px; height: 56px; object-fit: contain; border-radius: 50%; border: 1px solid var(--border-gold);" />
              <div>
                <span class="company-category-tag" style="margin: 0;">${escapeHTML(tag)}</span>
                <h2 style="font-size: 1.35rem; color: var(--navy-primary); margin-top: 4px;">${escapeHTML(title)}</h2>
              </div>
            </div>

            <p style="font-size: 0.95rem; color: #475569; line-height: 1.7; margin-bottom: 24px;">${escapeHTML(desc)}</p>
            
            <h4 style="font-size: 1rem; color: var(--navy-primary); margin-bottom: 12px;">${lang === 'en' ? 'Key Highlights & Services:' : 'أبرز الخدمات والميزات:'}</h4>
            <ul style="list-style: none; margin-bottom: 24px;">
              ${highlights.map(h => `
                <li style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px; font-size: 0.9rem; color: #0f172a;">
                  <i class="fas fa-check-circle" style="color: var(--gold-accent);"></i> ${escapeHTML(h)}
                </li>
              `).join('')}
            </ul>

            <div style="background: #f8fafc; border-left: 3px solid var(--gold-accent); padding: 14px; border-radius: 6px; margin-bottom: 24px;">
              <strong style="color: var(--navy-primary); display: block; font-size: 0.9rem; margin-bottom: 4px;">${lang === 'en' ? 'Contact & Locations:' : 'معلومات التواصل والمواقع:'}</strong>
              <span style="font-size: 0.85rem; color: #475569;">${escapeHTML(contact)}</span>
            </div>

            <div style="display: flex; gap: 12px;">
              <a href="#booking" onclick="closeModal()" class="btn btn-gold" style="flex: 1;">${lang === 'en' ? 'Request Consultation' : 'تقديم طلب استشارة'}</a>
              <button onclick="closeModal()" class="btn btn-navy">${lang === 'en' ? 'Close' : 'إغلاق'}</button>
            </div>
          </div>
        `;
        openModal();
      }
    });
  });
}

function openModal() {
  const modalOverlay = document.getElementById('modalOverlay');
  modalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const modalOverlay = document.getElementById('modalOverlay');
  modalOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

/* 4. Single-Page Consultation Request Form Handler */
function initSinglePageForm() {
  const countrySelect = document.getElementById('countrySelect');
  const clientPhone = document.getElementById('clientPhone');

  // Auto pre-fill phone dial code on country change
  if (countrySelect && clientPhone) {
    countrySelect.addEventListener('change', () => {
      const selectedOption = countrySelect.options[countrySelect.selectedIndex];
      const code = selectedOption.getAttribute('data-code') || '+968';
      if (!clientPhone.value || clientPhone.value.startsWith('+')) {
        clientPhone.value = `${code} `;
      }
    });
  }

  // Character Counter for Consultation Details Textarea
  const detailsInput = document.getElementById('consultationDetails');
  const charCounter = document.getElementById('charCounter');
  if (detailsInput && charCounter) {
    detailsInput.addEventListener('input', () => {
      const currentLength = detailsInput.value.length;
      charCounter.textContent = `${currentLength} / 500`;
    });
  }

  // Interactive Consultation Category Cards Selection
  const categoryCards = document.querySelectorAll('.category-card-item');
  const selectedServiceType = document.getElementById('selectedServiceType');

  categoryCards.forEach(card => {
    card.addEventListener('click', () => {
      categoryCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      if (selectedServiceType) {
        selectedServiceType.value = card.getAttribute('data-value');
      }
    });
  });

  // Interactive Urgency Cards Selection
  const urgencyCards = document.querySelectorAll('.urgency-card-item');
  const selectedUrgency = document.getElementById('selectedUrgency');

  urgencyCards.forEach(card => {
    card.addEventListener('click', () => {
      urgencyCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      if (selectedUrgency) {
        selectedUrgency.value = card.getAttribute('data-value');
      }
    });
  });

  // Single-Page Form Submission
  const bookingForm = document.getElementById('consultationForm');
  if (!bookingForm) return;

  bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const rawName = document.getElementById('clientName').value.trim();
    const rawPhone = document.getElementById('clientPhone').value.trim();
    const rawEmail = document.getElementById('clientEmail') ? document.getElementById('clientEmail').value.trim() : '';
    const country = countrySelect ? countrySelect.value : '🇴🇲 عُمان';

    const service = selectedServiceType ? selectedServiceType.value : 'استشارة تجارية';
    const rawDetails = document.getElementById('consultationDetails').value.trim();
    const urgency = selectedUrgency ? selectedUrgency.value : 'غير مستعجل';

    const name = escapeHTML(rawName);
    const phone = escapeHTML(rawPhone);
    const email = escapeHTML(rawEmail) || 'غير محدد';
    const details = escapeHTML(rawDetails);

    if (!name || !phone || !details) {
      alert('يرجى التأكد من كتابة الاسم ورقم الهاتف وموضوع الاستشارة.');
      return;
    }

    // Generate Reference Order ID (e.g. #1048)
    const refId = '#' + Math.floor(1000 + Math.random() * 9000);
    const todayDate = new Date().toISOString().split('T')[0];

    const bookingData = {
      referenceId: refId,
      clientName: name,
      country: country,
      phone: phone,
      email: email,
      serviceCategory: service,
      details: details,
      urgency: urgency,
      name,
      phone,
      company: `${country}`,
      orgType: email,
      businessSector: urgency,
      service: service,
      date: todayDate,
      preferredTime: urgency
    };

    const submitBtn = bookingForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    let firestoreSuccess = true;

    // Await Firebase Cloud Firestore save operation before displaying success screen
    if (typeof window.saveBookingToFirestore === 'function') {
      try {
        const firestoreRes = await window.saveBookingToFirestore(bookingData);
        if (!firestoreRes || !firestoreRes.success) {
          firestoreSuccess = false;
        }
      } catch (err) {
        console.error('Firestore submission error:', err);
        firestoreSuccess = false;
      }
    }

    // If Firestore save failed, DO NOT show success screen!
    if (!firestoreSuccess) {
      const lang = document.documentElement.getAttribute('lang') || 'ar';
      const isEn = lang === 'en';
      alert(isEn ? 
        'An error occurred while saving your request to the database. Please try again.' : 
        'حدث خطأ أثناء إرسال طلبك إلى قاعدة البيانات، يرجى المحاولة مرة أخرى.'
      );
      if (submitBtn) submitBtn.disabled = false;
      return;
    }

    // Render Modern Clean Success Screen (✓ تم إرسال طلبك)
    const container = document.getElementById('consultationFormContainer');
    const lang = document.documentElement.getAttribute('lang') || 'ar';
    const isEn = lang === 'en';

    const whatsappMsg = isEn ?
      `🏛️ *Consultation Request ${refId}*\n` +
      `👤 *Name:* ${name}\n` +
      `📱 *Phone:* ${phone}\n` +
      `🌐 *Country:* ${country}\n` +
      `🎯 *Type:* ${service}\n` +
      `⚡ *Urgency:* ${urgency}\n` +
      `💬 *Topic:* ${details}`
      :
      `🏛️ *طلب استشارة رقم ${refId}*\n` +
      `👤 *الاسم:* ${name}\n` +
      `📱 *الهاتف:* ${phone}\n` +
      `🌐 *الدولة:* ${country}\n` +
      `🎯 *النوع:* ${service}\n` +
      `⚡ *درجة الاستعجال:* ${urgency}\n` +
      `💬 *الموضوع:* ${details}`;

    const encodedText = encodeURIComponent(whatsappMsg);
    const whatsappUrl = `https://wa.me/96877155565?text=${encodedText}`;

    container.innerHTML = `
      <div class="consultation-success-card">
        <div class="success-icon-badge">
          <i class="fas fa-check"></i>
        </div>

        <h3>${isEn ? '✓ Request Submitted Successfully' : '✓ تم إرسال طلبك'}</h3>
        
        <p class="success-greeting">
          ${isEn ?
            `Thank you <strong>${name}</strong>, we received your request successfully.<br>We will review the details and contact you to schedule the appointment.` :
            `شكرًا لك <strong>${name}</strong>، وصلنا طلبك بنجاح.<br>سنتواصل معك لمراجعة التفاصيل وتحديد الموعد المناسب.`
          }
        </p>

        <div class="request-ref-box">
          <span>${isEn ? 'Order Reference:' : 'رقم الطلب:'}</span>
          <strong>${refId}</strong>
        </div>

        <div style="display: flex; flex-direction: column; gap: 12px; max-width: 440px; margin: 0 auto;">
          <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-gold" style="width: 100%; font-size: 1rem; padding: 14px;">
            <i class="fab fa-whatsapp" style="font-size: 1.2rem;"></i> ${isEn ? 'Send WhatsApp Confirmation Copy' : 'إرسال نسخة توثيق عبر الواتساب المباشر'}
          </a>
          <button onclick="window.location.reload()" class="btn btn-outline-navy" style="width: 100%; padding: 12px;">
            ${isEn ? 'Return to Home Page' : 'العودة للرئيسية'}
          </button>
        </div>
      </div>
    `;

    container.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

/* 5. Smooth Scroll */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerOffset = 75;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}
