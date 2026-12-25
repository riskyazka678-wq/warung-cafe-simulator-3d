let activeApp = 'dana';
const APP_NAMES = { neobank: '🏦 NEOBANK', dana: '💙 DANA', gopay: '💚 GOPAY', ovo: '💜 OVO' };

function openHP() {
  document.getElementById('hp-time').innerText = document.getElementById('clock').innerText;
  document.getElementById('hp-qris').innerText = state.qris.toLocaleString('id-ID');
  document.getElementById('hp-home').classList.remove('hidden');
  document.getElementById('hp-app').classList.add('hidden');
  document.getElementById('hp-modal').classList.remove('hidden');
}
function closeHP() { document.getElementById('hp-modal').classList.add('hidden'); }
function backToHome() {
  document.getElementById('hp-qris').innerText = state.qris.toLocaleString('id-ID');
  document.getElementById('hp-home').classList.remove('hidden');
  document.getElementById('hp-app').classList.add('hidden');
}

function openApp(appId) {
  activeApp = appId;
  document.getElementById('hp-home').classList.add('hidden');
  document.getElementById('hp-app').classList.remove('hidden');
  document.getElementById('app-title').innerText = APP_NAMES[appId];
  document.getElementById('app-bal').innerText = state.wallets[appId].toLocaleString('id-ID');
  document.getElementById('hp-log').innerText = '';
}

function transferQrisToApp() {
  if (state.qris <= 0) {
    document.getElementById('hp-log').innerText = 'Saldo Layanan (QRIS) masih Rp 0!'; return;
  }
  const amt = state.qris;
  state.wallets[activeApp] += amt;
  state.qris = 0;
  document.getElementById('app-bal').innerText = state.wallets[activeApp].toLocaleString('id-ID');
  document.getElementById('hp-log').innerText = `Berhasil pindah Rp ${amt.toLocaleString('id-ID')} ke ${activeApp.toUpperCase()}!`;
  updateHUD();
}

function withdrawToCash() {
  const amt = state.wallets[activeApp];
  if (amt <= 0) {
    document.getElementById('hp-log').innerText = 'Saldo e-wallet ini masih Rp 0!'; return;
  }
  state.money += amt;
  state.wallets[activeApp] = 0;
  document.getElementById('app-bal').innerText = '0';
  document.getElementById('hp-log').innerText = `Berhasil tarik Rp ${amt.toLocaleString('id-ID')} ke Tunai!`;
  updateHUD();
}

// Soundbox QRIS (Bunyi Ding-Dong + Suara Bahasa Indonesia)
function playQrisSoundbox(amount) {
  const toast = document.getElementById('soundbox-toast');
  document.getElementById('sb-text').innerText = `Pembayaran masuk Rp ${amount.toLocaleString('id-ID')}`;
  toast.style.display = 'block';
  setTimeout(() => toast.style.display = 'none', 3200);

  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1175].forEach((freq, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.35);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.16); osc.stop(ctx.currentTime + i * 0.16 + 0.36);
    });
  } catch (e) {}

  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const msg = new SpeechSynthesisUtterance(`Pembayaran QRIS berhasil, ${amount} rupiah`);
      msg.lang = 'id-ID'; msg.rate = 1.05;
      window.speechSynthesis.speak(msg);
    }
  } catch (e) {}
}
