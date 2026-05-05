document.addEventListener('DOMContentLoaded', function() {
    const loginScreen = document.getElementById('login-screen');
    const app = document.getElementById('app');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginButton = document.getElementById('login-button');
    const loginError = document.getElementById('login-error');
    const logoutButton = document.getElementById('logout-button');
    const calendar = document.getElementById('calendar');
    const modal = document.getElementById('modal');
    const modalDate = document.getElementById('modal-date');
    const eventText = document.getElementById('event-text');
    const saveEvent = document.getElementById('save-event');
    const closeModal = document.querySelector('.close');
    let currentDate = new Date();
    let currentDateKey = '';

    const VALID_USERNAME = 'Michelan';
    const VALID_PASSWORD = 'Agudos2707';
    const SESSION_KEY = 'agendaLoggedIn';

    function parseStoredEvents(value) {
        if (!value) {
            return [];
        }
        try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [String(parsed)];
        } catch {
            return [value];
        }
    }

    function showLogin() {
        loginScreen.style.display = 'flex';
        app.style.display = 'none';
        loginError.textContent = '';
        usernameInput.value = '';
        passwordInput.value = '';
        usernameInput.focus();
    }

    function showApp() {
        loginScreen.style.display = 'none';
        app.style.display = 'block';
        renderCalendar(currentDate);
    }

    function isLoggedIn() {
        return localStorage.getItem(SESSION_KEY) === 'true';
    }

    function setLoggedIn(value) {
        localStorage.setItem(SESSION_KEY, value ? 'true' : 'false');
    }

    function tryLogin() {
        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        if (username === VALID_USERNAME && password === VALID_PASSWORD) {
            setLoggedIn(true);
            showApp();
        } else {
            loginError.textContent = 'Login ou senha incorretos.';
        }
    }

    loginButton.addEventListener('click', tryLogin);
    passwordInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            tryLogin();
        }
    });
    usernameInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            passwordInput.focus();
        }
    });
    logoutButton.addEventListener('click', () => {
        setLoggedIn(false);
        showLogin();
    });

    function renderCalendar(date) {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(firstDay.getDate() - firstDay.getDay());

        const endDate = new Date(lastDay);
        endDate.setDate(lastDay.getDate() + (6 - lastDay.getDay()));

        calendar.innerHTML = `
            <div class="month">
                <button id="prev">&lt;</button>
                <h2>${date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2>
                <button id="next">&gt;</button>
            </div>
            <div class="days">
                <div class="day-header">Dom</div>
                <div class="day-header">Seg</div>
                <div class="day-header">Ter</div>
                <div class="day-header">Qua</div>
                <div class="day-header">Qui</div>
                <div class="day-header">Sex</div>
                <div class="day-header">Sáb</div>
            </div>
        `;

        const daysContainer = document.createElement('div');
        daysContainer.className = 'days';

        let day = new Date(startDate);
        while (day <= endDate) {
            const dayDiv = document.createElement('div');
            dayDiv.className = 'day';
            if (day.getMonth() !== month) {
                dayDiv.classList.add('other-month');
            }
            if (day.toDateString() === new Date().toDateString()) {
                dayDiv.classList.add('today');
            }
            dayDiv.innerHTML = `<div class="day-number">${day.getDate()}</div>`;
            const dateKey = day.toISOString().split('T')[0];
            const events = parseStoredEvents(localStorage.getItem(dateKey));
            if (events.length > 0) {
                dayDiv.innerHTML += `<div class="event">${events.join('<br>')}</div>`;
            }
            dayDiv.addEventListener('click', () => openModal(dateKey, dayDiv));
            daysContainer.appendChild(dayDiv);
            day.setDate(day.getDate() + 1);
        }

        calendar.appendChild(daysContainer);

        document.getElementById('prev').addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() - 1);
            renderCalendar(currentDate);
        });
        document.getElementById('next').addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() + 1);
            renderCalendar(currentDate);
        });
    }

    function openModal(dateKey) {
        currentDateKey = dateKey;
        const events = parseStoredEvents(localStorage.getItem(dateKey));
        eventText.value = events.join('\n');
        modalDate.textContent = new Date(dateKey).toLocaleDateString('pt-BR');
        modal.style.display = 'block';
    }

    function closeModalFunc() {
        modal.style.display = 'none';
    }

    saveEvent.addEventListener('click', () => {
        const text = eventText.value.trim();
        const events = text ? text.split('\n').map(e => e.trim()).filter(e => e) : [];
        localStorage.setItem(currentDateKey, JSON.stringify(events));
        renderCalendar(currentDate);
        closeModalFunc();
    });

    closeModal.addEventListener('click', closeModalFunc);

    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            closeModalFunc();
        }
    });

    if (isLoggedIn()) {
        showApp();
    } else {
        showLogin();
    }
});