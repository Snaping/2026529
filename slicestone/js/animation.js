class SimplexNoise {
    constructor() {
        this.grad3 = [
            [1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],
            [1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],
            [0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]
        ];
        this.p = [];
        for (let i = 0; i < 256; i++) this.p[i] = Math.floor(Math.random() * 256);
        this.perm = [];
        for (let i = 0; i < 512; i++) this.perm[i] = this.p[i & 255];
    }
    dot(g, x, y, z) { return g[0]*x + g[1]*y + g[2]*z; }
    noise3D(xin, yin, zin) {
        const F3 = 1.0/3.0, G3 = 1.0/6.0;
        let s = (xin+yin+zin)*F3;
        let i = Math.floor(xin+s), j = Math.floor(yin+s), k = Math.floor(zin+s);
        let t = (i+j+k)*G3;
        let X0 = i-t, Y0 = j-t, Z0 = k-t;
        let x0 = xin-X0, y0 = yin-Y0, z0 = zin-Z0;
        let i1,j1,k1,i2,j2,k2;
        if(x0>=y0) {
            if(y0>=z0) {i1=1;j1=0;k1=0;i2=1;j2=1;k2=0;}
            else if(x0>=z0) {i1=1;j1=0;k1=0;i2=1;j2=0;k2=1;}
            else {i1=0;j1=0;k1=1;i2=1;j2=0;k2=1;}
        } else {
            if(y0<z0) {i1=0;j1=0;k1=1;i2=0;j2=1;k2=1;}
            else if(x0<z0) {i1=0;j1=1;k1=0;i2=0;j2=1;k2=1;}
            else {i1=0;j1=1;k1=0;i2=1;j2=1;k2=0;}
        }
        let x1=x0-i1+G3,y1=y0-j1+G3,z1=z0-k1+G3;
        let x2=x0-i2+2*G3,y2=y0-j2+2*G3,z2=z0-k2+2*G3;
        let x3=x0-1+3*G3,y3=y0-1+3*G3,z3=z0-1+3*G3;
        let ii=i&255,jj=j&255,kk=k&255;
        let n0=0,n1=0,n2=0,n3=0;
        let t0=0.6-x0*x0-y0*y0-z0*z0;
        if(t0>=0){t0*=t0;n0=t0*t0*this.dot(this.grad3[this.perm[ii+this.perm[jj+this.perm[kk]]]%12],x0,y0,z0);}
        let t1=0.6-x1*x1-y1*y1-z1*z1;
        if(t1>=0){t1*=t1;n1=t1*t1*this.dot(this.grad3[this.perm[ii+i1+this.perm[jj+j1+this.perm[kk+k1]]]%12],x1,y1,z1);}
        let t2=0.6-x2*x2-y2*y2-z2*z2;
        if(t2>=0){t2*=t2;n2=t2*t2*this.dot(this.grad3[this.perm[ii+i2+this.perm[jj+j2+this.perm[kk+k2]]]%12],x2,y2,z2);}
        let t3=0.6-x3*x3-y3*y3-z3*z3;
        if(t3>=0){t3*=t3;n3=t3*t3*this.dot(this.grad3[this.perm[ii+1+this.perm[jj+1+this.perm[kk+1]]]%12],x3,y3,z3);}
        return 32*(n0+n1+n2+n3);
    }
    fbm(x, y, z, octaves=4, lacunarity=2.0, gain=0.5) {
        let value=0, amplitude=1, frequency=1, maxValue=0;
        for(let i=0;i<octaves;i++){
            value+=amplitude*this.noise3D(x*frequency,y*frequency,z*frequency);
            maxValue+=amplitude;
            amplitude*=gain;
            frequency*=lacunarity;
        }
        return value/maxValue;
    }
}

class StoneKnappingAnimation {
    constructor(canvas) {
        this.canvas = canvas;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.coreGroup = null;
        this.core = null;
        this.flakes = [];
        this.hammerGroup = null;
        this.hammerStone = null;
        this.scarMeshes = [];
        this.particleSystem = null;
        this.sparkSystem = null;
        this.noise = new SimplexNoise();
        
        this.currentStage = 0;
        this.isPlaying = false;
        this.isAutoRotate = false;
        this.animationSpeed = 1.0;
        this.force = 5;
        this.currentPeriod = 'paleolithic';
        
        this.animationTime = 0;
        this.stageDuration = 4000;
        this.stageProgress = 0;
        
        this.coreOriginalVertices = [];
        this.flakeData = [];
        this.coreGroupOriginal = null;
        
        this.cameraShake = { x: 0, y: 0, intensity: 0, decay: 0.92 };
        this.coreVibration = { intensity: 0, decay: 0.88 };
        this.hasStruck = false;
        this.strikeCount = 0;
        this.maxStrikes = 0;
        
        this.clock = new THREE.Clock();
        
        this.init();
        this.createMaterials();
        this.createSceneObjects();
        this.createLighting();
        this.createParticles();
        this.setupEventListeners();
        this.animate();
    }
    
    init() {
        const rect = this.canvas.getBoundingClientRect();
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0d0d1a);
        this.scene.fog = new THREE.FogExp2(0x0d0d1a, 0.06);
        
