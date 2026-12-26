/**
 * Nida İçin Özel Zambak — Kalıcı Ayarlar
 * ------------------------------------------------
 * Tüm özel düzenlemeler kalıcı olarak kaydedilmiştir.
 * İleride düzenleme panelini tekrar açmak istersen adresin sonuna ?edit=1 ekleyebilirsin.
 */
window.LILY_CONFIG = {
  // Açılış ekranındaki kısa karşılama metni
  introSubtitle: "Sana küçük bir sürprizim var...",
  introButton: "Çiçeğini Aç",

  // Üst başlıktaki romantik mesaj
  partnerName: "Nida",
  headline: "Her çiçeğin en güzeli sana",
  subline: "Karanlıkta bile parlayan tek ışığım",

  // Sol alttaki imza
  signature: "senin için berilim ♥",

  // Birlikte başlangıç tarihiniz (YYYY-AA-GG formatında)
  specialDate: "2025-04-26",
  specialDateLabel: "Birlikte geçen her an",

  // Mektup içeriği
  letterTitle: "Canım Sevgilim,",
  letterBody: [
    "Bu satırları okurken ekranda açan zambaklar gibi, hayatıma girdiğin günden beri her şeyim daha parlak ve daha anlamlı.",
    "Sana solmayan bir çiçek vermek istedim; her baktığında seni ne kadar çok sevdiğimi, gülüşünün dünyamı nasıl aydınlattığını hatırla diye.",
    "İyi ki varsın, iyi ki benimlesin. Daha nice güzel anılar biriktirmek dileğiyle..."
  ],
  letterSignoff: "Seni çok seven,",
  senderName: "Sevgilin",

  // Sağ alttaki kalem (Kişiselleştir) butonunu gizle (?edit=1 ile tekrar açılabilir)
  hideCustomizer: true,

  // Açılışta müzik otomatik başlasın mı? (Kullanıcı "Çiçeğini Aç"a basınca başlar)
  enableSoundByDefault: true,

  // Kendi MP3 şarkını eklemek istersen dosyayı "music.mp3" adıyla klasöre koyup burayı "music.mp3" yap:
  audioFile: "",

  // YouTube gömmesi telefonda reklam gösterdiği için kapatıldı (reklamsız deneyim için boş bırak).
  youtubeUrl: "",
  youtubeVolume: 65,
};

/**
 * URL hash'inden (#data=...) paylaşılan kişiselleştirmeyi okur.
 */
(function applySharedConfig() {
  try {
    const hash = window.location.hash || "";
    const match = hash.match(/data=([^&]+)/);
    if (!match) return;
    const base64 = decodeURIComponent(match[1]);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const jsonStr = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(jsonStr);
    if (parsed && typeof parsed === "object") {
      Object.assign(window.LILY_CONFIG, parsed);
      window.LILY_SHARED_VIEW = true;
    }
  } catch (e) {
    console.warn("Paylaşım verisi okunamadı:", e);
  }
})();
