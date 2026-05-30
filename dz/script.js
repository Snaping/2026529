function toggleExpand(headerEl) {
    const item = headerEl.closest('.expandable-item');
    const body = item.querySelector('.expandable-body');
    const arrow = item.querySelector('.expand-arrow');
    
    if (item.classList.contains('expanded')) {
        item.classList.remove('expanded');
        body.style.maxHeight = '0';
        body.style.opacity = '0';
        arrow.style.transform = 'rotate(0deg)';
    } else {
        item.classList.add('expanded');
        body.style.maxHeight = body.scrollHeight + 'px';
        body.style.opacity = '1';
        arrow.style.transform = 'rotate(90deg)';
    }
}

function toggleAllInSection(btnEl, prefix) {
    const section = btnEl.closest('.detail-section');
    const items = section.querySelectorAll(`.expandable-item[data-prefix="${prefix}"]`);
    const allExpanded = Array.from(items).every(item => item.classList.contains('expanded'));
    
    items.forEach(item => {
        const body = item.querySelector('.expandable-body');
        const arrow = item.querySelector('.expand-arrow');
        if (!body) return;
        
        if (allExpanded) {
            item.classList.remove('expanded');
            body.style.maxHeight = '0';
            body.style.opacity = '0';
            if (arrow) arrow.style.transform = 'rotate(0deg)';
        } else {
            item.classList.add('expanded');
            body.style.maxHeight = body.scrollHeight + 'px';
            body.style.opacity = '1';
            if (arrow) arrow.style.transform = 'rotate(90deg)';
        }
    });
    
    btnEl.textContent = allExpanded ? '全部展开' : '全部折叠';
}

