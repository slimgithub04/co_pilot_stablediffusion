document.addEventListener('DOMContentLoaded', () => {
    // --- Element References ---
    const enhanceBtn = document.getElementById('enhance-btn');
    const generateBtn = document.getElementById('generate-btn');
    const randomSeedBtn = document.getElementById('random-seed-btn');
    const positivePrompt = document.getElementById('positive-prompt');
    const negativePrompt = document.getElementById('negative-prompt');
    const steps = document.getElementById('steps');
    const stepsValue = document.getElementById('steps-value');
    const guidanceScale = document.getElementById('guidance-scale');
    const guidanceScaleValue = document.getElementById('guidance-scale-value');
    const seed = document.getElementById('seed');
    const outputType = document.getElementById('output-type');
    const outputTypeStandard = document.getElementById('output-type-standard');
    const outputTypeSD3 = document.getElementById('output-type-sd3');
    const sd3AspectRatio = document.getElementById('sd3-aspect-ratio');
    const generatedImageContainer = document.getElementById('generated-image-container');
    const loadingIndicator = document.getElementById('loading-spinner');
    const imagePlaceholder = document.getElementById('image-placeholder');
    const resultImage = document.getElementById('result-image');
    const resultImageActions = document.getElementById('result-image-actions');
    const btnView = document.getElementById('btn-view');
    const btnDownload = document.getElementById('btn-download');
    const btnShare = document.getElementById('btn-share');
    const btnDelete = document.getElementById('btn-delete');
    const errorToastEl = document.getElementById('error-toast');
    const errorToast = errorToastEl ? new bootstrap.Toast(errorToastEl) : null;
    const btnTextToImage = document.getElementById('btn-text-to-image');
    const btnImageToImage = document.getElementById('btn-image-to-image');
    const btnInpaint = document.getElementById('btn-inpaint');
    const btnOutpaint = document.getElementById('btn-outpaint');
    const btnUpscale = document.getElementById('btn-upscale');
    const btnImageToText = document.getElementById('btn-image-to-text');
    const btnSD3 = document.getElementById('btn-sd3');
    const btnSD3ControlNet = document.getElementById('btn-sd3-controlnet');
    const btnSketch = document.getElementById('btn-sketch');
    const btnControlStructure = document.getElementById('btn-control-structure');
    const imageToImageUploadArea = document.getElementById('image-to-image-upload-area');
    const imageStrengthSlider = document.getElementById('image-strength-slider');
    const initImageInput = document.getElementById('init-image-input');
    const imagePreview = document.getElementById('image-preview');
    const imageStrength = document.getElementById('image-strength');
    const imageStrengthValue = document.getElementById('image-strength-value');
    const showSamplesLink = document.getElementById('show-samples-link');
    const samplePromptsContainer = document.getElementById('sample-prompts-container');
    const chatModal = document.getElementById('chatModal');
    const chatHistory = document.getElementById('chat-history');
    const chatSendBtn = document.getElementById('chat-send-btn');
    const inpaintArea = document.getElementById('inpaint-area');
    const inpaintImageInput = document.getElementById('inpaint-image-input');
    const brushSizeSlider = document.getElementById('brush-size');
    const undoBtn = document.getElementById('undo-btn');
    const outpaintArea = document.getElementById('outpaint-area');
    const outpaintImageInput = document.getElementById('outpaint-image-input');
    const outpaintPreview = document.getElementById('outpaint-preview');
    const downloadBtn = document.getElementById('download-btn');
    const upscaleArea = document.getElementById('upscale-area');
    const upscaleImageInput = document.getElementById('upscale-image-input');
    const upscalePreview = document.getElementById('upscale-preview');
    const sd3ControlNetArea = document.getElementById('sd3-controlnet-area');
    const sd3ControlNetImageInput = document.getElementById('controlnet-image-input');
    const sd3ControlNetPreview = document.getElementById('controlnet-preview');
    const sd3ControlNetType = document.getElementById('control-type');
    const sketchArea = document.getElementById('sketch-area');
    const sketchImageInput = document.getElementById('sketch-image-input');
    const sketchPreview = document.getElementById('sketch-preview');
    const controlStrength = document.getElementById('control-strength');
    const controlStrengthValue = document.getElementById('control-strength-value');
    const controlStructureArea = document.getElementById('control-structure-area');
    const structureImageInput = document.getElementById('structure-image-input');
    const structurePreview = document.getElementById('structure-preview');
    const structureStrength = document.getElementById('structure-strength');
    const structureStrengthValue = document.getElementById('structure-strength-value');
    const structureType = document.getElementById('structure-type');
    const imageToTextArea = document.getElementById('image-to-text-area');
    const imageToTextInput = document.getElementById('image-to-text-input');
    const imageToTextPreview = document.getElementById('image-to-text-preview');
    const extractTextBtn = document.getElementById('extract-text-btn');
    const useAsPromptBtn = document.getElementById('use-as-prompt-btn');
    const extractedTextContent = document.getElementById('extracted-text-content');
    const extractedTextResult = document.getElementById('extracted-text-result');
    const clipFastMode = document.getElementById('clip-fast-mode');
    const clipModeUsed = document.getElementById('clip-mode-used');
    const galleryContainer = document.getElementById('gallery-container');
    const galleryEmptyMessage = document.getElementById('gallery-empty-message');
    const clearGalleryBtn = document.getElementById('clear-gallery-btn');
    const lightbox = document.getElementById('image-lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxDownload = document.getElementById('lightbox-download');
    const chatInput = document.getElementById('chat-input');
    const voiceInputBtn = document.getElementById('voice-input-btn');
    const voiceWaveform = document.getElementById('voice-waveform');
    const textToSpeechToggle = document.getElementById('text-to-speech-toggle');

    // --- Global Variables ---
    let currentMode = 'text-to-image';
    let fabricCanvas = null;
    let originalImage = null;
    let isDrawingMode = false;
    // Make conversationHistory globally accessible
    window.conversationHistory = [];
    let isDirectRecognitionActive = false;
    let directRecognition = null;
    let bgReplaceJobId = null;
    let bgReplacePollingInterval = null;

    // --- Event Listeners for Sketch Functionality ---
    if (sketchImageInput) {
        sketchImageInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    if (sketchPreview) {
                        sketchPreview.src = e.target.result;
                        sketchPreview.classList.remove('d-none');
                        console.log('Sketch preview displayed');
                    }
                };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }

    if (controlStrength && controlStrengthValue) {
        controlStrength.addEventListener('input', () => {
            controlStrengthValue.textContent = controlStrength.value;
        });
        // Initialize the value display
        controlStrengthValue.textContent = controlStrength.value;
    }

    if (structureImageInput && structurePreview) {
        structureImageInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    if (structurePreview) {
                        structurePreview.src = e.target.result;
                        structurePreview.classList.remove('d-none');
                        console.log('Structure preview displayed');
                    }
                };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }

    if (structureStrength && structureStrengthValue) {
        structureStrength.addEventListener('input', () => {
            structureStrengthValue.textContent = structureStrength.value;
        });
        // Initialize the value display
        structureStrengthValue.textContent = structureStrength.value;
    }

    // --- Helper Functions ---
    function showLoading(isLoading) {
        if (loadingIndicator && imagePlaceholder && resultImage) {
            loadingIndicator.classList.toggle('d-none', !isLoading);
            imagePlaceholder.classList.toggle('d-none', isLoading || resultImage.src);
            resultImage.classList.toggle('d-none', isLoading);
            
            // Hide action buttons when loading
            if (resultImageActions) {
                resultImageActions.classList.toggle('d-none', isLoading || !resultImage.src);
            }
        }
    }

    function showError(message) {
        if (errorToast && errorToastEl) {
            errorToastEl.querySelector('.toast-body').textContent = message;
            errorToast.show();
        }
    }

    function showSuccess(message) {
        if (errorToast && errorToastEl) {
            errorToastEl.querySelector('.toast-body').textContent = message;
            errorToastEl.classList.remove('bg-danger');
            errorToastEl.classList.add('bg-success');
            errorToast.show();
            setTimeout(() => {
                errorToastEl.classList.remove('bg-success');
                errorToastEl.classList.add('bg-danger');
            }, 3000);
        }
    }

    function switchMode(mode) {
        console.log('Switching mode to:', mode);
        currentMode = mode;

        // Toggle active class for mode buttons - including the new replace-background mode
        if (btnTextToImage) btnTextToImage.classList.toggle('active', mode === 'text-to-image');
        if (btnImageToText) btnImageToText.classList.toggle('active', mode === 'image-to-text');
        if (document.getElementById('btn-replace-background')) {
            document.getElementById('btn-replace-background').classList.toggle('active', mode === 'replace-background');
        }

        // Hide all control areas first
        if (imageToTextArea) imageToTextArea.classList.add('d-none');
        if (document.getElementById('replace-background-area')) {
            document.getElementById('replace-background-area').classList.add('d-none');
        }

        // Show relevant control area
        if (mode === 'replace-background') {
            if (document.getElementById('replace-background-area')) {
                document.getElementById('replace-background-area').classList.remove('d-none');
            }
            // Hide the prompt card when in replace-background mode
            if (document.getElementById('prompt-card')) {
                document.getElementById('prompt-card').classList.add('d-none');
            }
            // Hide the parameters card when in replace-background mode
            if (document.getElementById('parameters-card')) {
                document.getElementById('parameters-card').classList.add('d-none');
            }
        } else if (mode === 'image-to-text') {
            if (imageToTextArea) imageToTextArea.classList.remove('d-none');
            // Hide the prompt card when in image-to-text mode
            if (document.getElementById('prompt-card')) {
                document.getElementById('prompt-card').classList.add('d-none');
            }
            // Hide the parameters card when in image-to-text mode
            if (document.getElementById('parameters-card')) {
                document.getElementById('parameters-card').classList.add('d-none');
            }
        } else if (mode === 'text-to-image') {
            // Show the prompt card when in text-to-image mode
            if (document.getElementById('prompt-card')) {
                document.getElementById('prompt-card').classList.remove('d-none');
            }
            // Show the parameters card when in text-to-image mode
            if (document.getElementById('parameters-card')) {
                document.getElementById('parameters-card').classList.remove('d-none');
            }
        }

        // Always show standard output type selector
        if (outputTypeStandard) outputTypeStandard.classList.remove('d-none');

        // Hide prompts and parameters for upscale and image-to-text modes
        const showPromptsAndParams = mode !== 'upscale' && mode !== 'image-to-text';
        const promptCard = document.getElementById('prompt-card');
        const parametersCard = document.getElementById('parameters-card');
        if (promptCard) promptCard.style.display = showPromptsAndParams ? 'block' : 'none';
        if (parametersCard) parametersCard.style.display = showPromptsAndParams ? 'block' : 'none';

        console.log('Mode switched successfully to:', mode);
    }

    function initializeCanvas(imageData) {
        const canvasContainer = document.querySelector('.canvas-container');
        const canvasElement = document.getElementById('inpaint-canvas');
        if (!canvasContainer || !canvasElement) {
            console.error('Canvas container or element not found');
            return;
        }

        const img = new Image();
        img.onload = () => {
            const containerWidth = canvasContainer.offsetWidth;
            const containerHeight = canvasContainer.offsetHeight || 512;
            const imgAspect = img.width / img.height;
            let canvasWidth, canvasHeight;

            if (imgAspect > 1) {
                canvasWidth = Math.min(containerWidth, img.width);
                canvasHeight = canvasWidth / imgAspect;
            } else {
                canvasHeight = Math.min(containerHeight, img.height);
                canvasWidth = canvasHeight * imgAspect;
            }

            canvasElement.width = canvasWidth;
            canvasElement.height = canvasHeight;

            if (fabricCanvas) {
                fabricCanvas.dispose();
            }

            fabricCanvas = new fabric.Canvas('inpaint-canvas', {
                isDrawingMode: true,
            });

            fabric.Image.fromURL(imageData, (img) => {
                fabricCanvas.setBackgroundImage(img, fabricCanvas.renderAll.bind(fabricCanvas), {
                    scaleX: canvasWidth / img.width,
                    scaleY: canvasHeight / img.height,
                });
            });

            fabricCanvas.freeDrawingBrush = new fabric.PencilBrush(fabricCanvas);
            fabricCanvas.freeDrawingBrush.color = '#000000';
            fabricCanvas.freeDrawingBrush.width = parseInt(brushSizeSlider ? brushSizeSlider.value : 30, 10);
            isDrawingMode = true;
            console.log('Canvas initialized with image');
        };
        img.src = imageData;
    }

    function renderSamplePrompts(prompts) {
        if (!samplePromptsContainer) return;
        samplePromptsContainer.innerHTML = '';
        prompts.forEach((prompt, index) => {
            const promptCard = document.createElement('div');
            promptCard.className = 'card mb-2';
            promptCard.innerHTML = `
                <div class="card-body">
                    <h6 class="card-title">Prompt ${index + 1}</h6>
                    <p class="card-text">${prompt.prompt}</p>
                    <button class="btn btn-sm btn-outline-primary use-sample-btn">Use Prompt</button>
                </div>
            `;
            samplePromptsContainer.appendChild(promptCard);
        });

        document.querySelectorAll('.use-sample-btn').forEach((btn, index) => {
            btn.addEventListener('click', () => {
                if (positivePrompt) {
                    positivePrompt.value = prompts[index].prompt;
                    console.log('Sample prompt selected:', prompts[index].prompt);
                }
            });
        });
    }

    async function processGenerateImageRequest(formData, endpoint) {
        try {
            console.log('Processing generate image request for mode:', currentMode);

            if (currentMode === 'image-to-image') {
                if (initImageInput && initImageInput.files && initImageInput.files[0]) {
                    console.log('Appending init_image for image-to-image mode');
                    formData.append('init_image', initImageInput.files[0]);
                    if (imageStrength) {
                        formData.append('image_strength', imageStrength.value || '0.35');
                        console.log('Image strength set to:', imageStrength.value || '0.35');
                    }
                } else {
                    throw new Error('No initial image selected for image-to-image mode');
                }
            } else if (currentMode === 'inpaint') {
                if (!originalImage) {
                    throw new Error('No original image available for inpainting');
                }
                console.log('Processing inpaint request with original image');
                const originalImageBlob = await (await fetch(originalImage)).blob();
                formData.append('init_image', originalImageBlob, 'init_image.png');
                if (!fabricCanvas) {
                    throw new Error('Canvas not initialized for inpainting');
                }
                console.log('Setting canvas background to white for mask generation');
                fabricCanvas.backgroundColor = 'white';
                fabricCanvas.renderAll();
                const maskDataURL = fabricCanvas.toDataURL({ format: 'png' });
                const maskBlob = await (await fetch(maskDataURL)).blob();
                formData.append('mask_image', maskBlob, 'mask_image.png');
                console.log('Mask image created and appended to form data');
                console.log('Resetting canvas background');
                fabricCanvas.backgroundColor = null;
                fabric.Image.fromURL(originalImage, (img) => {
                    console.log('Setting background image on canvas');
                    fabricCanvas.setBackgroundImage(img, fabricCanvas.renderAll.bind(fabricCanvas), {
                        scaleX: fabricCanvas.width / img.width,
                        scaleY: fabricCanvas.height / img.height,
                    });
                });
            } else if (currentMode === 'outpaint') {
                if (outpaintImageInput && outpaintImageInput.files && outpaintImageInput.files[0]) {
                    console.log('Appending init_image for outpaint mode');
                    formData.append('init_image', outpaintImageInput.files[0]);
                    const leftCheckbox = document.getElementById('outpaint-left');
                    const rightCheckbox = document.getElementById('outpaint-right');
                    const topCheckbox = document.getElementById('outpaint-top');
                    const bottomCheckbox = document.getElementById('outpaint-bottom');
                    formData.append('left', leftCheckbox && leftCheckbox.checked ? '512' : '0');
                    formData.append('right', rightCheckbox && rightCheckbox.checked ? '512' : '0');
                    formData.append('top', topCheckbox && topCheckbox.checked ? '512' : '0');
                    formData.append('bottom', bottomCheckbox && bottomCheckbox.checked ? '512' : '0');
                    console.log('Outpaint directions set');
                } else {
                    throw new Error('No image selected for outpainting');
                }
            } else if (currentMode === 'upscale') {
                if (upscaleImageInput && upscaleImageInput.files && upscaleImageInput.files[0]) {
                    console.log('Appending image for upscale mode');
                    formData.append('image', upscaleImageInput.files[0]);
                } else {
                    throw new Error('No image selected for upscaling');
                }
            } else if (currentMode === 'image-to-text') {
                if (imageToTextInput && imageToTextInput.files && imageToTextInput.files[0]) {
                    console.log('Appending image for image-to-text mode');
                    formData.append('file', imageToTextInput.files[0]);
                    
                    // Add fast_mode parameter based on toggle state
                    const isFastMode = clipFastMode && clipFastMode.checked;
                    formData.append('fast_mode', isFastMode);
                    console.log('Using CLIP fast mode:', isFastMode);
                } else {
                    throw new Error('No image selected for image-to-text mode');
                }
            } else if (currentMode === 'sd3') {
                console.log('Processing SD3 request');
                if (sd3AspectRatio) {
                    formData.append('aspect_ratio', sd3AspectRatio.value || '1:1');
                    console.log('SD3 aspect ratio set to:', sd3AspectRatio.value || '1:1');
                }
            } else if (currentMode === 'sd3-controlnet') {
                if (sd3ControlNetImageInput && sd3ControlNetImageInput.files && sd3ControlNetImageInput.files[0]) {
                    console.log('Appending control image for SD3 ControlNet mode');
                    formData.append('control_image', sd3ControlNetImageInput.files[0]);
                    if (sd3ControlNetType) {
                        formData.append('control_type', sd3ControlNetType.value || 'depth');
                        console.log('Control type set to:', sd3ControlNetType.value || 'depth');
                    }
                } else {
                    throw new Error('No control image selected for SD3 ControlNet mode');
                }
            } else if (currentMode === 'sketch') {
                if (sketchImageInput && sketchImageInput.files && sketchImageInput.files[0]) {
                    console.log('Appending sketch image for Sketch mode');
                    formData.append('file', sketchImageInput.files[0]);
                    if (controlStrength) {
                        formData.append('control_strength', controlStrength.value || '0.7');
                        console.log('Control strength set to:', controlStrength.value || '0.7');
                    }
                    formData.append('output_format', 'png');
                } else {
                    throw new Error('No sketch image selected for Sketch mode');
                }
            }

            console.log('Sending request to:', endpoint);
            const response = await fetch(endpoint, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to generate image.');
            }

            if (currentMode === 'image-to-text') {
                const data = await response.json();
                if (extractedTextContent && extractedTextResult) {
                    extractedTextContent.textContent = data.prompt || data.text || 'No text extracted.';
                    
                    // Display which model and mode was used
                    if (clipModeUsed) {
                        if (data.model === 'groq') {
                            let modeText = `Generated using Groq AI (${data.model})`;
                            if (data.truncated) {
                                modeText += ' - Note: Description was truncated to fit Stability AI limits';
                            }
                            clipModeUsed.textContent = modeText;
                        } else {
                            clipModeUsed.textContent = `Generated using ${data.mode || 'standard'} CLIP model`;
                        }
                    }
                    
                    extractedTextResult.classList.remove('d-none');
                    console.log('Text extracted:', data.prompt || data.text);
                }
            } else {
                const blob = await response.blob();
                const imageUrl = URL.createObjectURL(blob);
                if (resultImage) {
                    resultImage.src = imageUrl;
                    resultImage.classList.remove('d-none');
                    console.log('Generated image displayed');
                    
                    // Save the image to the server
                    saveImageToServer(blob);
                }
                if (imagePlaceholder) {
                    imagePlaceholder.classList.add('d-none');
                }
                
                // Show action buttons
                if (resultImageActions) {
                    resultImageActions.classList.remove('d-none');
                }
                
                // Setup action buttons functionality
                if (btnView) {
                    btnView.onclick = () => {
                        // Open image in lightbox
                        const lightboxImage = document.getElementById('lightbox-image');
                        const lightbox = document.getElementById('image-lightbox');
                        if (lightboxImage && lightbox) {
                            lightboxImage.src = imageUrl;
                            lightbox.classList.add('show');
                            console.log('Image viewed in lightbox');
                        }
                    };
                }
                
                if (btnDownload) {
                    btnDownload.onclick = () => {
                        const a = document.createElement('a');
                        a.href = imageUrl;
                        a.download = `generated-image-${Date.now()}.png`;
                        a.click();
                        console.log('Image downloaded');
                    };
                }
                
                if (btnShare) {
                    btnShare.onclick = () => {
                        // Show share popup
                        const sharePopup = document.getElementById('share-popup');
                        if (sharePopup) {
                            // Store the current image URL for sharing
                            window.currentImageToShare = imageUrl;
                            sharePopup.classList.add('show');
                            console.log('Share popup displayed');
                        }
                    };
                }
                
                if (btnDelete) {
                    btnDelete.onclick = () => {
                        // Clear the current image
                        if (resultImage) {
                            resultImage.src = '';
                            resultImage.classList.add('d-none');
                        }
                        if (imagePlaceholder) {
                            imagePlaceholder.classList.remove('d-none');
                        }
                        if (resultImageActions) {
                            resultImageActions.classList.add('d-none');
                        }
                        console.log('Image deleted');
                    };
                }
                
                // Legacy download button in lightbox
                if (downloadBtn) {
                    downloadBtn.style.display = 'block';
                    downloadBtn.onclick = () => {
                        const a = document.createElement('a');
                        a.href = imageUrl;
                        a.download = `generated-image-${Date.now()}.png`;
                        a.click();
                        console.log('Image downloaded from lightbox');
                    };
                }

                const galleryItem = {
                    id: Date.now(),
                    url: imageUrl,
                    prompt: positivePrompt ? positivePrompt.value : '',
                    timestamp: new Date().toISOString(),
                };
                addToGallery(galleryItem);
            }
        } finally {
            showLoading(false);
            console.log('Hiding loading state');
        }
    }

    // Make sendChatMessage globally accessible
    window.sendChatMessage = async function() {
        if (!chatInput || !chatHistory) return;
        const message = chatInput.value.trim();
        if (!message) {
            console.log('Empty chat message, ignoring');
            return;
        }

        // Play message sent sound
        if (window.AudioManager) {
            window.AudioManager.playMessageSentSound();
        }

        chatHistory.innerHTML += `
            <div class="chat-message user">
                <div class="message-content">${message}</div>
            </div>
        `;
        chatInput.value = '';
        console.log('User message added to chat history:', message);

        // Convert conversation history to the format expected by the backend
        const messages = [];
        
        // Add previous messages from conversation history
        if (window.conversationHistory.length > 0) {
            window.conversationHistory.forEach(entry => {
                if (entry.user) {
                    messages.push({
                        "role": "user",
                        "content": entry.user
                    });
                }
                if (entry.assistant) {
                    messages.push({
                        "role": "assistant",
                        "content": entry.assistant
                    });
                }
            });
        }
        
        // Add the current message
        messages.push({
            "role": "user",
            "content": message
        });

        // Add typing indicator
        const typingIndicatorId = 'typing-' + Date.now();
        chatHistory.innerHTML += `
            <div id="${typingIndicatorId}" class="chat-message assistant typing">
                <div class="message-content">
                    <div class="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            </div>
        `;
        chatHistory.scrollTop = chatHistory.scrollHeight;
        
        // Play typing sound
        if (window.AudioManager) {
            window.AudioManager.playTypingSound();
        }
        
        try {
            const response = await fetch('/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(messages),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to get response.');
            }

            // Stop typing sound first
            if (window.AudioManager) {
                window.AudioManager.stopTypingSound();
            }
            
            const data = await response.json();
            const assistantResponse = data.reply;
            window.conversationHistory.push({ user: message, assistant: assistantResponse });
            
            // Remove typing indicator and add actual response
            const typingIndicator = document.getElementById(typingIndicatorId);
            if (typingIndicator) {
                typingIndicator.remove();
            }
            
            chatHistory.innerHTML += `
                <div class="chat-message assistant">
                    <div class="message-content">${assistantResponse}</div>
                </div>
            `;
            console.log('Assistant response added to chat history:', assistantResponse);
            chatHistory.scrollTop = chatHistory.scrollHeight;

            // Play message received sound
            if (window.AudioManager) {
                window.AudioManager.playMessageReceivedSound();
            }

            if (textToSpeechToggle && textToSpeechToggle.classList.contains('active')) {
                speakText(assistantResponse);
            }
        } catch (error) {
            // Stop typing sound in case of error
            if (window.AudioManager) {
                window.AudioManager.stopTypingSound();
            }
            
            console.error('Error sending chat message:', error);
            showError(error.message);
            
            // Remove typing indicator in case of error
            const typingIndicator = document.getElementById(typingIndicatorId);
            if (typingIndicator) {
                typingIndicator.remove();
            }
        }
    }

    function addToGallery(item) {
        if (!galleryContainer || !galleryEmptyMessage) return;
        const galleryImages = JSON.parse(localStorage.getItem('galleryImages') || '[]');
        galleryImages.push(item);
        localStorage.setItem('galleryImages', JSON.stringify(galleryImages));
        console.log('Added item to gallery:', item.id);

        renderGallery();
    }

    // Enhanced Gallery Variables
    let currentGalleryView = 'grid';
    let currentImageIndex = 0;
    let galleryImages = [];
    let currentZoom = 1;

    function renderGallery() {
        if (!galleryContainer || !galleryEmptyMessage) return;
        galleryImages = JSON.parse(localStorage.getItem('galleryImages') || '[]');
        
        // Sort images based on selected option
        const sortOption = document.getElementById('gallery-sort')?.value || 'newest';
        if (sortOption === 'newest') {
            galleryImages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        } else {
            galleryImages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        }
        
        // Update gallery count
        const galleryCount = document.getElementById('gallery-count');
        if (galleryCount) {
            galleryCount.textContent = `${galleryImages.length} image${galleryImages.length !== 1 ? 's' : ''}`;
        }
        
        galleryContainer.innerHTML = '';
        if (galleryImages.length === 0) {
            galleryEmptyMessage.classList.remove('d-none');
            return;
        }
        galleryEmptyMessage.classList.add('d-none');

        // Apply view mode
        galleryContainer.className = currentGalleryView === 'grid' ? 'gallery-grid-enhanced' : 'gallery-grid-enhanced list-view';

        galleryImages.forEach((item, index) => {
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery-item';
            galleryItem.innerHTML = `
                <img src="${item.url}" alt="Generated Image" loading="lazy">
                <div class="gallery-item-overlay">
                    <div class="gallery-item-actions">
                        <button class="btn btn-sm view-btn" data-index="${index}" title="Voir en grand">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button class="btn btn-sm download-btn" data-id="${item.id}" title="Télécharger">
                            <i class="bi bi-download"></i>
                        </button>
                        <button class="btn btn-sm share-btn" data-id="${item.id}" title="Partager">
                            <i class="bi bi-share"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${item.id}" title="Supprimer">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            `;
            
            // Add click event to open image viewer
            galleryItem.addEventListener('click', (e) => {
                if (!e.target.closest('.gallery-item-actions')) {
                    openImageViewer(index);
                }
            });
            
            galleryContainer.appendChild(galleryItem);
        });

        // Attach event listeners
        attachGalleryEventListeners();
    }

    function attachGalleryEventListeners() {
        document.querySelectorAll('.view-btn').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const index = parseInt(btn.getAttribute('data-index'));
                openImageViewer(index);
            });
        });

        document.querySelectorAll('.download-btn').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                const item = galleryImages.find((img) => img.id == id);
                if (item) {
                    downloadImage(item.url, `generated-image-${id}.png`);
                }
            });
        });

        document.querySelectorAll('.share-btn').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                const item = galleryImages.find((img) => img.id == id);
                if (item) {
                    shareImage(item.url);
                }
            });
        });

        document.querySelectorAll('.delete-btn').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                deleteGalleryImage(id);
            });
        });
    }

    function openImageViewer(index) {
        currentImageIndex = index;
        const modal = new bootstrap.Modal(document.getElementById('imageViewerModal'));
        updateImageViewer();
        modal.show();
    }

    function updateImageViewer() {
        if (galleryImages.length === 0) return;
        
        const currentImage = galleryImages[currentImageIndex];
        const viewerImage = document.getElementById('viewer-image');
        const currentIndexSpan = document.getElementById('current-image-index');
        const totalImagesSpan = document.getElementById('total-images');
        const imagePrompt = document.getElementById('image-prompt');
        const imageTimestamp = document.getElementById('image-timestamp');
        
        if (viewerImage) viewerImage.src = currentImage.url;
        if (currentIndexSpan) currentIndexSpan.textContent = currentImageIndex + 1;
        if (totalImagesSpan) totalImagesSpan.textContent = galleryImages.length;
        if (imagePrompt) imagePrompt.textContent = currentImage.prompt || 'Aucun prompt disponible';
        if (imageTimestamp) {
            const date = new Date(currentImage.timestamp);
            imageTimestamp.textContent = `Généré le ${date.toLocaleDateString('fr-FR')} à ${date.toLocaleTimeString('fr-FR')}`;
        }
        
        // Reset zoom
        currentZoom = 1;
        if (viewerImage) viewerImage.style.transform = 'scale(1)';
        
        // Update navigation buttons
        const prevBtn = document.getElementById('prev-image-btn');
        const nextBtn = document.getElementById('next-image-btn');
        if (prevBtn) prevBtn.disabled = currentImageIndex === 0;
        if (nextBtn) nextBtn.disabled = currentImageIndex === galleryImages.length - 1;
    }

    function navigateImage(direction) {
        if (direction === 'prev' && currentImageIndex > 0) {
            currentImageIndex--;
        } else if (direction === 'next' && currentImageIndex < galleryImages.length - 1) {
            currentImageIndex++;
        }
        updateImageViewer();
    }

    function zoomImage(factor) {
        currentZoom *= factor;
        currentZoom = Math.max(0.5, Math.min(currentZoom, 3)); // Limit zoom between 0.5x and 3x
        const viewerImage = document.getElementById('viewer-image');
        if (viewerImage) {
            viewerImage.style.transform = `scale(${currentZoom})`;
        }
    }

    function resetZoom() {
        currentZoom = 1;
        const viewerImage = document.getElementById('viewer-image');
        if (viewerImage) {
            viewerImage.style.transform = 'scale(1)';
        }
    }

    function downloadImage(url, filename) {
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
    }

    function deleteGalleryImage(id) {
        if (confirm('Êtes-vous sûr de vouloir supprimer cette image ?')) {
            const updatedImages = galleryImages.filter((img) => img.id != id);
            localStorage.setItem('galleryImages', JSON.stringify(updatedImages));
            renderGallery();
            
            // If we're in the image viewer and the current image was deleted
            if (galleryImages.length > 0 && currentImageIndex >= updatedImages.length) {
                currentImageIndex = Math.max(0, updatedImages.length - 1);
                updateImageViewer();
            } else if (updatedImages.length === 0) {
                // Close viewer if no images left
                const modal = bootstrap.Modal.getInstance(document.getElementById('imageViewerModal'));
                if (modal) modal.hide();
            }
        }
    }

    function copyPromptToClipboard() {
        if (galleryImages.length > 0) {
            const currentImage = galleryImages[currentImageIndex];
            if (currentImage.prompt) {
                navigator.clipboard.writeText(currentImage.prompt).then(() => {
                    // Show success feedback
                    const btn = document.getElementById('copy-prompt-btn');
                    if (btn) {
                        const originalText = btn.innerHTML;
                        btn.innerHTML = '<i class="bi bi-check me-1"></i> Copié!';
                        setTimeout(() => {
                            btn.innerHTML = originalText;
                        }, 2000);
                    }
                });
            }
        }
    }

    function shareImage(imageUrl, platform = 'general') {
        let shareUrl = '';
        const encodedImageUrl = encodeURIComponent(imageUrl);
        const shareText = encodeURIComponent('Check out this AI-generated image from Decopp AI Studio!');

        if (platform === 'facebook') {
            shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedImageUrl}`;
        } else if (platform === 'twitter') {
            shareUrl = `https://twitter.com/intent/tweet?url=${encodedImageUrl}&text=${shareText}`;
        } else if (platform === 'pinterest') {
            shareUrl = `https://pinterest.com/pin/create/button/?url=${encodedImageUrl}&description=${shareText}`;
        } else {
            if (navigator.share) {
                navigator.share({
                    title: 'Decopp AI Studio Image',
                    text: 'Check out this AI-generated image from Decopp AI Studio!',
                    url: imageUrl,
                }).then(() => {
                    console.log('Image shared successfully');
                }).catch((error) => {
                    console.error('Error sharing image:', error);
                });
                return;
            }
        }

        if (shareUrl) {
            window.open(shareUrl, '_blank');
            console.log(`Opening share URL for ${platform}:`, shareUrl);
        }
    }

    function speakText(text) {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            window.speechSynthesis.speak(utterance);
            console.log('Speaking text:', text);
        } else {
            console.error('Speech synthesis not supported');
            showError('Text-to-speech is not supported in this browser.');
        }
    }

    // --- Event Listeners ---

    // Debounce function to prevent rapid successive clicks
    const debounce = (func, wait) => {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    };

    console.log('Setting up event listeners');

    // Helper function to safely attach event listeners
    const attachEventListener = (id, event, handler, options = {}) => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener(event, debounce(handler, 300), options);
            console.log(`✓ Attached ${event} listener to ${id}`);
            return true;
        } else {
            console.error(`Element with ID ${id} not found`);
            return false;
        }
    };

    // Mode buttons - Including the new replace-background mode
