class Bacteria {
    constructor(x, y, isResistant = false) {
        this.x = x;
        this.y = y;
        this.radius = 12 + Math.random() * 8;
        this.isResistant = isResistant;
        this.hasPlasmid = isResistant;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.color = isResistant ? '#ff6b6b' : '#4ecdc4';
        this.wobble = Math.random() * Math.PI * 2;
        this.wobbleSpeed = 0.05 + Math.random() * 0.05;
        this.age = 0;
        this.maxAge = 300 + Math.random() * 200;
        this.conjugating = false;
        this.conjugationPartner = null;
        this.conjugationProgress = 0;
    }

    update(canvasWidth, canvasHeight, growthRate) {
        this.age++;
        
        this.wobble += this.wobbleSpeed;
        const wobbleAmount = Math.sin(this.wobble) * 0.5;
        
        this.x += this.vx + wobbleAmount;
        this.y += this.vy + wobbleAmount;
        
        if (this.x < this.radius || this.x > canvasWidth - this.radius) {
            this.vx *= -0.8;
            this.x = Math.max(this.radius, Math.min(canvasWidth - this.radius, this.x));
        }
        if (this.y < this.radius || this.y > canvasHeight - this.radius) {
            this.vy *= -0.8;
            this.y = Math.max(this.radius, Math.min(canvasHeight - this.radius, this.y));
        }
        
        this.vx += (Math.random() - 0.5) * 0.1;
        this.vy += (Math.random() - 0.5) * 0.1;
        
        const maxSpeed = 2;
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > maxSpeed) {
            this.vx = (this.vx / speed) * maxSpeed;
            this.vy = (this.vy / speed) * maxSpeed;
        }
        
        if (this.conjugating && this.conjugationPartner) {
            this.conjugationProgress += 0.02;
            if (this.conjugationProgress >= 1) {
                this.completeConjugation();
            }
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius);
        if (this.isResistant) {
            gradient.addColorStop(0, '#ff8a8a');
            gradient.addColorStop(0.7, '#ff6b6b');
            gradient.addColorStop(1, '#cc5555');
        } else {
            gradient.addColorStop(0, '#6ee7de');
            gradient.addColorStop(0.7, '#4ecdc4');
            gradient.addColorStop(1, '#3ba39c');
        }
        
