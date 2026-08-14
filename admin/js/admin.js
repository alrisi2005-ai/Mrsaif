/* ==========================================================================
   Eng. Saif Al-Habsi - Admin Dashboard UI & Filtering Logic
   ========================================================================== */

let allConsultations = [];
let unsubscribeListener = null;

document.addEventListener('DOMContentLoaded', () => {
  setupAdminApp();
  initLoginForm();
  initDashboardControls();
});

window.addEventListener('adminFirebaseReady', () => {
  setupAdminApp();
});

function setupAdminApp() {
  if (window.adminFirebaseReadyInitialized) return;
  if (!window.adminFirebase || !window.adminFirebase.onAdminAuthStateChanged) {
    setTimeout(setupAdminApp, 100);
    return;
  }
  window.adminFirebaseReadyInitialized = true;
  initAdminAuth();
}

/* 1. Auth State Management & View Switching */
function initAdminAuth() {
  const loginSection = document.getElementById('loginSection');
  const dashboardSection = document.getElementById('dashboardSection');
  const adminEmailDisplay = document.getElementById('adminEmailDisplay');
  const logoutBtn = document.getElementById('logoutBtn');

  if (window.adminFirebase && window.adminFirebase.onAdminAuthStateChanged) {
    window.adminFirebase.onAdminAuthStateChanged((user) => {
      if (user) {
        // User logged in -> Show Dashboard
        loginSection.style.display = 'none';
        dashboardSection.style.display = 'block';
        if (adminEmailDisplay) adminEmailDisplay.textContent = user.email;

        // Start listening to real-time Firestore consultations
        if (!unsubscribeListener && window.adminFirebase.subscribeToConsultations) {
          unsubscribeListener = window.adminFirebase.subscribeToConsultations((result) => {
            if (result.success) {
              allConsultations = result.data || [];
              renderDashboardStats(allConsultations);
              applyFiltersAndRender();
            } else {
              console.error("Firestore Listen Failed:", result.error);
              renderEmptyTable("حدث خطأ في تحميل البيانات من Firestore، يرجى التأكد من قواعد الأمان وتسجيل الدخول.");
            }
          });
        }
      } else {
        // User logged out -> Show Login Screen
        if (unsubscribeListener) {
          unsubscribeListener();
          unsubscribeListener = null;
        }
        allConsultations = [];
        loginSection.style.display = 'flex';
        dashboardSection.style.display = 'none';
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      if (window.adminFirebase && window.adminFirebase.logoutAdmin) {
        await window.adminFirebase.logoutAdmin();
      }
    });
  }
}

/* 2. Login Form Handling */
function initLoginForm() {
  const loginForm = document.getElementById('adminLoginForm');
  const loginErrorAlert = document.getElementById('loginErrorAlert');
  const submitBtn = document.getElementById('loginSubmitBtn');

  if (!loginForm) return;

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value.trim();

    if (!email || !password) {
      showLoginError("يرجى إدخال البريد الإلكتروني وكلمة المرور.");
      return;
    }

    loginErrorAlert.style.display = 'none';
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحقق...';

    if (window.adminFirebase && window.adminFirebase.loginAdmin) {
      const res = await window.adminFirebase.loginAdmin(email, password);
      if (!res.success) {
        showLoginError(res.error || "فشل تسجيل الدخول.");
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'تسجيل الدخول <i class="fas fa-arrow-left"></i>';
      }
    }
  });
}

function showLoginError(msg) {
  const loginErrorAlert = document.getElementById('loginErrorAlert');
  if (loginErrorAlert) {
    loginErrorAlert.textContent = msg;
    loginErrorAlert.style.display = 'block';
  }
}

/* 3. Dashboard Statistics Counters */
function renderDashboardStats(list) {
  const statTotal = document.getElementById('statTotal');
  const statNew = document.getElementById('statNew');
  const statContacted = document.getElementById('statContacted');
  const statCompleted = document.getElementById('statCompleted');

  const total = list.length;
  const newCount = list.filter(item => item.status === 'new' || !item.status).length;
  const contactedCount = list.filter(item => item.status === 'contacted').length;
  const completedCount = list.filter(item => item.status === 'completed').length;

  if (statTotal) statTotal.textContent = total;
  if (statNew) statNew.textContent = newCount;
  if (statContacted) statContacted.textContent = contactedCount;
  if (statCompleted) statCompleted.textContent = completedCount;
}

/* 4. Controls: Search, Filtering & Refresh */
function initDashboardControls() {
  const searchInput = document.getElementById('adminSearchInput');
  const statusFilter = document.getElementById('statusFilter');
  const categoryFilter = document.getElementById('categoryFilter');
  const refreshBtn = document.getElementById('refreshBtn');

  if (searchInput) searchInput.addEventListener('input', applyFiltersAndRender);
  if (statusFilter) statusFilter.addEventListener('change', applyFiltersAndRender);
  if (categoryFilter) categoryFilter.addEventListener('change', applyFiltersAndRender);

  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      refreshBtn.innerHTML = '<i class="fas fa-sync fa-spin"></i> تحديث...';
      applyFiltersAndRender();
      setTimeout(() => {
        refreshBtn.innerHTML = '<i class="fas fa-sync"></i> تحديث';
      }, 500);
    });
  }
}

