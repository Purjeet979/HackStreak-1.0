// Advanced Focus Flow - Enhanced Generative Music Application with Mood Backgrounds
class AdvancedFocusFlow {
    constructor() {
        this.audioContext = null;
        this.isPlaying = false;
        this.isMuted = false;
        this.isPaused = false;
        this.currentSession = null;
        this.sessionStartTime = null;
        this.pausedTime = 0;
        this.sessionDuration = 30 * 60 * 1000; // 30 minutes default
        this.animationId = null;
        this.timerInterval = null;
        this.particleInterval = null;
        
        // Enhanced audio nodes
        this.audioNodes = {
            masterGain: null,
            analyzer: null,
            convolver: null,
            compressor: null,
            delay: null,
            filter: null,
            spatialPanner: null,
            layers: {}
        };
        
        // Visualization
        this.visualizerData = new Uint8Array(1024);
        this.visualizerMode = 'circular';
        this.canvas = null;
        this.canvasContext = null;
        
        // Music generation
        this.settings = {
            mood: 'Calm',
            tempo: 80,
            key: 'C Major',
            complexity: 'Medium',
            sessionLength: 30,
            volume: 0.7,
            binauralBeats: false,
            adaptiveEvolution: false,
            spatialAudio: false
        };

        // Enhanced musical data with mood-specific configurations
        this.moodData = {
            "Calm": {
                "color": "#4FC3F7",
                "secondaryColor": "#81C784",
                "gradient": ["#4FC3F7", "#81C784"],
                "instruments": ["pad", "arpeggio", "bass", "nature"],
                "tempo": {"min": 60, "max": 80},
                "chords": [0, 5, 3, 4],
                "effects": ["reverb", "lowpass"],
                "backgroundId": "calmBg"
            },
            "Energetic": {
                "color": "#FF7043",
                "secondaryColor": "#FFAB40",
                "gradient": ["#FF7043", "#FFAB40"],
                "instruments": ["lead", "bass", "percussion", "synth"],
                "tempo": {"min": 100, "max": 120},
                "chords": [0, 3, 4, 0],
                "effects": ["compression", "highpass"],
                "backgroundId": "energeticBg"
            },
            "Ambient": {
                "color": "#AB47BC",
                "secondaryColor": "#7E57C2",
                "gradient": ["#7E57C2", "#AB47BC"],
                "instruments": ["pad", "texture", "drone", "atmosphere"],
                "tempo": {"min": 40, "max": 70},
                "chords": [0, 2, 5, 3],
                "effects": ["reverb", "delay", "chorus"],
                "backgroundId": "ambientBg"
            },
            "Nature-inspired": {
                "color": "#66BB6A",
                "secondaryColor": "#4CAF50",
                "gradient": ["#4CAF50", "#81C784"],
                "instruments": ["organic", "water", "birds", "wind"],
                "tempo": {"min": 50, "max": 90},
                "chords": [5, 3, 0, 4],
                "effects": ["reverb", "stereo-delay"],
                "backgroundId": "natureBg"
            }
        };

        this.scales = {
            'C Major': [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88],
            'G Major': [392.00, 440.00, 493.88, 523.25, 587.33, 659.25, 739.99],
            'D Major': [293.66, 329.63, 369.99, 392.00, 440.00, 493.88, 554.37],
            'A Major': [440.00, 493.88, 554.37, 587.33, 659.25, 739.99, 830.61],
            'F Major': [349.23, 392.00, 440.00, 466.16, 523.25, 587.33, 659.25],
            'C Minor': [261.63, 293.66, 311.13, 349.23, 392.00, 415.30, 466.16],
            'A Minor': [440.00, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99],
            'E Minor': [329.63, 369.99, 392.00, 440.00, 493.88, 523.25, 587.33],
            'B Minor': [493.88, 554.37, 587.33, 659.25, 739.99, 783.99, 880.00],
            'F# Minor': [369.99, 415.30, 440.00, 493.88, 554.37, 587.33, 659.25]
        };

        this.instrumentTypes = {
            "pad": {"waveform": "sine", "attack": 2.0, "decay": 1.0},
            "lead": {"waveform": "sawtooth", "attack": 0.1, "decay": 0.5},
            "bass": {"waveform": "triangle", "attack": 0.1, "decay": 1.0},
            "percussion": {"waveform": "square", "attack": 0.01, "decay": 0.1}
        };

        this.init();
    }

    async init() {
        // Show loading screen
        this.showLoading();
        
        try {
            // Initialize audio context with user gesture handling
            await this.initializeAudio();
            
            // Setup UI
            this.setupUI();
            this.setupVisualizer();
            this.setupParticleSystem();
            this.setupMoodBackgrounds();
            
            // Load settings
            this.loadSettings();
            
            // Apply initial mood styling and background
            this.applyMoodStyling();
            this.switchMoodBackground(this.settings.mood);
            
            // Hide loading screen
            this.hideLoading();
            
            // Welcome animation
            this.playWelcomeAnimation();
            
        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.showError('Failed to initialize audio. Please check your browser settings.');
            this.hideLoading();
        }
    }

    async initializeAudio() {
        // Create audio context but don't start it until user interaction
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Setup audio effects
        await this.setupAudioEffects();
    }

    async setupAudioEffects() {
        // Master gain
        this.audioNodes.masterGain = this.audioContext.createGain();
        this.audioNodes.masterGain.connect(this.audioContext.destination);
        
        // Analyzer for visualization
        this.audioNodes.analyzer = this.audioContext.createAnalyser();
        this.audioNodes.analyzer.fftSize = 2048;
        this.audioNodes.analyzer.smoothingTimeConstant = 0.8;
        
        // Convolver for reverb
        this.audioNodes.convolver = this.audioContext.createConvolver();
        this.audioNodes.convolver.buffer = await this.createReverbBuffer();
        
        // Compressor
        this.audioNodes.compressor = this.audioContext.createDynamicsCompressor();
        this.audioNodes.compressor.threshold.value = -24;
        this.audioNodes.compressor.knee.value = 30;
        this.audioNodes.compressor.ratio.value = 12;
        this.audioNodes.compressor.attack.value = 0.003;
        this.audioNodes.compressor.release.value = 0.25;
        
        // Delay
        this.audioNodes.delay = this.audioContext.createDelay();
        this.audioNodes.delay.delayTime.value = 0.3;
        
        // Filter
        this.audioNodes.filter = this.audioContext.createBiquadFilter();
        this.audioNodes.filter.type = 'lowpass';
        this.audioNodes.filter.frequency.value = 8000;
        
        // Spatial panner
        if (this.audioContext.createPanner) {
            this.audioNodes.spatialPanner = this.audioContext.createPanner();
            this.audioNodes.spatialPanner.panningModel = 'HRTF';
            this.audioNodes.spatialPanner.distanceModel = 'inverse';
        }
    }

