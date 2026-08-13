/* ==========================================================================
   Eng. Saif Al-Habsi - Backend Cloud Database Integration (Supabase / Firebase)
   ========================================================================== */

// Configurable Supabase credentials (Replace with your free Supabase project keys)
const SUPABASE_URL = "https://xyzcompany.supabase.co"; // أدرج رابط مشروعك في Supabase هنا
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."; // أدرج مفتاح Anon Key هنا

let supabaseClient = null;

// Initialize Supabase if SDK is loaded and credentials are provided
if (typeof supabase !== 'undefined' && SUPABASE_URL && !SUPABASE_URL.includes("xyzcompany")) {
  try {
    supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log("✅ تم ربط Supabase كقاعدة بيانات سحابية للموقع بنجاح.");
  } catch (err) {
    console.warn("⚠️ تعذر إعداد اتصال Supabase، سيتم التخزين المحلي كبديل آمن.", err);
  }
}

/**
 * Save booking data to Cloud Database (Supabase) + Local Storage Backup
 * @param {Object} bookingData 
 */
async function saveBookingToCloud(bookingData) {
  // 1. Local Storage Backup (يضمن عدم ضياع أي طلب مطلقاً حتى أوفلاين)
  try {
    const existingBookings = JSON.parse(localStorage.getItem('saif_site_bookings') || '[]');
    existingBookings.push({
      ...bookingData,
      id: Date.now(),
      created_at: new Date().toISOString()
    });
    localStorage.setItem('saif_site_bookings', JSON.stringify(existingBookings));
    console.log("💾 تم حفظ طلب الحجز في ذاكرة المتصفح الاحتياطية (Local Storage).");
  } catch (e) {
    console.error("Local storage error:", e);
  }

  // 2. Supabase Cloud Database Insert (إذا تم تزويد المفاتيح)
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('consultation_bookings')
        .insert([
          {
            client_name: bookingData.name,
            client_phone: bookingData.phone,
            client_company: bookingData.company,
            org_type: bookingData.orgType,
            business_sector: bookingData.businessSector,
            service_type: bookingData.service,
            preferred_date: bookingData.date,
            preferred_time: bookingData.preferredTime,
            consultation_details: bookingData.details,
            status: 'new'
          }
        ]);

      if (error) {
        console.error("❌ خطأ أثناء الحفظ في Supabase:", error.message);
      } else {
        console.log("☁️ تم حفظ طلب الحجز في قاعدة بيانات Supabase السحابية بنجاح:", data);
      }
    } catch (err) {
      console.error("Cloud insert exception:", err);
    }
  }
}
