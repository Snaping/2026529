var currentAudio = null;
var currentVisual = null;
var isPlaying = false;
var detailExpanded = false;

var mcGurkMap = {
    'ba-ba': { perceived: 'ba', explanation: '听觉和视觉一致，你听到的就是实际播放的 /ba/ 音。' },
    'ba-ga': { perceived: 'da', explanation: '🎭 经典麦格克效应！听觉输入 /ba/ + 视觉输入 /ga/ → 大脑融合后感知为 /da/。这是因为大脑试图调和不一致的信息，产生了"折中"的感知结果。' },
    'ba-da': { perceived: 'da', explanation: '听觉 /ba/ + 视觉 /da/ → 大脑倾向于相信视觉，感知为 /da/。' },
    'ga-ba': { perceived: 'ba', explanation: '听觉 /ga/ + 视觉 /ba/ → 大脑被视觉主导，感知为 /ba/。' },
    'ga-ga': { perceived: 'ga', explanation: '听觉和视觉一致，你听到的就是实际播放的 /ga/ 音。' },
    'ga-da': { perceived: 'da', explanation: '听觉 /ga/ + 视觉 /da/ → 视觉主导感知，你会听到 /da/。' },
    'da-ba': { perceived: 'ba', explanation: '听觉 /da/ + 视觉 /ba/ → 视觉信息占优势，感知为 /ba/。' },
    'da-ga': { perceived: 'ga', explanation: '听觉 /da/ + 视觉 /ga/ → 视觉主导，感知为 /ga/。' },
    'da-da': { perceived: 'da', explanation: '听觉和视觉一致，你听到的就是实际播放的 /da/ 音。' }
};

function showNotification(msg) {
    var el = document.getElementById('notification');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
    setTimeout(function() {
        el.style.display = 'none';
    }, 3000);
}

function setAudio(audio) {
    currentAudio = audio;
    var btns = document.querySelectorAll('.audio-btn');
    for (var i = 0; i < btns.length; i++) {
        btns[i].classList.remove('active');
    }
    var activeBtn = document.querySelector('.audio-btn[data-audio="' + audio + '"]');
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
}

function setVisual(visual) {
    currentVisual = visual;
    var btns = document.querySelectorAll('.visual-btn');
    for (var i = 0; i < btns.length; i++) {
        btns[i].classList.remove('active');
    }
    var activeBtn = document.querySelector('.visual-btn[data-visual="' + visual + '"]');
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
}

function playMcGurk() {
    if (isPlaying) return;

    if (!currentAudio || !currentVisual) {
        showNotification('⚠️ 请先选择听觉输入和视觉输入！');
        return;
    }

    isPlaying = true;

    var mouth = document.getElementById('mouth');
    var soundWave = document.getElementById('soundWave');
    var perceptionText = document.getElementById('perceptionText');
    var resultCard = document.getElementById('resultCard');

    if (!mouth || !soundWave || !perceptionText || !resultCard) {
        isPlaying = false;
        return;
    }

    mouth.className = 'mouth speaking-' + currentVisual;
    soundWave.classList.add('active');
    perceptionText.textContent = '...';

    var savedAudio = currentAudio;
    var savedVisual = currentVisual;

    setTimeout(function() {
        var key = savedAudio + '-' + savedVisual;
        var result = mcGurkMap[key];

        if (!result) {
            isPlaying = false;
            return;
        }

        mouth.className = 'mouth';
        soundWave.classList.remove('active');

        perceptionText.textContent = '/' + result.perceived + '/';
        perceptionText.classList.add('revealing');

        setTimeout(function() {
            perceptionText.classList.remove('revealing');
        }, 500);

        var audioResultEl = document.getElementById('audioResult');
        var visualResultEl = document.getElementById('visualResult');
        var fusionResultEl = document.getElementById('fusionResult');
        var explanationEl = document.getElementById('explanationText');

        if (audioResultEl) audioResultEl.textContent = '/' + savedAudio + '/';
        if (visualResultEl) visualResultEl.textContent = '/' + savedVisual + '/';
        if (fusionResultEl) fusionResultEl.textContent = '/' + result.perceived + '/';
        if (explanationEl) explanationEl.textContent = result.explanation;

        resultCard.style.display = 'block';

        if (savedAudio !== savedVisual) {
            showConfetti();
        }

        isPlaying = false;
    }, 2000);
}

