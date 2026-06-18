/* B.I.O. Archive — Main JS */

// ============ VIRUS PARTICLE CANVAS ============
(function() {
  const canvas = document.getElementById('virusCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [], viruses = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Virus mini-biohazard objects
  class Virus {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.r  = 6 + Math.random() * 12;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.rot    = Math.random() * Math.PI * 2;
      this.rotSpd = (Math.random() - 0.5) * 0.005;
      this.alpha  = 0.06 + Math.random() * 0.18;
      this.color  = Math.random() > 0.7 ? '#cc0000' : '#006600';
    }
    update() {
      this.x   += this.vx;
      this.y   += this.vy;
      this.rot += this.rotSpd;
      if (this.x < -50 || this.x > W + 50 || this.y < -50 || this.y > H + 50) this.reset();
    }
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.globalAlpha = this.alpha;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 0.8;

      // Draw mini biohazard
      const r = this.r;
      const arms = [[0, -r], [r*0.866, r*0.5], [-r*0.866, r*0.5]];
      arms.forEach(([ax, ay]) => {
        ctx.beginPath();
        ctx.arc(ax, ay, r * 0.55, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }
  }

  // Floating particles (dots)
  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x     = Math.random() * W;
      this.y     = Math.random() * H;
      this.size  = 0.5 + Math.random() * 1.5;
      this.vx    = (Math.random() - 0.5) * 0.4;
      this.vy    = (Math.random() - 0.5) * 0.4;
      this.alpha = 0.05 + Math.random() * 0.2;
      this.color = Math.random() > 0.5 ? '#cc0000' : '#003300';
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle   = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Init
  for (let i = 0; i < 22; i++) viruses.push(new Virus());
  for (let i = 0; i < 60; i++) particles.push(new Particle());

  function loop() {
    ctx.clearRect(0, 0, W, H);
    viruses.forEach(v  => { v.update(); v.draw(); });
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }
  loop();
})();


// ============ SIDEBAR TOGGLE (mobile) ============
(function() {
  const toggle  = document.getElementById('sidebarToggle');
  const sidebar  = document.getElementById('sidebar');
  const overlay  = document.getElementById('sidebarOverlay');
  if (!toggle) return;

  function open()  { sidebar.classList.add('open');    overlay.classList.add('active'); }
  function close() { sidebar.classList.remove('open'); overlay.classList.remove('active'); }

  toggle.addEventListener('click', () => sidebar.classList.contains('open') ? close() : open());
  overlay.addEventListener('click', close);
  document.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', close));
})();


// ============ ACTIVE NAV LINK ============
(function() {
  const path = window.location.pathname;
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    const href = link.getAttribute('href');
    if (href === path || (path === '/' && href === '/') ||
        (path !== '/' && href !== '/' && path.startsWith(href))) {
      link.classList.add('active');
    }
  });
})();


// ============ AI CHAT ============
(function() {
  const messagesEl     = document.getElementById('chatMessages');
  const inputEl        = document.getElementById('chatInput');
  const sendBtn        = document.getElementById('chatSend');
  const typingEl       = document.getElementById('typingIndicator');
  const quickBtns      = document.querySelectorAll('.quick-btn');
  if (!messagesEl) return;

  let chatHistory = [];
  let sending = false;

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function addMessage(text, isUser) {
    const msg = document.createElement('div');
    msg.className = 'msg ' + (isUser ? 'msg-user' : 'msg-ai');

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.textContent = isUser ? 'SEN' : 'AI';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';

    // Format AI responses with line breaks
    if (!isUser) {
      const paragraphs = text.split('\n').filter(p => p.trim());
      paragraphs.forEach(p => {
        const el = document.createElement('p');
        el.textContent = p;
        bubble.appendChild(el);
      });
    } else {
      bubble.textContent = text;
    }

    msg.appendChild(avatar);
    msg.appendChild(bubble);
    messagesEl.appendChild(msg);
    scrollToBottom();
    return msg;
  }

  function showTyping() {
    if (typingEl) typingEl.style.display = 'flex';
    scrollToBottom();
  }
  function hideTyping() {
    if (typingEl) typingEl.style.display = 'none';
  }

  async function sendMessage(text) {
    if (sending || !text.trim()) return;
    sending = true;
    sendBtn.disabled = true;

    const userText = text.trim();
    addMessage(userText, true);
    inputEl.value = '';
    showTyping();

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, history: chatHistory })
      });

      const data = await res.json();
      hideTyping();

      if (data.error) {
        addMessage('Xatolik yuz berdi: ' + data.error, false);
      } else {
        addMessage(data.reply, false);
        chatHistory = data.history;
        // Keep history manageable (last 10 exchanges)
        if (chatHistory.length > 20) chatHistory = chatHistory.slice(-20);
      }
    } catch (err) {
      hideTyping();
      addMessage('Server bilan bog\'lanishda xatolik. Qayta urinib ko\'ring.', false);
    } finally {
      sending = false;
      sendBtn.disabled = false;
      inputEl.focus();
    }
  }

  // Send on button click
  sendBtn && sendBtn.addEventListener('click', () => sendMessage(inputEl.value));

  // Send on Enter
  inputEl && inputEl.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputEl.value);
    }
  });

  // Quick question buttons
  quickBtns.forEach(btn => {
    btn.addEventListener('click', () => sendMessage(btn.dataset.q));
  });
})();


// ============ SCROLL ACTIVE SECTION ============
(function() {
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
  if (!navLinks.length) return;

  const sections = document.querySelectorAll('section[id]');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(l => {
          l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px' });

  sections.forEach(s => io.observe(s));
})();
