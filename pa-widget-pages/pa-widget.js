(function () {
  'use strict';

  // ── READ CONFIG FROM SCRIPT TAG ──
  const scriptTag = document.currentScript || (function () {
    const scripts = document.querySelectorAll('script[data-name]');
    return scripts[scripts.length - 1];
  })();

  const cfg = {
    name:     scriptTag.getAttribute('data-name')     || 'Our Team',
    tag:      scriptTag.getAttribute('data-tag')      || 'Customer Support',
    hours:    scriptTag.getAttribute('data-hours')    || 'Mon–Fri  9am–5pm',
    color:    scriptTag.getAttribute('data-color')    || '#C0392B',
    greeting: scriptTag.getAttribute('data-greeting') || 'Hi! How can we help you today?',
    system:   scriptTag.getAttribute('data-system')   || 'You are a helpful customer service assistant. Be warm, concise, and helpful.',
    chips:    [
      scriptTag.getAttribute('data-chip1') || 'What services do you offer?',
      scriptTag.getAttribute('data-chip2') || 'How do I contact you?',
      scriptTag.getAttribute('data-chip3') || 'What are your hours?',
      scriptTag.getAttribute('data-chip4') || ''
    ].filter(Boolean)
  };

  // ── INJECT FONTS ──
  if (!document.getElementById('pa-widget-fonts')) {
    const link = document.createElement('link');
    link.id = 'pa-widget-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&display=swap';
    document.head.appendChild(link);
  }

  // ── INJECT STYLES ──
  if (!document.getElementById('pa-widget-styles')) {
    const style = document.createElement('style');
    style.id = 'pa-widget-styles';
    style.textContent = `
      #pa-fab {
        position: fixed; bottom: 24px; right: 24px; z-index: 999998;
        width: 56px; height: 56px; border-radius: 50%;
        background: ${cfg.color};
        border: none; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 6px 24px rgba(0,0,0,0.35);
        transition: transform 0.2s, opacity 0.2s;
      }
      #pa-fab:hover { transform: scale(1.08); }
      #pa-fab svg { transition: transform 0.25s, opacity 0.2s; }
      #pa-fab.open .pa-fab-chat { transform: scale(0) rotate(45deg); opacity: 0; position: absolute; }
      #pa-fab.open .pa-fab-close { transform: scale(1) rotate(0deg); opacity: 1; }
      #pa-fab .pa-fab-close { transform: scale(0) rotate(-90deg); opacity: 0; position: absolute; }

      #pa-panel {
        position: fixed; bottom: 92px; right: 24px; z-index: 999999;
        width: 360px; height: 540px;
        border-radius: 16px; overflow: hidden;
        display: flex; flex-direction: column;
        background: #111;
        box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        font-family: 'DM Sans', sans-serif;
        transform: scale(0.92) translateY(16px);
        transform-origin: bottom right;
        opacity: 0;
        pointer-events: none;
        transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), opacity 0.2s;
      }
      #pa-panel.open {
        transform: scale(1) translateY(0);
        opacity: 1;
        pointer-events: all;
      }

      #pa-head {
        padding: 13px 16px 11px;
        background: #1a1a1a;
        border-bottom: 1px solid rgba(255,255,255,0.07);
        display: flex; align-items: center; gap: 11px;
        flex-shrink: 0;
      }
      #pa-head-logo {
        width: 36px; height: 36px; border-radius: 8px;
        background: ${cfg.color};
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0;
      }
      #pa-head-info { flex: 1; }
      #pa-head-name {
        font-size: 15px; font-weight: 500;
        color: #F2EFE9; line-height: 1.2;
      }
      #pa-head-tag {
        font-size: 10px; color: rgba(255,255,255,0.4);
        margin-top: 1px; text-transform: uppercase; letter-spacing: 0.4px;
      }
      #pa-head-right { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
      #pa-online {
        display: flex; align-items: center; gap: 5px;
        font-size: 11px; color: #5aad72;
      }
      #pa-online-dot {
        width: 7px; height: 7px; border-radius: 50%;
        background: #5aad72;
        animation: pa-pulse 2s infinite;
      }
      #pa-hours { font-size: 10px; color: rgba(255,255,255,0.28); }

      @keyframes pa-pulse { 0%,100%{opacity:1} 50%{opacity:0.35} }

      #pa-msgs {
        flex: 1; overflow-y: auto; padding: 14px 14px;
        display: flex; flex-direction: column; gap: 11px;
        scrollbar-width: thin; scrollbar-color: #2a2a2a transparent;
      }

      .pa-w-msg { display: flex; flex-direction: column; max-width: 85%; }
      .pa-w-msg.user { align-self: flex-end; align-items: flex-end; }
      .pa-w-msg.assistant { align-self: flex-start; align-items: flex-start; }

      .pa-w-sender {
        font-size: 10px; color: rgba(255,255,255,0.3);
        margin-bottom: 3px; padding: 0 3px;
      }
      .pa-w-bubble {
        padding: 9px 13px; font-size: 13px; line-height: 1.6;
        border-radius: 13px;
      }
      .pa-w-msg.user .pa-w-bubble {
        background: ${cfg.color}; color: #fff;
        border-bottom-right-radius: 3px;
      }
      .pa-w-msg.assistant .pa-w-bubble {
        background: rgba(255,255,255,0.06);
        border: 1px solid rgba(255,255,255,0.08);
        color: #F2EFE9; border-bottom-left-radius: 3px;
      }
      .pa-w-time {
        font-size: 10px; color: rgba(255,255,255,0.22);
        margin-top: 3px; padding: 0 3px;
      }
      .pa-w-divider {
        text-align: center; font-size: 10px;
        color: rgba(255,255,255,0.15);
        letter-spacing: 1px; text-transform: uppercase;
      }

      #pa-chips-row {
        display: flex; gap: 6px; padding: 0 14px 9px;
        flex-wrap: wrap; flex-shrink: 0;
      }
      .pa-w-chip {
        background: transparent; border: 1px solid rgba(255,255,255,0.12);
        color: rgba(255,255,255,0.4); font-size: 11px;
        font-family: 'DM Sans', sans-serif;
        padding: 5px 10px; border-radius: 20px; cursor: pointer;
        transition: all 0.15s; white-space: nowrap;
      }
      .pa-w-chip:hover { color: #F2EFE9; border-color: rgba(255,255,255,0.28); }

      #pa-input-bar {
        display: flex; gap: 8px; padding: 9px 12px 13px;
        border-top: 1px solid rgba(255,255,255,0.06);
        background: #1a1a1a; flex-shrink: 0;
      }
      #pa-text-input {
        flex: 1; background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.1); border-radius: 22px;
        color: #F2EFE9; font-family: 'DM Sans', sans-serif;
        font-size: 13px; padding: 8px 15px;
        outline: none; resize: none; height: 38px; line-height: 1.4;
        transition: border-color 0.15s;
      }
      #pa-text-input::placeholder { color: rgba(255,255,255,0.2); }
      #pa-text-input:focus { border-color: ${cfg.color}; }
      #pa-submit {
        width: 38px; height: 38px; border-radius: 50%;
        background: ${cfg.color}; border: none; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0; transition: opacity 0.15s, transform 0.1s;
      }
      #pa-submit:hover { opacity: 0.85; }
      #pa-submit:active { transform: scale(0.9); }
      #pa-submit:disabled { opacity: 0.3; cursor: not-allowed; }

      .pa-typing-ind { display: flex; gap: 4px; align-items: center; padding: 2px 1px; }
      .pa-td { width: 5px; height: 5px; border-radius: 50%; background: rgba(255,255,255,0.3); animation: pa-bounce 1.2s infinite; }
      .pa-td:nth-child(2){animation-delay:.2s} .pa-td:nth-child(3){animation-delay:.4s}
      @keyframes pa-bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-4px)}}

      #pa-powered {
        text-align: center; font-size: 10px;
        color: rgba(255,255,255,0.18); padding: 0 0 8px;
        letter-spacing: 0.3px; flex-shrink: 0;
      }

      @media (max-width: 420px) {
        #pa-panel { width: calc(100vw - 16px); right: 8px; bottom: 80px; }
        #pa-fab { right: 16px; bottom: 16px; }
      }
    `;
    document.head.appendChild(style);
  }

  // ── BUILD DOM ──
  // FAB button
  const fab = document.createElement('button');
  fab.id = 'pa-fab';
  fab.setAttribute('aria-label', 'Open chat');
  fab.innerHTML = `
    <svg class="pa-fab-chat" width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M20 2H4a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2z" fill="white"/>
      <circle cx="8" cy="12" r="1.3" fill="${cfg.color}"/>
      <circle cx="12" cy="12" r="1.3" fill="${cfg.color}"/>
      <circle cx="16" cy="12" r="1.3" fill="${cfg.color}"/>
    </svg>
    <svg class="pa-fab-close" width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M4 4l12 12M16 4L4 16" stroke="white" stroke-width="2" stroke-linecap="round"/>
    </svg>`;

  // Panel
  const panel = document.createElement('div');
  panel.id = 'pa-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', `${cfg.name} chat`);
  panel.innerHTML = `
    <div id="pa-head">
      <div id="pa-head-logo">
        <svg width="20" height="20" viewBox="0 0 22 22" fill="none">
          <path d="M3 8.5L6 4h10l3 4.5" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round"/>
          <rect x="2" y="8" width="18" height="8" rx="2.5" fill="white" opacity="0.9"/>
          <circle cx="6" cy="16.5" r="2.2" fill="${cfg.color}"/>
          <circle cx="16" cy="16.5" r="2.2" fill="${cfg.color}"/>
        </svg>
      </div>
      <div id="pa-head-info">
        <div id="pa-head-name">${esc(cfg.name)}</div>
        <div id="pa-head-tag">${esc(cfg.tag)}</div>
      </div>
      <div id="pa-head-right">
        <div id="pa-online"><div id="pa-online-dot"></div>Live</div>
        <div id="pa-hours">${esc(cfg.hours)}</div>
      </div>
    </div>
    <div id="pa-msgs">
      <div class="pa-w-divider">Today</div>
    </div>
    <div id="pa-chips-row"></div>
    <div id="pa-input-bar">
      <textarea id="pa-text-input" placeholder="Ask us anything..." rows="1"></textarea>
      <button id="pa-submit" aria-label="Send">
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <path d="M2 8h12M10 4l4 4-4 4" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>
    <div id="pa-powered">Powered by AI</div>`;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  // ── RENDER GREETING ──
  addMsg('assistant', cfg.greeting);

  // ── RENDER CHIPS ──
  const chipsRow = document.getElementById('pa-chips-row');
  cfg.chips.forEach(text => {
    const btn = document.createElement('button');
    btn.className = 'pa-w-chip';
    btn.textContent = text;
    btn.onclick = () => send(text);
    chipsRow.appendChild(btn);
  });

  // ── TOGGLE ──
  let isOpen = false;
  fab.addEventListener('click', () => {
    isOpen = !isOpen;
    fab.classList.toggle('open', isOpen);
    panel.classList.toggle('open', isOpen);
    fab.setAttribute('aria-label', isOpen ? 'Close chat' : 'Open chat');
    if (isOpen) document.getElementById('pa-text-input').focus();
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (isOpen && !panel.contains(e.target) && !fab.contains(e.target)) {
      isOpen = false;
      fab.classList.remove('open');
      panel.classList.remove('open');
    }
  });

  // ── CHAT LOGIC ──
  const history = [];

  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function renderText(text) {
    return esc(text)
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  function nowStr() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function addMsg(role, text, isTyping) {
    const msgs = document.getElementById('pa-msgs');
    const wrap = document.createElement('div');
    wrap.className = `pa-w-msg ${role}`;
    if (isTyping) {
      wrap.id = 'pa-typing-msg';
      wrap.innerHTML = `<div class="pa-w-sender">Assistant</div><div class="pa-w-bubble"><div class="pa-typing-ind"><div class="pa-td"></div><div class="pa-td"></div><div class="pa-td"></div></div></div>`;
    } else {
      const sender = role === 'user' ? 'You' : 'Assistant';
      wrap.innerHTML = `<div class="pa-w-sender">${sender}</div><div class="pa-w-bubble">${renderText(text)}</div><span class="pa-w-time">${nowStr()}</span>`;
    }
    msgs.appendChild(wrap);
    msgs.scrollTop = msgs.scrollHeight;
    return wrap;
  }

  async function send(overrideText) {
    const input = document.getElementById('pa-text-input');
    const submitBtn = document.getElementById('pa-submit');
    const msg = overrideText || input.value.trim();
    if (!msg) return;

    chipsRow.style.display = 'none';
    addMsg('user', msg);
    history.push({ role: 'user', content: msg });
    if (!overrideText) input.value = '';
    submitBtn.disabled = true;

    const typing = addMsg('assistant', '', true);

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: cfg.system,
          messages: history
        })
      });
      const data = await res.json();
      const reply = (data.content || []).map(b => b.type === 'text' ? b.text : '').join('');
      typing.remove();
      addMsg('assistant', reply || 'Sorry, something went wrong. Please reach out directly!');
      history.push({ role: 'assistant', content: reply });
    } catch (e) {
      typing.remove();
      addMsg('assistant', 'Connection issue — please try again or contact us directly.');
    }

    submitBtn.disabled = false;
    if (!overrideText) input.focus();
  }

  document.getElementById('pa-submit').addEventListener('click', () => send());
  document.getElementById('pa-text-input').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });

})();