const modeButtons = [
    { id: 'btn-text-to-image', mode: 'text-to-image' },
    { id: 'btn-image-to-text', mode: 'image-to-text' },
    { id: 'btn-replace-background', mode: 'replace-background' }
];

    modeButtons.forEach(({ id, mode }) => {
        attachEventListener(id, 'click', () => {
            console.log(`${mode} button clicked`);
            switchMode(mode);
        });
    });

    // Parameter controls
    attachEventListener('steps', 'input', () => {
        if (stepsValue) stepsValue.textContent = steps.value;
        console.log('Steps changed to:', steps.value);
    });

    attachEventListener('guidance-scale', 'input', () => {
        if (guidanceScaleValue) guidanceScaleValue.textContent = guidanceScale.value;
        console.log('Guidance scale changed to:', guidanceScale.value);
    });

    attachEventListener('image-strength', 'input', () => {
        if (imageStrengthValue) imageStrengthValue.textContent = imageStrength.value;
        console.log('Image strength changed to:', imageStrength.value);
    });

    attachEventListener('random-seed-btn', 'click', () => {
        if (seed) {
            seed.value = Math.floor(Math.random() * 1000000000);
            console.log('Random seed generated:', seed.value);
        }
    });

    // Sample prompts
    attachEventListener('show-samples-link', 'click', async (e) => {
        e.preventDefault();
        console.log('Show samples link clicked');
        const isHidden = samplePromptsContainer && samplePromptsContainer.classList.contains('d-none');
        if (isHidden) {
            try {
                const response = await fetch('/sample-prompts');
                if (!response.ok) throw new Error('Could not fetch sample prompts.');
                const data = await response.json();
                renderSamplePrompts(data.prompts);
                samplePromptsContainer.classList.remove('d-none');
                showSamplesLink.textContent = 'Hide samples';
                console.log('Sample prompts displayed');
            } catch (error) {
                showError(error.message);
                console.error('Error fetching sample prompts:', error);
            }
        } else if (samplePromptsContainer) {
            samplePromptsContainer.classList.add('d-none');
            showSamplesLink.textContent = 'Show samples';
            console.log('Sample prompts hidden');
        }
    });

    // Chat controls
    attachEventListener('chat-send-btn', 'click', () => {
        console.log('Chat send button clicked');
        sendChatMessage();
    });

    attachEventListener('chat-input', 'keypress', (e) => {
        if (e.key === 'Enter') {
            console.log('Enter key pressed in chat input');
            sendChatMessage();
        }
    });

    if (chatModal) {
        chatModal.addEventListener('hidden.bs.modal', () => {
            console.log('Chat modal hidden');
            if (chatHistory) chatHistory.innerHTML = '';
            conversationHistory = [];
        });
    }

    // Image inputs - Including replace-background inputs

    // Subject image for replace-background
    attachEventListener('subject-image-input', 'change', function() {
        console.log('Subject image input changed');
        const file = this.files[0];
        if (file) {
            console.log('File selected for subject image:', file.name);
            const reader = new FileReader();
            reader.onload = function(e) {
                const subjectPreview = document.getElementById('subject-image-preview');
                if (subjectPreview) {
                    subjectPreview.src = e.target.result;
                    subjectPreview.classList.remove('d-none');
                    console.log('Subject image preview displayed');
                }
            };
            reader.readAsDataURL(file);
        }
    });

    // Background reference image for replace-background
    attachEventListener('background-reference-input', 'change', function() {
        console.log('Background reference input changed');
        const file = this.files[0];
        if (file) {
            console.log('File selected for background reference:', file.name);
            const reader = new FileReader();
            reader.onload = function(e) {
                const bgRefPreview = document.getElementById('background-reference-preview');
                if (bgRefPreview) {
                    bgRefPreview.src = e.target.result;
                    bgRefPreview.classList.remove('d-none');
                    console.log('Background reference preview displayed');
                }
            };
            reader.readAsDataURL(file);
        }
    });

    // Light reference image for replace-background
    attachEventListener('light-reference-input', 'change', function() {
        console.log('Light reference input changed');
        const file = this.files[0];
        if (file) {
            console.log('File selected for light reference:', file.name);
            const reader = new FileReader();
            reader.onload = function(e) {
                const lightRefPreview = document.getElementById('light-reference-preview');
                if (lightRefPreview) {
                    lightRefPreview.src = e.target.result;
                    lightRefPreview.classList.remove('d-none');
                    console.log('Light reference preview displayed');
                }
            };
            reader.readAsDataURL(file);
        }
    });

    // Background option radio buttons
    document.querySelectorAll('input[name="background-option"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const bgPromptContainer = document.getElementById('background-prompt-container');
            const bgReferenceContainer = document.getElementById('background-reference-container');
            
            if (this.value === 'prompt') {
                if (bgPromptContainer) bgPromptContainer.classList.remove('d-none');
                if (bgReferenceContainer) bgReferenceContainer.classList.add('d-none');
            } else if (this.value === 'reference') {
                if (bgPromptContainer) bgPromptContainer.classList.add('d-none');
                if (bgReferenceContainer) bgReferenceContainer.classList.remove('d-none');
            } else { // keep-original
                if (bgPromptContainer) bgPromptContainer.classList.add('d-none');
                if (bgReferenceContainer) bgReferenceContainer.classList.add('d-none');
            }
        });
    });

    // Light option radio buttons
    document.querySelectorAll('input[name="light-option"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const lightDirectionContainer = document.getElementById('light-direction-container');
            const lightReferenceContainer = document.getElementById('light-reference-container');
            const lightStrengthContainer = document.getElementById('light-strength-container');
            
            if (this.value === 'direction') {
                if (lightDirectionContainer) lightDirectionContainer.classList.remove('d-none');
                if (lightReferenceContainer) lightReferenceContainer.classList.add('d-none');
                if (lightStrengthContainer) lightStrengthContainer.classList.remove('d-none');
            } else if (this.value === 'reference') {
                if (lightDirectionContainer) lightDirectionContainer.classList.add('d-none');
                if (lightReferenceContainer) lightReferenceContainer.classList.remove('d-none');
                if (lightStrengthContainer) lightStrengthContainer.classList.remove('d-none');
            } else { // none
                if (lightDirectionContainer) lightDirectionContainer.classList.add('d-none');
                if (lightReferenceContainer) lightReferenceContainer.classList.add('d-none');
                if (lightStrengthContainer) lightStrengthContainer.classList.add('d-none');
            }
        });
    });

    // Replace Background button
    attachEventListener('replace-background-btn', 'click', () => {
        console.log('Replace Background button clicked');
        replaceBackgroundAndRelight();
    });

    // Random seed button for replace background
    attachEventListener('bg-random-seed-btn', 'click', () => {
        const bgSeed = document.getElementById('bg-seed');
        if (bgSeed) {
            bgSeed.value = Math.floor(Math.random() * 1000000000);
            console.log('Random seed generated for background replacement:', bgSeed.value);
        }
    });
    
    // Range input event listeners for background replacement
    attachEventListener('light-strength', 'input', () => {
        const lightStrengthValue = document.getElementById('light-strength-value');
        const lightStrength = document.getElementById('light-strength');
        if (lightStrengthValue && lightStrength) {
            lightStrengthValue.textContent = lightStrength.value;
            console.log('Light strength changed to:', lightStrength.value);
        }
    });
    
    attachEventListener('preserve-subject', 'input', () => {
        const preserveSubjectValue = document.getElementById('preserve-subject-value');
        const preserveSubject = document.getElementById('preserve-subject');
        if (preserveSubjectValue && preserveSubject) {
            preserveSubjectValue.textContent = preserveSubject.value;
            console.log('Preserve subject changed to:', preserveSubject.value);
        }
    });
    
    attachEventListener('background-depth', 'input', () => {
        const backgroundDepthValue = document.getElementById('background-depth-value');
        const backgroundDepth = document.getElementById('background-depth');
        if (backgroundDepthValue && backgroundDepth) {
            backgroundDepthValue.textContent = backgroundDepth.value;
            console.log('Background depth changed to:', backgroundDepth.value);
        }
    });

    // Image-to-text input
    attachEventListener('image-to-text-input', 'change', function() {
        console.log('Image-to-text input changed');
        const file = this.files[0];
        if (file) {
            console.log('File selected for image-to-text:', file.name);
            const reader = new FileReader();
            reader.onload = function(e) {
                if (imageToTextPreview) {
                    imageToTextPreview.src = e.target.result;
                    imageToTextPreview.classList.remove('d-none');
                    console.log('Image-to-text preview displayed');
                }
            };
            reader.readAsDataURL(file);
        } else if (imageToTextPreview) {
            imageToTextPreview.classList.add('d-none');
            console.log('Image-to-text preview hidden');
        }
    });

    // Model selection event listeners
    const modelClip = document.getElementById('model-clip');
    const modelGroq = document.getElementById('model-groq');
    const clipOptions = document.getElementById('clip-options');
    
    // Show/hide CLIP options based on model selection
    function toggleClipOptions() {
        if (modelClip && modelClip.checked && clipOptions) {
            clipOptions.style.display = 'block';
        } else if (clipOptions) {
            clipOptions.style.display = 'none';
        }
    }
    
    if (modelClip) {
        modelClip.addEventListener('change', toggleClipOptions);
    }
    
    if (modelGroq) {
        modelGroq.addEventListener('change', toggleClipOptions);
    }
    
    // Initialize clip options visibility
    toggleClipOptions();

    // Image-to-Text buttons
    attachEventListener('extract-text-btn', 'click', async () => {
        console.log('Extract text button clicked');
        const file = imageToTextInput && imageToTextInput.files[0];
        if (!file) {
            showError('Please upload an image to extract text.');
            return;
        }
        
        // Get selected model
        const selectedModel = document.querySelector('input[name="image-to-text-model"]:checked')?.value || 'clip';
        console.log('Selected model:', selectedModel);
        
        // Show loading state
        showLoading(true);
        
        const formData = new FormData();
        formData.append('file', file);
        formData.append('model', selectedModel);
        
        // Add fast_mode parameter only for CLIP model
        if (selectedModel === 'clip') {
            const isFastMode = clipFastMode && clipFastMode.checked;
            formData.append('fast_mode', isFastMode);
            console.log('Using CLIP fast mode:', isFastMode);
        }
        
        try {
            // Use the unified image-to-text endpoint
            const response = await fetch('/image-to-text', {
                method: 'POST',
                body: formData,
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to extract text.');
            }
            const data = await response.json();
            if (extractedTextContent && extractedTextResult) {
                extractedTextContent.textContent = data.prompt || 'No text extracted.';
                
                // Display which model and mode was used
                if (clipModeUsed) {
                    if (data.model === 'groq') {
                        clipModeUsed.textContent = `Generated using ${data.model} (${data.model || 'meta-llama/llama-4-scout-17b-16e-instruct'})`;
                    } else {
                        clipModeUsed.textContent = `Generated using ${data.mode || 'standard'} CLIP model`;
                    }
                }
                
                extractedTextResult.classList.remove('d-none');
                console.log('Text extracted:', data.prompt);
            }
            
            // Hide loading state
            showLoading(false);
        } catch (error) {
            console.error('Error extracting text:', error);
            showError(error.message);
            showLoading(false);
        }
    });

    attachEventListener('use-as-prompt-btn', 'click', () => {
        console.log('Use as prompt button clicked');
        if (extractedTextContent && positivePrompt) {
            positivePrompt.value = extractedTextContent.textContent;
            console.log('Set positive prompt to:', extractedTextContent.textContent);
            switchMode('text-to-image');
        }
    });

    // SD3 ControlNet event listener removed as we're only keeping text-to-image and image-to-text functionalities

    // Brush size and undo event listeners removed as they're related to inpaint/sketch modes

    // Enhance button
    attachEventListener('enhance-btn', 'click', async function() {
        console.log('Enhance button clicked');
        if (!positivePrompt) {
            console.error('Positive prompt element not found');
            return showError('Cannot access prompt field.');
        }
        const currentPrompt = positivePrompt.value;
        if (!currentPrompt) {
            console.log('No prompt to enhance');
            return showError('Please enter a prompt to enhance.');
        }
        const originalPrompt = currentPrompt;
        const originalBtnContent = enhanceBtn.innerHTML;
        enhanceBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Enhancing...';
        enhanceBtn.disabled = true;
        console.log('Enhance button disabled, showing spinner');
        try {
            console.log('Sending prompt to enhance:', currentPrompt);
            const response = await fetch('/enhance-prompt', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: currentPrompt }),
            });
            let errorMessage = 'Failed to enhance prompt.';
            if (!response.ok) {
                try {
                    const errorData = await response.json();
                    errorMessage = errorData.error || errorMessage;
                } catch (e) {
                    console.error('Error parsing error response:', e);
                }
                throw new Error(errorMessage);
            }
            let data;
            try {
                data = await response.json();
                console.log('Received enhanced prompt:', data);
            } catch (e) {
                console.error('Error parsing response JSON:', e);
                throw new Error('Invalid response from server');
            }
            if (data && data.enhanced_prompt) {
                positivePrompt.value = data.enhanced_prompt;
                showSuccess('Prompt enhanced successfully!');
            } else {
                throw new Error('No enhanced prompt received from server');
            }
        } catch (error) {
            console.error('Error enhancing prompt:', error);
            showError(error.message);
            if (!positivePrompt.value) {
                console.log('Restoring original prompt after error');
                positivePrompt.value = originalPrompt;
            }
        } finally {
            enhanceBtn.innerHTML = originalBtnContent;
            enhanceBtn.disabled = false;
            console.log('Enhance button restored to original state');
        }
    });

    // Generate button
    attachEventListener('generate-btn', 'click', () => {
        console.log('Generate button clicked');
        window.generateImage();
    });

    // Lightbox controls
    attachEventListener('lightbox-close', 'click', () => {
        if (lightbox) {
            lightbox.style.display = 'none';
            console.log('Lightbox closed');
        }
    });

    attachEventListener('lightbox-download', 'click', () => {
        if (lightboxImage) {
            const a = document.createElement('a');
            a.href = lightboxImage.src;
            a.download = `generated-image-${Date.now()}.png`;
            a.click();
            console.log('Lightbox image downloaded');
        }
    });

    // Gallery controls
    attachEventListener('clear-gallery-btn', 'click', () => {
        console.log('Clear gallery button clicked');
        localStorage.setItem('galleryImages', JSON.stringify([]));
        renderGallery();
        console.log('Gallery cleared');
    });

    // Voice controls
    attachEventListener('voice-input-btn', 'click', () => {
        console.log('Voice input button clicked');
        if (!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
            showError('Speech recognition is not supported in this browser.');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!isDirectRecognitionActive) {
            directRecognition = new SpeechRecognition();
            directRecognition.lang = 'en-US';
            directRecognition.interimResults = true;
            directRecognition.continuous = true;

            directRecognition.onresult = (event) => {
                const transcript = Array.from(event.results)
                    .map((result) => result[0].transcript)
                    .join('');
                if (chatInput) {
                    chatInput.value = transcript;
                    console.log('Voice input transcript:', transcript);
                }
            };

            directRecognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                showError(`Speech recognition error: ${event.error}`);
                directRecognition.stop();
                isDirectRecognitionActive = false;
                voiceInputBtn.classList.remove('active');
                if (voiceWaveform) voiceWaveform.classList.remove('active');
            };

            directRecognition.onend = () => {
                isDirectRecognitionActive = false;
                voiceInputBtn.classList.remove('active');
                if (voiceWaveform) voiceWaveform.classList.remove('active');
                console.log('Speech recognition ended');
            };

            directRecognition.start();
            isDirectRecognitionActive = true;
            voiceInputBtn.classList.add('active');
            if (voiceWaveform) voiceWaveform.classList.add('active');
            console.log('Speech recognition started');
        } else {
            directRecognition.stop();
            isDirectRecognitionActive = false;
            voiceInputBtn.classList.remove('active');
            if (voiceWaveform) voiceWaveform.classList.remove('active');
            console.log('Speech recognition stopped');
        }
    });

    attachEventListener('text-to-speech-toggle', 'click', () => {
        console.log('Text-to-speech toggle clicked');
        if (textToSpeechToggle) {
            textToSpeechToggle.classList.toggle('active');
            console.log('Text-to-speech toggled to:', textToSpeechToggle.classList.contains('active') ? 'on' : 'off');
        }
    });

    // Function to handle Replace Background and Relight
    async function replaceBackgroundAndRelight() {
        console.log('Processing replace background and relight request');
        
        // Get the subject image
        const subjectImageInput = document.getElementById('subject-image-input');
        if (!subjectImageInput || !subjectImageInput.files || !subjectImageInput.files[0]) {
            showError('Please upload a subject image.');
            return;
        }
        
        // Show loading state
        showLoading(true);
        
        // Create form data
        const formData = new FormData();
        formData.append('subject_image', subjectImageInput.files[0]);
        
        // Get background option
        const backgroundOption = document.querySelector('input[name="background-option"]:checked')?.value;
        if (!backgroundOption) {
            showError('Please select a background option.');
            showLoading(false);
            return;
        }
        
        // Add background prompt or reference based on selection
        if (backgroundOption === 'prompt') {
            const backgroundPrompt = document.getElementById('background-prompt')?.value;
            if (!backgroundPrompt) {
                showError('Please enter a background prompt.');
                showLoading(false);
                return;
            }
            formData.append('background_prompt', backgroundPrompt);
        } else if (backgroundOption === 'reference') {
            const backgroundReferenceInput = document.getElementById('background-reference-input');
            if (!backgroundReferenceInput || !backgroundReferenceInput.files || !backgroundReferenceInput.files[0]) {
                showError('Please upload a background reference image.');
                showLoading(false);
                return;
            }
            formData.append('background_reference', backgroundReferenceInput.files[0]);
        } else if (backgroundOption === 'keep-original') {
            formData.append('background_prompt', 'keep original');
            formData.append('keep_original_background', 'true');
        }
        
        // Get light option
        const lightOption = document.querySelector('input[name="light-option"]:checked')?.value;
        if (lightOption === 'direction') {
            const lightDirection = document.getElementById('light-direction')?.value;
            if (!lightDirection) {
                showError('Please select a light direction.');
                showLoading(false);
                return;
            }
            formData.append('light_source_direction', lightDirection);
            
            // Add light strength if direction is selected
            const lightStrength = document.getElementById('light-strength')?.value;
            if (lightStrength) {
                formData.append('light_source_strength', lightStrength);
            }
        } else if (lightOption === 'reference') {
            const lightReferenceInput = document.getElementById('light-reference-input');
            if (!lightReferenceInput || !lightReferenceInput.files || !lightReferenceInput.files[0]) {
                showError('Please upload a light reference image.');
                showLoading(false);
                return;
            }
            formData.append('light_reference', lightReferenceInput.files[0]);
            
            // Add light strength if reference is selected
            const lightStrength = document.getElementById('light-strength')?.value;
            if (lightStrength) {
                formData.append('light_source_strength', lightStrength);
            }
        } else {
            // If 'none' is selected, don't send light strength
            // This prevents the error: light_source_strength requires light_reference or light_source_direction
        }
        
        // Add optional parameters
        const foregroundPrompt = document.getElementById('foreground-prompt')?.value;
        if (foregroundPrompt) {
            formData.append('foreground_prompt', foregroundPrompt);
        }
        
        const negativePrompt = document.getElementById('bg-negative-prompt')?.value;
        if (negativePrompt) {
            formData.append('negative_prompt', negativePrompt);
        }
        
        const preserveOriginalSubject = document.getElementById('preserve-subject')?.value;
        if (preserveOriginalSubject) {
            formData.append('preserve_original_subject', preserveOriginalSubject);
        }
        
        const originalBackgroundDepth = document.getElementById('background-depth')?.value;
        if (originalBackgroundDepth) {
            formData.append('original_background_depth', originalBackgroundDepth);
        }
        
        const seed = document.getElementById('bg-seed')?.value;
        if (seed) {
            formData.append('seed', seed);
        }
        
        // Add output format
        formData.append('output_format', 'png');
        
        try {
            // Send the request
            const response = await fetch('/replace-background-relight', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to process replace background request.');
            }
            
            const data = await response.json();
            if (data.id) {
                bgReplaceJobId = data.id;
                // Start polling for results
                startPollingForResults(bgReplaceJobId);
            } else {
                throw new Error('No job ID received from server.');
            }
        } catch (error) {
            console.error('Error in replaceBackgroundAndRelight:', error);
            showError(error.message);
            showLoading(false);
        }
    }
    
    // Function to poll for results
    function startPollingForResults(jobId) {
        console.log('Starting to poll for results with job ID:', jobId);
        
        // Clear any existing polling interval
        if (bgReplacePollingInterval) {
            clearInterval(bgReplacePollingInterval);
        }
        
        // Set up polling interval (every 5 seconds)
        bgReplacePollingInterval = setInterval(async () => {
            try {
                const response = await fetch(`/replace-background-relight/results/${jobId}`);
                
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Failed to get results.');
                }
                
                const data = await response.json();
                
                if (data.status === 'succeeded') {
                    // Stop polling
                    clearInterval(bgReplacePollingInterval);
                    bgReplacePollingInterval = null;
                    
                    // Display the image
                    if (data.image_url) {
                        if (resultImage) {
                            resultImage.src = data.image_url;
                            resultImage.classList.remove('d-none');
                            console.log('Replaced background image displayed');
                        }
                        if (imagePlaceholder) {
                            imagePlaceholder.classList.add('d-none');
                        }
                        
                        // Show action buttons
                        if (resultImageActions) {
                            resultImageActions.classList.remove('d-none');
                        }
                        
                        // Setup action buttons functionality
                        if (btnView) {
                            btnView.onclick = () => {
                                // Open image in lightbox
                                const lightboxImage = document.getElementById('lightbox-image');
                                const lightbox = document.getElementById('image-lightbox');
                                if (lightboxImage && lightbox) {
                                    lightboxImage.src = data.image_url;
                                    lightbox.classList.add('show');
                                    console.log('Image viewed in lightbox');
                                }
                            };
                        }
                        
                        if (btnDownload) {
                            btnDownload.onclick = () => {
                                const a = document.createElement('a');
                                a.href = data.image_url;
                                a.download = `replaced-background-${Date.now()}.png`;
                                a.click();
                                console.log('Image downloaded');
                            };
                        }
                        
                        if (btnShare) {
                            btnShare.onclick = () => {
                                // Show share popup
                                const sharePopup = document.getElementById('share-popup');
                                if (sharePopup) {
                                    // Store the current image URL for sharing
                                    window.currentImageToShare = data.image_url;
                                    sharePopup.classList.add('show');
                                    console.log('Share popup displayed');
                                }
                            };
                        }
                        
                        if (btnDelete) {
                            btnDelete.onclick = () => {
                                // Clear the current image
                                if (resultImage) {
                                    resultImage.src = '';
                                    resultImage.classList.add('d-none');
                                }
                                if (imagePlaceholder) {
                                    imagePlaceholder.classList.remove('d-none');
                                }
                                if (resultImageActions) {
                                    resultImageActions.classList.add('d-none');
                                }
                                console.log('Image deleted');
                            };
                        }
                        
                        // Add to gallery
                        const galleryItem = {
                            id: Date.now(),
                            url: data.image_url,
                            prompt: document.getElementById('background-prompt')?.value || 'Background replacement',
                            timestamp: new Date().toISOString(),
                        };
                        addToGallery(galleryItem);
                    }
                    
                    // Hide loading state
                    showLoading(false);
                } else if (data.status === 'failed') {
                    // Stop polling
                    clearInterval(bgReplacePollingInterval);
                    bgReplacePollingInterval = null;
                    
                    // Show error
                    showError(data.error || 'Background replacement failed.');
                    showLoading(false);
                }
                // If status is 'processing', continue polling
            } catch (error) {
                console.error('Error polling for results:', error);
                clearInterval(bgReplacePollingInterval);
                bgReplacePollingInterval = null;
                showError(error.message);
                showLoading(false);
            }
        }, 5000); // Poll every 5 seconds
    }
    
    // Function to save image to server
    async function saveImageToServer(blob) {
        try {
            const formData = new FormData();
            formData.append('image', blob);
            
            const response = await fetch('/save-image', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                throw new Error('Failed to save image to server.');
            }
            
            const data = await response.json();
            console.log('Image saved to server:', data.url);
            return data.url;
        } catch (error) {
            console.error('Error saving image to server:', error);
            return null;
        }
    }

    // Global generate image function
    window.generateImage = async function() {
        console.log('Generate button clicked via global function');

        // Only keeping validation for image-to-text mode as we've removed other modes
        if (currentMode === 'image-to-text' && (!imageToTextInput || !imageToTextInput.files[0])) {
            console.error('Missing image for Image-to-Text mode');
            showError('Please upload an image to extract text.');
            return;
        }

        if (currentMode !== 'upscale' && currentMode !== 'image-to-text' && (!positivePrompt || !positivePrompt.value)) {
            console.error('Empty positive prompt');
            showError('Positive prompt cannot be empty.');
            return;
        }

        showLoading(true);
        console.log('Showing loading state');

        if (downloadBtn) {
            downloadBtn.style.display = 'none';
            console.log('Hiding download button');
        }

        let endpoint = '/generate-image';
        if (currentMode === 'image-to-text') endpoint = '/image-to-text';
        // Other endpoints have been removed, keeping only text-to-image and image-to-text

        console.log('Using endpoint:', endpoint);

        const formData = new FormData();
        
        if (currentMode === 'image-to-text') {
            // Handle image-to-text specific parameters
            if (imageToTextInput && imageToTextInput.files[0]) {
                formData.append('file', imageToTextInput.files[0]);
            }
            
            // Get selected model
            const selectedModel = document.querySelector('input[name="image-to-text-model"]:checked')?.value || 'clip';
            formData.append('model', selectedModel);
            
            // Add fast_mode parameter only for CLIP model
            if (selectedModel === 'clip' && clipFastMode) {
                formData.append('fast_mode', clipFastMode.checked);
            }
        } else {
            // Handle text-to-image parameters
            if (positivePrompt) formData.append('prompt', positivePrompt.value || '');
            if (negativePrompt) formData.append('negative_prompt', negativePrompt.value || '');
            if (steps) formData.append('steps', steps.value || '20');
            if (guidanceScale) formData.append('cfg_scale', guidanceScale.value || '7.5');
            if (seed) formData.append('seed', seed.value || '-1');
            if (outputType) formData.append('output_type', outputType.value || 'png');
        }

        console.log('FormData created with parameters');

        try {
            await processGenerateImageRequest(formData, endpoint);
        } catch (error) {
            console.error('Error in generateImage:', error);
            showError(error.message || 'An unexpected error occurred');
            showLoading(false);
        }
    };

    // Share popup functionality
    const sharePopup = document.getElementById('share-popup');
    const shareCloseBtn = document.getElementById('share-close');
    const shareFacebook = document.getElementById('share-facebook');
    const shareTwitter = document.getElementById('share-twitter');
    const sharePinterest = document.getElementById('share-pinterest');
    
    // Store the current image URL for sharing
    window.currentImageToShare = null;
    
    if (shareCloseBtn) {
        shareCloseBtn.addEventListener('click', () => {
            if (sharePopup) {
                sharePopup.classList.remove('show');
            }
        });
    }
    
    // Share functionality
    function shareImage(platform) {
        const imageUrl = window.currentImageToShare;
        if (!imageUrl) return;
        
        let shareUrl = '';
        const encodedImageUrl = encodeURIComponent(window.location.origin + '/shared-image?url=' + encodeURIComponent(imageUrl));
        const title = encodeURIComponent('Check out this AI-generated image!');
        
        switch (platform) {
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedImageUrl}`;
                break;
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?url=${encodedImageUrl}&text=${title}`;
                break;
            case 'pinterest':
                shareUrl = `https://pinterest.com/pin/create/button/?url=${encodedImageUrl}&media=${encodedImageUrl}&description=${title}`;
                break;
            default:
                // Try using Web Share API if available
                if (navigator.share) {
                    navigator.share({
                        title: 'Check out this AI-generated image!',
                        url: imageUrl
                    }).catch(err => {
                        console.error('Error sharing:', err);
                    });
                    return;
                }
                break;
        }
        
        if (shareUrl) {
            window.open(shareUrl, '_blank', 'width=600,height=400');
        }
    }
    
    if (shareFacebook) {
        shareFacebook.addEventListener('click', () => {
            shareImage('facebook');
            if (sharePopup) sharePopup.classList.remove('show');
        });
    }
    
    if (shareTwitter) {
        shareTwitter.addEventListener('click', () => {
            shareImage('twitter');
            if (sharePopup) sharePopup.classList.remove('show');
        });
    }
    
    if (sharePinterest) {
        sharePinterest.addEventListener('click', () => {
            shareImage('pinterest');
            if (sharePopup) sharePopup.classList.remove('show');
        });
    }
    
    // Gallery controls event listeners
    const galleryViewGrid = document.getElementById('galleryViewGrid');
    const galleryViewList = document.getElementById('galleryViewList');
    const gallerySortNewest = document.getElementById('gallerySortNewest');
    const gallerySortOldest = document.getElementById('gallerySortOldest');
    
    if (galleryViewGrid) {
        galleryViewGrid.addEventListener('click', () => {
            galleryViewGrid.classList.add('active');
            galleryViewList.classList.remove('active');
            renderGallery();
        });
    }
    
    if (galleryViewList) {
        galleryViewList.addEventListener('click', () => {
            galleryViewList.classList.add('active');
            galleryViewGrid.classList.remove('active');
            renderGallery();
        });
    }
    
    if (gallerySortNewest) {
        gallerySortNewest.addEventListener('click', () => {
            gallerySortNewest.classList.add('active');
            gallerySortOldest.classList.remove('active');
            renderGallery();
        });
    }
    
    if (gallerySortOldest) {
        gallerySortOldest.addEventListener('click', () => {
            gallerySortOldest.classList.add('active');
            gallerySortNewest.classList.remove('active');
            renderGallery();
        });
    }
    
    // Professional image viewer event listeners
    const imageViewerModal = document.getElementById('imageViewerModal');
    const imageViewerClose = document.getElementById('imageViewerClose');
    const imageViewerPrev = document.getElementById('imageViewerPrev');
    const imageViewerNext = document.getElementById('imageViewerNext');
    const imageViewerZoomIn = document.getElementById('imageViewerZoomIn');
    const imageViewerZoomOut = document.getElementById('imageViewerZoomOut');
    const imageViewerZoomReset = document.getElementById('imageViewerZoomReset');
    const imageViewerDownload = document.getElementById('imageViewerDownload');
    const imageViewerShare = document.getElementById('imageViewerShare');
    const imageViewerCopyPrompt = document.getElementById('imageViewerCopyPrompt');
    const imageViewerDelete = document.getElementById('imageViewerDelete');
    
    if (imageViewerClose) {
        imageViewerClose.addEventListener('click', closeImageViewer);
    }
    
    if (imageViewerPrev) {
        imageViewerPrev.addEventListener('click', () => navigateImage(-1));
    }
    
    if (imageViewerNext) {
        imageViewerNext.addEventListener('click', () => navigateImage(1));
    }
    
    if (imageViewerZoomIn) {
        imageViewerZoomIn.addEventListener('click', () => zoomImage(1.2));
    }
    
    if (imageViewerZoomOut) {
        imageViewerZoomOut.addEventListener('click', () => zoomImage(0.8));
    }
    
    if (imageViewerZoomReset) {
        imageViewerZoomReset.addEventListener('click', () => resetZoom());
    }
    
    if (imageViewerDownload) {
        imageViewerDownload.addEventListener('click', downloadCurrentImage);
    }
    
    if (imageViewerShare) {
        imageViewerShare.addEventListener('click', shareCurrentImage);
    }
    
    if (imageViewerCopyPrompt) {
        imageViewerCopyPrompt.addEventListener('click', copyCurrentPrompt);
    }
    
    if (imageViewerDelete) {
        imageViewerDelete.addEventListener('click', deleteCurrentImage);
    }
    
    // Close modal when clicking outside
    if (imageViewerModal) {
        imageViewerModal.addEventListener('click', (e) => {
            if (e.target === imageViewerModal) {
                closeImageViewer();
            }
        });
    }
    
    // Keyboard navigation for image viewer
    document.addEventListener('keydown', (e) => {
        if (imageViewerModal && imageViewerModal.style.display === 'flex') {
            switch(e.key) {
                case 'Escape':
                    closeImageViewer();
                    break;
                case 'ArrowLeft':
                    navigateImage(-1);
                    break;
                case 'ArrowRight':
                    navigateImage(1);
                    break;
                case '+':
                case '=':
                    zoomImage(1.2);
                    break;
                case '-':
                    zoomImage(0.8);
                    break;
                case '0':
                    resetZoom();
                    break;
            }
        }
    });
    
    // Initialize gallery on load
    renderGallery();
});