        this.camera = new THREE.PerspectiveCamera(50, rect.width / rect.height, 0.1, 1000);
        this.camera.position.set(0, 2.5, 6);
        this.camera.lookAt(0, 0, 0);
        this.cameraBasePos = this.camera.position.clone();
        
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: this.canvas, 
            antialias: true,
            alpha: true
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        
        this.onWindowResize();
    }
    
    createMaterials() {
        this.stoneMaterial = new THREE.MeshStandardMaterial({
            color: 0x7a6b5a,
            roughness: 0.92,
            metalness: 0.02,
            flatShading: false,
        });
        
        this.coreInnerMaterial = new THREE.MeshStandardMaterial({
            color: 0x9a8b7a,
            roughness: 0.88,
            metalness: 0.03,
            flatShading: false,
        });
        
        this.flakeMaterial = new THREE.MeshStandardMaterial({
            color: 0x8a7b6a,
            roughness: 0.85,
            metalness: 0.05,
            flatShading: false,
        });
        
        this.hammerStoneMaterial = new THREE.MeshStandardMaterial({
            color: 0x5a4a3a,
            roughness: 0.95,
            metalness: 0.02,
            flatShading: false,
        });
        
        this.polishedMaterial = new THREE.MeshStandardMaterial({
            color: 0x6a7a8a,
            roughness: 0.15,
            metalness: 0.08,
            flatShading: false,
        });
        
        this.scarMaterial = new THREE.MeshStandardMaterial({
            color: 0x9a8b7a,
            roughness: 0.8,
            metalness: 0.03,
            flatShading: false,
        });
    }
    
    createSceneObjects() {
        this.createGround();
        this.createCore();
        this.createHammer();
    }
    
    createGround() {
        const groundGeo = new THREE.PlaneGeometry(30, 30, 60, 60);
        const positions = groundGeo.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const y = positions.getY(i);
            const n = this.noise.fbm(x * 0.3, y * 0.3, 0, 3) * 0.15;
            positions.setZ(i, n);
        }
        groundGeo.computeVertexNormals();
        
        const groundMat = new THREE.MeshStandardMaterial({
            color: 0x2a2a1e,
            roughness: 0.95,
            metalness: 0.05,
        });
        this.ground = new THREE.Mesh(groundGeo, groundMat);
        this.ground.rotation.x = -Math.PI / 2;
        this.ground.position.y = -1.8;
        this.ground.receiveShadow = true;
        this.scene.add(this.ground);
        
        const sandGeo = new THREE.CircleGeometry(3, 48);
        const sandMat = new THREE.MeshStandardMaterial({
            color: 0x3a3520,
            roughness: 1.0,
            metalness: 0,
        });
        const sand = new THREE.Mesh(sandGeo, sandMat);
        sand.rotation.x = -Math.PI / 2;
        sand.position.y = -1.78;
        sand.receiveShadow = true;
        this.scene.add(sand);
    }
    
    createCore() {
        if (this.coreGroup) {
            this.scene.remove(this.coreGroup);
        }
        this.flakes.forEach(f => this.scene.remove(f));
        this.flakes = [];
        this.scarMeshes.forEach(s => this.scene.remove(s));
        this.scarMeshes = [];
        
        this.coreGroup = new THREE.Group();
        this.scene.add(this.coreGroup);
        
        const period = periodData[this.currentPeriod];
        
        switch(this.currentPeriod) {
            case 'paleolithic': this.createRiverCobbleCore(); break;
            case 'middle': this.createLevalloisCore(); break;
            case 'late': this.createBladeCore(); break;
            case 'neolithic': this.createGroundAxeCore(); break;
        }
    }
    
    generateStoneGeometry(baseRadius, detail, noiseScale, noiseAmount, seed) {
        const geometry = new THREE.IcosahedronGeometry(baseRadius, detail);
        const positions = geometry.attributes.position;
        
        for (let i = 0; i < positions.count; i++) {
            let x = positions.getX(i);
            let y = positions.getY(i);
            let z = positions.getZ(i);
            
            const dist = Math.sqrt(x * x + y * y + z * z);
            if (dist < 0.001) continue;
            
            const nx = x / dist, ny = y / dist, nz = z / dist;
            
            const n1 = this.noise.fbm(
                (x + seed) * noiseScale,
                (y + seed) * noiseScale,
                (z + seed) * noiseScale,
                4, 2.0, 0.5
            );
            
            const n2 = this.noise.fbm(
                (x + seed + 100) * noiseScale * 2,
                (y + seed + 100) * noiseScale * 2,
                (z + seed + 100) * noiseScale * 2,
                2, 2.0, 0.5
            ) * 0.3;
            
            const displacement = (n1 + n2) * noiseAmount;
            
            positions.setX(i, x + nx * displacement);
            positions.setY(i, y + ny * displacement);
            positions.setZ(i, z + nz * displacement);
        }
        
        geometry.computeVertexNormals();
        return geometry;
    }
    
    createRiverCobbleCore() {
        const geo = this.generateStoneGeometry(1.0, 4, 1.5, 0.25, 42);
        
        const positions = geo.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            let y = positions.getY(i);
            positions.setY(i, y * 0.65);
            
            let x = positions.getX(i);
            let z = positions.getZ(i);
            const angle = Math.atan2(z, x);
            const bulge = 1 + 0.15 * Math.cos(angle * 2 + 0.5);
            positions.setX(i, x * bulge);
            positions.setZ(i, z * bulge);
        }
        geo.computeVertexNormals();
        
        this.core = new THREE.Mesh(geo, this.stoneMaterial.clone());
        this.core.castShadow = true;
        this.core.receiveShadow = true;
        this.coreGroup.add(this.core);
        
        this.storeOriginalVertices();
        this.prepareFlakeData(3, 'paleolithic');
    }
    
    createLevalloisCore() {
        const geo = this.generateStoneGeometry(1.0, 4, 1.8, 0.18, 137);
        
        const positions = geo.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            let x = positions.getX(i);
            let y = positions.getY(i);
            let z = positions.getZ(i);
            
            if (y > 0.2) {
                const flattenFactor = 1 - Math.max(0, (y - 0.2)) * 0.5;
                positions.setY(i, y * flattenFactor);
            }
            
            if (y < -0.3) {
                positions.setY(i, y * 0.7);
            }
            
            const angle = Math.atan2(z, x);
            const facetNoise = Math.sin(angle * 6) * 0.08;
            positions.setX(i, x + facetNoise);
            positions.setZ(i, z + facetNoise * 0.5);
        }
        geo.computeVertexNormals();
        
        this.core = new THREE.Mesh(geo, this.stoneMaterial.clone());
        this.core.material.color.set(0x7a6b58);
        this.core.castShadow = true;
        this.core.receiveShadow = true;
        this.coreGroup.add(this.core);
        
        this.storeOriginalVertices();
        this.prepareFlakeData(5, 'middle');
    }
    
    createBladeCore() {
        const geo = this.generateStoneGeometry(0.8, 4, 2.0, 0.12, 256);
        
        const positions = geo.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            let x = positions.getX(i);
            let y = positions.getY(i);
            let z = positions.getZ(i);
            
            positions.setX(i, x * 0.7);
            positions.setZ(i, z * 0.7);
            positions.setY(i, y * 1.3);
            
            if (y > 0.3) {
                positions.setY(i, y * 1.3 * (1 - (y - 0.3) * 0.3));
            }
        }
        geo.computeVertexNormals();
        
        this.core = new THREE.Mesh(geo, this.stoneMaterial.clone());
        this.core.material.color.set(0x6a5b4a);
        this.core.castShadow = true;
        this.core.receiveShadow = true;
        this.coreGroup.add(this.core);
        
        this.storeOriginalVertices();
        this.prepareFlakeData(8, 'late');
    }
    
    createGroundAxeCore() {
        const shape = new THREE.Shape();
        shape.moveTo(0, -1.2);
        shape.quadraticCurveTo(-0.55, -0.6, -0.7, 0);
        shape.quadraticCurveTo(-0.55, 0.7, -0.15, 1.1);
        shape.lineTo(0.15, 1.1);
        shape.quadraticCurveTo(0.55, 0.7, 0.7, 0);
        shape.quadraticCurveTo(0.55, -0.6, 0, -1.2);
        
        const extrudeSettings = {
            steps: 8,
            depth: 0.5,
            bevelEnabled: true,
            bevelThickness: 0.12,
            bevelSize: 0.12,
            bevelSegments: 6
        };
        
        const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        geo.center();
        
        const positions = geo.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const y = positions.getY(i);
            const z = positions.getZ(i);
            
            const n = this.noise.fbm(x * 3, y * 3, z * 3, 3) * 0.06;
            positions.setX(i, x + n);
            positions.setY(i, y + n * 0.5);
            positions.setZ(i, z + n);
        }
        
        geo.computeVertexNormals();
        
        this.core = new THREE.Mesh(geo, this.stoneMaterial.clone());
        this.core.material.color.set(0x5a6a7a);
        this.core.scale.set(1.2, 1.2, 1.2);
        this.core.castShadow = true;
        this.core.receiveShadow = true;
        this.coreGroup.add(this.core);
        
        this.storeOriginalVertices();
        this.flakeData = [];
    }
    
    storeOriginalVertices() {
        this.coreOriginalVertices = [];
        const positions = this.core.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            this.coreOriginalVertices.push({
                x: positions.getX(i),
                y: positions.getY(i),
                z: positions.getZ(i)
            });
        }
    }
    
    createConchoidalFlake(size, seed) {
        const geo = new THREE.BufferGeometry();
        const segments = 12;
        const rings = 8;
        const vertices = [];
        const indices = [];
        
        const bulbCenter = new THREE.Vector3(0, -size * 0.1, 0);
        vertices.push(bulbCenter.x, bulbCenter.y, bulbCenter.z);
        
        for (let ring = 1; ring <= rings; ring++) {
            const ringT = ring / rings;
            const ringRadius = size * ringT * (1 + 0.3 * Math.sin(ringT * Math.PI));
            const ringY = -size * 0.1 + ringT * size * 0.8 * (1 - ringT * 0.3);
            
            for (let seg = 0; seg < segments; seg++) {
                const angle = (seg / segments) * Math.PI * 2;
                const angleNoise = this.noise.noise3D(
                    Math.cos(angle) * ringT + seed,
                    Math.sin(angle) * ringT + seed,
                    ringT + seed
                ) * 0.15 * ringT;
                
                const r = ringRadius * (1 + angleNoise);
                const x = Math.cos(angle) * r;
                const z = Math.sin(angle) * r;
                const y = ringY + this.noise.noise3D(x + seed, ringT, z + seed) * size * 0.1;
                
                vertices.push(x, y, z);
            }
        }
        
        for (let seg = 0; seg < segments; seg++) {
            const next = (seg + 1) % segments;
            indices.push(0, 1 + seg, 1 + next);
        }
        
        for (let ring = 1; ring < rings; ring++) {
            for (let seg = 0; seg < segments; seg++) {
                const curr = 1 + (ring - 1) * segments + seg;
                const next = 1 + (ring - 1) * segments + (seg + 1) % segments;
                const above = 1 + ring * segments + seg;
                const aboveNext = 1 + ring * segments + (seg + 1) % segments;
                
                indices.push(curr, above, next);
                indices.push(next, above, aboveNext);
            }
        }
        
        const lastRingStart = 1 + (rings - 1) * segments;
        const topCenter = vertices.length / 3;
        vertices.push(0, size * 0.6, 0);
        
        for (let seg = 0; seg < segments; seg++) {
            const next = (seg + 1) % segments;
            indices.push(lastRingStart + seg, topCenter, lastRingStart + next);
        }
        
        geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        
        return geo;
    }
    
    prepareFlakeData(count, period) {
        this.flakeData = [];
        
        for (let i = 0; i < count; i++) {
            const size = 0.2 + Math.random() * 0.25;
            const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
            const height = -0.2 + Math.random() * 0.5;
            
            this.flakeData.push({
                size: size,
                angle: angle,
                height: height,
                seed: i * 73 + 17,
                delay: i * 0.12,
                ejectDir: new THREE.Vector3(
                    Math.cos(angle) * (0.08 + Math.random() * 0.06),
                    0.05 + Math.random() * 0.04,
                    Math.sin(angle) * (0.08 + Math.random() * 0.06)
                ),
                rotSpeed: new THREE.Vector3(
                    (Math.random() - 0.5) * 3,
                    (Math.random() - 0.5) * 3,
                    (Math.random() - 0.5) * 3
                )
            });
        }
    }
    
    createHammer() {
        if (this.hammerGroup) {
            this.scene.remove(this.hammerGroup);
        }
        
        this.hammerGroup = new THREE.Group();
        
        const hammerGeo = this.generateStoneGeometry(0.35, 3, 2.0, 0.08, 999);
        const positions = hammerGeo.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            let y = positions.getY(i);
            positions.setY(i, y * 1.4);
        }
        hammerGeo.computeVertexNormals();
        
        this.hammerStone = new THREE.Mesh(hammerGeo, this.hammerStoneMaterial.clone());
        this.hammerStone.castShadow = true;
        this.hammerGroup.add(this.hammerStone);
        
        this.hammerGroup.position.set(4, 3, 2);
        this.hammerGroup.visible = false;
        this.scene.add(this.hammerGroup);
    }
    
    createParticles() {
        const chipCount = 300;
        const chipGeo = new THREE.BufferGeometry();
        const chipPositions = new Float32Array(chipCount * 3);
        const chipSizes = new Float32Array(chipCount);
        
        for (let i = 0; i < chipCount; i++) {
            chipPositions[i * 3] = 0;
            chipPositions[i * 3 + 1] = -10;
            chipPositions[i * 3 + 2] = 0;
            chipSizes[i] = 0.02 + Math.random() * 0.04;
        }
        
        chipGeo.setAttribute('position', new THREE.BufferAttribute(chipPositions, 3));
        chipGeo.setAttribute('size', new THREE.BufferAttribute(chipSizes, 1));
        
        const chipMat = new THREE.PointsMaterial({
            size: 0.04,
            color: 0xb8a888,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        
        this.particleSystem = new THREE.Points(chipGeo, chipMat);
        this.particleSystem.visible = false;
        this.scene.add(this.particleSystem);
        
        this.particleVelocities = [];
        this.particleLifetimes = [];
        for (let i = 0; i < chipCount; i++) {
            this.particleVelocities.push(new THREE.Vector3());
            this.particleLifetimes.push(0);
        }
        
        const sparkCount = 150;
        const sparkGeo = new THREE.BufferGeometry();
        const sparkPositions = new Float32Array(sparkCount * 3);
        const sparkSizes = new Float32Array(sparkCount);
        
        for (let i = 0; i < sparkCount; i++) {
            sparkPositions[i * 3] = 0;
            sparkPositions[i * 3 + 1] = -10;
            sparkPositions[i * 3 + 2] = 0;
            sparkSizes[i] = 0.01 + Math.random() * 0.02;
        }
        
        sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
        sparkGeo.setAttribute('size', new THREE.BufferAttribute(sparkSizes, 1));
        
        const sparkMat = new THREE.PointsMaterial({
            size: 0.025,
            color: 0xffdd66,
            transparent: true,
            opacity: 1.0,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        
        this.sparkSystem = new THREE.Points(sparkGeo, sparkMat);
        this.sparkSystem.visible = false;
        this.scene.add(this.sparkSystem);
        
        this.sparkVelocities = [];
        this.sparkLifetimes = [];
        for (let i = 0; i < sparkCount; i++) {
            this.sparkVelocities.push(new THREE.Vector3());
            this.sparkLifetimes.push(0);
        }
    }
    
    createLighting() {
        const ambient = new THREE.AmbientLight(0x334455, 0.6);
        this.scene.add(ambient);
        
        const mainLight = new THREE.DirectionalLight(0xffeedd, 1.5);
        mainLight.position.set(4, 8, 5);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 2048;
        mainLight.shadow.mapSize.height = 2048;
        mainLight.shadow.camera.near = 0.5;
        mainLight.shadow.camera.far = 30;
        mainLight.shadow.camera.left = -6;
        mainLight.shadow.camera.right = 6;
        mainLight.shadow.camera.top = 6;
        mainLight.shadow.camera.bottom = -6;
        mainLight.shadow.bias = -0.0001;
        this.scene.add(mainLight);
        
        const fillLight = new THREE.DirectionalLight(0x6688aa, 0.4);
        fillLight.position.set(-4, 3, -3);
        this.scene.add(fillLight);
        
        const rimLight = new THREE.DirectionalLight(0xffaa55, 0.5);
        rimLight.position.set(-1, 5, -5);
        this.scene.add(rimLight);
        
        const bottomFill = new THREE.HemisphereLight(0x222244, 0x1a1a0e, 0.3);
        this.scene.add(bottomFill);
    }
    
    setupEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize());
        
        let isDragging = false;
        let prevMouse = { x: 0, y: 0 };
        
        this.canvas.addEventListener('mousedown', (e) => {
            isDragging = true;
            prevMouse = { x: e.clientX, y: e.clientY };
        });
        
        this.canvas.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const dx = e.clientX - prevMouse.x;
            const dy = e.clientY - prevMouse.y;
            if (this.coreGroup) {
                this.coreGroup.rotation.y += dx * 0.008;
                this.coreGroup.rotation.x += dy * 0.008;
                this.coreGroup.rotation.x = Math.max(-0.5, Math.min(0.5, this.coreGroup.rotation.x));
            }
            prevMouse = { x: e.clientX, y: e.clientY };
        });
        
        this.canvas.addEventListener('mouseup', () => { isDragging = false; });
        this.canvas.addEventListener('mouseleave', () => { isDragging = false; });
        
        this.canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                isDragging = true;
                prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }
        }, { passive: true });
        
        this.canvas.addEventListener('touchmove', (e) => {
            if (!isDragging || e.touches.length !== 1) return;
            const dx = e.touches[0].clientX - prevMouse.x;
            const dy = e.touches[0].clientY - prevMouse.y;
            if (this.coreGroup) {
                this.coreGroup.rotation.y += dx * 0.008;
                this.coreGroup.rotation.x += dy * 0.008;
            }
            prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }, { passive: true });
        
        this.canvas.addEventListener('touchend', () => { isDragging = false; }, { passive: true });
    }
    
    onWindowResize() {
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        this.camera.aspect = rect.width / rect.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(rect.width, rect.height);
    }
    
    setPeriod(period) {
        this.currentPeriod = period;
        this.currentStage = 0;
        this.stageProgress = 0;
        this.animationTime = 0;
        this.isPlaying = false;
        this.strikeCount = 0;
        this.createCore();
        this.resetAnimation();
    }
    
    play() {
        if (this.currentStage >= 3 && this.stageProgress >= 1) {
            this.reset();
        }
        this.isPlaying = true;
        this.animationTime = 0;
    }
    
    pause() {
        this.isPlaying = false;
    }
    
    reset() {
        this.currentStage = 0;
        this.stageProgress = 0;
        this.animationTime = 0;
        this.isPlaying = false;
        this.strikeCount = 0;
        this.hasStruck = false;
        this.resetAnimation();
    }
    
    resetAnimation() {
        this.flakes.forEach(f => this.scene.remove(f));
        this.flakes = [];
        this.scarMeshes.forEach(s => {
            if (s.parent) s.parent.remove(s);
        });
        this.scarMeshes = [];
        
        if (this.coreGroup) {
            this.coreGroup.position.set(0, 0, 0);
            this.coreGroup.rotation.set(0, 0, 0);
        }
        
        if (this.core) {
            const positions = this.core.geometry.attributes.position;
            for (let i = 0; i < this.coreOriginalVertices.length; i++) {
                positions.setX(i, this.coreOriginalVertices[i].x);
                positions.setY(i, this.coreOriginalVertices[i].y);
                positions.setZ(i, this.coreOriginalVertices[i].z);
            }
            positions.needsUpdate = true;
            this.core.geometry.computeVertexNormals();
            
            this.core.material = this.stoneMaterial.clone();
            if (this.currentPeriod === 'late') {
                this.core.material.color.set(0x6a5b4a);
            } else if (this.currentPeriod === 'middle') {
                this.core.material.color.set(0x7a6b58);
            }
        }
        
        if (this.hammerGroup) {
            this.hammerGroup.visible = false;
        }
        
        this.cameraShake.intensity = 0;
        this.coreVibration.intensity = 0;
        
        if (this.particleSystem) this.particleSystem.visible = false;
        if (this.sparkSystem) this.sparkSystem.visible = false;
    }
    
    setSpeed(speed) { this.animationSpeed = speed; }
    setForce(force) { this.force = force; }
    
    toggleAutoRotate() {
        this.isAutoRotate = !this.isAutoRotate;
        return this.isAutoRotate;
    }
    
    goToStage(stage) {
        this.currentStage = stage;
        this.stageProgress = 0;
        this.animationTime = 0;
        this.strikeCount = 0;
        this.resetAnimation();
        
        for (let i = 0; i < stage; i++) {
            this.applyStageCompletion(i);
        }
    }
    
    applyStageCompletion(stage) {
        const period = periodData[this.currentPeriod];
        if (period.isNeolithic) {
            this.applyNeolithicCompletion(stage);
        } else {
            this.applyPaleolithicCompletion(stage);
        }
    }
    
    applyPaleolithicCompletion(stage) {
        if (stage >= 1) {
            this.addStrikeScars();
        }
        if (stage >= 2) {
            this.detachAllFlakes();
            this.shrinkCore();
        }
        if (stage >= 3) {
            this.core.material = this.flakeMaterial.clone();
        }
    }
    
    applyNeolithicCompletion(stage) {
        if (stage >= 1) {
            this.roughShapeCore();
        }
        if (stage >= 2) {
            this.core.material = this.polishedMaterial.clone();
            this.restoreCoreVertices();
        }
        if (stage >= 3) {
            this.core.material.roughness = 0.12;
            this.core.material.metalness = 0.1;
        }
    }
    
    addStrikeScars() {
        this.flakeData.forEach((fd, idx) => {
            const scarGeo = this.createConchoidalFlake(fd.size * 0.8, fd.seed + 500);
            const scarMesh = new THREE.Mesh(scarGeo, this.scarMaterial.clone());
            
            const angle = fd.angle;
            scarMesh.position.set(
                Math.cos(angle) * 0.6,
                fd.height,
                Math.sin(angle) * 0.6
            );
            scarMesh.lookAt(0, fd.height, 0);
            scarMesh.scale.set(0.8, 0.4, 0.8);
            this.coreGroup.add(scarMesh);
            this.scarMeshes.push(scarMesh);
        });
    }
    
    detachAllFlakes() {
        this.flakeData.forEach((fd, idx) => {
            const flakeGeo = this.createConchoidalFlake(fd.size, fd.seed);
            const flakeMat = this.flakeMaterial.clone();
            const flake = new THREE.Mesh(flakeGeo, flakeMat);
            flake.castShadow = true;
            flake.receiveShadow = true;
            
            const angle = fd.angle;
            const radius = 0.8;
            flake.position.set(
                Math.cos(angle) * radius,
                fd.height,
                Math.sin(angle) * radius
            );
            flake.rotation.set(
                Math.random() * 0.5,
                Math.random() * 0.5,
                Math.random() * 0.5
            );
            
            flake.userData = {
                velocity: fd.ejectDir.clone().multiplyScalar(0.8 + this.force * 0.15),
                rotSpeed: fd.rotSpeed.clone(),
                delay: fd.delay,
                started: true,
                finished: false,
                age: 0
            };
            
            this.flakes.push(flake);
            this.scene.add(flake);
        });
    }
    
    shrinkCore() {
        const positions = this.core.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const v = this.coreOriginalVertices[i];
            const dist = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
            const factor = dist > 0.5 ? 0.82 : 0.95;
            positions.setX(i, v.x * factor);
            positions.setY(i, v.y * factor);
            positions.setZ(i, v.z * factor);
        }
        positions.needsUpdate = true;
        this.core.geometry.computeVertexNormals();
    }
    
    roughShapeCore() {
        const positions = this.core.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const v = this.coreOriginalVertices[i];
            const n = this.noise.noise3D(v.x * 5, v.y * 5, v.z * 5) * 0.08;
            positions.setX(i, v.x + n);
            positions.setY(i, v.y + n * 0.5);
            positions.setZ(i, v.z + n);
        }
        positions.needsUpdate = true;
        this.core.geometry.computeVertexNormals();
    }
    
    restoreCoreVertices() {
        const positions = this.core.geometry.attributes.position;
        for (let i = 0; i < this.coreOriginalVertices.length; i++) {
            positions.setX(i, this.coreOriginalVertices[i].x);
            positions.setY(i, this.coreOriginalVertices[i].y);
            positions.setZ(i, this.coreOriginalVertices[i].z);
        }
        positions.needsUpdate = true;
        this.core.geometry.computeVertexNormals();
    }
    
    emitStrikeParticles(hitPoint) {
        const period = periodData[this.currentPeriod];
        const forceMult = period.forceMultiplier || 1;
        const chipCount = 40;
        const sparkCount = 25;
        
        const chipPositions = this.particleSystem.geometry.attributes.position.array;
        for (let i = 0; i < chipCount; i++) {
            const idx = Math.floor(Math.random() * (chipPositions.length / 3));
            chipPositions[idx * 3] = hitPoint.x;
            chipPositions[idx * 3 + 1] = hitPoint.y;
            chipPositions[idx * 3 + 2] = hitPoint.z;
            
            const angle = Math.random() * Math.PI * 2;
            const elevation = Math.random() * Math.PI * 0.6;
            const speed = (0.03 + Math.random() * 0.05) * this.force * forceMult;
            
            this.particleVelocities[idx].set(
                Math.cos(angle) * Math.cos(elevation) * speed,
                Math.sin(elevation) * speed + 0.02,
                Math.sin(angle) * Math.cos(elevation) * speed
            );
            this.particleLifetimes[idx] = 1.0;
        }
        this.particleSystem.geometry.attributes.position.needsUpdate = true;
        this.particleSystem.visible = true;
        
        const sparkPositions = this.sparkSystem.geometry.attributes.position.array;
        for (let i = 0; i < sparkCount; i++) {
            const idx = Math.floor(Math.random() * (sparkPositions.length / 3));
            sparkPositions[idx * 3] = hitPoint.x;
            sparkPositions[idx * 3 + 1] = hitPoint.y;
            sparkPositions[idx * 3 + 2] = hitPoint.z;
            
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.08 + Math.random() * 0.12;
            
            this.sparkVelocities[idx].set(
                Math.cos(angle) * speed,
                0.05 + Math.random() * 0.1,
                Math.sin(angle) * speed
            );
            this.sparkLifetimes[idx] = 0.5 + Math.random() * 0.5;
        }
        this.sparkSystem.geometry.attributes.position.needsUpdate = true;
        this.sparkSystem.visible = true;
    }
    
    triggerCameraShake(intensity) {
        this.cameraShake.intensity = intensity * (0.5 + this.force * 0.1);
    }
    
    triggerCoreVibration(intensity) {
        this.coreVibration.intensity = intensity;
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const delta = this.clock.getDelta();
        const dt = Math.min(delta, 0.05);
        
        if (!this.isPlaying && this.isAutoRotate && this.coreGroup) {
            this.coreGroup.rotation.y += dt * 0.4;
        }
        
        if (this.isPlaying) {
            this.updateAnimation(dt);
        }
        
        this.updateCameraShake();
        this.updateCoreVibration();
        this.updateParticles(dt);
        this.updateSparks(dt);
        this.updateFlakes(dt);
        
        this.renderer.render(this.scene, this.camera);
    }
    
    updateCameraShake() {
        if (this.cameraShake.intensity > 0.001) {
            this.cameraShake.x = (Math.random() - 0.5) * this.cameraShake.intensity;
            this.cameraShake.y = (Math.random() - 0.5) * this.cameraShake.intensity;
            this.camera.position.x = this.cameraBasePos.x + this.cameraShake.x;
            this.camera.position.y = this.cameraBasePos.y + this.cameraShake.y;
            this.cameraShake.intensity *= this.cameraShake.decay;
        } else {
            this.camera.position.x = this.cameraBasePos.x;
            this.camera.position.y = this.cameraBasePos.y;
        }
    }
    
    updateCoreVibration() {
        if (this.coreVibration.intensity > 0.001 && this.coreGroup) {
            this.coreGroup.position.x = (Math.random() - 0.5) * this.coreVibration.intensity * 0.05;
            this.coreGroup.position.y = (Math.random() - 0.5) * this.coreVibration.intensity * 0.03;
            this.coreVibration.intensity *= this.coreVibration.decay;
        } else if (this.coreGroup) {
            if (!this.isPlaying) {
                this.coreGroup.position.x *= 0.9;
                this.coreGroup.position.y *= 0.9;
            }
        }
    }
    
    updateAnimation(delta) {
        const period = periodData[this.currentPeriod];
        this.animationTime += delta * 1000 * this.animationSpeed;
        this.stageProgress = Math.min(this.animationTime / this.stageDuration, 1);
        
        const t = this.stageProgress;
        const easeT = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        
        if (period.isNeolithic) {
            this.animateNeolithic(t, easeT);
        } else {
            this.animatePaleolithic(t, easeT);
        }
        
        if (this.stageProgress >= 1) {
            this.hasStruck = false;
            this.strikeCount = 0;
            if (this.currentStage < 3) {
                this.currentStage++;
                this.animationTime = 0;
                this.stageProgress = 0;
                if (this.onStageChange) this.onStageChange(this.currentStage);
            } else {
                this.isPlaying = false;
                if (this.onAnimationComplete) this.onAnimationComplete();
            }
        }
    }
    
    animatePaleolithic(t, easeT) {
        if (this.currentStage === 0) {
            this.animateInspectStage(easeT);
        } else if (this.currentStage === 1) {
            this.animatePlatformPrepStage(t, easeT);
        } else if (this.currentStage === 2) {
            this.animateStrikingStage(t, easeT);
        } else if (this.currentStage === 3) {
            this.animateFinishedStage(easeT);
        }
    }
    
    animateNeolithic(t, easeT) {
        if (this.currentStage === 0) {
            this.animateInspectStage(easeT);
        } else if (this.currentStage === 1) {
            this.animateRoughShapingStage(t, easeT);
        } else if (this.currentStage === 2) {
            this.animateGrindingStage(t, easeT);
        } else if (this.currentStage === 3) {
            this.animatePolishingStage(t, easeT);
        }
    }
    
    animateInspectStage(t) {
        if (this.coreGroup) {
            this.coreGroup.rotation.y = t * Math.PI * 1.2;
            this.coreGroup.position.y = Math.sin(t * Math.PI) * 0.15;
        }
    }
    
    animatePlatformPrepStage(t, easeT) {
        if (this.coreGroup) {
            this.coreGroup.rotation.y = Math.PI * 1.2 + easeT * Math.PI * 0.3;
        }
        
        const period = periodData[this.currentPeriod];
        const numSmallStrikes = period.isNeolithic ? 0 : 2;
        const strikeDuration = 0.35;
        
        for (let s = 0; s < numSmallStrikes; s++) {
            const strikeStart = 0.15 + s * 0.35;
            const strikeEnd = strikeStart + strikeDuration;
            
            if (t >= strikeStart && t <= strikeEnd) {
                const localT = (t - strikeStart) / strikeDuration;
                this.animateHammerSwing(localT, 0.6);
                
                if (localT > 0.85 && !this.hasStruck) {
                    this.hasStruck = true;
                    this.triggerCameraShake(0.3);
                    this.triggerCoreVibration(0.4);
                    this.emitStrikeParticles(new THREE.Vector3(0, 0.3, 0));
                }
            } else if (t > strikeEnd && t < strikeStart + 0.05) {
                this.hammerGroup.visible = false;
                this.hasStruck = false;
            }
        }
        
        if (t > strikeDuration * numSmallStrikes + 0.3) {
            const progress = (t - strikeDuration * numSmallStrikes - 0.3) / (1 - strikeDuration * numSmallStrikes - 0.3);
            if (this.core) {
                const positions = this.core.geometry.attributes.position;
                for (let i = 0; i < positions.count; i++) {
                    const v = this.coreOriginalVertices[i];
                    const dist = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
                    if (dist > 0.7 && v.y > 0) {
                        const flattenAmount = progress * 0.08;
                        positions.setY(i, v.y - flattenAmount);
                    }
                }
                positions.needsUpdate = true;
                this.core.geometry.computeVertexNormals();
            }
        }
        
        if (t >= 1) {
            this.addStrikeScars();
        }
    }
    
    animateStrikingStage(t, easeT) {
        const period = periodData[this.currentPeriod];
        const numStrikes = Math.min(period.flakeCount || 3, 4);
        const strikeGap = 0.85 / numStrikes;
        const strikeDuration = 0.6;
        
        let currentStrike = -1;
        for (let s = 0; s < numStrikes; s++) {
            const strikeStart = 0.05 + s * strikeGap;
            if (t >= strikeStart && t < strikeStart + strikeDuration) {
                currentStrike = s;
                break;
            }
        }
        
        if (currentStrike >= 0) {
            const strikeStart = 0.05 + currentStrike * strikeGap;
            const localT = (t - strikeStart) / strikeDuration;
            this.animateHammerSwing(localT, 1.0);
            
            if (localT > 0.82 && this.strikeCount <= currentStrike) {
                this.strikeCount = currentStrike + 1;
                this.triggerCameraShake(0.5 + this.force * 0.08);
                this.triggerCoreVibration(0.8);
                
                const hitAngle = this.flakeData[currentStrike] ? this.flakeData[currentStrike].angle : 0;
                const hitY = this.flakeData[currentStrike] ? this.flakeData[currentStrike].height : 0;
                this.emitStrikeParticles(new THREE.Vector3(
                    Math.cos(hitAngle) * 0.3,
                    hitY,
                    Math.sin(hitAngle) * 0.3
                ));
                
                if (this.flakeData[currentStrike]) {
                    const fd = this.flakeData[currentStrike];
                    const flakeGeo = this.createConchoidalFlake(fd.size, fd.seed);
                    const flake = new THREE.Mesh(flakeGeo, this.flakeMaterial.clone());
                    flake.castShadow = true;
                    flake.receiveShadow = true;
                    
                    flake.position.set(
                        Math.cos(fd.angle) * 0.7,
                        fd.height,
                        Math.sin(fd.angle) * 0.7
                    );
                    
                    flake.userData = {
                        velocity: fd.ejectDir.clone().multiplyScalar(0.6 + this.force * 0.12),
                        rotSpeed: fd.rotSpeed.clone(),
                        delay: 0,
                        started: true,
                        finished: false,
                        age: 0
                    };
                    
                    this.flakes.push(flake);
                    this.scene.add(flake);
                }
            }
        } else if (t < 0.05 || t > 0.05 + numStrikes * strikeGap + strikeDuration) {
            this.hammerGroup.visible = false;
        }
        
        if (t > 0.3) {
            const shrinkProgress = Math.min((t - 0.3) / 0.7, 1);
            const positions = this.core.geometry.attributes.position;
            for (let i = 0; i < positions.count; i++) {
                const v = this.coreOriginalVertices[i];
                const dist = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
                if (dist > 0.5) {
                    const factor = 1 - shrinkProgress * 0.12;
                    positions.setX(i, v.x * factor);
                    positions.setY(i, v.y * factor);
                    positions.setZ(i, v.z * factor);
                }
            }
            positions.needsUpdate = true;
            this.core.geometry.computeVertexNormals();
        }
    }
    
    animateFinishedStage(t) {
        if (this.core) {
            this.core.material = this.flakeMaterial.clone();
            if (this.isAutoRotate) {
                this.coreGroup.rotation.y += 0.01;
            }
            this.coreGroup.position.y = Math.sin(t * Math.PI * 3) * 0.05;
        }
    }
    
    animateRoughShapingStage(t, easeT) {
        const numStrikes = 3;
        const strikeGap = 0.28;
        const strikeDuration = 0.22;
        
        for (let s = 0; s < numStrikes; s++) {
            const strikeStart = 0.1 + s * strikeGap;
            if (t >= strikeStart && t < strikeStart + strikeDuration) {
                const localT = (t - strikeStart) / strikeDuration;
                this.animateHammerSwing(localT, 0.7);
                
                if (localT > 0.85 && this.strikeCount <= s) {
                    this.strikeCount = s + 1;
                    this.triggerCameraShake(0.25);
                    this.triggerCoreVibration(0.3);
                    this.emitStrikeParticles(new THREE.Vector3(0, 0, 0));
                }
            } else if (t > strikeStart + strikeDuration && t < strikeStart + strikeDuration + 0.05) {
                this.hammerGroup.visible = false;
            }
        }
        
        if (t > numStrikes * strikeGap + 0.2) {
            const progress = Math.min((t - numStrikes * strikeGap - 0.2) / 0.3, 1);
            const positions = this.core.geometry.attributes.position;
            for (let i = 0; i < positions.count; i++) {
                const v = this.coreOriginalVertices[i];
                const n = this.noise.noise3D(v.x * 5, v.y * 5, v.z * 5) * 0.06 * (1 - progress);
                positions.setX(i, v.x + n);
                positions.setY(i, v.y + n * 0.5);
                positions.setZ(i, v.z + n);
            }
            positions.needsUpdate = true;
            this.core.geometry.computeVertexNormals();
        }
    }
    
    animateGrindingStage(t, easeT) {
        const period = periodData[this.currentPeriod];
        
        if (t < 0.8) {
            this.coreGroup.position.x = Math.sin(t * 30) * 0.02;
            this.coreGroup.position.z = Math.cos(t * 20) * 0.01;
        } else {
            this.coreGroup.position.x *= 0.95;
            this.coreGroup.position.z *= 0.95;
        }
        
        const polishProgress = easeT;
        this.core.material.roughness = 0.92 - polishProgress * 0.7;
        this.core.material.metalness = 0.02 + polishProgress * 0.06;
        
        if (polishProgress > 0.3) {
            const restoreProgress = (polishProgress - 0.3) / 0.7;
            const positions = this.core.geometry.attributes.position;
            for (let i = 0; i < this.coreOriginalVertices.length; i++) {
                const orig = this.coreOriginalVertices[i];
                const current = {
                    x: positions.getX(i),
                    y: positions.getY(i),
                    z: positions.getZ(i)
                };
                positions.setX(i, current.x + (orig.x - current.x) * restoreProgress * 0.1);
                positions.setY(i, current.y + (orig.y - current.y) * restoreProgress * 0.1);
                positions.setZ(i, current.z + (orig.z - current.z) * restoreProgress * 0.1);
            }
            positions.needsUpdate = true;
            this.core.geometry.computeVertexNormals();
        }
    }
    
    animatePolishingStage(t, easeT) {
        this.core.material = this.polishedMaterial.clone();
        this.core.material.roughness = 0.25 - easeT * 0.13;
        this.core.material.metalness = 0.08 + easeT * 0.04;
        
        this.restoreCoreVertices();
        
        if (this.isAutoRotate) {
            this.coreGroup.rotation.y += 0.008;
        }
        this.coreGroup.position.y = Math.sin(t * Math.PI * 2) * 0.05;
    }
    
    animateHammerSwing(localT, power) {
        this.hammerGroup.visible = true;
        
        const windUp = localT < 0.7;
        let swingProgress;
        
        if (windUp) {
            swingProgress = localT / 0.7;
            const ease = 1 - Math.pow(1 - swingProgress, 2);
            
            this.hammerGroup.position.set(
                3.5 * ease,
                3.5 - ease * 1.5,
                2 * ease
            );
            this.hammerGroup.rotation.set(
                -0.3 * ease,
                0,
                -Math.PI * 0.4 * ease
            );
        } else {
            const strikeProgress = (localT - 0.7) / 0.3;
            const accelerate = strikeProgress * strikeProgress;
            
            this.hammerGroup.position.set(
                3.5 - accelerate * 3.8,
                2.0 - accelerate * 1.8,
                2 - accelerate * 1.5
            );
            this.hammerGroup.rotation.set(
                -0.3 + accelerate * 0.5,
                0,
                -Math.PI * 0.4 + accelerate * Math.PI * 0.5
            );
        }
    }
    
    updateParticles(delta) {
        if (!this.particleSystem.visible) return;
        
        const positions = this.particleSystem.geometry.attributes.position.array;
        let hasActive = false;
        
        for (let i = 0; i < positions.length / 3; i++) {
            if (this.particleLifetimes[i] <= 0) continue;
            
            this.particleLifetimes[i] -= delta * 1.5;
            const vel = this.particleVelocities[i];
            
            if (this.particleLifetimes[i] > 0) {
                positions[i * 3] += vel.x;
                positions[i * 3 + 1] += vel.y;
                positions[i * 3 + 2] += vel.z;
                
                vel.y -= 0.0015;
                vel.multiplyScalar(0.97);
                
                hasActive = true;
            } else {
                positions[i * 3 + 1] = -10;
            }
        }
        
        this.particleSystem.geometry.attributes.position.needsUpdate = true;
        this.particleSystem.material.opacity = Math.max(0.3, this.particleSystem.material.opacity * 0.99);
        
        if (!hasActive) {
            this.particleSystem.visible = false;
            this.particleSystem.material.opacity = 0.9;
        }
    }
    
    updateSparks(delta) {
        if (!this.sparkSystem.visible) return;
        
        const positions = this.sparkSystem.geometry.attributes.position.array;
        let hasActive = false;
        
        for (let i = 0; i < positions.length / 3; i++) {
            if (this.sparkLifetimes[i] <= 0) continue;
            
            this.sparkLifetimes[i] -= delta * 2.5;
            const vel = this.sparkVelocities[i];
            
            if (this.sparkLifetimes[i] > 0) {
                positions[i * 3] += vel.x;
                positions[i * 3 + 1] += vel.y;
                positions[i * 3 + 2] += vel.z;
                
                vel.y -= 0.003;
                vel.multiplyScalar(0.96);
                
                hasActive = true;
            } else {
                positions[i * 3 + 1] = -10;
            }
        }
        
        this.sparkSystem.geometry.attributes.position.needsUpdate = true;
        this.sparkSystem.material.opacity = Math.max(0, this.sparkSystem.material.opacity - delta * 0.5);
        
        if (!hasActive) {
            this.sparkSystem.visible = false;
            this.sparkSystem.material.opacity = 1.0;
        }
    }
    
    updateFlakes(delta) {
        this.flakes.forEach(flake => {
            const ud = flake.userData;
            if (!ud.started || ud.finished) return;
            
            ud.delay -= delta;
            if (ud.delay > 0) return;
            
            ud.age += delta;
            const vel = ud.velocity;
            const rotSpeed = ud.rotSpeed;
            
            flake.position.add(vel);
            vel.y -= 0.003;
            vel.multiplyScalar(0.995);
            
            flake.rotation.x += rotSpeed.x * delta;
            flake.rotation.y += rotSpeed.y * delta;
            flake.rotation.z += rotSpeed.z * delta;
            rotSpeed.multiplyScalar(0.99);
            
            if (flake.position.y < -1.7) {
                flake.position.y = -1.7;
                vel.y = Math.abs(vel.y) * 0.2;
                vel.x *= 0.5;
                vel.z *= 0.5;
                rotSpeed.multiplyScalar(0.3);
                
                if (vel.length() < 0.002) {
                    vel.set(0, 0, 0);
                    rotSpeed.set(0, 0, 0);
                    ud.finished = true;
                }
            }
            
            if (ud.age > 8) {
                ud.finished = true;
            }
        });
    }
    
    getCurrentStage() { return this.currentStage; }
    
    getStageLabel() {
        const period = periodData[this.currentPeriod];
        return period.stageLabels[this.currentStage];
    }
}
