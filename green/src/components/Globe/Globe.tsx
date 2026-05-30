import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useClimateStore } from '../../store/useClimateStore';
import { climateZones } from '../../data/climateZones';

const Globe = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const earthRef = useRef<THREE.Group | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const isDraggingPerformedRef = useRef(false);
  const dragStartPosRef = useRef({ x: 0, y: 0 });
  const previousMouseRef = useRef({ x: 0, y: 0 });
  
  const { selectedZone, setSelectedZone, showLatitudeLines } = useClimateStore();

  const createVegetationTexture = (zoneId: string, color: string): THREE.Texture => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    
    ctx.fillStyle = color + '50';
    ctx.fillRect(0, 0, 256, 256);
    
    const patterns: Record<string, () => void> = {
      'equatorial': () => {
        ctx.fillStyle = color + '80';
        for (let i = 0; i < 40; i++) {
          const x = Math.random() * 256;
          const y = Math.random() * 256;
          const size = 8 + Math.random() * 15;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = color + '60';
          ctx.fillRect(x - 2, y - size - 5, 4, size + 10);
          ctx.fillStyle = color + '80';
        }
      },
      'tropical-savanna': () => {
        ctx.fillStyle = color + '70';
        for (let i = 0; i < 20; i++) {
          const x = Math.random() * 256;
          const y = Math.random() * 256;
          ctx.beginPath();
          ctx.arc(x, y, 6 + Math.random() * 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#8B451380';
          ctx.fillRect(x - 1, y, 2, 15 + Math.random() * 10);
          ctx.fillStyle = color + '70';
        }
        ctx.fillStyle = color + '40';
        for (let i = 0; i < 100; i++) {
          ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
        }
      },
      'desert': () => {
        ctx.fillStyle = '#D2B48C' + '60';
        for (let i = 0; i < 15; i++) {
          ctx.fillStyle = color + '90';
          const x = Math.random() * 256;
          const y = Math.random() * 256;
          for (let j = 0; j < 5; j++) {
            ctx.fillRect(x + j * 3 - 6, y - j * 4, 2, 15 + j * 2);
          }
        }
        ctx.fillStyle = '#F5DEB3' + '50';
        for (let i = 0; i < 80; i++) {
          ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
        }
      },
      'mediterranean': () => {
        ctx.fillStyle = color + '70';
        for (let i = 0; i < 30; i++) {
          const x = Math.random() * 256;
          const y = Math.random() * 256;
          ctx.beginPath();
          ctx.ellipse(x, y, 5 + Math.random() * 5, 8 + Math.random() * 5, Math.random() * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      'temperate-forest': () => {
        ctx.fillStyle = color + '70';
        for (let i = 0; i < 35; i++) {
          const x = Math.random() * 256;
          const y = Math.random() * 256;
          ctx.beginPath();
          ctx.moveTo(x, y - 15);
          ctx.lineTo(x - 10, y + 8);
          ctx.lineTo(x + 10, y + 8);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#8B4513' + '80';
          ctx.fillRect(x - 2, y + 8, 4, 12);
          ctx.fillStyle = color + '70';
        }
      },
      'taiga': () => {
        ctx.fillStyle = color + '70';
        for (let i = 0; i < 45; i++) {
          const x = Math.random() * 256;
          const y = Math.random() * 256;
          ctx.beginPath();
          ctx.moveTo(x, y - 20);
          ctx.lineTo(x - 8, y + 5);
          ctx.lineTo(x + 8, y + 5);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(x, y - 12);
          ctx.lineTo(x - 6, y + 10);
          ctx.lineTo(x + 6, y + 10);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#654321' + '90';
          ctx.fillRect(x - 2, y + 10, 4, 8);
          ctx.fillStyle = color + '70';
        }
      },
      'tundra': () => {
        ctx.fillStyle = color + '50';
        for (let i = 0; i < 25; i++) {
          const x = Math.random() * 256;
          const y = Math.random() * 256;
          ctx.fillStyle = '#90EE90' + '70';
          ctx.beginPath();
          ctx.arc(x, y, 3 + Math.random() * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#FFFFFF' + '40';
        for (let i = 0; i < 60; i++) {
          ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
        }
      },
      'polar-ice': () => {
        ctx.fillStyle = '#FFFFFF' + '60';
        for (let i = 0; i < 100; i++) {
          ctx.fillRect(Math.random() * 256, Math.random() * 256, 4, 4);
        }
        ctx.fillStyle = '#E0FFFF' + '50';
        for (let i = 0; i < 40; i++) {
          const x = Math.random() * 256;
          const y = Math.random() * 256;
          ctx.beginPath();
          for (let j = 0; j < 6; j++) {
            const angle = (j / 6) * Math.PI * 2;
            const len = 8 + Math.random() * 4;
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
          }
          ctx.strokeStyle = '#ADD8E6' + '80';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    };
    
    (patterns[zoneId] || patterns['equatorial'])();
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c1929);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 4;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(5, 3, 5);
    scene.add(directionalLight);

    const createStars = () => {
      const starsGeometry = new THREE.BufferGeometry();
      const starCount = 3000;
      const positions = new Float32Array(starCount * 3);
      
      for (let i = 0; i < starCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 80;
        positions[i + 1] = (Math.random() - 0.5) * 80;
        positions[i + 2] = (Math.random() - 0.5) * 80;
      }
      
      starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.02,
        transparent: true,
        opacity: 0.9
      });
      
      return new THREE.Points(starsGeometry, starsMaterial);
    };
    scene.add(createStars());

    const earthGroup = new THREE.Group();
    earthRef.current = earthGroup;
    scene.add(earthGroup);

    const createEarthSphere = () => {
      const geometry = new THREE.SphereGeometry(1.5, 64, 64);
      const material = new THREE.MeshPhongMaterial({
        color: 0x0a1628,
        emissive: 0x0c1929,
        shininess: 5,
        transparent: true,
        opacity: 0.85
      });
      const sphere = new THREE.Mesh(geometry, material);
      return sphere;
    };
    earthGroup.add(createEarthSphere());

    const createClimateZones = () => {
      const zonesGroup = new THREE.Group();
      
      climateZones.forEach((zone) => {
        const latMin = zone.latitudeRange.min * (Math.PI / 180);
        const latMax = zone.latitudeRange.max * (Math.PI / 180);
        const phiStart = Math.PI / 2 - latMax;
        const phiLength = latMax - latMin;

        const vegetationTexture = createVegetationTexture(zone.id, zone.color);
        vegetationTexture.repeat.set(8, 2);

        const createZoneMesh = (isNorth: boolean) => {
          const geometry = new THREE.SphereGeometry(
            1.52,
            64,
            32,
            0,
            Math.PI * 2,
            isNorth ? phiStart : Math.PI - phiStart - phiLength,
            phiLength
          );
          
          const material = new THREE.MeshPhongMaterial({
            map: vegetationTexture,
            transparent: true,
            opacity: selectedZone?.id === zone.id ? 0.9 : 0.7,
            emissive: new THREE.Color(zone.color),
            emissiveIntensity: selectedZone?.id === zone.id ? 0.2 : 0.05,
            shininess: 2
          });
          
          const mesh = new THREE.Mesh(geometry, material);
          mesh.userData = { zoneId: zone.id, texture: vegetationTexture };
          return mesh;
        };

        zonesGroup.add(createZoneMesh(true));
        zonesGroup.add(createZoneMesh(false));
      });
      
      return zonesGroup;
    };
    
    const climateZonesMesh = createClimateZones();
    climateZonesMesh.name = 'climateZones';
    earthGroup.add(climateZonesMesh);

    const createLatitudeLines = () => {
      const linesGroup = new THREE.Group();
      const latitudes = [-80, -66, -50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 66, 80];
      
      latitudes.forEach(lat => {
        const phi = (90 - lat) * (Math.PI / 180);
        const radius = 1.54 * Math.sin(phi);
        const y = 1.54 * Math.cos(phi);
        
        const points: THREE.Vector3[] = [];
        for (let i = 0; i <= 128; i++) {
          const theta = (i / 128) * Math.PI * 2;
          points.push(new THREE.Vector3(
            radius * Math.cos(theta),
            y,
            radius * Math.sin(theta)
          ));
        }
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({ 
          color: 0xffffff, 
          transparent: true, 
          opacity: lat === 0 ? 0.7 : 0.25 
        });
        const line = new THREE.Line(geometry, material);
        linesGroup.add(line);
      });
      
      return linesGroup;
    };
    const latitudeLines = createLatitudeLines();
    latitudeLines.name = 'latitudeLines';
    latitudeLines.visible = showLatitudeLines;
    earthGroup.add(latitudeLines);

    const createAtmosphere = () => {
      const geometry = new THREE.SphereGeometry(1.68, 64, 64);
      const material = new THREE.MeshPhongMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.12,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending
      });
      return new THREE.Mesh(geometry, material);
    };
    earthGroup.add(createAtmosphere());

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const DRAG_THRESHOLD = 5;

    const handleMouseMove = (event: MouseEvent) => {
      if (!containerRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDraggingRef.current && earthRef.current) {
        const deltaX = event.clientX - previousMouseRef.current.x;
        const deltaY = event.clientY - previousMouseRef.current.y;
        
        earthRef.current.rotation.y += deltaX * 0.005;
        earthRef.current.rotation.x += deltaY * 0.005;
        earthRef.current.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, earthRef.current.rotation.x));

        const totalDragDelta = Math.abs(event.clientX - dragStartPosRef.current.x) + Math.abs(event.clientY - dragStartPosRef.current.y);
        if (totalDragDelta > DRAG_THRESHOLD) {
          isDraggingPerformedRef.current = true;
        }
      }
      
      previousMouseRef.current = { x: event.clientX, y: event.clientY };
    };

    const handleMouseDown = (event: MouseEvent) => {
      isDraggingRef.current = true;
      isDraggingPerformedRef.current = false;
      dragStartPosRef.current = { x: event.clientX, y: event.clientY };
      previousMouseRef.current = { x: event.clientX, y: event.clientY };
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleClick = (event: MouseEvent) => {
      if (isDraggingPerformedRef.current) {
        isDraggingPerformedRef.current = false;
        return;
      }
      
      if (!containerRef.current || !earthRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const zonesMesh = earthRef.current.getObjectByName('climateZones');
      if (!zonesMesh) return;

      const intersects = raycaster.intersectObjects(zonesMesh.children, true);
      if (intersects.length > 0) {
        let zoneId = intersects[0].object.userData.zoneId;
        const zone = climateZones.find(z => z.id === zoneId);
        if (zone) {
          setSelectedZone(selectedZone?.id === zoneId ? null : zone);
        }
      }
    };

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (!cameraRef.current) return;
      
      const zoomSpeed = 0.001;
      cameraRef.current.position.z += event.deltaY * zoomSpeed;
      cameraRef.current.position.z = Math.max(2.5, Math.min(8, cameraRef.current.position.z));
    };

    containerRef.current.addEventListener('mousemove', handleMouseMove);
    containerRef.current.addEventListener('mousedown', handleMouseDown);
    containerRef.current.addEventListener('mouseup', handleMouseUp);
    containerRef.current.addEventListener('mouseleave', handleMouseUp);
    containerRef.current.addEventListener('click', handleClick);
    containerRef.current.addEventListener('wheel', handleWheel, { passive: false });

    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return;
      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      
      if (earthRef.current && !isDraggingRef.current) {
        earthRef.current.rotation.y += 0.0008;
      }
      
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (containerRef.current) {
        containerRef.current.removeEventListener('mousemove', handleMouseMove);
        containerRef.current.removeEventListener('mousedown', handleMouseDown);
        containerRef.current.removeEventListener('mouseup', handleMouseUp);
        containerRef.current.removeEventListener('mouseleave', handleMouseUp);
        containerRef.current.removeEventListener('click', handleClick);
        containerRef.current.removeEventListener('wheel', handleWheel);
        if (renderer.domElement.parentNode === containerRef.current) {
          containerRef.current.removeChild(renderer.domElement);
        }
      }
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [selectedZone, setSelectedZone, showLatitudeLines]);

  useEffect(() => {
    if (!earthRef.current) return;
    const zonesMesh = earthRef.current.getObjectByName('climateZones');
    if (!zonesMesh) return;

    zonesMesh.children.forEach((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.material) {
        const material = mesh.material as THREE.MeshPhongMaterial;
        const zoneId = mesh.userData.zoneId;
        material.opacity = selectedZone?.id === zoneId ? 0.9 : 0.7;
        material.emissiveIntensity = selectedZone?.id === zoneId ? 0.2 : 0.05;
      }
    });
  }, [selectedZone]);

  useEffect(() => {
    if (!earthRef.current) return;
    const linesMesh = earthRef.current.getObjectByName('latitudeLines');
    if (linesMesh) {
      linesMesh.visible = showLatitudeLines;
    }
  }, [showLatitudeLines]);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'none' }}
    />
  );
};

export default Globe;