        ctx.beginPath();
        ctx.ellipse(0, 0, this.radius, this.radius * 0.7, this.wobble * 0.1, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        
        ctx.strokeStyle = this.isResistant ? '#ff4444' : '#3db8af';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        if (this.hasPlasmid) {
            ctx.save();
            ctx.translate(this.radius * 0.4, -this.radius * 0.3);
            ctx.beginPath();
            ctx.arc(0, 0, 5, 0, Math.PI * 2);
            ctx.strokeStyle = '#ffa726';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(0, 0, 2, 0, Math.PI * 2);
            ctx.fillStyle = '#ffa726';
            ctx.fill();
            ctx.restore();
        }
        
        ctx.beginPath();
        ctx.arc(-this.radius * 0.3, 0, 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fill();
        
        ctx.restore();
        
        if (this.conjugating && this.conjugationPartner) {
            this.drawConjugation(ctx);
        }
    }

    drawConjugation(ctx) {
        const partner = this.conjugationPartner;
        const progress = this.conjugationProgress;
        
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(partner.x, partner.y);
        ctx.strokeStyle = `rgba(255, 167, 38, ${0.5 + progress * 0.5})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        
        if (progress < 1) {
            const plasmidX = this.x + (partner.x - this.x) * progress;
            const plasmidY = this.y + (partner.y - this.y) * progress;
            ctx.beginPath();
            ctx.arc(plasmidX, plasmidY, 4, 0, Math.PI * 2);
            ctx.strokeStyle = '#ffa726';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = 'rgba(255, 167, 38, 0.5)';
            ctx.fill();
        }
    }

    startConjugation(partner) {
        if (!this.hasPlasmid || partner.hasPlasmid) return false;
        this.conjugating = true;
        this.conjugationPartner = partner;
        this.conjugationProgress = 0;
        return true;
    }

    completeConjugation() {
        if (this.conjugationPartner) {
            this.conjugationPartner.hasPlasmid = true;
            this.conjugationPartner.isResistant = true;
            this.conjugationPartner.color = '#ff6b6b';
        }
        this.conjugating = false;
        this.conjugationPartner = null;
        this.conjugationProgress = 0;
    }

    canReproduce() {
        return this.age > 100 && Math.random() < 0.001;
    }

    isAlive() {
        return this.age < this.maxAge;
    }
}

class Simulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.bacteria = [];
        this.isRunning = false;
        this.animationId = null;
        this.startTime = 0;
        this.elapsedTime = 0;
        this.plasmidTransferCount = 0;
        
        this.antibioticLevel = 30;
        this.growthRate = 5;
        this.transferRate = 50;
        
        this.maxBacteria = 80;
        
        this.setupCanvas();
        this.initBacteria();
    }

    setupCanvas() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width - 32;
        this.canvas.height = 500;
    }

    initBacteria() {
        this.bacteria = [];
        this.plasmidTransferCount = 0;
        
        for (let i = 0; i < 15; i++) {
            const x = 50 + Math.random() * (this.canvas.width - 100);
            const y = 50 + Math.random() * (this.canvas.height - 100);
            const isResistant = i < 3;
            this.bacteria.push(new Bacteria(x, y, isResistant));
        }
        
        this.updateStats();
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.startTime = Date.now() - this.elapsedTime;
        document.getElementById('canvasOverlay').classList.add('hidden');
        this.animate();
    }

    pause() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    reset() {
        this.pause();
        this.elapsedTime = 0;
        this.initBacteria();
        document.getElementById('canvasOverlay').classList.remove('hidden');
        this.draw();
    }

    animate() {
        if (!this.isRunning) return;
        
        this.elapsedTime = Date.now() - this.startTime;
        this.update();
        this.draw();
        this.updateStats();
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    update() {
        const antibioticEffect = this.antibioticLevel / 100;
        
        this.bacteria = this.bacteria.filter(bacteria => {
            if (!bacteria.isAlive()) return false;
            
            if (!bacteria.isResistant && Math.random() < antibioticEffect * 0.01) {
                return false;
            }
            
            return true;
        });
        
        this.bacteria.forEach(bacteria => {
            bacteria.update(this.canvas.width, this.canvas.height, this.growthRate);
        });
        
        if (this.bacteria.length < this.maxBacteria) {
            const newBacteria = [];
            this.bacteria.forEach(bacteria => {
                if (bacteria.canReproduce() && Math.random() < this.growthRate * 0.005) {
                    const angle = Math.random() * Math.PI * 2;
                    const distance = 30;
                    const newX = bacteria.x + Math.cos(angle) * distance;
                    const newY = bacteria.y + Math.sin(angle) * distance;
                    const clampedX = Math.max(20, Math.min(this.canvas.width - 20, newX));
                    const clampedY = Math.max(20, Math.min(this.canvas.height - 20, newY));
                    newBacteria.push(new Bacteria(clampedX, clampedY, bacteria.isResistant));
                }
            });
            this.bacteria.push(...newBacteria);
        }
        
        this.checkConjugation();
    }

    checkConjugation() {
        const transferChance = this.transferRate / 100;
        
        for (let i = 0; i < this.bacteria.length; i++) {
            const b1 = this.bacteria[i];
            if (!b1.hasPlasmid || b1.conjugating) continue;
            
            for (let j = 0; j < this.bacteria.length; j++) {
                if (i === j) continue;
                const b2 = this.bacteria[j];
                if (b2.hasPlasmid || b2.conjugating) continue;
                
                const dx = b1.x - b2.x;
                const dy = b1.y - b2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 60 && Math.random() < transferChance * 0.02) {
                    if (b1.startConjugation(b2)) {
                        this.plasmidTransferCount++;
                    }
                    break;
                }
            }
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawAntibioticGradient();
        this.drawGrid();
        
        this.bacteria.forEach(bacteria => {
            bacteria.draw(this.ctx);
        });
        
        this.drawTimeIndicator();
    }

    drawAntibioticGradient() {
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, 0);
        const alpha = this.antibioticLevel / 100 * 0.3;
        gradient.addColorStop(0, `rgba(100, 149, 237, ${alpha})`);
        gradient.addColorStop(0.5, `rgba(100, 149, 237, ${alpha * 0.5})`);
        gradient.addColorStop(1, `rgba(100, 149, 237, ${alpha * 0.2})`);
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let i = 0; i < 5; i++) {
            const x = (this.canvas.width / 6) * (i + 1);
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.strokeStyle = `rgba(100, 149, 237, ${this.antibioticLevel / 100 * 0.2})`;
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([10, 10]);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }
    }

    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        this.ctx.lineWidth = 1;
        
        const gridSize = 40;
        for (let x = 0; x < this.canvas.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        for (let y = 0; y < this.canvas.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    drawTimeIndicator() {
        const seconds = Math.floor(this.elapsedTime / 1000);
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        const timeStr = `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        
        this.ctx.font = '14px "Noto Sans SC", sans-serif';
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.textAlign = 'right';
        this.ctx.fillText(`模拟时间: ${timeStr}`, this.canvas.width - 20, 30);
    }

    updateStats() {
        const total = this.bacteria.length;
        const resistant = this.bacteria.filter(b => b.isResistant).length;
        
        document.getElementById('totalBacteria').textContent = total;
        document.getElementById('resistantBacteria').textContent = resistant;
        document.getElementById('plasmidTransfers').textContent = this.plasmidTransferCount;
        document.getElementById('simulationTime').textContent = Math.floor(this.elapsedTime / 1000) + 's';
    }

    setAntibioticLevel(value) {
        this.antibioticLevel = parseInt(value);
    }

    setGrowthRate(value) {
        this.growthRate = parseInt(value);
    }

    setTransferRate(value) {
        this.transferRate = parseInt(value);
    }
}
