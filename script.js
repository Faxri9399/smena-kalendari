let currentMonth = new Date(2025, 11, 1);
let myShift = 1;
let deferredPrompt;

const monthNames = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 
                  'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];

const shiftCycle = [
    { shift: 3, type: 'day' },
    { shift: 1, type: 'night' },
    { shift: 2, type: 'day' },
    { shift: 3, type: 'night' },
    { shift: 4, type: 'day' },
    { shift: 2, type: 'night' },
    { shift: 1, type: 'day' },
    { shift: 4, type: 'night' }
];

const startDate = new Date(2025, 11, 2, 8, 0);

function getShiftInfo(date, timeOfDay) {
    const checkDate = new Date(date);
    checkDate.setHours(timeOfDay === 'day' ? 8 : 20, 0, 0, 0);
    
    const diffTime = checkDate - startDate;
    const diffHalfDays = Math.floor(diffTime / (12 * 60 * 60 * 1000));
    
    const cycleIndex = ((diffHalfDays % shiftCycle.length) + shiftCycle.length) % shiftCycle.length;
    return shiftCycle[cycleIndex];
}

function selectShift(shift) {
    myShift = shift;
    document.querySelectorAll('.shift-btn').forEach((btn, i) => {
        btn.classList.toggle('active', i + 1 === shift);
    });
    localStorage.setItem('myShift', shift);
    renderCalendar();
}

function renderCalendar() {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    document.getElementById('monthYear').textContent = 
        `${monthNames[month]} ${year}`;
    
    const daysContainer = document.getElementById('calendarDays');
    daysContainer.innerHTML = '';
    
    for (let i = 0; i < startingDayOfWeek; i++) {
        const emptyDiv = document.createElement('div');
        daysContainer.appendChild(emptyDiv);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
        const currentDate = new Date(year, month, day);
        const dayInfo = getShiftInfo(currentDate, 'day');
        const nightInfo = getShiftInfo(currentDate, 'night');
        
        const dayDiv = document.createElement('div');
        dayDiv.className = 'day';
        
        const isDayMyShift = dayInfo.shift === myShift;
        const isNightMyShift = nightInfo.shift === myShift;
        
        dayDiv.innerHTML = `
            <div class="day-number">${day}</div>
            <div class="shifts">
                <div class="shift-cell shift-day ${isDayMyShift ? 'my-shift' : ''}">
                    ${dayInfo.shift}
                </div>
                <div class="shift-cell shift-night ${isNightMyShift ? 'my-shift' : ''}">
                    ${nightInfo.shift}
                </div>
            </div>
        `;
        
        daysContainer.appendChild(dayDiv);
    }
}

function prevMonth() {
    currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
    renderCalendar();
}

function nextMonth() {
    currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
    renderCalendar();
}

// PWA Install
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    document.getElementById('installBanner').classList.add('show');
});

function installApp() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            deferredPrompt = null;
            closeBanner();
        });
    }
}

function closeBanner() {
    document.getElementById('installBanner').classList.remove('show');
}

// Saqlangan smenani yuklash
const savedShift = localStorage.getItem('myShift');
if (savedShift) {
    selectShift(parseInt(savedShift));
}

renderCalendar();