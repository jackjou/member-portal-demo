(function () {
  "use strict";

  let currentCaptcha = "";
  let failedAttempts = 0;
  const MAX_ATTEMPTS = 5;

  function generateCaptchaText() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  function drawCaptcha() {
    const canvas = document.getElementById("captchaCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    currentCaptcha = generateCaptchaText();

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Noise lines
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = `rgba(37, 99, 235, ${0.15 + Math.random() * 0.2})`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    // Characters
    ctx.font = "bold 22px Consolas, monospace";
    ctx.textBaseline = "middle";
    for (let i = 0; i < currentCaptcha.length; i++) {
      ctx.save();
      const x = 14 + i * 22;
      const y = canvas.height / 2 + (Math.random() * 6 - 3);
      ctx.translate(x, y);
      ctx.rotate((Math.random() - 0.5) * 0.3);
      ctx.fillStyle = i % 2 === 0 ? "#0f172a" : "#1d4ed8";
      ctx.fillText(currentCaptcha[i], 0, 0);
      ctx.restore();
    }
  }

  function showAlert(id, type, message) {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = "alert show alert-" + type;
    el.textContent = message;
  }

  function initPasswordToggles() {
    document.querySelectorAll(".toggle-pwd").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const targetId = btn.getAttribute("data-target");
        const input = document.getElementById(targetId);
        if (!input) return;
        const isPwd = input.type === "password";
        input.type = isPwd ? "text" : "password";
        btn.textContent = isPwd ? "隱藏" : "顯示";
      });
    });
  }

  function initCaptcha() {
    const canvas = document.getElementById("captchaCanvas");
    const refreshBtn = document.getElementById("btnRefreshCaptcha");
    if (canvas) {
      drawCaptcha();
      canvas.addEventListener("click", drawCaptcha);
    }
    if (refreshBtn) {
      refreshBtn.addEventListener("click", drawCaptcha);
    }
  }

  function initLoginForm() {
    const form = document.getElementById("loginForm");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (failedAttempts >= MAX_ATTEMPTS) {
        showAlert("formAlert", "danger", "連續登入失敗達 5 次，帳號已暫時鎖定 15 分鐘（Rate Limiting 示範）。");
        return;
      }

      const captchaInput = document.getElementById("txtCaptcha");
      const code = (captchaInput?.value || "").trim().toUpperCase();
      if (code !== currentCaptcha) {
        failedAttempts++;
        drawCaptcha();
        if (captchaInput) captchaInput.value = "";
        showAlert("formAlert", "danger", `驗證碼錯誤（剩餘嘗試次數：${Math.max(0, MAX_ATTEMPTS - failedAttempts)} 次）。`);
        return;
      }

      // Demo simulation: unified response principle
      drawCaptcha();
      if (captchaInput) captchaInput.value = "";
      showAlert("formAlert", "success", "前端驗證通過！正式環境將透過 HTTPS 送交後端進行 PBKDF2 常數時間比對並重設 Session ID。");
    });
  }

  function initRegisterForm() {
    const form = document.getElementById("registerForm");
    if (!form) return;

    const pwdInput = document.getElementById("regPassword");
    const strengthBar = document.getElementById("strengthBar");
    const strengthText = document.getElementById("strengthText");

    if (pwdInput && strengthBar && strengthText) {
      pwdInput.addEventListener("input", function () {
        const val = pwdInput.value;
        let score = 0;
        if (val.length >= 8) score++;
        if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
        if (/\d/.test(val)) score++;
        if (/[^A-Za-z0-9]/.test(val)) score++;

        const widths = ["0%", "25%", "50%", "75%", "100%"];
        const colors = ["#e2e8f0", "#dc2626", "#d97706", "#2563eb", "#059669"];
        const labels = ["尚未輸入", "弱（建議至少 8 碼含大小寫、數字與符號）", "中（建議補齊特殊符號）", "良好", "高強度"];
        strengthBar.style.width = widths[score];
        strengthBar.style.backgroundColor = colors[score];
        strengthText.textContent = "密碼強度：" + labels[score];
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const pwd = document.getElementById("regPassword")?.value || "";
      const confirmPwd = document.getElementById("regConfirmPassword")?.value || "";
      const captchaInput = document.getElementById("txtCaptcha");
      const code = (captchaInput?.value || "").trim().toUpperCase();

      if (pwd !== confirmPwd) {
        showAlert("formAlert", "danger", "兩次輸入的密碼不一致，請重新確認。");
        return;
      }
      if (code !== currentCaptcha) {
        drawCaptcha();
        if (captchaInput) captchaInput.value = "";
        showAlert("formAlert", "danger", "圖形驗證碼錯誤，請重新輸入。");
        return;
      }

      drawCaptcha();
      showAlert("formAlert", "success", "前端驗證通過！正式環境將由 BLL 二次驗證後，產生 128-bit Salt 與 PBKDF2-HMAC-SHA256 雜湊並以參數化查詢寫入資料庫。");
    });
  }

  function initForgotForm() {
    const form = document.getElementById("forgotForm");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const captchaInput = document.getElementById("txtCaptcha");
      const code = (captchaInput?.value || "").trim().toUpperCase();
      if (code !== currentCaptcha) {
        drawCaptcha();
        if (captchaInput) captchaInput.value = "";
        showAlert("formAlert", "danger", "圖形驗證碼錯誤，請重新輸入。");
        return;
      }

      drawCaptcha();
      if (captchaInput) captchaInput.value = "";
      // Anti-enumeration unified response
      showAlert("formAlert", "success", "若該 Email 已完成註冊，系統已透過 SMTP 寄送限時 15 分鐘的一次性密碼重設連結至您的信箱。");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initPasswordToggles();
    initCaptcha();
    initLoginForm();
    initRegisterForm();
    initForgotForm();
  });
})();
