// script.js

// 每个睡眠周期持续90分钟
const sleepCycleDuration = 90;

// 计算入睡时间功能
function calculateBedTime() {
    const wakeUpTime = document.getElementById('wakeUpTime').value;

    if (!wakeUpTime) {
        alert("请先输入打算起床的时间！");
        return;
    }

    const [hours, minutes] = wakeUpTime.split(':').map(num => parseInt(num));
    const wakeUpMinutes = hours * 60 + minutes;

    const bedTimeResults = document.getElementById('bedTimeResults');
    bedTimeResults.innerHTML = '';

    // 计算6个、5个、4个睡眠周期的最佳入睡时间
    [6, 5, 4].forEach(cycles => {
        const bedTimeInMinutes = wakeUpMinutes - (sleepCycleDuration * cycles);
        let bedTimeHours = Math.floor(bedTimeInMinutes / 60);
        let bedTimeMinutes = bedTimeInMinutes % 60;

        bedTimeHours = bedTimeHours < 10 ? '0' + bedTimeHours : bedTimeHours;
        bedTimeMinutes = bedTimeMinutes < 10 ? '0' + bedTimeMinutes : bedTimeMinutes;

        const bedTime = `${bedTimeHours}:${bedTimeMinutes}`;
        const li = document.createElement('li');
        li.textContent = `睡眠周期${cycles}：${bedTime}`;
        bedTimeResults.appendChild(li);
    });
}

// 计算起床时间功能
function calculateWakeUpTime() {
    const bedTime = document.getElementById('bedTime').value;

    if (!bedTime) {
        alert("请先输入打算入睡的时间！");
        return;
    }

    const [hours, minutes] = bedTime.split(':').map(num => parseInt(num));
    const bedTimeMinutes = hours * 60 + minutes;

    const wakeUpResults = document.getElementById('wakeUpResults');
    wakeUpResults.innerHTML = '';

    // 计算4个、5个、6个睡眠周期的最佳起床时间
    [4, 5, 6].forEach(cycles => {
        const wakeUpTimeInMinutes = bedTimeMinutes + (sleepCycleDuration * cycles);
        let wakeUpHours = Math.floor(wakeUpTimeInMinutes / 60);
        let wakeUpMinutes = wakeUpTimeInMinutes % 60;

        wakeUpHours = wakeUpHours < 10 ? '0' + wakeUpHours : wakeUpHours;
        wakeUpMinutes = wakeUpMinutes < 10 ? '0' + wakeUpMinutes : wakeUpMinutes;

        const wakeUpTime = `${wakeUpHours}:${wakeUpMinutes}`;
        const li = document.createElement('li');
        li.textContent = `睡眠周期${cycles}：${wakeUpTime}`;
        wakeUpResults.appendChild(li);
    });
}