function applyFiltersAndRender() {
  const searchTerm = (document.getElementById('adminSearchInput')?.value || '').toLowerCase();
  const selectedStatus = document.getElementById('statusFilter')?.value || 'all';
  const selectedCategory = document.getElementById('categoryFilter')?.value || 'all';

  let filtered = allConsultations.filter(item => {
    // Search match
    const nameMatch = (item.clientName || item.name || '').toLowerCase().includes(searchTerm);
    const phoneMatch = (item.phone || '').toLowerCase().includes(searchTerm);
    const refMatch = (item.referenceId || item.refId || '').toLowerCase().includes(searchTerm);
    const detailsMatch = (item.details || '').toLowerCase().includes(searchTerm);
    const matchesSearch = nameMatch || phoneMatch || refMatch || detailsMatch;

    // Status match
    const itemStatus = item.status || 'new';
    const matchesStatus = selectedStatus === 'all' || itemStatus === selectedStatus;

    // Category match
    const itemCategory = item.serviceCategory || item.service || '';
    const matchesCategory = selectedCategory === 'all' || itemCategory === selectedCategory;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  renderConsultationsTable(filtered);
}

/* 5. Render Consultations Table */
function renderConsultationsTable(list) {
  const tbody = document.getElementById('consultationsTableBody');
  if (!tbody) return;

  if (!list || list.length === 0) {
    renderEmptyTable("لا توجد طلبات استشارة مطابقة للبحث أو الفلتر حالياً.");
    return;
  }

  let html = '';
  list.forEach(item => {
    const refId = item.referenceId || item.refId || '#----';
    const name = item.clientName || item.name || 'غير محدد';
    const country = item.country || '🇴🇲 عُمان';
    const phone = item.phone || 'غير محدد';
    const email = item.email || 'غير محدد';
    const category = item.serviceCategory || item.service || 'استشارة عامة';
    const urgency = item.urgency || 'غير مستعجل';
    const dateStr = item.formattedDate || item.date || 'غير محدد';
    const detailsSnippet = (item.details || '').length > 60 
      ? (item.details || '').substring(0, 60) + '...' 
      : (item.details || 'لا يوجد تفاصيل');

    // Status Badge Format
    let statusClass = 'new';
    let statusText = 'جديد';
    const st = item.status || 'new';
    if (st === 'contacted') { statusClass = 'contacted'; statusText = 'تم التواصل'; }
    else if (st === 'completed') { statusClass = 'completed'; statusText = 'مكتمل'; }
    else if (st === 'archived') { statusClass = 'archived'; statusText = 'مؤرشف'; }

    // Urgency Color
    let urgencyColor = 'green';
    if (urgency === 'في أقرب وقت') urgencyColor = 'red';
    else if (urgency === 'خلال هذا الشهر') urgencyColor = 'yellow';

    // Clean Phone Number for WhatsApp Link
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const whatsappUrl = cleanPhone ? `https://wa.me/${cleanPhone}` : '#';

    html += `
      <tr>
        <td><strong>${refId}</strong></td>
        <td>
          <strong>${escapeHTML(name)}</strong>
          <span style="font-size: 0.78rem; color: var(--text-muted); display: block;">${country}</span>
        </td>
        <td>
          <span>${phone}</span>
          ${email !== 'غير محدد' ? `<span style="font-size: 0.76rem; color: var(--text-subtle); display: block;">${email}</span>` : ''}
        </td>
        <td><span class="badge-status ${statusClass}">${statusText}</span></td>
        <td><strong>${category}</strong></td>
        <td><span class="badge-urgency ${urgencyColor}">● ${urgency}</span></td>
        <td><span style="font-size: 0.82rem; color: var(--text-muted);">${dateStr}</span></td>
        <td>
          <div class="action-btns-row">
            <button onclick="viewLeadDetails('${item.id}')" class="btn-action-icon" title="عرض كامل التفاصيل">
              <i class="fas fa-eye"></i>
            </button>
            ${cleanPhone ? `
              <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn-action-icon whatsapp" title="تواصل عبر الواتساب">
                <i class="fab fa-whatsapp"></i>
              </a>
            ` : ''}
            <select onchange="changeLeadStatus('${item.id}', this.value)" class="select-filter-admin" style="height: 34px; padding: 0 8px; font-size: 0.78rem;">
              <option value="new" ${st === 'new' ? 'selected' : ''}>جديد</option>
              <option value="contacted" ${st === 'contacted' ? 'selected' : ''}>تم التواصل</option>
              <option value="completed" ${st === 'completed' ? 'selected' : ''}>مكتمل</option>
              <option value="archived" ${st === 'archived' ? 'selected' : ''}>مؤرشف</option>
            </select>
          </div>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
}

function renderEmptyTable(message) {
  const tbody = document.getElementById('consultationsTableBody');
  if (tbody) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8">
          <div class="empty-state-admin">
            <i class="fas fa-folder-open"></i>
            <h3>${message}</h3>
          </div>
        </td>
      </tr>
    `;
  }
}

/* 6. View Details Modal & Status Update */
window.viewLeadDetails = function(id) {
  const item = allConsultations.find(c => c.id === id);
  if (!item) return;

  const modalOverlay = document.getElementById('adminModalOverlay');
  const modalContent = document.getElementById('adminModalContent');

  const refId = item.referenceId || item.refId || '#----';
  const name = item.clientName || item.name || 'غير محدد';
  const country = item.country || '🇴🇲 عُمان';
  const phone = item.phone || 'غير محدد';
  const email = item.email || 'غير محدد';
  const category = item.serviceCategory || item.service || 'استشارة عامة';
  const urgency = item.urgency || 'غير مستعجل';
  const dateStr = item.formattedDate || item.date || 'غير محدد';
  const details = item.details || 'لا يوجد تفاصيل إضافية مكتوبة.';
  const st = item.status || 'new';

  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const whatsappUrl = cleanPhone ? `https://wa.me/${cleanPhone}` : '#';

  modalContent.innerHTML = `
    <div style="text-align: right;">
      <span class="badge-status ${st}" style="margin-bottom: 12px;">${getStatusLabel(st)}</span>
      <h3 style="font-size: 1.4rem; color: var(--navy-primary); margin-bottom: 4px;">${escapeHTML(name)}</h3>
      <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 20px;">طلب استشارة رقم <strong>${refId}</strong></p>

      <div class="detail-row-grid">
        <div class="detail-item-box">
          <span class="detail-item-label"><i class="fas fa-globe"></i> الدولة:</span>
          <span class="detail-item-val">${country}</span>
        </div>
        <div class="detail-item-box">
          <span class="detail-item-label"><i class="fas fa-phone"></i> رقم الهاتف:</span>
          <span class="detail-item-val">${phone}</span>
        </div>
        <div class="detail-item-box">
          <span class="detail-item-label"><i class="fas fa-envelope"></i> البريد:</span>
          <span class="detail-item-val">${email}</span>
        </div>
        <div class="detail-item-box">
          <span class="detail-item-label"><i class="fas fa-chess-king"></i> مجال الاستشارة:</span>
          <span class="detail-item-val">${category}</span>
        </div>
        <div class="detail-item-box">
          <span class="detail-item-label"><i class="fas fa-clock"></i> درجة الاستعجال:</span>
          <span class="detail-item-val">${urgency}</span>
        </div>
        <div class="detail-item-box">
          <span class="detail-item-label"><i class="fas fa-calendar-alt"></i> تاريخ الطلب:</span>
          <span class="detail-item-val">${dateStr}</span>
        </div>
      </div>

      <div class="detail-item-box" style="margin-bottom: 24px;">
        <span class="detail-item-label" style="margin-bottom: 8px;"><i class="fas fa-comment-alt"></i> موضوع الاستشارة والتحدي المكتوب:</span>
        <p style="font-size: 0.95rem; line-height: 1.7; color: var(--navy-primary); white-space: pre-wrap;">${escapeHTML(details)}</p>
      </div>

      <div style="display: flex; gap: 12px; align-items: center; justify-content: flex-end;">
        ${cleanPhone ? `
          <a href="${whatsappUrl}" target="_blank" class="btn-refresh-admin" style="background: #25D366; text-decoration: none;">
            <i class="fab fa-whatsapp"></i> تواصل عبر الواتساب
          </a>
        ` : ''}
        <button onclick="closeAdminModal()" class="btn-refresh-admin" style="background: var(--navy-primary);">
          إغلاق
        </button>
      </div>
    </div>
  `;

  modalOverlay.classList.add('active');
};

window.closeAdminModal = function() {
  const modalOverlay = document.getElementById('adminModalOverlay');
  if (modalOverlay) modalOverlay.classList.remove('active');
};

window.changeLeadStatus = async function(id, newStatus) {
  if (window.adminFirebase && window.adminFirebase.updateConsultationStatus) {
    const res = await window.adminFirebase.updateConsultationStatus(id, newStatus);
    if (res.success) {
      // Status updated in Firestore -> OnSnapshot will automatically trigger UI refresh
    } else {
      alert("حدث خطأ أثناء تغيير حالة الطلب.");
    }
  }
};

function getStatusLabel(st) {
  if (st === 'contacted') return 'تم التواصل';
  if (st === 'completed') return 'مكتمل';
  if (st === 'archived') return 'مؤرشف';
  return 'جديد';
}

function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
