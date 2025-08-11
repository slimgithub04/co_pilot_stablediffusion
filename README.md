# Decor AI Studio 🏠✨

![Decor AI Studio](static/images/decor_ai_20250724_075729_1f289999.png)

## Transform Your Interior Design Vision with AI

Decor AI Studio is a powerful web application that leverages cutting-edge AI technology to revolutionize how interior designers, decorators, and enthusiasts create and visualize stunning home decor concepts. Generate photorealistic interior design images, extract descriptive text from visual references, and enhance your creative workflow.

## ✨ Features

### 🎨 Text-to-Image Generation
- Create stunning interior design visualizations from text descriptions
- Enhance prompts with AI assistance for professional-quality results
- Control parameters like steps, guidance scale, and seed for precise outputs
- Multiple output formats optimized for social media platforms

### 📝 Image-to-Text Analysis
- Extract detailed descriptions from reference images
- Choose between local CLIP model (fast) or Groq AI (LLaMA) for more detailed descriptions
- Convert visual inspiration into usable text prompts

### 💬 AI Chat Assistant
- Get expert guidance on creating the perfect prompt
- Receive suggestions for parameters and settings
- Collaborate with AI to refine your design vision

### 🖼️ Background Replacement & Relighting
- Replace image backgrounds with AI-generated alternatives
- Adjust lighting effects for realistic integration
- Preserve subject details while transforming the environment

## 🚀 Installation

### Prerequisites
- Python 3.8 or higher
- API keys for Stability AI and Groq (optional for enhanced features)

### Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/decor-ai-studio.git
   cd decor-ai-studio
   ```

2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows
   venv\Scripts\activate
   # On macOS/Linux
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create a `.env` file in the project root with your API keys:
   ```
   STABILITY_API_KEY=your_stability_ai_key
   GROQ_API_KEY=your_groq_api_key
   ```

5. Run the application:
   ```bash
   uvicorn main:app --reload
   ```

6. Open your browser and navigate to `http://localhost:8000`

## 💡 Usage

### Text-to-Image Generation
1. Select the "Text to Image" mode
2. Enter your interior design description or use the AI to enhance a simple prompt
3. Adjust parameters like steps, guidance scale, and seed
4. Choose your preferred output format
5. Click "Generate" to create your image

### Image-to-Text Analysis
1. Select the "Image to Text" mode
2. Upload a reference image
3. Choose between CLIP (local) or Groq AI (LLaMA) models
4. Click "Extract Text Description"
5. Use the generated description as a prompt for new images

### AI Chat Assistant
1. Click the chat icon to open the assistant
2. Describe your design vision
3. Follow the AI's suggestions to refine your concept
4. Apply the recommended settings directly to your project

## 🔧 Advanced Configuration

The application supports various configuration options through environment variables:

- `STABILITY_API_KEY`: Your Stability AI API key
- `GROQ_API_KEY`: Your Groq API key for enhanced text generation
- `SD3_MODEL`: Choose between "sd3" or "sd3-turbo" (default: "sd3")

## 📱 Mobile Compatibility

Decor AI Studio is fully responsive and works on mobile devices, allowing you to create and visualize designs on the go.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgements

- [Stability AI](https://stability.ai/) for their powerful image generation API
- [Groq](https://groq.com/) for their fast LLM inference
- [CLIP Interrogator](https://github.com/pharmapsychotic/clip-interrogator) for local image analysis
- [FastAPI](https://fastapi.tiangolo.com/) for the web framework

---

<p align="center">Made with ❤️ for interior design professionals and enthusiasts</p>