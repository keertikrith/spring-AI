const modeButtons = document.querySelectorAll('.mode-btn');
const panels = document.querySelectorAll('.panel');

modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        modeButtons.forEach(b => {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
        });
        panels.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        const target = document.getElementById('panel-' + btn.dataset.mode);
        if (target) target.classList.add('active');
    });
});

function handleEnter(event, formId) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        document.getElementById(formId).requestSubmit();
    }
}

const chatMessages = document.getElementById('chat-messages');

function appendMessage(text, isUser) {
    const msg = document.createElement('div');
    msg.className = 'message ' + (isUser ? 'message-user' : 'message-ai');

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar ' + (isUser ? 'user-avatar' : 'ai-avatar');
    avatar.textContent = isUser ? 'U' : 'G';

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    const p = document.createElement('p');
    p.textContent = text;
    bubble.appendChild(p);

    msg.appendChild(avatar);
    msg.appendChild(bubble);
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function appendTypingIndicator() {
    const msg = document.createElement('div');
    msg.className = 'message message-ai';
    msg.id = 'typing-indicator';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar ai-avatar';
    avatar.textContent = 'G';

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble typing-indicator';
    for (let i = 0; i < 3; i++) {
        const dot = document.createElement('div');
        dot.className = 'typing-dot';
        bubble.appendChild(dot);
    }

    msg.appendChild(avatar);
    msg.appendChild(bubble);
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
}

async function sendChat(event) {
    event.preventDefault();
    const input = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send-btn');
    const message = input.value.trim();
    if (!message) return;

    appendMessage(message, true);
    input.value = '';
    input.style.height = 'auto';
    sendBtn.disabled = true;
    appendTypingIndicator();

    try {
        const params = new URLSearchParams({ message, mode: 'chat' });
        const res = await fetch('/api/chat', { method: 'POST', body: params });
        const data = await res.json();
        removeTypingIndicator();

        if (data.success) {
            appendMessage(data.reply, false);
        } else {
            appendMessage('⚠️ Error: ' + (data.error || 'Something went wrong.'), false);
        }
    } catch (err) {
        removeTypingIndicator();
        appendMessage('⚠️ Network error. Please check your connection.', false);
    } finally {
        sendBtn.disabled = false;
    }
}

async function sendFeature(event, mode) {
    event.preventDefault();
    const input = document.getElementById(mode + '-input');
    const btn = document.getElementById(mode + '-send-btn');
    const resultBox = document.getElementById(mode + '-result');
    const message = input.value.trim();
    if (!message) return;

    const originalHTML = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="loading-spinner"></span> Thinking...';
    resultBox.classList.remove('visible', 'error');
    resultBox.textContent = '';

    try {
        const params = new URLSearchParams({ message, mode });
        const res = await fetch('/api/chat', { method: 'POST', body: params });
        const data = await res.json();

        resultBox.classList.add('visible');
        if (data.success) {
            resultBox.textContent = data.reply;
            resultBox.classList.remove('error');
        } else {
            resultBox.textContent = '⚠️ Error: ' + (data.error || 'Something went wrong.');
            resultBox.classList.add('error');
        }
    } catch (err) {
        resultBox.classList.add('visible', 'error');
        resultBox.textContent = '⚠️ Network error. Please check your connection.';
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalHTML;
    }
}

async function sendTranslate(event) {
    event.preventDefault();
    const textInput = document.getElementById('translate-input');
    const langSelect = document.getElementById('target-language');
    const btn = document.getElementById('translate-send-btn');
    const resultBox = document.getElementById('translate-result');

    const text = textInput.value.trim();
    const targetLanguage = langSelect.value;
    if (!text) return;

    const originalHTML = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="loading-spinner"></span> Translating...';
    resultBox.classList.remove('visible', 'error');
    resultBox.textContent = '';

    try {
        const params = new URLSearchParams({ text, targetLanguage });
        const res = await fetch('/api/translate', { method: 'POST', body: params });
        const data = await res.json();

        resultBox.classList.add('visible');
        if (data.success) {
            resultBox.textContent = data.reply;
            resultBox.classList.remove('error');
        } else {
            resultBox.textContent = '⚠️ Error: ' + (data.error || 'Something went wrong.');
            resultBox.classList.add('error');
        }
    } catch (err) {
        resultBox.classList.add('visible', 'error');
        resultBox.textContent = '⚠️ Network error. Please check your connection.';
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalHTML;
    }
}

const chatInput = document.getElementById('chat-input');
if (chatInput) {
    chatInput.addEventListener('input', function () {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 140) + 'px';
    });
}
