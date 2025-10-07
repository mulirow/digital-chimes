(function () {
    const {
        Engine, Render, Runner, Composite,
        MouseConstraint, Mouse, Bodies, Events, Body, Constraint
    } = Matter;

    const infoElement = document.getElementById('info');
    const debugElement = document.getElementById('debugInfo');
    const windToggle = document.getElementById('windToggle');

    const noiseLibrary = {};
    (function (global) { var module = global.noise = {}, p = [151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225, 140, 36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148, 247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177, 33, 88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175, 74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122, 60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54, 65, 25, 63, 161, 1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64, 52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206, 59, 227, 47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213, 119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9, 129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104, 218, 246, 97, 228, 254, 34, 51, 156, 50, 210, 180, 184, 81, 181, 215, 249, 24, 251, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157, 66, 114, 67, 179, 162, 204, 144, 145, 236, 195, 193, 241, 121, 78, 222, 238, 29, 115, 4, 235, 128, 127, 243, 242, 72, 138, 45, 12, 150, 84, 176, 93]; function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10) } function lerp(t, a, b) { return a + t * (b - a) } function grad(hash, x, y, z) { var h = hash & 15, u = h < 8 ? x : y, v = h < 4 ? y : h == 12 || h == 14 ? x : z; return ((h & 1) == 0 ? u : -u) + ((h & 2) == 0 ? v : -v) } module.seed = function (seed) { if (seed > 0 && seed < 1) { seed *= 65536 } seed = Math.floor(seed); if (seed < 256) { seed |= seed << 8 } p = []; for (var i = 0; i < 256; i++) { var v = i & 1 ? p[i - 1] : p[Math.floor(i / 2)]; p.push(v ^ seed) } p = p.concat(p) }; module.simplex2 = function (xin, yin) { var n0, n1, n2, F2 = 0.5 * (Math.sqrt(3) - 1), s = (xin + yin) * F2, i = Math.floor(xin + s), j = Math.floor(yin + s), G2 = (3 - Math.sqrt(3)) / 6, t = (i + j) * G2, X0 = i - t, Y0 = j - t, x0 = xin - X0, y0 = yin - Y0, i1, j1; if (x0 > y0) { i1 = 1; j1 = 0 } else { i1 = 0; j1 = 1 } var x1 = x0 - i1 + G2, y1 = y0 - j1 + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2, ii = i & 255, jj = j & 255, gi0 = p[ii + p[jj]] % 12, gi1 = p[ii + i1 + p[jj + j1]] % 12, gi2 = p[ii + 1 + p[jj + 1]] % 12, t0 = 0.5 - x0 * x0 - y0 * y0; if (t0 < 0) n0 = 0; else { t0 *= t0; n0 = t0 * t0 * grad(gi0, x0, y0) } var t1 = 0.5 - x1 * x1 - y1 * y1; if (t1 < 0) n1 = 0; else { t1 *= t1; n1 = t1 * t1 * grad(gi1, x1, y1) } var t2 = 0.5 - x2 * x2 - y2 * y2; if (t2 < 0) n2 = 0; else { t2 *= t2; n2 = t2 * t2 * grad(gi2, x2, y2) } return 70 * (n0 + n1 + n2) }; module.simplex3 = function (xin, yin, zin) { var n0, n1, n2, n3, F3 = 1 / 3, s = (xin + yin + zin) * F3, i = Math.floor(xin + s), j = Math.floor(yin + s), k = Math.floor(zin + s), G3 = 1 / 6, t = (i + j + k) * G3, X0 = i - t, Y0 = j - t, Z0 = k - t, x0 = xin - X0, y0 = yin - Y0, z0 = zin - Z0, i1, j1, k1, i2, j2, k2; if (x0 >= y0) { if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0 } else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1 } else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1 } } else { if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1 } else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1 } else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0 } } var x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3, x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3, x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3, ii = i & 255, jj = j & 255, kk = k & 255, gi0 = p[ii + p[jj + p[kk]]] % 12, gi1 = p[ii + i1 + p[jj + j1 + p[kk + k1]]] % 12, gi2 = p[ii + i2 + p[jj + j2 + p[kk + k2]]] % 12, gi3 = p[ii + 1 + p[jj + 1 + p[kk + 1]]] % 12, t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0; if (t0 < 0) n0 = 0; else { t0 *= t0; n0 = t0 * t0 * grad(gi0, x0, y0, z0) } var t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1; if (t1 < 0) n1 = 0; else { t1 *= t1; n1 = t1 * t1 * grad(gi1, x1, y1, z1) } var t2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2; if (t2 < 0) n2 = 0; else { t2 *= t2; n2 = t2 * t2 * grad(gi2, x2, y2, z2) } var t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3; if (t3 < 0) n3 = 0; else { t3 *= t3; n3 = t3 * t3 * grad(gi3, x3, y3, z3) } return 32 * (n0 + n1 + n2 + n3) }; module.perlin2 = function (x, y) { var X = Math.floor(x) & 255, Y = Math.floor(y) & 255; x -= Math.floor(x); y -= Math.floor(y); var fx = fade(x), fy = fade(y), A = p[X] + Y, B = p[X + 1] + Y; return lerp(fy, lerp(fx, grad(p[A], x, y), grad(p[B], x - 1, y)), lerp(fx, grad(p[A + 1], x, y - 1), grad(p[B + 1], x - 1, y - 1))) }; module.perlin3 = function (x, y, z) { var X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255; x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z); var fx = fade(x), fy = fade(y), fz = fade(z), A = p[X] + Y, B = p[X + 1] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, BA = p[B] + Z, BB = p[B + 1] + Z; return lerp(fz, lerp(fy, lerp(fx, grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z)), lerp(fx, grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z))), lerp(fy, lerp(fx, grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1)), lerp(fx, grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1)))) }; module.noise = module.simplex3 })(noiseLibrary);

    const perlin = noiseLibrary.noise;
    perlin.seed(Math.random());


    const config = {
        chimes: [
            { x: -125, length: 140, note: 493.88, density: 0.5, color: { h: 320, s: 90, l: 60 } }, // B4
            { x: -75, length: 250, note: 261.63, density: 1.5, color: { h: 50, s: 93, l: 65 } }, // C4
            { x: -25, length: 180, note: 392.00, density: 0.9, color: { h: 10, s: 90, l: 50 } },   // G4
            { x: 25, length: 200, note: 329.63, density: 1.1, color: { h: 22, s: 90, l: 51 } },  // E4
            { x: 75, length: 160, note: 440.00, density: 0.7, color: { h: 350, s: 90, l: 55 } }, // A4
            { x: 125, length: 220, note: 293.66, density: 1.3, color: { h: 36, s: 90, l: 52 } },  // D4
        ],
        physics: {
            chimeWidth: 20, gravity: 0.4, damping: 0.05, restitution: 0.8
        },
        audio: {
            attackTime: 0.01,
            decayTime: 3,
            maxLightness: 95,
            maxGain: 0.3,
            maxEffectiveVelocity: 40,
            volumeCurvePower: 0.7
        },
        wind: {
            enabled: true,
            strength: 0.001,
            directionScale: 1000,
            directionOffset: 100,
            gustScale: 5000,
            gustOffset: 500,
            gustPower: 2
        }
    };

    const state = {
        engine: null,
        runner: null,
        render: null,
        audioContext: null,
        isAudioReady: false,
        instruments: [],
        reverbNode: null,
        striker: null,
        topBar: null
    };

    function init() {
        initPhysics();
        const startInteraction = () => initAudio().catch(console.error);
        window.addEventListener('mousedown', startInteraction, { once: true });
        window.addEventListener('touchstart', startInteraction, { once: true });
    }

    function initPhysics() {
        state.engine = Engine.create();
        state.engine.world.gravity.y = config.physics.gravity;

        state.render = Render.create({
            element: document.body,
            engine: state.engine,
            options: { width: window.innerWidth, height: window.innerHeight, wireframes: false, background: '#111' }
        });
        state.runner = Runner.create();

        const mouse = Mouse.create(state.render.canvas);
        const mouseConstraint = MouseConstraint.create(state.engine, {
            mouse: mouse,
            constraint: { stiffness: 0.2, render: { visible: false } }
        });

        Composite.add(state.engine.world, mouseConstraint);
        state.render.mouse = mouse;

        const worldCenterX = state.render.options.width / 2;
        state.topBar = Bodies.rectangle(worldCenterX, 150, 600, 20, { isStatic: true });
        Composite.add(state.engine.world, state.topBar);

        Render.run(state.render);
        Runner.run(state.runner, state.engine);

        Events.on(state.engine, 'beforeUpdate', updateLoop);
    }

    function initUI() {
        const panel = document.getElementById('config-panel');
        panel.innerHTML = '';

        // --- Wind Configuration ---
        const windSet = document.createElement('fieldset');
        const windLegend = document.createElement('legend');
        windLegend.textContent = 'Wind Settings';
        windSet.appendChild(windLegend);

        const windToggleLabel = document.createElement('label');
        windToggleLabel.innerHTML = '<span>Enable Wind</span><input type="checkbox">';
        const windToggleInput = windToggleLabel.querySelector('input');
        windToggleInput.checked = config.wind.enabled;
        windToggleInput.addEventListener('change', (e) => config.wind.enabled = e.target.checked);
        windSet.appendChild(windToggleLabel);

        windSet.appendChild(createSlider('Strength', { min: 0, max: 0.01, step: 0.0001, value: config.wind.strength }, (v) => config.wind.strength = v));
        windSet.appendChild(createSlider('Gust Scale', { min: 1000, max: 10000, step: 100, value: config.wind.gustScale }, (v) => config.wind.gustScale = v));
        windSet.appendChild(createSlider('Gust Power', { min: 0.5, max: 5, step: 0.1, value: config.wind.gustPower }, (v) => config.wind.gustPower = v));

        panel.appendChild(windSet);

        // --- Chimes Configuration ---
        const chimesSet = document.createElement('fieldset');
        const chimesLegend = document.createElement('legend');
        chimesLegend.textContent = 'Chime Settings';
        chimesSet.appendChild(chimesLegend);

        config.chimes.forEach((chime, index) => {
            const group = document.createElement('div');
            group.className = 'chime-group';
            group.style.borderColor = `hsl(${chime.color.h}, ${chime.color.s}%, ${chime.color.l}%)`;

            const updateChime = (prop, value) => {
                config.chimes[index][prop] = value;
                recreateChime(index);
            };

            group.appendChild(createSlider('Length', { min: 100, max: 300, step: 1, value: chime.length }, (v) => updateChime('length', v)));
            group.appendChild(createSlider('Note (Hz)', { min: 100, max: 800, step: 0.1, value: chime.note }, (v) => updateChime('note', v)));
            group.appendChild(createSlider('Position', { min: -200, max: 200, step: 1, value: chime.x }, (v) => updateChime('x', v)));
            group.appendChild(createSlider('Density', { min: 0.1, max: 5, step: 0.1, value: chime.density }, (v) => updateChime('density', v)));

            chimesSet.appendChild(group);
        });

        panel.appendChild(chimesSet);
    }

    async function setupReverb(audioContext, url) {
        try {
            const response = await fetch(url);
            const arrayBuffer = await response.arrayBuffer();
            const decodedAudio = await audioContext.decodeAudioData(arrayBuffer);

            const convolver = audioContext.createConvolver();
            convolver.buffer = decodedAudio;
            convolver.connect(audioContext.destination);
            console.log('Reverb ready.');
            return convolver;
        } catch (e) {
            console.error('Failed to load reverb impulse response:', e);
            return audioContext.destination;
        }
    }

    async function initAudio() {
        if (state.isAudioReady) return;

        state.audioContext = new (window.AudioContext || window.webkitAudioContext)();

        state.reverbNode = await setupReverb(state.audioContext, 'S1R1_M30.wav');

        const worldCenterX = state.render.options.width / 2;
        config.chimes.forEach(chimeConfig => {
            state.instruments.push(createChime(chimeConfig, worldCenterX));
        });

        state.striker = createStriker(worldCenterX);

        initCollisionHandler();
        initUI();
        infoElement.style.display = 'none';
        state.isAudioReady = true;
        console.log('Audio engine and chimes are ready.');
    }

    function createChime(chimeConfig, centerX) {
        const { x, length, note, density, color } = chimeConfig;
        const group = Body.nextGroup(true);

        const chimeBody = Bodies.rectangle(centerX + x, 150 + length / 2 + 50, config.physics.chimeWidth, length, {
            density: density,
            restitution: config.physics.restitution, friction: 0.1,
            collisionFilter: { group: group },
            render: { fillStyle: `hsl(${color.h}, ${color.s}%, ${color.l}%)` }
        });

        const constraint = Constraint.create({
            bodyB: chimeBody, pointB: { x: 0, y: -length / 2 },
            bodyA: state.topBar, pointA: { x: x, y: 0 },
            stiffness: 0.8, length: 50
        });

        Composite.add(state.engine.world, [chimeBody, constraint]);

        const fundamental = state.audioContext.createOscillator();
        fundamental.type = 'sine'; fundamental.frequency.value = note;

        const overtone1 = state.audioContext.createOscillator();
        overtone1.type = 'sine'; overtone1.frequency.value = note * 2.11;

        const overtone2 = state.audioContext.createOscillator();
        overtone2.type = 'sine'; overtone2.frequency.value = note * 3.47;

        const overtone1Gain = state.audioContext.createGain();
        overtone1Gain.gain.value = 0.6;

        const overtone2Gain = state.audioContext.createGain();
        overtone2Gain.gain.value = 0.4;

        const gainNode = state.audioContext.createGain();
        gainNode.gain.value = 0;

        fundamental.connect(gainNode);
        overtone1.connect(overtone1Gain).connect(gainNode);
        overtone2.connect(overtone2Gain).connect(gainNode);
        gainNode.connect(state.reverbNode);

        fundamental.start();
        overtone1.start();
        overtone2.start();

        const audioComponent = {
            oscillators: [fundamental, overtone1, overtone2],
            gainNode,
            trigger(intensity) {
                const now = state.audioContext.currentTime;
                gainNode.gain.cancelScheduledValues(now);
                gainNode.gain.setValueAtTime(gainNode.gain.value, now);
                gainNode.gain.linearRampToValueAtTime(intensity, now + config.audio.attackTime);
                gainNode.gain.exponentialRampToValueAtTime(0.0001, now + config.audio.decayTime);
            }
        };
        chimeBody.instrument = {
            config: chimeConfig, physics: chimeBody, constraint: constraint, audio: audioComponent,
        };
        return chimeBody.instrument;
    }

    function createStriker(centerX) {
        const strikerBody = Bodies.circle(centerX, 450, 25, {
            restitution: 0.9, friction: 0, density: 1
        });
        strikerBody.isStriker = true;
        const constraint = Constraint.create({
            bodyB: strikerBody, pointB: { x: 0, y: 0 },
            bodyA: state.topBar, pointA: { x: 0, y: 0 },
            stiffness: 0.1, length: 300
        });
        Composite.add(state.engine.world, [strikerBody, constraint]);
        return strikerBody;
    }

    function recreateChime(chimeIndex) {
        const oldInstrument = state.instruments[chimeIndex];
        if (!oldInstrument) return;

        oldInstrument.audio.oscillators.forEach(osc => osc.stop());
        oldInstrument.audio.gainNode.disconnect();

        Composite.remove(state.engine.world, [
            oldInstrument.physics,
            oldInstrument.constraint
        ]);

        const worldCenterX = state.render.options.width / 2;
        const newInstrument = createChime(config.chimes[chimeIndex], worldCenterX);

        state.instruments[chimeIndex] = newInstrument;
    }

    function createSlider(label, options, callback) {
        const container = document.createElement('label');
        const text = document.createElement('span');
        text.textContent = label;
        const input = document.createElement('input');
        input.type = 'range';
        Object.assign(input, options);

        input.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            callback(value);
        });

        container.appendChild(text);
        container.appendChild(input);
        return container;
    }

    function initCollisionHandler() {
        Events.on(state.engine, 'collisionStart', (event) => {
            for (let pair of event.pairs) {
                const { bodyA, bodyB } = pair;
                const velA = bodyA.velocity;
                const velB = bodyB.velocity;
                const combinedMagnitude = Math.sqrt(velA.x ** 2 + velA.y ** 2) +
                    Math.sqrt(velB.x ** 2 + velB.y ** 2);

                let normalizedVelocity = Math.min(combinedMagnitude / config.audio.maxEffectiveVelocity, 1.0);

                let curvedVelocity = Math.pow(normalizedVelocity, config.audio.volumeCurvePower);

                const intensity = curvedVelocity * config.audio.maxGain;

                if (intensity > 0.015) {
                    console.log(`Collision! Vel: ${combinedMagnitude.toFixed(2)}, Intensity: ${intensity.toFixed(2)}`);
                    if (bodyA.instrument) bodyA.instrument.audio.trigger(intensity);
                    if (bodyB.instrument) bodyB.instrument.audio.trigger(intensity);
                }
            }
        });
    }

    function updateDebugInfo() {
        if (!state.isAudioReady) return;
        const debugLines = state.instruments.map((inst, index) => {
            const gain = inst.audio.gainNode.gain.value.toFixed(4);
            return `Chime ${index + 1}: gain=${gain}`;
        });
        debugElement.innerHTML = debugLines.join('<br>');
    }

    function updateLoop() {
        if (!state.isAudioReady) return;

        if (config.wind.enabled) {
            const time = state.engine.timing.timestamp;
            const wind = config.wind;

            const directionNoise = perlin.noise(
                time / wind.directionScale,
                wind.directionOffset,
                0
            );

            const gustNoise = perlin.noise(
                time / wind.gustScale,
                wind.gustOffset,
                0
            );

            let gustEnvelope = (gustNoise + 1) / 2;

            gustEnvelope = Math.pow(gustEnvelope, wind.gustPower);

            const totalWindForce = directionNoise * gustEnvelope * wind.strength;

            const bodiesToAffect = [
                ...state.instruments.map(inst => inst.physics),
                state.striker
            ];

            bodiesToAffect.forEach(body => {
                Body.applyForce(body, body.position, {
                    x: totalWindForce * body.area,
                    y: 0
                });
            });
        }

        state.instruments.forEach(inst => {
            const gainValue = inst.audio.gainNode.gain.value;
            const gainAsPercent = Math.min(gainValue / config.audio.maxGain, 1.0);
            const baseLightness = inst.config.color.l;
            const newLightness = baseLightness + (config.audio.maxLightness - baseLightness) * gainAsPercent;
            inst.physics.render.fillStyle = `hsl(${inst.config.color.h}, ${inst.config.color.s}%, ${newLightness}%)`;
        });

        updateDebugInfo();
    }

    init();

})();