    async createReverbBuffer() {
        const sampleRate = this.audioContext.sampleRate;
        const length = sampleRate * 3; // 3 seconds
        const buffer = this.audioContext.createBuffer(2, length, sampleRate);
        
        for (let channel = 0; channel < 2; channel++) {
            const channelData = buffer.getChannelData(channel);
            for (let i = 0; i < length; i++) {
                channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
            }
        }
        
        return buffer;
    }

    setupMoodBackgrounds() {
        // Initialize background system
        const backgroundLayers = document.querySelectorAll('.background-layer');
        
        // Ensure only the default mood background is visible
        backgroundLayers.forEach(layer => {
            layer.classList.remove('active');
        });
        
        // Activate the initial mood background
        const initialBg = document.getElementById(this.moodData[this.settings.mood].backgroundId);
        if (initialBg) {
            initialBg.classList.add('active');
        }
    }

    switchMoodBackground(mood) {
        console.log('Switching background to mood:', mood);
        
        // Get mood configuration
        const moodConfig = this.moodData[mood];
        if (!moodConfig) return;
        
        // Hide all background layers
        document.querySelectorAll('.background-layer').forEach(layer => {
            layer.classList.remove('active');
        });
        
        // Show the selected mood background
        const targetBg = document.getElementById(moodConfig.backgroundId);
        if (targetBg) {
            setTimeout(() => {
                targetBg.classList.add('active');
            }, 100); // Small delay for smooth transition
        }
        
        // Update body mood attribute for CSS styling
        document.body.setAttribute('data-mood', mood);
        
        // Update CSS custom properties for mood colors
        const root = document.documentElement;
        root.style.setProperty('--mood-primary', moodConfig.color);
        root.style.setProperty('--mood-secondary', moodConfig.secondaryColor);
        
        console.log('Background switched to:', moodConfig.backgroundId);
    }

