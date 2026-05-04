const VALIDATORS = {
    name: {
        validate: (v) => v.trim().length >= 2 && /^[a-zA-Zа-яА-ЯёЁ\s]+$/.test(v.trim()),
        message:  (v) => {
            if (!v.trim())           return 'Введите имя';
            if (v.trim().length < 2) return 'Минимум 2 символа';
            return 'Только буквы';
        },
    },
    email: {
        validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
        message:  (v) => !v.trim() ? 'Введите email' : 'Неверный формат: example@mail.com',
    },
    phone: {
        validate: (v) => /^(\+7|8)[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/.test(v.trim()),
        message:  (v) => !v.trim() ? 'Введите телефон' : 'Формат: +7 (999) 999-99-99',
    },
    password: {
        validate: (v) => v.length >= 8 && /[A-Za-zа-яА-ЯёЁ]/.test(v) && /[0-9]/.test(v),
        message:  (v) => {
            if (!v)          return 'Введите пароль';
            if (v.length < 8) return 'Минимум 8 символов';
            return 'Нужны буквы и цифры';
        },
    },
    confirm: {
        validate: (v) => v.length > 0 && v === document.getElementById('password').value,
        message:  (v) => !v ? 'Повторите пароль' : 'Пароли не совпадают',
    },
};

const STATUS_ICONS = { valid: '✓', invalid: '✗' };

function getPasswordStrength(password) {
    if (!password) return null;
    let score = 0;
    if (password.length >= 8)              score++;
    if (password.length >= 12)             score++;
    if (/[A-ZА-ЯЁ]/.test(password))       score++;
    if (/[0-9]/.test(password))            score++;
    if (/[^A-Za-zа-яА-ЯёЁ0-9]/.test(password)) score++;

    if (score <= 2) return { width: '33%',  color: '#f87171', label: 'Слабый',   labelColor: '#f87171' };
    if (score <= 3) return { width: '66%',  color: '#fbbf24', label: 'Средний',  labelColor: '#fbbf24' };
    return           { width: '100%', color: '#34d399', label: 'Надёжный', labelColor: '#34d399' };
}

function setFieldState(fieldId, state, message = '') {
    const field      = document.getElementById(`field-${fieldId}`);
    const statusIcon = field.querySelector('.status-icon');
    const errorMsg   = field.querySelector('.error-msg');

    field.classList.remove('valid', 'invalid');

    if (state === 'valid') {
        field.classList.add('valid');
        if (statusIcon) statusIcon.textContent = STATUS_ICONS.valid;
        if (errorMsg)   errorMsg.textContent   = '';
    } else if (state === 'invalid') {
        field.classList.add('invalid');
        if (statusIcon) statusIcon.textContent = STATUS_ICONS.invalid;
        if (errorMsg)   errorMsg.textContent   = message;
    } else {
        if (statusIcon) statusIcon.textContent = '';
        if (errorMsg)   errorMsg.textContent   = '';
    }
}

function validateField(id) {
    const input    = document.getElementById(id);
    const value    = input.value;
    const validator = VALIDATORS[id];
    if (!validator) return true;

    if (!value && id !== 'confirm') {
        setFieldState(id, 'default');
        return false;
    }

    const isValid = validator.validate(value);
    setFieldState(id, isValid ? 'valid' : 'invalid', validator.message(value));
    return isValid;
}

function updatePasswordStrength(value) {
    const fill  = document.getElementById('strength-fill');
    const label = document.getElementById('strength-label');
    const result = getPasswordStrength(value);

    if (!result) {
        fill.style.width      = '0%';
        label.textContent     = '';
        return;
    }

    fill.style.width      = result.width;
    fill.style.background = result.color;
    label.textContent     = result.label;
    label.style.color     = result.labelColor;
}

// Real-time validation on input
['name', 'email', 'phone', 'password', 'confirm'].forEach(id => {
    const input = document.getElementById(id);

    input.addEventListener('input', () => {
        if (id === 'password') updatePasswordStrength(input.value);
        // Re-validate confirm when password changes
        if (id === 'password' && document.getElementById('confirm').value) {
            validateField('confirm');
        }
        // Only show valid state while typing, show errors on blur
        const validator = VALIDATORS[id];
        if (validator && validator.validate(input.value)) {
            setFieldState(id, 'valid');
        } else {
            // Remove error while typing, only show green
            const field = document.getElementById(`field-${id}`);
            field.classList.remove('valid', 'invalid');
            const statusIcon = field.querySelector('.status-icon');
            if (statusIcon) statusIcon.textContent = '';
        }
    });

    input.addEventListener('blur', () => {
        if (input.value) validateField(id);
    });
});

// Toggle password visibility
document.getElementById('toggle-password').addEventListener('click', () => {
    const input  = document.getElementById('password');
    const btn    = document.getElementById('toggle-password');
    const isText = input.type === 'text';
    input.type   = isText ? 'password' : 'text';
    btn.textContent = isText ? '👁' : '🙈';
});

// Form submit
document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const fields  = ['name', 'email', 'phone', 'password', 'confirm'];
    const results = fields.map(id => validateField(id));
    const allValid = results.every(Boolean);

    if (!allValid) {
        // Focus first invalid field
        const firstInvalid = fields.find((id, i) => !results[i]);
        if (firstInvalid) document.getElementById(firstInvalid).focus();
        return;
    }

    // Simulate submit
    const btn = document.getElementById('submit-btn');
    btn.classList.add('loading');
    btn.disabled = true;

    setTimeout(() => {
        document.getElementById('form-card').style.display   = 'none';
        document.getElementById('success-card').classList.add('visible');
    }, 1200);
});

// Reset
document.getElementById('reset-btn').addEventListener('click', () => {
    document.getElementById('success-card').classList.remove('visible');
    document.getElementById('form-card').style.display = 'block';

    document.getElementById('register-form').reset();
    ['name', 'email', 'phone', 'password', 'confirm'].forEach(id => setFieldState(id, 'default'));

    document.getElementById('strength-fill').style.width = '0%';
    document.getElementById('strength-label').textContent = '';

    const btn = document.getElementById('submit-btn');
    btn.classList.remove('loading');
    btn.disabled = false;
});