document.addEventListener('DOMContentLoaded', function() {
    const simulation = new Simulation('simulationCanvas');
    
    initNavigation();
    initSimulationControls(simulation);
    initDiseaseSection();
    initModal();
    
    simulation.draw();
});

function initNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');
    
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetSection = this.dataset.section;
            
            navButtons.forEach(btn => btn.classList.remove('active'));
            sections.forEach(section => section.classList.remove('active'));
            
            this.classList.add('active');
            document.getElementById(targetSection).classList.add('active');
        });
    });
}

function initSimulationControls(simulation) {
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    
    let hasStarted = false;
    
    function updateButtonStates() {
        if (simulation.isRunning) {
            startBtn.textContent = '运行中';
            startBtn.classList.add('active');
            startBtn.disabled = true;
            pauseBtn.textContent = '暂停';
            pauseBtn.disabled = false;
        } else {
            if (hasStarted) {
                startBtn.textContent = '继续模拟';
            } else {
                startBtn.textContent = '开始模拟';
            }
            startBtn.classList.remove('active');
            startBtn.disabled = false;
            pauseBtn.textContent = '已暂停';
            pauseBtn.disabled = true;
        }
    }
    
    const originalStart = simulation.start.bind(simulation);
    simulation.start = function() {
        originalStart();
        hasStarted = true;
        updateButtonStates();
    };
    
    const originalPause = simulation.pause.bind(simulation);
    simulation.pause = function() {
        originalPause();
        updateButtonStates();
    };
    
    const originalReset = simulation.reset.bind(simulation);
    simulation.reset = function() {
        originalReset();
        hasStarted = false;
        updateButtonStates();
    };
    
    startBtn.addEventListener('click', () => simulation.start());
    pauseBtn.addEventListener('click', () => simulation.pause());
    resetBtn.addEventListener('click', () => simulation.reset());
    
    updateButtonStates();
    
    const antibioticSlider = document.getElementById('antibioticLevel');
    const antibioticValue = document.getElementById('antibioticValue');
    
    antibioticSlider.addEventListener('input', function() {
        antibioticValue.textContent = this.value + '%';
        simulation.setAntibioticLevel(this.value);
    });
    
    const growthSlider = document.getElementById('growthRate');
    const growthValue = document.getElementById('growthValue');
    
    growthSlider.addEventListener('input', function() {
        growthValue.textContent = this.value;
        simulation.setGrowthRate(this.value);
    });
    
    const transferSlider = document.getElementById('transferRate');
    const transferValue = document.getElementById('transferValue');
    
    transferSlider.addEventListener('input', function() {
        transferValue.textContent = this.value + '%';
        simulation.setTransferRate(this.value);
    });
}

function initDiseaseSection() {
    const diseaseGrid = document.getElementById('diseaseGrid');
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    renderDiseaseCards(diseaseData);
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.dataset.category;
            
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            const filteredDiseases = category === 'all' 
                ? diseaseData 
                : diseaseData.filter(d => d.category === category);
            
            renderDiseaseCards(filteredDiseases);
        });
    });
}

function renderDiseaseCards(diseases) {
    const diseaseGrid = document.getElementById('diseaseGrid');
    diseaseGrid.innerHTML = '';
    
    diseases.forEach(disease => {
        const card = createDiseaseCard(disease);
        diseaseGrid.appendChild(card);
    });
}

function createDiseaseCard(disease) {
    const card = document.createElement('div');
    card.className = `disease-card ${disease.highRisk ? 'high-risk' : ''}`;
    card.dataset.id = disease.id;
    
    const resistanceLevel = disease.resistanceLevel;
    const mortalityClass = disease.mortalityRate > 20 ? 'high' : disease.mortalityRate > 10 ? 'medium' : 'low';
    
    card.innerHTML = `
        <div class="disease-header">
            <div>
                <div class="disease-name">${disease.name}</div>
                <div class="disease-bacteria">${disease.bacteria}</div>
            </div>
            <span class="disease-category">${disease.categoryName}</span>
        </div>
        <div class="disease-stats">
            <div class="disease-stat">
                <div class="disease-stat-label">耐药率</div>
                <div class="disease-stat-value ${resistanceLevel}">${disease.resistanceRate}%</div>
            </div>
            <div class="disease-stat">
                <div class="disease-stat-label">死亡率</div>
                <div class="disease-stat-value ${mortalityClass}">${disease.mortalityRate}%</div>
            </div>
        </div>
        <p class="disease-description">${disease.description}</p>
        <div class="disease-card-footer">
            <span class="view-details">
                查看详情
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M6 12 L10 8 L6 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </span>
        </div>
    `;
    
    card.addEventListener('click', () => openDiseaseModal(disease));
    
    return card;
}

function initModal() {
    const modal = document.getElementById('diseaseModal');
    const modalOverlay = modal.querySelector('.modal-overlay');
    const closeBtn = document.getElementById('modalClose');
    
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    closeBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}