document.addEventListener('DOMContentLoaded', function() {
    const timeline = document.getElementById('timeline');
    const detailPanel = document.getElementById('detail-panel');
    const eraButtons = document.querySelectorAll('.era-btn');
    const zoomInBtn = document.getElementById('zoom-in');
    const zoomOutBtn = document.getElementById('zoom-out');
    const zoomLevelSpan = document.getElementById('zoom-level');
    
    let currentFilter = 'all';
    let zoomLevel = 1;
    let activePeriodId = null;
    
    function adjustColor(color, amount) {
        const hex = color.replace('#', '');
        const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
        const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
        const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }
    
    function getGlowColor(color) {
        const hex = color.replace('#', '');
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        return `rgba(${r}, ${g}, ${b}, 0.4)`;
    }
    
    function formatTime(millions) {
        if (millions >= 1000) {
            return `${(millions / 1000).toFixed(1)} Ga`;
        }
        return `${millions.toFixed(1)} Ma`;
    }
    
    function getDuration(start, end) {
        const duration = start - end;
        if (duration >= 1000) {
            return `持续 ${(duration / 1000).toFixed(1)} 十亿年`;
        } else if (duration >= 1) {
            return `持续 ${duration.toFixed(1)} 百万年`;
        } else {
            return `持续 ${(duration * 1000).toFixed(0)} 千年`;
        }
    }
    
    function filterPeriods(eraKey) {
        if (eraKey === 'all') {
            return allPeriods;
        }
        return allPeriods.filter(p => p.eraKey === eraKey);
    }
    
    function renderTimeline() {
        const periods = filterPeriods(currentFilter);
        timeline.innerHTML = '';
        
        let currentEra = '';
        let eraPosition = 0;
        
        periods.forEach((period, index) => {
            if (period.era !== currentEra) {
                currentEra = period.era;
                const eraLabel = document.createElement('div');
                eraLabel.className = 'era-label';
                eraLabel.textContent = currentEra;
                eraLabel.style.left = `${index * (200 * zoomLevel) + 40}px`;
                timeline.appendChild(eraLabel);
            }
            
            const periodItem = document.createElement('div');
            periodItem.className = 'period-item';
            periodItem.dataset.id = period.id;
            periodItem.style.marginRight = `${10 * zoomLevel}px`;
            periodItem.style.animationDelay = `${index * 0.05}s`;
            periodItem.style.animation = 'fadeIn 0.5s ease forwards';
            periodItem.style.opacity = '0';
            
            const darkColor = adjustColor(period.color, -30);
            const glowColor = getGlowColor(period.color);
            
            periodItem.innerHTML = `
                <div class="period-card" style="
                    --period-color: ${period.color};
                    --period-color-dark: ${darkColor};
                    --period-color-glow: ${glowColor};
                    min-width: ${180 * zoomLevel}px;
                ">
                    <h3>${period.name}</h3>
                    <div class="en-name">${period.enName}</div>
                    <div class="time-range">${formatTime(period.start)} - ${period.end > 0 ? formatTime(period.end) : '至今'}</div>
                    <div class="duration">${getDuration(period.start, period.end)}</div>
                </div>
                <div class="period-marker" style="
                    --period-color: ${period.color};
                    --period-color-glow: ${glowColor};
                "></div>
            `;
            
            periodItem.addEventListener('click', () => showDetail(period));
            
            timeline.appendChild(periodItem);
        });
        
        if (activePeriodId) {
            const activeItem = document.querySelector(`.period-item[data-id="${activePeriodId}"]`);
            if (activeItem) {
                activeItem.classList.add('active');
            }
        }
    }
    
    function renderExpandableItem(item, index, prefix, color, darkColor, glowColor) {
        const title = item.title || item;
        const time = item.time || '';
        const description = item.description || '';
        const impact = item.impact || '';
        const hasDetail = !!(description || impact);
        
        return `
            <div class="expandable-item ${hasDetail ? 'has-detail' : ''}" data-prefix="${prefix}" data-index="${index}">
                <div class="expandable-header" ${hasDetail ? `onclick="toggleExpand(this)"` : ''}>
                    <div class="expandable-title-row">
                        <span class="expand-arrow">${hasDetail ? '▶' : '▸'}</span>
                        <span class="expandable-title">${title}</span>
                    </div>
                    ${time ? `<span class="expandable-time">${time}</span>` : ''}
                </div>
                ${hasDetail ? `
                <div class="expandable-body">
                    <div class="expandable-content" style="--period-color: ${color}; --period-color-dark: ${darkColor}; --period-color-glow: ${glowColor};">
                        ${description ? `<div class="detail-text"><span class="detail-label">📝 详细描述</span><p>${description}</p></div>` : ''}
                        ${impact ? `<div class="detail-text"><span class="detail-label">💡 深远影响</span><p>${impact}</p></div>` : ''}
                    </div>
                </div>
                ` : ''}
            </div>
        `;
    }
    
    function showDetail(period) {
        document.querySelectorAll('.period-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeItem = document.querySelector(`.period-item[data-id="${period.id}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
        activePeriodId = period.id;
        
        const darkColor = adjustColor(period.color, -30);
        const glowColor = getGlowColor(period.color);
        
        const fossilTags = period.fossils.map(f => 
            `<span class="fossil-tag" style="--period-color: ${period.color}; --period-color-dark: ${darkColor}; --period-color-glow: ${glowColor};">${typeof f === 'object' ? f.title || f.name : f}</span>`
        ).join('');
        
        const eventsList = period.events.map((e, i) => 
            renderExpandableItem(e, i, 'event', period.color, darkColor, glowColor)
        ).join('');
        
        const tectonicsList = period.chinaTectonics.map((t, i) => 
            renderExpandableItem(t, i, 'tectonic', period.color, darkColor, glowColor)
        ).join('');
        
        detailPanel.innerHTML = `
            <div class="detail-content" style="--period-color: ${period.color}; --period-color-glow: ${glowColor};">
                <div class="detail-header">
                    <div class="detail-color-bar"></div>
                    <div class="detail-title">
                        <h2>${period.name}</h2>
                        <div class="en-title">${period.enName}</div>
                        <div class="time-info">
                            <span>📅 ${formatTime(period.start)} - ${period.end > 0 ? formatTime(period.end) : '至今'}</span>
                            <span>⏱️ ${getDuration(period.start, period.end)}</span>
                            <span>🌍 ${period.era}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-description">
                    ${period.description}
                </div>
                
                <div class="detail-sections">
                    <div class="detail-section">
                        <h3><span class="icon">🦴</span> 典型化石</h3>
                        <div class="fossil-tags">
                            ${fossilTags}
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h3>
                            <span class="icon">⚡</span> 重大事件
                            <span class="expand-all-btn" onclick="toggleAllInSection(this, 'event')">全部展开</span>
                        </h3>
                        <div class="expandable-list">
                            ${eventsList}
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h3>
                            <span class="icon">🇨🇳</span> 中国区域板块变迁
                            <span class="expand-all-btn" onclick="toggleAllInSection(this, 'tectonic')">全部展开</span>
                        </h3>
                        <div class="expandable-list">
                            ${tectonicsList}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    eraButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            eraButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.era;
            renderTimeline();
        });
    });
    
    zoomInBtn.addEventListener('click', () => {
        if (zoomLevel < 2) {
            zoomLevel += 0.2;
            updateZoom();
        }
    });
    
    zoomOutBtn.addEventListener('click', () => {
        if (zoomLevel > 0.5) {
            zoomLevel -= 0.2;
            updateZoom();
        }
    });
    
    function updateZoom() {
        zoomLevel = Math.round(zoomLevel * 10) / 10;
        zoomLevelSpan.textContent = `${Math.round(zoomLevel * 100)}%`;
        renderTimeline();
    }
    
    function init() {
        renderTimeline();
    }
    
    init();
});