    setupUI() {
        console.log('Setting up UI...');
        
        // Play/Pause button
        const playBtn = document.getElementById('playBtn');
        if (playBtn) {
            playBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Play button clicked');
                await this.togglePlayback();
            });
        }

        // Stop button
        const stopBtn = document.getElementById('stopBtn');
        if (stopBtn) {
            stopBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Stop button clicked');
                this.stopSession();
            });
        }

        // Shuffle button
        const shuffleBtn = document.getElementById('shuffleBtn');
        if (shuffleBtn) {
            shuffleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Shuffle button clicked');
                this.shuffleSettings();
            });
        }

        // Volume controls
        const volumeSlider = document.getElementById('volumeSlider');
        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                console.log('Volume changed to:', e.target.value);
                this.setVolume(e.target.value);
            });
        }

        const muteBtn = document.getElementById('muteBtn');
        if (muteBtn) {
            muteBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Mute button clicked');
                this.toggleMute();
            });
        }

        // Visualizer mode buttons
        document.querySelectorAll('.viz-mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const mode = e.target.dataset.mode;
                console.log('Visualizer mode changed to:', mode);
                this.setVisualizerMode(mode);
            });
        });

        // Mood cards - Enhanced with hover preview
        document.querySelectorAll('.mood-card').forEach(card => {
            // Click handler
            card.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const mood = card.dataset.mood;
                console.log('Mood card clicked:', mood);
                if (mood) {
                    this.setMood(mood);
                }
            });
            
            // Hover preview
            card.addEventListener('mouseenter', (e) => {
                const mood = card.dataset.mood;
                if (mood && mood !== this.settings.mood && !this.isPlaying) {
                    this.previewMoodBackground(mood);
                }
            });
            
            card.addEventListener('mouseleave', (e) => {
                if (!this.isPlaying) {
                    // Return to current mood background
                    this.switchMoodBackground(this.settings.mood);
                }
            });
        });

        // Mood preview buttons
        document.querySelectorAll('.mood-preview-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const mood = btn.dataset.mood;
                console.log('Mood preview clicked:', mood);
                if (mood) {
                    this.previewMood(mood);
                }
            });
        });

        // Tempo control
        const tempoSlider = document.getElementById('tempoSlider');
        if (tempoSlider) {
            tempoSlider.addEventListener('input', (e) => {
                console.log('Tempo changed to:', e.target.value);
                this.setTempo(e.target.value);
            });
        }

        // Key selection - Fixed dropdown handling
        const keySelect = document.getElementById('keySelect');
        if (keySelect) {
            keySelect.addEventListener('change', (e) => {
                console.log('Key changed to:', e.target.value);
                this.setKey(e.target.value);
            });
            
            // Fix dropdown styling issues
            keySelect.addEventListener('focus', (e) => {
                e.target.style.zIndex = '1000';
            });
            
            keySelect.addEventListener('blur', (e) => {
                e.target.style.zIndex = 'auto';
            });
        }

        // Complexity buttons
        document.querySelectorAll('.complexity-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const complexity = btn.dataset.complexity;
                console.log('Complexity changed to:', complexity);
                if (complexity) {
                    this.setComplexity(complexity);
                }
            });
        });

        // Session length buttons
        document.querySelectorAll('.session-btn-modern').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const length = parseInt(btn.dataset.length);
                console.log('Session length changed to:', length);
                if (length) {
                    this.setSessionLength(length);
                }
            });
        });

        // Advanced options
        const binauralBeats = document.getElementById('binauralBeats');
        if (binauralBeats) {
            binauralBeats.addEventListener('change', (e) => {
                console.log('Binaural beats:', e.target.checked);
                this.setBinauralBeats(e.target.checked);
            });
        }

        const adaptiveEvolution = document.getElementById('adaptiveEvolution');
        if (adaptiveEvolution) {
            adaptiveEvolution.addEventListener('change', (e) => {
                console.log('Adaptive evolution:', e.target.checked);
                this.setAdaptiveEvolution(e.target.checked);
            });
        }

        const spatialAudio = document.getElementById('spatialAudio');
        if (spatialAudio) {
            spatialAudio.addEventListener('change', (e) => {
                console.log('Spatial audio:', e.target.checked);
                this.setSpatialAudio(e.target.checked);
            });
        }

        // Preset controls
        const savePreset = document.getElementById('savePreset');
        if (savePreset) {
            savePreset.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Save preset clicked');
                this.savePreset();
            });
        }

        const resetSettings = document.getElementById('resetSettings');
        if (resetSettings) {
            resetSettings.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Reset settings clicked');
                this.resetSettings();
            });
        }

        // Success modal
        const closeSuccessModal = document.getElementById('closeSuccessModal');
        if (closeSuccessModal) {
            closeSuccessModal.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideSuccessModal();
            });
        }

        // Setup tooltips
        this.setupTooltips();
        
        console.log('UI setup complete');
    }

    previewMoodBackground(mood) {
        if (this.isPlaying) return; // Don't preview during playback
        
        console.log('Previewing mood background:', mood);
        this.switchMoodBackground(mood);
        
        // Show preview notification
        this.showNotification(`Previewing: ${mood}`, 1000);
    }

    setupTooltips() {
        const tooltip = document.getElementById('tooltip');
        if (!tooltip) return;

        document.querySelectorAll('[title]').forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                const title = e.target.getAttribute('title');
                if (title) {
                    tooltip.textContent = title;
                    tooltip.style.left = e.pageX + 10 + 'px';
                    tooltip.style.top = e.pageY + 10 + 'px';
                    tooltip.classList.add('visible');
                }
            });

            element.addEventListener('mouseleave', () => {
                tooltip.classList.remove('visible');
            });

            element.addEventListener('mousemove', (e) => {
                tooltip.style.left = e.pageX + 10 + 'px';
                tooltip.style.top = e.pageY + 10 + 'px';
            });
        });
    }

    setupVisualizer() {
        this.canvas = document.getElementById('visualizer');
        if (!this.canvas) return;
        
        this.canvasContext = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width * window.devicePixelRatio;
        this.canvas.height = rect.height * window.devicePixelRatio;
        this.canvasContext.scale(window.devicePixelRatio, window.devicePixelRatio);
        
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
    }

    setupParticleSystem() {
        this.particleSystem = document.getElementById('particleSystem');
        if (!this.particleSystem) return;

        this.particles = [];
        this.startParticleGeneration();
    }

    startParticleGeneration() {
        if (this.particleInterval) {
            clearInterval(this.particleInterval);
        }

        this.particleInterval = setInterval(() => {
            if (this.isPlaying && this.particles.length < 50) {
                this.createParticle();
            }
        }, 200);
    }

    createParticle() {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const startX = Math.random() * window.innerWidth;
        const intensity = this.getAudioIntensity();
        
        particle.style.left = startX + 'px';
        particle.style.bottom = '0px';
        particle.style.background = this.moodData[this.settings.mood]?.color || '#4FC3F7';
        particle.style.opacity = 0.3 + (intensity * 0.4);
        particle.style.animationDuration = (6 + Math.random() * 4) + 's';
        particle.style.transform = `scale(${0.5 + intensity})`;
        
        this.particleSystem.appendChild(particle);
        this.particles.push(particle);
        
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
                this.particles = this.particles.filter(p => p !== particle);
            }
        }, 10000);
    }

    getAudioIntensity() {
        if (!this.audioNodes.analyzer) return 0.5;
        
        const dataArray = new Uint8Array(this.audioNodes.analyzer.frequencyBinCount);
        this.audioNodes.analyzer.getByteFrequencyData(dataArray);
        
        const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
        return Math.min(average / 128, 1);
    }

    async togglePlayback() {
        console.log('Toggle playback, current state:', this.isPlaying);
        if (this.isPlaying) {
            this.pauseSession();
        } else {
            await this.startSession();
        }
    }

    async startSession() {
        try {
            console.log('Starting session...');
            
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }

            this.isPlaying = true;
            this.isPaused = false;
            
            if (this.sessionStartTime && this.pausedTime > 0) {
                this.sessionStartTime = Date.now() - this.pausedTime;
            } else {
                this.sessionStartTime = Date.now();
                this.pausedTime = 0;
            }
            
            this.updatePlayButton();
            this.updateSessionStatus('Playing');
            this.updateActiveLayersCount();
            
            await this.generateAdvancedMusic();
            this.startTimer();
            this.startVisualizer();
            
            console.log('Session started successfully');
            
        } catch (error) {
            console.error('Failed to start session:', error);
            this.showError('Failed to start music generation.');
        }
    }

    pauseSession() {
        console.log('Pausing session...');
        this.isPlaying = false;
        this.isPaused = true;
        
        if (this.sessionStartTime) {
            this.pausedTime = Date.now() - this.sessionStartTime;
        }
        
        this.stopMusic();
        this.updatePlayButton();
        this.updateSessionStatus('Paused');
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    stopSession() {
        console.log('Stopping session...');
        this.isPlaying = false;
        this.isPaused = false;
        this.stopMusic();
        this.updatePlayButton();
        this.updateSessionStatus('Ready');
        this.sessionStartTime = null;
        this.pausedTime = 0;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        this.updateTimer(this.sessionDuration);
        this.updateProgress(0);
        this.updateActiveLayersCount(0);
    }

    async generateAdvancedMusic() {
        console.log('Generating music for mood:', this.settings.mood);
        this.stopMusic();
        
        const moodSettings = this.moodData[this.settings.mood];
        if (!moodSettings) {
            console.warn('No mood settings found for:', this.settings.mood);
            return;
        }

        // Setup audio routing
        this.setupAudioRouting();
        
        // Generate multiple layers based on mood
        const instruments = moodSettings.instruments;
        let layerCount = 0;
        
        for (const instrument of instruments) {
            await this.generateInstrumentLayer(instrument, layerCount);
            layerCount++;
        }
        
        // Add binaural beats if enabled
        if (this.settings.binauralBeats) {
            await this.generateBinauralBeats();
            layerCount++;
        }
        
        this.updateActiveLayersCount(layerCount);
        console.log('Music generation complete, layers:', layerCount);
    }

    setupAudioRouting() {
        // Connect effects chain based on mood
        const moodSettings = this.moodData[this.settings.mood];
        const effects = moodSettings.effects || [];
        
        let currentNode = this.audioNodes.masterGain;
        
        // Apply reverb
        if (effects.includes('reverb')) {
            const reverbGain = this.audioContext.createGain();
            reverbGain.gain.value = 0.3;
            this.audioNodes.convolver.connect(reverbGain);
            reverbGain.connect(currentNode);
        }
        
        // Apply compression
        if (effects.includes('compression')) {
            this.audioNodes.compressor.connect(currentNode);
            currentNode = this.audioNodes.compressor;
        }
        
        // Apply filtering
        if (effects.includes('lowpass') || effects.includes('highpass')) {
            this.audioNodes.filter.type = effects.includes('lowpass') ? 'lowpass' : 'highpass';
            this.audioNodes.filter.frequency.value = effects.includes('lowpass') ? 8000 : 200;
            this.audioNodes.filter.connect(currentNode);
            currentNode = this.audioNodes.filter;
        }
        
        // Connect analyzer
        currentNode.connect(this.audioNodes.analyzer);
        
        // Set master volume
        this.audioNodes.masterGain.gain.setValueAtTime(
            this.isMuted ? 0 : this.settings.volume,
            this.audioContext.currentTime
        );
    }

    async generateInstrumentLayer(instrumentType, layerIndex) {
        const scale = this.scales[this.settings.key];
        const moodSettings = this.moodData[this.settings.mood];
        const tempo = this.settings.tempo;
        const complexity = this.settings.complexity;
        
        // Create layer container
        const layerGain = this.audioContext.createGain();
        layerGain.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        
        // Apply spatial audio if enabled
        if (this.settings.spatialAudio && this.audioNodes.spatialPanner) {
            const angle = (layerIndex / 4) * Math.PI * 2;
            this.audioNodes.spatialPanner.setPosition(
                Math.cos(angle) * 2,
                0,
                Math.sin(angle) * 2
            );
            layerGain.connect(this.audioNodes.spatialPanner);
            this.audioNodes.spatialPanner.connect(this.audioNodes.masterGain);
        } else {
            layerGain.connect(this.audioNodes.masterGain);
        }
        
        this.audioNodes.layers[instrumentType] = layerGain;
        
        // Generate notes based on instrument type and mood
        switch (instrumentType) {
            case 'pad':
                this.generatePadLayer(scale, layerGain, moodSettings.chords);
                break;
            case 'arpeggio':
                this.generateArpeggioLayer(scale, layerGain, tempo);
                break;
            case 'lead':
                this.generateLeadLayer(scale, layerGain, tempo, complexity);
                break;
            case 'bass':
                this.generateBassLayer(scale, layerGain, tempo);
                break;
            case 'percussion':
                this.generatePercussionLayer(layerGain, tempo);
                break;
            case 'texture':
            case 'atmosphere':
                this.generateTextureLayer(layerGain, instrumentType);
                break;
            case 'nature':
            case 'water':
            case 'birds':
            case 'wind':
            case 'organic':
                this.generateNatureLayer(layerGain, instrumentType);
                break;
            case 'synth':
                this.generateSynthLayer(scale, layerGain, tempo);
                break;
            case 'drone':
                this.generateDroneLayer(scale, layerGain);
                break;
        }
    }

    generatePadLayer(scale, destination, chords) {
        const chordDuration = 8; // 8 seconds per chord
        let currentTime = this.audioContext.currentTime;
        
        const playChord = (chordIndex, startTime, duration) => {
            const rootNote = scale[chordIndex % scale.length];
            const chordNotes = [
                rootNote * 0.5, // Root (lower octave)
                scale[(chordIndex + 2) % scale.length] * 0.5, // Third
                scale[(chordIndex + 4) % scale.length] * 0.5, // Fifth
            ];
            
            chordNotes.forEach((frequency, i) => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(frequency, startTime);
                
                const volume = 0.1 / (i + 1);
                gainNode.gain.setValueAtTime(0, startTime);
                gainNode.gain.linearRampToValueAtTime(volume, startTime + 2);
                gainNode.gain.linearRampToValueAtTime(volume * 0.8, startTime + duration - 2);
                gainNode.gain.linearRampToValueAtTime(0, startTime + duration);
                
                oscillator.connect(gainNode);
                gainNode.connect(destination);
                
                oscillator.start(startTime);
                oscillator.stop(startTime + duration);
            });
        };
        
        const scheduleChords = () => {
            if (!this.isPlaying) return;
            
            chords.forEach((chordIndex, i) => {
                playChord(chordIndex, currentTime + (i * chordDuration), chordDuration * 0.9);
            });
            
            currentTime += chordDuration * chords.length;
            setTimeout(scheduleChords, chordDuration * chords.length * 1000);
        };
        
        scheduleChords();
    }

    generateArpeggioLayer(scale, destination, tempo) {
        const noteInterval = 60 / tempo / 2; // Eighth notes
        let currentTime = this.audioContext.currentTime;
        
        const playArpeggio = () => {
            if (!this.isPlaying) return;
            
            const pattern = [0, 2, 4, 2]; // Arpeggio pattern
            
            pattern.forEach((noteIndex, i) => {
                const frequency = scale[noteIndex % scale.length];
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.type = 'triangle';
                oscillator.frequency.setValueAtTime(frequency * 2, currentTime + (i * noteInterval));
                
                gainNode.gain.setValueAtTime(0, currentTime + (i * noteInterval));
                gainNode.gain.linearRampToValueAtTime(0.08, currentTime + (i * noteInterval) + 0.01);
                gainNode.gain.exponentialRampToValueAtTime(0.001, currentTime + (i * noteInterval) + noteInterval);
                
                oscillator.connect(gainNode);
                gainNode.connect(destination);
                
                oscillator.start(currentTime + (i * noteInterval));
                oscillator.stop(currentTime + (i * noteInterval) + noteInterval);
            });
            
            currentTime += noteInterval * pattern.length;
            setTimeout(playArpeggio, noteInterval * pattern.length * 1000);
        };
        
        playArpeggio();
    }

    generateLeadLayer(scale, destination, tempo, complexity) {
        const noteInterval = 60 / tempo;
        let currentTime = this.audioContext.currentTime + 2; // Start after pad
        
        const playLead = () => {
            if (!this.isPlaying) return;
            
            const noteCount = complexity === 'Simple' ? 2 : complexity === 'Medium' ? 4 : 6;
            
            for (let i = 0; i < noteCount; i++) {
                const noteIndex = Math.floor(Math.random() * scale.length);
                const frequency = scale[noteIndex] * (Math.random() > 0.7 ? 2 : 1);
                const duration = noteInterval * (1 + Math.random());
                
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(frequency, currentTime);
                
                gainNode.gain.setValueAtTime(0, currentTime);
                gainNode.gain.linearRampToValueAtTime(0.06, currentTime + 0.1);
                gainNode.gain.linearRampToValueAtTime(0.04, currentTime + duration * 0.3);
                gainNode.gain.linearRampToValueAtTime(0, currentTime + duration);
                
                oscillator.connect(gainNode);
                gainNode.connect(destination);
                
                oscillator.start(currentTime);
                oscillator.stop(currentTime + duration);
                
                currentTime += noteInterval * 2;
            }
            
            setTimeout(playLead, 8000 + Math.random() * 4000);
        };
        
        setTimeout(playLead, 2000);
    }

    generateBassLayer(scale, destination, tempo) {
        const noteInterval = 60 / tempo * 2; // Half notes
        let currentTime = this.audioContext.currentTime;
        
        const playBass = () => {
            if (!this.isPlaying) return;
            
            const bassNotes = [0, 0, 4, 3]; // Simple bass pattern
            
            bassNotes.forEach((noteIndex, i) => {
                const frequency = scale[noteIndex] * 0.25; // Two octaves down
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.type = 'triangle';
                oscillator.frequency.setValueAtTime(frequency, currentTime + (i * noteInterval));
                
                gainNode.gain.setValueAtTime(0, currentTime + (i * noteInterval));
                gainNode.gain.linearRampToValueAtTime(0.15, currentTime + (i * noteInterval) + 0.1);
                gainNode.gain.linearRampToValueAtTime(0.05, currentTime + (i * noteInterval) + noteInterval - 0.1);
                gainNode.gain.linearRampToValueAtTime(0, currentTime + (i * noteInterval) + noteInterval);
                
                oscillator.connect(gainNode);
                gainNode.connect(destination);
                
                oscillator.start(currentTime + (i * noteInterval));
                oscillator.stop(currentTime + (i * noteInterval) + noteInterval);
            });
            
            currentTime += noteInterval * bassNotes.length;
            setTimeout(playBass, noteInterval * bassNotes.length * 1000);
        };
        
        playBass();
    }

    generatePercussionLayer(destination, tempo) {
        const beatInterval = 60 / tempo;
        let currentTime = this.audioContext.currentTime;
        
        const playDrum = (frequency, startTime, volume = 0.1) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(frequency, startTime);
            oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.1, startTime + 0.1);
            
            gainNode.gain.setValueAtTime(volume, startTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);
            
            oscillator.connect(gainNode);
            gainNode.connect(destination);
            
            oscillator.start(startTime);
            oscillator.stop(startTime + 0.1);
        };
        
        const playBeat = () => {
            if (!this.isPlaying) return;
            
            // Kick on beats 1 and 3
            playDrum(60, currentTime, 0.2);
            playDrum(60, currentTime + beatInterval * 2, 0.2);
            
            // Hi-hat on all beats
            for (let i = 0; i < 4; i++) {
                playDrum(8000, currentTime + (i * beatInterval), 0.05);
            }
            
            currentTime += beatInterval * 4;
            setTimeout(playBeat, beatInterval * 4 * 1000);
        };
        
        playBeat();
    }

    generateSynthLayer(scale, destination, tempo) {
        const noteInterval = 60 / tempo / 4; // Sixteenth notes
        let currentTime = this.audioContext.currentTime + 4; // Start after other layers
        
        const playSynth = () => {
            if (!this.isPlaying) return;
            
            for (let i = 0; i < 8; i++) {
                const noteIndex = Math.floor(Math.random() * scale.length);
                const frequency = scale[noteIndex] * 4; // Two octaves up
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(frequency, currentTime + (i * noteInterval));
                
                gainNode.gain.setValueAtTime(0, currentTime + (i * noteInterval));
                gainNode.gain.linearRampToValueAtTime(0.03, currentTime + (i * noteInterval) + 0.01);
                gainNode.gain.exponentialRampToValueAtTime(0.001, currentTime + (i * noteInterval) + noteInterval);
                
                oscillator.connect(gainNode);
                gainNode.connect(destination);
                
                oscillator.start(currentTime + (i * noteInterval));
                oscillator.stop(currentTime + (i * noteInterval) + noteInterval);
            }
            
            currentTime += noteInterval * 8;
            setTimeout(playSynth, noteInterval * 8 * 1000);
        };
        
        playSynth();
    }

    generateDroneLayer(scale, destination) {
        const rootFreq = scale[0] * 0.25; // Very low
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(rootFreq, this.audioContext.currentTime);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.05, this.audioContext.currentTime + 5);
        
        oscillator.connect(gainNode);
        gainNode.connect(destination);
        
        oscillator.start();
        
        // Store for cleanup
        this.audioNodes.layers.drone = oscillator;
    }

    generateTextureLayer(destination, type) {
        const duration = 30; // 30 second textures
        let currentTime = this.audioContext.currentTime;
        
        const createTexture = () => {
            if (!this.isPlaying) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            
            if (type === 'texture') {
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(200 + Math.random() * 300, currentTime);
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(500 + Math.random() * 1000, currentTime);
            } else {
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(100 + Math.random() * 200, currentTime);
                filter.type = 'bandpass';
                filter.frequency.setValueAtTime(300 + Math.random() * 500, currentTime);
            }
            
            gainNode.gain.setValueAtTime(0, currentTime);
            gainNode.gain.linearRampToValueAtTime(0.03, currentTime + 5);
            gainNode.gain.linearRampToValueAtTime(0.02, currentTime + duration - 5);
            gainNode.gain.linearRampToValueAtTime(0, currentTime + duration);
            
            oscillator.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(destination);
            
            oscillator.start(currentTime);
            oscillator.stop(currentTime + duration);
            
            currentTime += duration;
            setTimeout(createTexture, duration * 1000);
        };
        
        createTexture();
    }

    generateNatureLayer(destination, type) {
        const playNatureSound = () => {
            if (!this.isPlaying) return;
            
            let frequency, filterFreq, volume;
            
            switch (type) {
                case 'water':
                    frequency = 200 + Math.random() * 400;
                    filterFreq = 1000 + Math.random() * 2000;
                    volume = 0.04;
                    break;
                case 'birds':
                    frequency = 1000 + Math.random() * 2000;
                    filterFreq = 2000 + Math.random() * 3000;
                    volume = 0.02;
                    break;
                case 'wind':
                    frequency = 100 + Math.random() * 200;
                    filterFreq = 500 + Math.random() * 1000;
                    volume = 0.03;
                    break;
                case 'organic':
                case 'nature':
                default:
                    frequency = 300 + Math.random() * 500;
                    filterFreq = 800 + Math.random() * 1200;
                    volume = 0.03;
            }
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(filterFreq, this.audioContext.currentTime);
            filter.Q.setValueAtTime(5, this.audioContext.currentTime);
            
            const duration = 1 + Math.random() * 3;
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(volume, this.audioContext.currentTime + 0.1);
            gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duration);
            
            oscillator.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(destination);
            
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + duration);
            
            setTimeout(playNatureSound, (2 + Math.random() * 5) * 1000);
        };
        
        playNatureSound();
    }

    async generateBinauralBeats() {
        const baseFreq = 200;
        const beatFreq = 10; // 10Hz for focus
        
        const leftOsc = this.audioContext.createOscillator();
        const rightOsc = this.audioContext.createOscillator();
        const leftGain = this.audioContext.createGain();
        const rightGain = this.audioContext.createGain();
        const merger = this.audioContext.createChannelMerger(2);
        
        leftOsc.frequency.setValueAtTime(baseFreq, this.audioContext.currentTime);
        rightOsc.frequency.setValueAtTime(baseFreq + beatFreq, this.audioContext.currentTime);
        
        leftGain.gain.setValueAtTime(0.02, this.audioContext.currentTime);
        rightGain.gain.setValueAtTime(0.02, this.audioContext.currentTime);
        
        leftOsc.connect(leftGain);
        rightOsc.connect(rightGain);
        leftGain.connect(merger, 0, 0);
        rightGain.connect(merger, 0, 1);
        merger.connect(this.audioNodes.masterGain);
        
        leftOsc.start();
        rightOsc.start();
        
        this.audioNodes.layers.binauralLeft = leftOsc;
        this.audioNodes.layers.binauralRight = rightOsc;
    }

    stopMusic() {
        Object.values(this.audioNodes.layers).forEach(node => {
            if (node && typeof node.stop === 'function') {
                try {
                    node.stop();
                } catch (e) {
                    // Node already stopped
                }
            }
            if (node && typeof node.disconnect === 'function') {
                try {
                    node.disconnect();
                } catch (e) {
                    // Node already disconnected
                }
            }
        });
        
        this.audioNodes.layers = {};
    }

    startVisualizer() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        const draw = () => {
            if (!this.isPlaying || !this.audioNodes.analyzer) {
                if (this.isPlaying) {
                    this.animationId = requestAnimationFrame(draw);
                }
                return;
            }
            
            this.audioNodes.analyzer.getByteFrequencyData(this.visualizerData);
            
            switch (this.visualizerMode) {
                case 'circular':
                    this.drawCircularVisualizer();
                    break;
                case 'bars':
                    this.drawBarsVisualizer();
                    break;
                case 'particles':
                    this.drawParticlesVisualizer();
                    break;
                case 'waveform':
                    this.drawWaveformVisualizer();
                    break;
            }
            
            this.animationId = requestAnimationFrame(draw);
        };
        
        draw();
    }

    drawCircularVisualizer() {
        const rect = this.canvas.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const radius = Math.min(centerX, centerY) - 20;
        
        this.canvasContext.clearRect(0, 0, rect.width, rect.height);
        
        const gradient = this.canvasContext.createLinearGradient(0, 0, rect.width, rect.height);
        const moodColor = this.moodData[this.settings.mood]?.color || '#4FC3F7';
        gradient.addColorStop(0, moodColor + '80');
        gradient.addColorStop(1, moodColor + '20');
        
        this.canvasContext.strokeStyle = gradient;
        this.canvasContext.lineWidth = 3;
        this.canvasContext.beginPath();
        
        for (let i = 0; i < this.visualizerData.length; i++) {
            const angle = (i / this.visualizerData.length) * 2 * Math.PI;
            const amplitude = this.visualizerData[i] / 255;
            const x = centerX + Math.cos(angle) * (radius + amplitude * 50);
            const y = centerY + Math.sin(angle) * (radius + amplitude * 50);
            
            if (i === 0) {
                this.canvasContext.moveTo(x, y);
            } else {
                this.canvasContext.lineTo(x, y);
            }
        }
        
        this.canvasContext.closePath();
        this.canvasContext.stroke();
    }

    drawBarsVisualizer() {
        const rect = this.canvas.getBoundingClientRect();
        const barWidth = rect.width / this.visualizerData.length * 2;
        
        this.canvasContext.clearRect(0, 0, rect.width, rect.height);
        
        const moodColor = this.moodData[this.settings.mood]?.color || '#4FC3F7';
        
        for (let i = 0; i < this.visualizerData.length; i++) {
            const barHeight = (this.visualizerData[i] / 255) * rect.height;
            const x = i * barWidth;
            const y = rect.height - barHeight;
            
            const gradient = this.canvasContext.createLinearGradient(0, y, 0, rect.height);
            gradient.addColorStop(0, moodColor);
            gradient.addColorStop(1, moodColor + '40');
            
            this.canvasContext.fillStyle = gradient;
            this.canvasContext.fillRect(x, y, barWidth - 1, barHeight);
        }
    }

    drawParticlesVisualizer() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvasContext.clearRect(0, 0, rect.width, rect.height);
        
        const moodColor = this.moodData[this.settings.mood]?.color || '#4FC3F7';
        
        for (let i = 0; i < this.visualizerData.length; i += 8) {
            const amplitude = this.visualizerData[i] / 255;
            if (amplitude > 0.1) {
                const x = Math.random() * rect.width;
                const y = Math.random() * rect.height;
                const size = amplitude * 10;
                
                this.canvasContext.fillStyle = moodColor + Math.floor(amplitude * 255).toString(16).padStart(2, '0');
                this.canvasContext.beginPath();
                this.canvasContext.arc(x, y, size, 0, Math.PI * 2);
                this.canvasContext.fill();
            }
        }
    }

    drawWaveformVisualizer() {
        const rect = this.canvas.getBoundingClientRect();
        const waveData = new Uint8Array(this.audioNodes.analyzer.frequencyBinCount);
        this.audioNodes.analyzer.getByteTimeDomainData(waveData);
        
        this.canvasContext.clearRect(0, 0, rect.width, rect.height);
        
        const moodColor = this.moodData[this.settings.mood]?.color || '#4FC3F7';
        this.canvasContext.strokeStyle = moodColor;
        this.canvasContext.lineWidth = 2;
        this.canvasContext.beginPath();
        
        for (let i = 0; i < waveData.length; i++) {
            const x = (i / waveData.length) * rect.width;
            const y = ((waveData[i] - 128) / 128) * (rect.height / 2) + (rect.height / 2);
            
            if (i === 0) {
                this.canvasContext.moveTo(x, y);
            } else {
                this.canvasContext.lineTo(x, y);
            }
        }
        
        this.canvasContext.stroke();
    }

    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        this.timerInterval = setInterval(() => {
            if (!this.isPlaying || !this.sessionStartTime) {
                clearInterval(this.timerInterval);
                return;
            }
            
            const elapsed = Date.now() - this.sessionStartTime;
            const remaining = Math.max(0, this.sessionDuration - elapsed);
            const progress = (elapsed / this.sessionDuration) * 100;
            
            this.updateTimer(remaining);
            this.updateProgress(progress);
            this.updateTimerRing(progress);
            
            if (remaining <= 0) {
                this.stopSession();
                this.showSuccessModal();
                clearInterval(this.timerInterval);
                return;
            }
        }, 1000);
    }

    updateTimer(milliseconds) {
        const minutes = Math.floor(milliseconds / 60000);
        const seconds = Math.floor((milliseconds % 60000) / 1000);
        const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        const sessionTimeEl = document.getElementById('sessionTime');
        if (sessionTimeEl) {
            sessionTimeEl.textContent = display;
        }
    }

    updateProgress(percentage) {
        const progressEl = document.getElementById('progressFill');
        const percentageEl = document.getElementById('progressPercentage');
        
        if (progressEl) {
            progressEl.style.width = `${Math.min(100, percentage)}%`;
        }
        
        if (percentageEl) {
            percentageEl.textContent = `${Math.floor(percentage)}%`;
        }
    }

    updateTimerRing(percentage) {
        const circle = document.querySelector('.progress-ring-circle');
        if (circle) {
            const circumference = 2 * Math.PI * 26; // radius = 26
            const offset = circumference - (percentage / 100) * circumference;
            circle.style.strokeDashoffset = offset;
        }
    }

    updatePlayButton() {
        const playBtn = document.getElementById('playBtn');
        const visualizerContainer = document.querySelector('.visualizer-container');
        
        if (!playBtn) return;
        
        const playIcon = playBtn.querySelector('.play-icon');
        const pauseIcon = playBtn.querySelector('.pause-icon');
        
        if (this.isPlaying) {
            playIcon?.classList.add('hidden');
            pauseIcon?.classList.remove('hidden');
            visualizerContainer?.classList.add('playing');
        } else {
            playIcon?.classList.remove('hidden');
            pauseIcon?.classList.add('hidden');
            visualizerContainer?.classList.remove('playing');
        }
    }

    updateSessionStatus(status) {
        const statusEl = document.querySelector('#sessionStatus span');
        if (statusEl) {
            statusEl.textContent = status;
        }
        
        document.body.classList.toggle('playing', status === 'Playing');
    }

    updateActiveLayersCount(count = 0) {
        const activeLayersEl = document.getElementById('activeLayersCount');
        if (activeLayersEl) {
            if (count === 0) {
                count = Object.keys(this.audioNodes.layers).length;
            }
            activeLayersEl.textContent = count.toString();
        }
    }

    updateVolumeDisplay(volume) {
        const bars = document.querySelectorAll('.volume-bar');
        const activeCount = Math.ceil(volume * 5);
        
        bars.forEach((bar, index) => {
            bar.classList.toggle('active', index < activeCount);
        });
    }

    setVolume(value) {
        this.settings.volume = parseFloat(value);
        this.updateVolumeDisplay(this.settings.volume);
        
        if (this.audioNodes.masterGain) {
            this.audioNodes.masterGain.gain.setValueAtTime(
                this.isMuted ? 0 : this.settings.volume,
                this.audioContext.currentTime
            );
        }
        
        this.saveSettings();
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        
        const muteBtn = document.getElementById('muteBtn');
        if (muteBtn) {
            const highIcon = muteBtn.querySelector('.volume-icon-high');
            const mutedIcon = muteBtn.querySelector('.volume-icon-muted');
            
            if (this.isMuted) {
                highIcon?.classList.add('hidden');
                mutedIcon?.classList.remove('hidden');
            } else {
                highIcon?.classList.remove('hidden');
                mutedIcon?.classList.add('hidden');
            }
        }
        
        if (this.audioNodes.masterGain) {
            this.audioNodes.masterGain.gain.setValueAtTime(
                this.isMuted ? 0 : this.settings.volume,
                this.audioContext.currentTime
            );
        }
        
        this.showNotification(this.isMuted ? 'Audio muted' : 'Audio unmuted');
    }

    setVisualizerMode(mode) {
        console.log('Setting visualizer mode to:', mode);
        this.visualizerMode = mode;
        
        document.querySelectorAll('.viz-mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });
        
        this.showNotification(`Visualizer mode: ${mode}`);
    }

    setTempo(value) {
        this.settings.tempo = parseInt(value);
        
        const tempoValueEl = document.getElementById('tempoValue');
        const currentTempoEl = document.getElementById('currentTempo');
        
        if (tempoValueEl) {
            tempoValueEl.textContent = `${value} BPM`;
        }
        if (currentTempoEl) {
            currentTempoEl.textContent = `${value} BPM`;
        }
        
        // Update metronome animation
        const metronomeDot = document.querySelector('.metronome-dot');
        if (metronomeDot) {
            const duration = 60 / this.settings.tempo;
            metronomeDot.style.animationDuration = `${duration}s`;
        }
        
        this.saveSettings();
        
        if (this.isPlaying) {
            this.generateAdvancedMusic();
        }
    }

    setMood(mood) {
        console.log('Setting mood to:', mood);
        this.settings.mood = mood;
        
        // Update active mood card
        document.querySelectorAll('.mood-card').forEach(card => {
            const isActive = card.dataset.mood === mood;
            card.classList.toggle('active', isActive);
        });
        
        const currentMoodEl = document.getElementById('currentMood');
        if (currentMoodEl) {
            currentMoodEl.textContent = mood;
        }
        
        // Switch background immediately
        this.switchMoodBackground(mood);
        this.applyMoodStyling();
        this.saveSettings();
        
        if (this.isPlaying) {
            this.generateAdvancedMusic();
        }
        
        this.showNotification(`Mood set to: ${mood}`);
    }

    async previewMood(mood) {
        if (this.isPlaying) return;
        
        try {
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
            
            const scale = this.scales[this.settings.key];
            
            // Play a brief chord preview
            const chord = [0, 2, 4].map(i => scale[i]);
            
            chord.forEach((frequency, i) => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
                
                gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
                gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.1);
                gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 1);
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioNodes.masterGain);
                
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 1);
            });
            
            // Also preview the background
            this.previewMoodBackground(mood);
            
        } catch (error) {
            console.warn('Preview failed:', error);
        }
    }

    setKey(key) {
        console.log('Setting key to:', key);
        this.settings.key = key;
        
        const currentKeyEl = document.getElementById('currentKey');
        if (currentKeyEl) {
            currentKeyEl.textContent = key;
        }
        
        this.saveSettings();
        
        if (this.isPlaying) {
            this.generateAdvancedMusic();
        }
        
        this.showNotification(`Key set to: ${key}`);
    }

    setComplexity(complexity) {
        console.log('Setting complexity to:', complexity);
        this.settings.complexity = complexity;
        
        document.querySelectorAll('.complexity-btn').forEach(btn => {
            const isActive = btn.dataset.complexity === complexity;
            btn.classList.toggle('active', isActive);
        });
        
        this.saveSettings();
        
        if (this.isPlaying) {
            this.generateAdvancedMusic();
        }
        
        this.showNotification(`Complexity set to: ${complexity}`);
    }

    setSessionLength(minutes) {
        console.log('Setting session length to:', minutes, 'minutes');
        this.settings.sessionLength = minutes;
        this.sessionDuration = minutes * 60 * 1000;
        
        document.querySelectorAll('.session-btn-modern').forEach(btn => {
            const isActive = parseInt(btn.dataset.length) === minutes;
            btn.classList.toggle('active', isActive);
        });
        
        if (!this.isPlaying) {
            this.updateTimer(this.sessionDuration);
        }
        
        this.saveSettings();
        this.showNotification(`Session length set to: ${minutes} minutes`);
    }

    setBinauralBeats(enabled) {
        this.settings.binauralBeats = enabled;
        this.saveSettings();
        
        if (this.isPlaying) {
            this.generateAdvancedMusic();
        }
        
        this.showNotification(`Binaural beats ${enabled ? 'enabled' : 'disabled'}`);
    }

    setAdaptiveEvolution(enabled) {
        this.settings.adaptiveEvolution = enabled;
        this.saveSettings();
        
        this.showNotification(`Adaptive evolution ${enabled ? 'enabled' : 'disabled'}`);
    }

    setSpatialAudio(enabled) {
        this.settings.spatialAudio = enabled;
        this.saveSettings();
        
        if (this.isPlaying) {
            this.generateAdvancedMusic();
        }
        
        this.showNotification(`3D spatial audio ${enabled ? 'enabled' : 'disabled'}`);
    }

    shuffleSettings() {
        const moods = Object.keys(this.moodData);
        const keys = Object.keys(this.scales);
        const complexities = ['Simple', 'Medium', 'Complex'];
        
        this.setMood(moods[Math.floor(Math.random() * moods.length)]);
        this.setKey(keys[Math.floor(Math.random() * keys.length)]);
        this.setComplexity(complexities[Math.floor(Math.random() * complexities.length)]);
        this.setTempo(60 + Math.floor(Math.random() * 80));
        
        // Update UI elements
        const keySelect = document.getElementById('keySelect');
        if (keySelect) {
            keySelect.value = this.settings.key;
        }
        
        const tempoSlider = document.getElementById('tempoSlider');
        if (tempoSlider) {
            tempoSlider.value = this.settings.tempo;
        }
        
        this.showNotification('🎲 Settings shuffled!');
    }

    applyMoodStyling() {
        const moodSettings = this.moodData[this.settings.mood];
        if (!moodSettings) return;
        
        const root = document.documentElement;
        const gradient = moodSettings.gradient;
        
        if (gradient && gradient.length >= 2) {
            root.style.setProperty('--mood-primary', gradient[0]);
            root.style.setProperty('--mood-secondary', gradient[1]);
        }
    }

    savePreset() {
        this.showNotification('💾 Preset saved! Your current settings will be remembered.');
        this.saveSettings();
    }

    resetSettings() {
        const defaultSettings = {
            mood: 'Calm',
            tempo: 80,
            key: 'C Major',
            complexity: 'Medium',
            sessionLength: 30,
            volume: 0.7,
            binauralBeats: false,
            adaptiveEvolution: false,
            spatialAudio: false
        };
        
        this.settings = { ...defaultSettings };
        this.sessionDuration = this.settings.sessionLength * 60 * 1000;
        this.applySettings();
        this.switchMoodBackground(this.settings.mood);
        this.saveSettings();
        this.showNotification('🔄 Settings reset to defaults');
        
        if (!this.isPlaying) {
            this.updateTimer(this.sessionDuration);
        }
    }

    applySettings() {
        // Update all UI elements with current settings
        const volumeSlider = document.getElementById('volumeSlider');
        if (volumeSlider) volumeSlider.value = this.settings.volume;
        
        const tempoSlider = document.getElementById('tempoSlider');
        if (tempoSlider) tempoSlider.value = this.settings.tempo;
        
        const keySelect = document.getElementById('keySelect');
        if (keySelect) keySelect.value = this.settings.key;
        
        const binauralBeats = document.getElementById('binauralBeats');
        if (binauralBeats) binauralBeats.checked = this.settings.binauralBeats;
        
        const adaptiveEvolution = document.getElementById('adaptiveEvolution');
        if (adaptiveEvolution) adaptiveEvolution.checked = this.settings.adaptiveEvolution;
        
        const spatialAudio = document.getElementById('spatialAudio');
        if (spatialAudio) spatialAudio.checked = this.settings.spatialAudio;
        
        this.setMood(this.settings.mood);
        this.setComplexity(this.settings.complexity);
        this.setSessionLength(this.settings.sessionLength);
        this.setTempo(this.settings.tempo);
        this.setVolume(this.settings.volume);
        this.updateVolumeDisplay(this.settings.volume);
    }

    saveSettings() {
        // Settings would be saved to localStorage in a real implementation
        console.log('Settings saved:', this.settings);
    }

    loadSettings() {
        // Settings would be loaded from localStorage in a real implementation
        this.applySettings();
        this.updateTimer(this.sessionDuration);
    }

    showLoading() {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.classList.remove('hidden');
        }
    }

    hideLoading() {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
            }, 1000);
        }
    }

    playWelcomeAnimation() {
        // Animate the title
        const title = document.querySelector('.title-text');
        if (title) {
            title.style.transform = 'scale(1.1)';
            setTimeout(() => {
                title.style.transform = 'scale(1)';
            }, 500);
        }
        
        // Show a welcome notification
        setTimeout(() => {
            this.showNotification('🎵 Welcome to Focus Flow! Hover over moods to preview backgrounds, then start your session.');
        }, 1500);
    }

    showSuccessModal() {
        const modal = document.getElementById('successModal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    hideSuccessModal() {
        const modal = document.getElementById('successModal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    showNotification(message, duration = 3000) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: var(--color-primary);
            color: var(--color-btn-primary-text);
            padding: 12px 20px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 500;
            z-index: 1000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, duration);
    }

    showError(message) {
        console.error(message);
        this.showNotification(`❌ Error: ${message}`);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎵 Initializing Advanced Focus Flow with Mood Backgrounds...');
    new AdvancedFocusFlow();
});