function openDiseaseModal(disease) {
    const modal = document.getElementById('diseaseModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    
    modalTitle.textContent = disease.name;
    
    const info = disease.detailedInfo;
    const resistanceLevel = disease.resistanceLevel;
    
    modalBody.innerHTML = `
        <div class="modal-section">
            <h4 class="modal-section-title">疾病概述</h4>
            <div class="modal-section-content">
                <p style="color: var(--text-secondary); line-height: 1.8;">${info.overview}</p>
            </div>
        </div>
        
        <div class="modal-section">
            <h4 class="modal-section-title">关键数据</h4>
            <div class="modal-section-content">
                <div class="detail-grid">
                    <div class="detail-item">
                        <span class="detail-label">病原菌</span>
                        <span class="detail-value">${disease.bacteria}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">疾病分类</span>
                        <span class="detail-value">${disease.categoryName}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">耐药率</span>
                        <span class="detail-value" style="color: ${resistanceLevel === 'high' ? '#ff6b6b' : resistanceLevel === 'medium' ? '#ffa726' : '#00d4aa'}">${disease.resistanceRate}%</span>
                        <div class="progress-bar">
                            <div class="progress-fill ${resistanceLevel}" style="width: ${disease.resistanceRate}%"></div>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">死亡率</span>
                        <span class="detail-value" style="color: ${disease.mortalityRate > 20 ? '#ff6b6b' : disease.mortalityRate > 10 ? '#ffa726' : '#00d4aa'}">${disease.mortalityRate}%</span>
                        <div class="progress-bar">
                            <div class="progress-fill ${disease.mortalityRate > 20 ? 'high' : disease.mortalityRate > 10 ? 'medium' : 'low'}" style="width: ${disease.mortalityRate}%"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="modal-section">
            <h4 class="modal-section-title">传播途径</h4>
            <div class="modal-section-content">
                <p style="color: var(--text-secondary); line-height: 1.8;">${info.transmission}</p>
            </div>
        </div>
        
        <div class="modal-section">
            <h4 class="modal-section-title">临床表现</h4>
            <div class="modal-section-content">
                <p style="color: var(--text-secondary); line-height: 1.8;">${info.symptoms}</p>
            </div>
        </div>
        
        <div class="modal-section">
            <h4 class="modal-section-title">高危因素</h4>
            <div class="modal-section-content">
                <ul style="list-style: none; padding: 0; margin: 0;">
                    ${info.riskFactors.map(factor => `
                        <li style="padding: 0.5rem 0; color: var(--text-secondary); display: flex; align-items: center; gap: 0.75rem;">
                            <span style="width: 6px; height: 6px; background: var(--primary-color); border-radius: 50%; flex-shrink: 0;"></span>
                            ${factor}
                        </li>
                    `).join('')}
                </ul>
            </div>
        </div>
        
        <div class="modal-section">
            <h4 class="modal-section-title">有效抗生素</h4>
            <div class="modal-section-content">
                <div class="antibiotic-list">
                    ${info.effectiveAntibiotics.map(abx => `<span class="antibiotic-tag">${abx}</span>`).join('')}
                </div>
            </div>
        </div>
        
        <div class="modal-section">
            <h4 class="modal-section-title">耐药抗生素</h4>
            <div class="modal-section-content">
                <div class="antibiotic-list">
                    ${info.resistantAntibiotics.map(abx => `<span class="antibiotic-tag resistant">${abx}</span>`).join('')}
                </div>
            </div>
        </div>
        
        <div class="modal-section">
            <h4 class="modal-section-title">预防措施</h4>
            <div class="modal-section-content">
                <ul style="list-style: none; padding: 0; margin: 0;">
                    ${info.preventionMeasures.map(measure => `
                        <li style="padding: 0.5rem 0; color: var(--text-secondary); display: flex; align-items: center; gap: 0.75rem;">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style="flex-shrink: 0;">
                                <circle cx="8" cy="8" r="7" stroke="var(--primary-color)" stroke-width="2"/>
                                <path d="M5 8 L7 10 L11 6" stroke="var(--primary-color)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                            ${measure}
                        </li>
                    `).join('')}
                </ul>
            </div>
        </div>
        
        <div class="modal-section">
            <h4 class="modal-section-title">流行病学统计</h4>
            <div class="modal-section-content">
                <div class="detail-grid">
                    ${Object.entries(info.statistics).map(([key, value]) => `
                        <div class="detail-item">
                            <span class="detail-label">${formatStatKey(key)}</span>
                            <span class="detail-value">${value}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function formatStatKey(key) {
    const keyMap = {
        globalCases: '全球病例',
        hospitalAcquired: '医院获得性',
        communityAcquired: '社区获得性',
        icuInfections: 'ICU感染占比',
        mortality: '病死率',
        resistanceTrend: '耐药趋势',
        ventilatorPneumonia: '呼吸机肺炎占比',
        cysticFibrosis: '囊性纤维化患者',
        treatmentSuccess: '治疗成功率',
        treatmentDuration: '治疗周期',
        utiProportion: '尿路感染占比',
        communityOnset: '社区发病占比',
        recurrence: '复发率',
        attributableCost: '相关花费',
        panDrugResistant: '泛耐药比例',
        drugResistant: '耐药比例',
        ceftriaxoneResistance: '头孢曲松耐药',
        fluconazoleResistance: '氟康唑耐药',
        pneumoResistance: '肺炎球菌耐药',
        macrolideResistance: '大环内酯耐药',
        MDRProportion: '多重耐药比例',
        XDRCases: '广泛耐药病例'
    };
    return keyMap[key] || key;
}

window.addEventListener('resize', function() {
    if (window.simulation && window.simulation.canvas) {
        window.simulation.setupCanvas();
        window.simulation.draw();
    }
});
