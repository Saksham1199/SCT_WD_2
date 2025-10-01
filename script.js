class Stopwatch {
    constructor() {
        this.startTime = 0;
        this.elapsedTime = 0;
        this.isRunning = false;
        this.intervalId = null;
        this.laps = [];
        this.lapCount = 0;

        this.timeDisplay = document.getElementById('timeDisplay');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.lapBtn = document.getElementById('lapBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.lapList = document.getElementById('lapList');
        this.statusIndicator = document.getElementById('statusIndicator');

        this.bindEvents();
        this.updateDisplay();
        this.updateButtons();
    }

    bindEvents() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.lapBtn.addEventListener('click', () => this.recordLap());
        this.resetBtn.addEventListener('click', () => this.reset());

        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.isRunning) {
                    this.pause();
                } else {
                    this.start();
                }
            } else if (e.code === 'KeyL' && this.isRunning) {
                this.recordLap();
            } else if (e.code === 'KeyR') {
                this.reset();
            }
        });
    }

    start() {
        if (!this.isRunning) {
            this.startTime = Date.now() - this.elapsedTime;
            this.isRunning = true;
            this.intervalId = setInterval(() => this.updateTime(), 10);
            this.updateButtons();
            this.updateStatus();
            this.timeDisplay.classList.add('running');
        }
    }

    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            clearInterval(this.intervalId);
            this.intervalId = null;
            this.updateButtons();
            this.updateStatus();
            this.timeDisplay.classList.remove('running');
        }
    }

    reset() {
        this.isRunning = false;
        this.elapsedTime = 0;
        this.startTime = 0;
        this.laps = [];
        this.lapCount = 0;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.updateDisplay();
        this.updateButtons();
        this.updateStatus();
        this.updateLapDisplay();
        this.timeDisplay.classList.remove('running');
    }

    updateTime() {
        this.elapsedTime = Date.now() - this.startTime;
        this.updateDisplay();
    }

    updateDisplay() {
        const time = this.formatTime(this.elapsedTime);
        this.timeDisplay.innerHTML = `${time.main}<span class="milliseconds">.${time.ms}</span>`;
    }

    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const ms = Math.floor((milliseconds % 1000) / 10);

        return {
            main: `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:${Math.floor(seconds).toString().padStart(2, '0')}`.replace(/:\d{2}$/, `:${seconds.toString().padStart(2, '0')}`),
            ms: ms.toString().padStart(2, '0')
        };
    }

    formatTimeString(milliseconds) {
        const totalMs = Math.floor(milliseconds);
        const minutes = Math.floor(totalMs / 60000);
        const seconds = Math.floor((totalMs % 60000) / 1000);
        const ms = Math.floor((totalMs % 1000) / 10);

        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
    }

    recordLap() {
        if (this.isRunning) {
            this.lapCount++;
            const lapTime = this.elapsedTime;
            const previousLapTime = this.laps.length > 0 ? this.laps[this.laps.length - 1].total : 0;
            const splitTime = lapTime - previousLapTime;
            this.laps.push({
                number: this.lapCount,
                total: lapTime,
                split: splitTime,
                timestamp: new Date().toLocaleTimeString()
            });
            this.updateLapDisplay();
            this.lapBtn.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.lapBtn.style.transform = '';
            }, 150);
        }
    }

    updateLapDisplay() {
        if (this.laps.length === 0) {
            this.lapList.innerHTML = `
                <div class="empty-state">
                    Start the stopwatch and record your first lap! 🚀
                </div>
            `;
            return;
        }

        const splitTimes = this.laps.map(lap => lap.split);
        const minTime = Math.min(...splitTimes);
        const maxTime = Math.max(...splitTimes);

        const lapsHTML = this.laps.map(lap => {
            const isFirst = lap.number === 1;
            const isBest = lap.split === minTime && this.laps.length > 1;
            const isWorst = lap.split === maxTime && this.laps.length > 1;

            let lapClass = '';
            if (isBest) lapClass = 'best-lap';
            else if (isWorst) lapClass = 'worst-lap';

            let difference = '';
            if (!isFirst) {
                const prevLap = this.laps[lap.number - 2];
                const diff = lap.split - prevLap.split;
                const sign = diff > 0 ? '+' : '';
                const diffClass = diff > 0 ? 'positive' : 'negative';
                difference = `<span class="lap-difference ${diffClass}">${sign}${this.formatTimeString(Math.abs(diff))}</span>`;
            }

            return `
                <div class="lap-item ${lapClass}">
                    <span class="lap-number">Lap ${lap.number}</span>
                    <span class="lap-time">${this.formatTimeString(lap.split)}</span>
                    ${difference}
                </div>
            `;
        }).reverse().join('');

        this.lapList.innerHTML = lapsHTML;
        this.lapList.scrollTop = 0;
    }

    updateButtons() {
        if (this.isRunning) {
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;
            this.lapBtn.disabled = false;
            this.startBtn.innerHTML = '▶️ Start';
        } else if (this.elapsedTime > 0) {
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            this.lapBtn.disabled = true;
            this.startBtn.innerHTML = '▶️ Resume';
        } else {
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            this.lapBtn.disabled = true;
            this.startBtn.innerHTML = '▶️ Start';
        }
    }

    updateStatus() {
        const indicator = this.statusIndicator;
        indicator.classList.remove('running', 'paused');
        if (this.isRunning) {
            indicator.classList.add('running');
        } else if (this.elapsedTime > 0) {
            indicator.classList.add('paused');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Stopwatch();
});
