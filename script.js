(function () {
    const {
        Engine, Render, Runner, Composite,
        MouseConstraint, Mouse, Bodies, Events, Body, Constraint
    } = Matter;

    const infoElement = document.getElementById('info');
    const debugElement = document.getElementById('debugInfo');

    const config = {
        chimes: [
            { x: -125, length: 140, note: 493.88, color: { h: 320, s: 90, l: 60 } }, // B4
            { x: -75, length: 250, note: 261.63, color: { h: 50, s: 93, l: 65 } }, // C4
            { x: -25, length: 180, note: 392.00, color: { h: 10, s: 90, l: 50 } },   // G4
            { x: 25, length: 200, note: 329.63, color: { h: 22, s: 90, l: 51 } },  // E4
            { x: 75, length: 160, note: 440.00, color: { h: 350, s: 90, l: 55 } }, // A4
            { x: 125, length: 220, note: 293.66, color: { h: 36, s: 90, l: 52 } },  // D4
        ],
        physics: {
            chimeWidth: 20, gravity: 0.6, damping: 0.05, restitution: 0.8
        },
        audio: {
            attackTime: 0.01,
            decayTime: 3,
            maxLightness: 95,
            maxGain: 0.3,
            maxEffectiveVelocity: 40,
            volumeCurvePower: 0.7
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

        infoElement.style.display = 'none';
        state.isAudioReady = true;
        console.log('Audio engine and chimes are ready.');
    }

    function createChime(chimeConfig, centerX) {
        const { x, length, note, color } = chimeConfig;
        const group = Body.nextGroup(true);
        const chimeBody = Bodies.rectangle(centerX + x, 150 + length / 2 + 50, config.physics.chimeWidth, length, {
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
            config: chimeConfig, physics: chimeBody, audio: audioComponent,
        };
        return chimeBody.instrument;
    }

    function createStriker(centerX) {
        const strikerBody = Bodies.circle(centerX, 450, 25, {
            restitution: 0.9, friction: 0, density: 0.01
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