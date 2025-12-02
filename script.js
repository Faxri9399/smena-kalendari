 // === Service Worker Registratsiya ===
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('service-worker.js')
                .then(() => console.log("SW ishga tushdi"))
                .catch(err => console.log("SW xatosi:", err));
            });
        }

        // === Kalendar Logikasi ===
        let currentMonth = new Date();
        let myShift = parseInt(localStorage.getItem("myShift") || "1");

        const monthNames = [
            'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
            'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'
        ];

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

            const diff = checkDate - startDate;
            const diffHalfDays = Math.floor(diff / (12 * 60 * 60 * 1000));

            const index = ((diffHalfDays % shiftCycle.length) + shiftCycle.length) % shiftCycle.length;
            return shiftCycle[index];
        }

        function selectShift(shift) {
            myShift = shift;
            localStorage.setItem("myShift", shift);

            document.querySelectorAll(".shift-btn").forEach((btn, index) => {
                btn.classList.toggle("active", index + 1 === shift);
            });

            renderCalendar();
        }

        function renderCalendar() {
            const year = currentMonth.getFullYear();
            const month = currentMonth.getMonth();
            const firstDay = new Date(year, month, 1);
            const lastDay = new Date(year, month + 1, 0);
            const daysInMonth = lastDay.getDate();

            document.getElementById("monthYear").textContent =
                `${monthNames[month]} ${year}`;

            const calendar = document.getElementById("calendarDays");
            calendar.innerHTML = "";

            for (let i = 0; i < firstDay.getDay(); i++) {
                calendar.innerHTML += "<div></div>";
            }

            for (let day = 1; day <= daysInMonth; day++) {
                const date = new Date(year, month, day);
                const dayShift = getShiftInfo(date, "day");
                const nightShift = getShiftInfo(date, "night");

                calendar.innerHTML += `
                    <div class="day">
                        <div class="day-number">${day}</div>
                        <div class="shifts">
                            <div class="shift-cell shift-day ${dayShift.shift === myShift ? "my-shift" : ""}">
                                ${dayShift.shift}
                            </div>
                            <div class="shift-cell shift-night ${nightShift.shift === myShift ? "my-shift" : ""}">
                                ${nightShift.shift}
                            </div>
                        </div>
                    </div>
                `;
            }
        }

        function prevMonth() {
            currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1);
            renderCalendar();
        }

        function nextMonth() {
            currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1);
            renderCalendar();
        }

        renderCalendar();
        selectShift(myShift);