function resetExperiment() {
    if (isPlaying) return;

    currentAudio = null;
    currentVisual = null;

    var btns = document.querySelectorAll('.audio-btn, .visual-btn');
    for (var i = 0; i < btns.length; i++) {
        btns[i].classList.remove('active');
    }

    var mouth = document.getElementById('mouth');
    var soundWave = document.getElementById('soundWave');
    var perceptionText = document.getElementById('perceptionText');
    var resultCard = document.getElementById('resultCard');

    if (mouth) mouth.className = 'mouth';
    if (soundWave) soundWave.classList.remove('active');
    if (perceptionText) perceptionText.textContent = '?';
    if (resultCard) resultCard.style.display = 'none';
}

function toggleDetail() {
    detailExpanded = !detailExpanded;
    var detailContent = document.getElementById('detailContent');
    var arrow = document.getElementById('arrow');
    var toggleText = document.getElementById('detailToggleText');

    if (!detailContent || !arrow || !toggleText) return;

    if (detailExpanded) {
        detailContent.classList.add('expanded');
        arrow.style.transform = 'rotate(180deg)';
        toggleText.textContent = '📚 收起科学原理';
    } else {
        detailContent.classList.remove('expanded');
        arrow.style.transform = 'rotate(0deg)';
        toggleText.textContent = '📚 展开科学原理';
    }
}

function showConfetti() {
    var colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#38ef7d', '#11998e'];

    if (!document.getElementById('confetti-style')) {
        var style = document.createElement('style');
        style.id = 'confetti-style';
        style.textContent = '@keyframes confetti-fall { 0% { transform: translateY(0) rotate(0deg); opacity: 1; } 100% { transform: translateY(100vh) rotate(720deg); opacity: 0; } }';
        document.head.appendChild(style);
    }

    for (var i = 0; i < 30; i++) {
        var confetti = document.createElement('div');
        var color = colors[Math.floor(Math.random() * colors.length)];
        var left = Math.random() * 100;
        var duration = 2 + Math.random() * 2;
        var radius = Math.random() > 0.5 ? '50%' : '0';
        confetti.style.cssText = 'position:fixed;width:10px;height:10px;background:' + color + ';left:' + left + 'vw;top:-10px;border-radius:' + radius + ';animation:confetti-fall ' + duration + 's ease-out forwards;z-index:1000;';
        document.body.appendChild(confetti);

        (function(el) {
            setTimeout(function() {
                if (el && el.parentNode) {
                    el.parentNode.removeChild(el);
                }
            }, 4000);
        })(confetti);
    }
}

function initApp() {
    var soundWave = document.getElementById('soundWave');
    if (soundWave) {
        var span = document.createElement('span');
        soundWave.appendChild(span);
    }

    var audioBtns = document.querySelectorAll('.audio-btn');
    for (var i = 0; i < audioBtns.length; i++) {
        (function(btn) {
            btn.addEventListener('click', function() {
                setAudio(btn.getAttribute('data-audio'));
            });
        })(audioBtns[i]);
    }

    var visualBtns = document.querySelectorAll('.visual-btn');
    for (var j = 0; j < visualBtns.length; j++) {
        (function(btn) {
            btn.addEventListener('click', function() {
                setVisual(btn.getAttribute('data-visual'));
            });
        })(visualBtns[j]);
    }

    var playBtn = document.getElementById('playBtn');
    if (playBtn) {
        playBtn.addEventListener('click', playMcGurk);
    }

    var resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', resetExperiment);
    }

    var detailToggle = document.getElementById('detailToggle');
    if (detailToggle) {
        detailToggle.addEventListener('click', toggleDetail);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}