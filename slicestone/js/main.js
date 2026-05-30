document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('threeCanvas');
    const animation = new StoneKnappingAnimation(canvas);
    
    const playBtn = document.getElementById('playBtn');
    const resetBtn = document.getElementById('resetBtn');
    const rotateBtn = document.getElementById('rotateBtn');
    const speedSlider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');
    const forceSlider = document.getElementById('forceSlider');
    const forceValue = document.getElementById('forceValue');
    const stageLabel = document.getElementById('stageLabel');
    const stageDots = document.querySelectorAll('.stage-dot');
    const stageLines = document.querySelectorAll('.stage-line');
    const periodBtns = document.querySelectorAll('.period-btn');
    const timelineItems = document.querySelectorAll('.timeline-item');
    const processSteps = document.querySelectorAll('.process-step');
    const loadingScreen = document.getElementById('loadingScreen');
    
    let isPlaying = false;
    let isAutoRotating = false;
    
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
    }, 2500);
    
    updateStageUI(0);
    updatePeriodUI('paleolithic');
    
    playBtn.addEventListener('click', () => {
        isPlaying = !isPlaying;
        
        if (isPlaying) {
            animation.play();
            playBtn.querySelector('.btn-icon').textContent = '⏸';
            playBtn.querySelector('.btn-text').textContent = '暂停';
            playBtn.classList.add('active');
        } else {
            animation.pause();
            playBtn.querySelector('.btn-icon').textContent = '▶';
            playBtn.querySelector('.btn-text').textContent = '播放';
            playBtn.classList.remove('active');
        }
    });
    
    resetBtn.addEventListener('click', () => {
        animation.reset();
        isPlaying = false;
        playBtn.querySelector('.btn-icon').textContent = '▶';
        playBtn.querySelector('.btn-text').textContent = '播放';
        playBtn.classList.remove('active');
        updateStageUI(0);
    });
    
    rotateBtn.addEventListener('click', () => {
        isAutoRotating = animation.toggleAutoRotate();
        
        if (isAutoRotating) {
            rotateBtn.classList.add('active');
        } else {
            rotateBtn.classList.remove('active');
        }
    });
    
    speedSlider.addEventListener('input', (e) => {
        const speed = parseFloat(e.target.value);
        animation.setSpeed(speed);
        speedValue.textContent = speed.toFixed(1) + 'x';
    });
    
    forceSlider.addEventListener('input', (e) => {
        const force = parseInt(e.target.value);
        animation.setForce(force);
        forceValue.textContent = force;
    });
    
    stageDots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            animation.goToStage(index);
            updateStageUI(index);
            
            if (isPlaying) {
                animation.play();
            }
        });
    });
    
    periodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const period = btn.dataset.period;
            switchPeriod(period);
        });
    });
    
    timelineItems.forEach(item => {
        item.addEventListener('click', () => {
            const period = item.dataset.period;
            switchPeriod(period);
        });
    });
    
    function switchPeriod(period) {
        animation.setPeriod(period);
        updatePeriodUI(period);
        updateStageUI(0);
        
        isPlaying = false;
        playBtn.querySelector('.btn-icon').textContent = '▶';
        playBtn.querySelector('.btn-text').textContent = '播放';
        playBtn.classList.remove('active');
    }
    
    animation.onStageChange = (stage) => {
        updateStageUI(stage);
    };
    
    animation.onAnimationComplete = () => {
        isPlaying = false;
        playBtn.querySelector('.btn-icon').textContent = '▶';
        playBtn.querySelector('.btn-text').textContent = '播放';
        playBtn.classList.remove('active');
    };
    
    function updateStageUI(stage) {
        const period = periodData[animation.currentPeriod];
        stageLabel.textContent = period.stageLabels[stage] || stageLabels[stage];
        
        stageDots.forEach((dot, index) => {
            if (index < stage) {
                dot.classList.remove('active');
                dot.style.background = '#d4af37';
            } else if (index === stage) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
                dot.style.background = '';
            }
        });
        
        stageLines.forEach((line, index) => {
            if (index < stage) {
                line.classList.add('completed');
            } else {
                line.classList.remove('completed');
            }
        });
        
        processSteps.forEach((step, index) => {
            if (index === stage) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
    }
    
    function updatePeriodUI(period) {
        const data = periodData[period];
        
        periodBtns.forEach(btn => {
            if (btn.dataset.period === period) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        timelineItems.forEach(item => {
            if (item.dataset.period === period) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
        
        const periodTitle = document.querySelector('.period-title');
        const periodDate = document.querySelector('.period-date');
        const techDesc = document.getElementById('techDesc');
        const toolsGrid = document.getElementById('toolsGrid');
        const sitesList = document.getElementById('sitesList');
        const processSteps = document.getElementById('processSteps');
        
        if (periodTitle) periodTitle.textContent = data.title;
        if (periodDate) periodDate.textContent = data.date;
        if (techDesc) techDesc.textContent = data.techDesc;
        
        if (toolsGrid) {
            toolsGrid.innerHTML = '';
            data.tools.forEach(tool => {
                const toolItem = document.createElement('div');
                toolItem.className = 'tool-item';
                toolItem.innerHTML = `
                    <div class="tool-icon">${tool.icon}</div>
                    <div class="tool-info">
                        <h4>${tool.name}</h4>
                        <p>${tool.desc}</p>
                    </div>
                `;
                toolsGrid.appendChild(toolItem);
            });
        }
        
        if (sitesList) {
            sitesList.innerHTML = '';
            data.sites.forEach(site => {
                const siteItem = document.createElement('div');
                siteItem.className = 'site-item';
                siteItem.innerHTML = `
                    <h4>${site.name}</h4>
                    <p>${site.desc}</p>
                `;
                sitesList.appendChild(siteItem);
            });
        }
        
        if (processSteps) {
            processSteps.innerHTML = '';
            data.process.forEach((step, index) => {
                const stepItem = document.createElement('div');
                stepItem.className = 'process-step' + (index === 0 ? ' active' : '');
                stepItem.innerHTML = `
                    <div class="step-number">${index + 1}</div>
                    <div class="step-content">
                        <h4>${step.title}</h4>
                        <p>${step.desc}</p>
                    </div>
                `;
                processSteps.appendChild(stepItem);
            });
        }
    }
    
    const stageUpdateInterval = setInterval(() => {
        const currentStage = animation.getCurrentStage();
        const stageIndicator = document.querySelector('.stage-indicator .stage-label');
        if (stageIndicator) {
            const period = periodData[animation.currentPeriod];
            stageIndicator.textContent = period.stageLabels[currentStage] || stageLabels[currentStage];
        }
        
        stageDots.forEach((dot, index) => {
            if (index < currentStage) {
                dot.classList.remove('active');
                dot.style.background = '#d4af37';
            } else if (index === currentStage) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
                dot.style.background = '';
            }
        });
        
        stageLines.forEach((line, index) => {
            if (index < currentStage) {
                line.classList.add('completed');
            } else {
                line.classList.remove('completed');
            }
        });
        
        const currentProcessSteps = document.querySelectorAll('.process-step');
        currentProcessSteps.forEach((step, index) => {
            if (index === currentStage) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
    }, 100);
    
    const observer = new ResizeObserver(() => {
        animation.onWindowResize();
    });
    observer.observe(canvas);
    
    document.addEventListener('keydown', (e) => {
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                playBtn.click();
                break;
            case 'KeyR':
                resetBtn.click();
                break;
            case 'KeyE':
                rotateBtn.click();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                const prevStage = Math.max(0, animation.getCurrentStage() - 1);
                animation.goToStage(prevStage);
                break;
            case 'ArrowRight':
                e.preventDefault();
                const nextStage = Math.min(3, animation.getCurrentStage() + 1);
                animation.goToStage(nextStage);
                break;
        }
    });
    
    console.log('石器打制技术3D动画展示系统已加载');
    console.log('快捷键: 空格-播放/暂停, R-重置, E-旋转, ←→-切换阶段');
});
