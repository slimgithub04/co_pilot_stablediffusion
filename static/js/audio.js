// Audio Manager for Decor AI Studio Chatbot
const AudioManager = {
    // Audio elements
    sounds: {
        typing: new Audio('/static/sounds/typing.mp3'),
        messageSent: new Audio('/static/sounds/message-sent.mp3'),
        messageReceived: new Audio('/static/sounds/message-received.mp3'),
        promptApplied: new Audio('/static/sounds/prompt-applied.mp3')
    },
    
    // Initialize audio settings
    init() {
        console.log('Initializing Audio Manager...');
        
        // Set volume for all sounds
        Object.entries(this.sounds).forEach(([name, sound]) => {
            sound.volume = 0.5;
            console.log(`Setting volume for ${name} sound to 0.5`);
        });
        
        // Preload all sounds
        this.preloadSounds();
        
        // Add event listeners to detect when sounds have loaded
        Object.entries(this.sounds).forEach(([name, sound]) => {
            sound.addEventListener('canplaythrough', () => {
                console.log(`${name} sound loaded successfully`);
            });
            
            sound.addEventListener('error', (e) => {
                console.error(`Error loading ${name} sound:`, e);
            });
        });
        
        console.log('Audio Manager initialized successfully');
    },
    
    // Preload all sounds to avoid delay on first play
    preloadSounds() {
        Object.values(this.sounds).forEach(sound => {
            sound.load();
        });
    },
    
    // Play typing sound
    playTypingSound() {
        // First ensure any previous typing sound is stopped
        this.stopTypingSound();
        
        // Set to loop and play
        this.sounds.typing.loop = true;
        
        // Add a console log to help with debugging
        console.log('Playing typing sound');
        
        // Play the sound with error handling
        this.sounds.typing.play().catch(e => {
            console.error('Error playing typing sound:', e);
        });
    },
    
    // Stop typing sound
    stopTypingSound() {
        // Log for debugging
        console.log('Stopping typing sound');
        
        // Stop the sound
        this.stopSound(this.sounds.typing);
    },
    
    // Play message sent sound
    playMessageSentSound() {
        this.playSound(this.sounds.messageSent);
    },
    
    // Play message received sound
    playMessageReceivedSound() {
        this.playSound(this.sounds.messageReceived);
    },
    
    // Play prompt applied sound
    playPromptAppliedSound() {
        this.playSound(this.sounds.promptApplied);
    },
    
    // Generic play sound function
    playSound(sound) {
        // Reset the sound to the beginning
        sound.currentTime = 0;
        sound.loop = false;
        
        // Log which sound is being played
        let soundName = 'unknown';
        for (const [name, audioObj] of Object.entries(this.sounds)) {
            if (audioObj === sound) {
                soundName = name;
                break;
            }
        }
        console.log(`Playing sound: ${soundName}`);
        
        // Play the sound with error handling
        sound.play().catch(e => {
            console.error(`Error playing ${soundName} sound:`, e);
        });
    },
    
    // Generic stop sound function
    stopSound(sound) {
        // Log which sound is being stopped
        let soundName = 'unknown';
        for (const [name, audioObj] of Object.entries(this.sounds)) {
            if (audioObj === sound) {
                soundName = name;
                break;
            }
        }
        console.log(`Stopping sound: ${soundName}`);
        
        // Stop the sound
        sound.pause();
        sound.currentTime = 0;
    }
};

// Export the AudioManager
window.AudioManager = AudioManager;

// Initialize when the document is loaded
document.addEventListener('DOMContentLoaded', () => {
    AudioManager.init();
});