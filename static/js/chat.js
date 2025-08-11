// Handle the "apply" command in chat
document.addEventListener('DOMContentLoaded', function() {
    const chatInput = document.getElementById('chat-input');
    const chatSendBtn = document.getElementById('chat-send-btn');

    // Function to handle the apply command
    function handleApplyCommand() {
        const message = chatInput.value.trim().toLowerCase();
        
        // Check if the message is an apply command
        if (message === 'apply' || message === 'apply it') {
            // Get the last assistant message from the conversation history
            if (window.conversationHistory && window.conversationHistory.length > 0) {
                // Find the last assistant message
                let lastAssistantMessage = null;
                for (let i = window.conversationHistory.length - 1; i >= 0; i--) {
                    if (window.conversationHistory[i].assistant) {
                        lastAssistantMessage = window.conversationHistory[i].assistant;
                        break;
                    }
                }

                if (lastAssistantMessage) {
                    // Try to find JSON in the message
                    try {
                        // Look for JSON object in the message
                        const jsonMatch = lastAssistantMessage.match(/\{[\s\S]*?\}/g);
                        if (jsonMatch) {
                            const jsonStr = jsonMatch[0];
                            const settings = JSON.parse(jsonStr);
                            
                            // Check if this is a settings JSON with apply_settings flag
                            if (settings.apply_settings === true) {
                                applySettingsToForm(settings);
                                
                                // Clear the input
                                chatInput.value = '';
                                
                                // Add confirmation message to chat
                                const chatHistory = document.getElementById('chat-history');
                                if (chatHistory) {
                                    chatHistory.innerHTML += `
                                        <div class="chat-message user">
                                            <div class="message-content">apply</div>
                                        </div>
                                        <div class="chat-message assistant">
                                            <div class="message-content">Settings applied successfully! You can now generate the image.</div>
                                        </div>
                                    `;
                                    chatHistory.scrollTop = chatHistory.scrollHeight;
                                    
                                    // Play sound
                                     if (window.AudioManager) {
                                         window.AudioManager.playPromptAppliedSound();
                                     }
                                    
                                    // Add to conversation history
                                    window.conversationHistory.push({
                                        user: 'apply',
                                        assistant: 'Settings applied successfully! You can now generate the image.'
                                    });
                                }
                                
                                return true; // Command was handled
                            }
                        }
                    } catch (error) {
                        console.error('Error parsing JSON from assistant message:', error);
                    }
                }
            }
        }
        
        return false; // Command was not handled
    }

    // Function to apply settings from JSON to the form
    function applySettingsToForm(settings) {
        // Get form elements
        const positivePrompt = document.getElementById('positive-prompt');
        const negativePrompt = document.getElementById('negative-prompt');
        const steps = document.getElementById('steps');
        const guidanceScale = document.getElementById('guidance-scale');
        const seed = document.getElementById('seed');
        const outputType = document.getElementById('output-type');
        
        // Apply settings if they exist in the JSON
        if (settings.positive_prompt && positivePrompt) {
            positivePrompt.value = settings.positive_prompt;
        }
        
        if (settings.negative_prompt && negativePrompt) {
            negativePrompt.value = settings.negative_prompt;
        }
        
        if (settings.steps && steps) {
            steps.value = settings.steps;
            const stepsValue = document.getElementById('steps-value');
            if (stepsValue) stepsValue.textContent = settings.steps;
        }
        
        if (settings.cfg_scale && guidanceScale) {
            guidanceScale.value = settings.cfg_scale;
            const guidanceScaleValue = document.getElementById('guidance-scale-value');
            if (guidanceScaleValue) guidanceScaleValue.textContent = settings.cfg_scale;
        }
        
        if (settings.seed && seed) {
            seed.value = settings.seed;
        }
        
        if (settings.output_type && outputType) {
            outputType.value = settings.output_type;
        }
        
        console.log('Applied settings from chat to form:', settings);
    }

    // Override the default behavior for the chat input's Enter key
    if (chatInput) {
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                // Try to handle as apply command first
                if (handleApplyCommand()) {
                    e.preventDefault(); // Prevent default if we handled the command
                } else {
                    // Otherwise, let the default sendChatMessage handle it
                    if (window.sendChatMessage) {
                        window.sendChatMessage();
                        e.preventDefault();
                    }
                }
            }
        });
    }

    // Override the default behavior for the send button
    if (chatSendBtn) {
        chatSendBtn.addEventListener('click', function(e) {
            // Try to handle as apply command first
            if (handleApplyCommand()) {
                e.preventDefault(); // Prevent default if we handled the command
            } else {
                // Otherwise, let the default sendChatMessage handle it
                if (window.sendChatMessage) {
                    window.sendChatMessage();
                }
            }
        });
    }
});