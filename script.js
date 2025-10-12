// script.js

// 睡眠周期数 (90分钟为一个周期)
const SLEEP_CYCLE_MINUTES = 90; 

/**
 * 格式化时间对象为 HH:MM 字符串
 * @param {Date} date - 时间对象
 * @returns {string} 格式化后的时间字符串
 */
function formatTime(date) {
    let hours = date.getHours();
    let minutes = date.getMinutes();
    let ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0点显示12
    minutes = minutes < 10 ? '0' + minutes : minutes;
    return `${hours}:${minutes} ${ampm}`;
}

/**
 * 格式化总分钟数为 H小时 M分钟
 * @param {number} totalMinutes - 总分钟数
 * @returns {string} 格式化后的时长字符串
 */
function formatDuration(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}小时 ${minutes}分钟`;
}

/**
 * 渲染结果列表
 * @param {string} containerId - 结果列表的UL ID
 * @param {Date[]} times - 建议的时间列表
 * @param {number} startCycles - 开始的周期数 (用于显示)
 * @param {boolean} isWakeUpCalculation - 是否是计算起床时间
 */
function renderResults(containerId, times, startCycles, isWakeUpCalculation) {
    const ul = document.getElementById(containerId);
    ul.innerHTML = ''; // 清空原有结果

    const container = ul.parentElement;
    container.style.display = 'block'; // 显示结果容器

    times.forEach((time, index) => {
        const li = document.createElement('li');
        const cycles = startCycles + index;
        const totalMinutes = cycles * SLEEP_CYCLE_MINUTES;
        const duration = formatDuration(totalMinutes);
        const formattedTime = formatTime(time);

        // 构建显示内容
        let resultText = '';
        if (isWakeUpCalculation) {
            // 计算起床时间的结果
            resultText = `在 ${formattedTime} 醒来`;
        } else {
            // 计算入睡时间的结果
            resultText = `在 ${formattedTime} 入睡`;
        }

        // 增加周期和时长信息
        li.innerHTML = `
            <span>${resultText}</span>
            <span class="duration-info">
                ${cycles} 周期 (${duration})
            </span>
        `;
        ul.appendChild(li);
    });
}

/**
 * 计算最佳入睡时间
 */
function calculateBedTime() {
    const wakeUpTimeInput = document.getElementById('wakeUpTime').value;
    if (!wakeUpTimeInput) return;

    // 获取当前日期并设置期望醒来的时间
    const now = new Date();
    const [hours, minutes] = wakeUpTimeInput.split(':').map(Number);
    const wakeUpDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);

    // 如果醒来时间在过去，则假设为明天
    if (wakeUpDate.getTime() < now.getTime()) {
        wakeUpDate.setDate(wakeUpDate.getDate() + 1);
    }

    const suggestedBedTimes = [];
    // 计算从 6 个周期到 1 个周期的入睡时间 (通常建议 5 或 6 个周期)
    // 周期数: 6, 5, 4, 3, 2, 1
    for (let cycles = 6; cycles >= 1; cycles--) {
        const totalMinutesToSubtract = cycles * SLEEP_CYCLE_MINUTES;
        const bedTimeDate = new Date(wakeUpDate.getTime() - totalMinutesToSubtract * 60000); // 转换为毫秒
        suggestedBedTimes.push(bedTimeDate);
    }

    // 筛选出今天或昨天/明天的合理时间 (最多显示 6 个周期)
    renderResults('bedTimeResults', suggestedBedTimes.slice(0, 6), 6, false);
}

/**
 * 计算最佳起床时间
 */
function calculateWakeUpTime() {
    const bedTimeInput = document.getElementById('bedTime').value;
    if (!bedTimeInput) return;

    // 获取当前日期并设置期望入睡的时间
    const now = new Date();
    const [hours, minutes] = bedTimeInput.split(':').map(Number);
    let bedTimeDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);

    // 如果入睡时间在过去，但没超过几个小时 (比如晚上 10 点，现在是早上 8 点)，假设是今天
    // 为了简单起见，我们假设入睡时间是今天晚上或明天凌晨
    if (bedTimeDate.getTime() < now.getTime() - 2 * 60 * 60000) { // 超过 2 小时过去
        bedTimeDate.setDate(bedTimeDate.getDate() + 1);
    }

    const suggestedWakeUpTimes = [];
    // 计算从 4 个周期到 7 个周期的起床时间
    // 周期数: 4, 5, 6, 7 (常见的合理睡眠范围)
    for (let cycles = 4; cycles <= 7; cycles++) {
        const totalMinutesToAdd = cycles * SLEEP_CYCLE_MINUTES;
        const wakeUpTimeDate = new Date(bedTimeDate.getTime() + totalMinutesToAdd * 60000); // 转换为毫秒
        suggestedWakeUpTimes.push(wakeUpTimeDate);
    }

    renderResults('wakeUpResults', suggestedWakeUpTimes, 4, true);
}


// --- 用户分享功能 ---

/**
 * 显示分享链接输入框
 */
function showShareOptions() {
    const shareOptions = document.getElementById('shareOptions');
    const shareLinkInput = document.getElementById('shareLink');

    // 如果分享链接是隐藏的，则显示它并设置链接
    if (shareOptions.style.display === 'none' || shareOptions.style.display === '') {
        // 设置当前页面的完整 URL
        shareLinkInput.value = window.location.href; 
        shareOptions.style.display = 'block';
    } else {
        // 如果是显示的，则隐藏它
        shareOptions.style.display = 'none';
    }
}

/**
 * 复制分享链接到剪贴板
 */
function copyShareLink() {
    const shareLinkInput = document.getElementById('shareLink');
    
    // 选择输入框内容
    shareLinkInput.select();
    shareLinkInput.setSelectionRange(0, 99999); // 适配移动端

    let success = false;
    try {
        // 尝试使用现代的 Clipboard API
        navigator.clipboard.writeText(shareLinkInput.value)
            .then(() => {
                alert('链接已成功复制到剪贴板！');
            })
            .catch(err => {
                // 如果 Clipboard API 失败，使用 document.execCommand (兼容旧浏览器)
                document.execCommand('copy');
                alert('链接已成功复制到剪贴板！');
            });
        success = true;
    } catch (err) {
        // Fallback for older browsers
        document.execCommand('copy');
        alert('链接已成功复制到剪贴板！');
        success = true;
    }
    
    // 复制后自动选择输入框，方便用户看到效果
    shareLinkInput.focus();
}


// 首次加载时隐藏结果区域
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('bedTimeResultsContainer').style.display = 'none';
    document.getElementById('wakeUpResultsContainer').style.display = 'none';
    document.getElementById('shareOptions').style.display = 'none';

    // 确保分享链接在移动端可以被复制
    const shareLinkInput = document.getElementById('shareLink');
    if (shareLinkInput) {
        shareLinkInput.addEventListener('click', function() {
            this.select();
        });
    }
});
