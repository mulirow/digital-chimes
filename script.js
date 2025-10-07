(function () {
    const {
        Engine, Render, Runner, Composite, Composites,
        MouseConstraint, Mouse, Bodies, Events, Body
    } = Matter;

    const infoElement = document.getElementById('info');
    const debugElement = document.getElementById('debugInfo');
    const timbreSelector = document.getElementById('timbreSelector');

    const config = {
        strings: [
            { y: 150, sections: 25, stiffness: 0.8, color: { h: 50, s: 93, l: 65 } },
            { y: 300, sections: 30, stiffness: 0.6, color: { h: 36, s: 90, l: 52 } },
            { y: 450, sections: 45, stiffness: 0.4, color: { h: 22, s: 90, l: 51 } },
            { y: 600, sections: 60, stiffness: 0.2, color: { h: 10, s: 90, l: 50 } }
        ],
        physics: {
            damping: 0.1
        },
        audio: {
            smoothingFactor: 0.98,
            gainMultiplier: 50,
            silenceThreshold: 0.02,
            maxLightness: 95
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
        allStringBodies: []
    };

    function init() {
        initPhysics();
        const startInteraction = () => initAudio().catch(console.error);
        window.addEventListener('mousedown', startInteraction, { once: true });
        window.addEventListener('touchstart', startInteraction, { once: true });
    }

    function initPhysics() {
        state.engine = Engine.create();
        state.engine.world.gravity.y = 0;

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

        state.mouseConstraint = mouseConstraint;
        Composite.add(state.engine.world, mouseConstraint);
        state.render.mouse = mouse;

        Render.run(state.render);
        Runner.run(state.runner, state.engine);

        Events.on(state.engine, 'afterUpdate', updateLoop);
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

        config.strings.forEach(stringConfig => {
            const newInstrument = createPluckableString(stringConfig);
            state.instruments.push(newInstrument);
        });

        state.allStringBodies = state.instruments.flatMap(inst => inst.physics.bodies);

        initUI();
        initStrumming();

        infoElement.style.display = 'none';
        state.isAudioReady = true;
        console.log('Audio engine and instruments are ready.');
    }

    function initUI() {
        timbreSelector.addEventListener('change', (event) => {
            const newType = event.target.value;
            state.instruments.forEach(inst => {
                inst.audio.oscillators.forEach(osc => {
                    osc.type = newType;
                });
            });
        });
    }

    function initStrumming() {
        Events.on(state.mouseConstraint, 'startdrag', (event) => {
            const body = event.body;
            const instrument = state.instruments.find(inst => inst.physics.bodies.includes(body));

            if (instrument) {
                console.log(`%cSTART DRAG on String Body`, 'color: #03A9F4; font-weight: bold;', body.id);

                Body.applyForce(body, body.position, { x: 0, y: -0.2 * body.mass });

                state.mouseConstraint.body = null;
                state.mouseConstraint.constraint.bodyB = null;
                console.log(`%cRELEASED Body Immediately`, 'color: #FFC107;');
            }
        });
    }

    /**
     * Factory function to create a single string instrument.
     * @param {object} stringConfig - Configuration for one string from config.strings.
     * @returns {object} An instrument object containing physics and audio components.
     */
    function createPluckableString(stringConfig) {
        const { y, sections, stiffness, color } = stringConfig;

        // --- Physics Component ---
        const string = Composites.stack(100, y, sections, 1, 15, 0, (x, y) =>
            Bodies.circle(x, y, 5, { restitution: 0.5, friction: 0.1 })
        );
        Composites.chain(string, 0.5, 0, -0.5, 0, {
            stiffness: stiffness,
            length: 0,
            damping: config.physics.damping,
            render: { type: 'line', strokeStyle: `hsl(${color.h}, ${color.s}%, ${color.l}%)` }
        });
        Composite.add(state.engine.world, string);
        Matter.Body.setStatic(string.bodies[0], true);
        Matter.Body.setStatic(string.bodies[string.bodies.length - 1], true);

        // --- Audio Component ---
        const minStiffness = 0.2;
        const maxStiffness = 0.8;
        const minFreq = 110;
        const maxFreq = 440;

        const stiffnessRatio = (stiffness - minStiffness) / (maxStiffness - minStiffness);
        const baseFrequency = minFreq + (stiffnessRatio * (maxFreq - minFreq));

        const fundamental = state.audioContext.createOscillator();
        fundamental.type = timbreSelector.value;
        fundamental.frequency.setValueAtTime(baseFrequency, state.audioContext.currentTime);

        const overtone = state.audioContext.createOscillator();
        overtone.type = timbreSelector.value;
        overtone.frequency.setValueAtTime(baseFrequency * 2, state.audioContext.currentTime);

        const overtoneGain = state.audioContext.createGain();
        overtoneGain.gain.setValueAtTime(0.5, state.audioContext.currentTime);

        const gainNode = state.audioContext.createGain();
        gainNode.gain.setValueAtTime(0, state.audioContext.currentTime);

        fundamental.connect(gainNode);
        overtone.connect(overtoneGain).connect(gainNode);
        gainNode.connect(state.reverbNode);

        fundamental.start();
        overtone.start();

        // --- Instrument Object ---
        return {
            config: stringConfig,
            physics: string,
            audio: { oscillators: [fundamental, overtone], gainNode },
            measurement: {
                maxVelocity: 0
            }
        };
    }

    function updateDebugInfo() {
        if (!state.isAudioReady) return;

        const debugLines = state.instruments.map((inst, index) => {
            const vel = inst.measurement.maxVelocity.toFixed(4);
            const gain = inst.audio.gainNode.gain.value.toFixed(4);
            return `String ${index + 1}: vel=${vel}, gain=${gain}`;
        });

        debugElement.innerHTML = debugLines.join('<br>');
    }

    function updateLoop() {
        if (!state.isAudioReady) return;

        state.instruments.forEach(inst => {
            // Amplitude to Gain Mapping
            let currentMaxVelocity = 0;
            for (let i = 1; i < inst.physics.bodies.length - 1; i++) {
                const vel = Math.abs(inst.physics.bodies[i].velocity.y);
                if (vel > currentMaxVelocity) currentMaxVelocity = vel;
            }

            if (currentMaxVelocity > inst.measurement.maxVelocity) {
                inst.measurement.maxVelocity = currentMaxVelocity;
            } else {
                inst.measurement.maxVelocity *= config.audio.smoothingFactor;
            }

            let targetGain;
            if (inst.measurement.maxVelocity < config.audio.silenceThreshold) {
                inst.measurement.maxVelocity = 0;
                targetGain = 0;
            } else {
                targetGain = Math.min(Math.max(inst.measurement.maxVelocity / config.audio.gainMultiplier, 0), 0.5);
            }

            inst.audio.gainNode.gain.cancelScheduledValues(state.audioContext.currentTime);
            inst.audio.gainNode.gain.setTargetAtTime(targetGain, state.audioContext.currentTime, 0.02);

            // Visual feedback
            const baseLightness = inst.config.color.l;
            const maxLightness = config.audio.maxLightness;

            const gainAsPercent = targetGain / 0.5;
            const newLightness = baseLightness + (maxLightness - baseLightness) * gainAsPercent;

            const newColor = `hsl(${inst.config.color.h}, ${inst.config.color.s}%, ${newLightness}%)`;

            inst.physics.constraints.forEach(c => {
                c.render.strokeStyle = newColor;
            });
        });

        updateDebugInfo();
    }

    init();

})();