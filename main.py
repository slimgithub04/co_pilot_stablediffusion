import os
import base64
import aiohttp
from dotenv import load_dotenv
from fastapi import FastAPI, Request, Form, UploadFile, File, Response, Body
from typing import List, Dict, Optional
from fastapi.responses import HTMLResponse, JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from groq import AsyncGroq
from PIL import Image
from io import BytesIO
import uuid
import socket
import qrcode
from datetime import datetime
from clip_interrogator import Config, Interrogator

load_dotenv()

app = FastAPI()

# --- Configuration ---
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
STABILITY_API_KEY = os.getenv("STABILITY_API_KEY")
# Using v2beta API for all Stability AI endpoints
# The v1 API host is kept for reference but no longer used
STABILITY_API_HOST = "https://api.stability.ai"  # Legacy v1 API (not used)
STABILITY_API_HOST_V2 = "https://api.stability.ai"  # v2beta API used for all endpoints
SD3_MODEL = "sd3"  # Options: "sd3" or "sd3-turbo"
CONTROLNET_TYPES = ["depth", "canny", "pose"]  # Available ControlNet types

# Replace Background and Relight API endpoint
REPLACE_BG_API_URL = f"{STABILITY_API_HOST_V2}/v2beta/replace-background-relight"
RESULTS_API_URL = f"{STABILITY_API_HOST_V2}/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image"  # Base URL for results endpoint

# Output sizes for different aspect ratios
output_sizes = {
    "1024x1024": (1024, 1024),
    "768x1024": (768, 1024),
    "912x1024": (912, 1024),
    "1024x768": (1024, 768),
    "1024x576": (1024, 576)
}

# --- Setup ---
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")
groq_client = AsyncGroq(api_key=GROQ_API_KEY)

# Initialize CLIP Interrogator with a lazy loading approach
interrogator = None
fast_interrogator = None

def get_interrogator(fast_mode=False):
    global interrogator, fast_interrogator
    
    if fast_mode:
        if fast_interrogator is None:
            # Initialize with fast configuration
            config = Config()
            config.clip_model_name = "ViT-B/32" # Smaller, faster model
            config.chunk_size = 2048  # Larger chunk size for faster processing
            config.flavor_intermediate_count = 32  # Reduced for speed
            fast_interrogator = Interrogator(config)
        return fast_interrogator
    else:
        if interrogator is None:
            # Initialize with standard configuration (higher quality)
            config = Config()
            config.clip_model_name = "ViT-L-14/openai"
            interrogator = Interrogator(config)
        return interrogator

# Ensure images directory exists
IMAGES_DIR = os.path.join("static", "images")
os.makedirs(IMAGES_DIR, exist_ok=True)

output_sizes = {
    '1024x1024': (1024, 1024), # Instagram Post (1:1)
    '768x1024': (768, 1024),   # Instagram Story/Reel (portrait)
    '1024x768': (1024, 768),   # Landscape format
    '1024x576': (1024, 576),   # Facebook Post (~16:9)
    '912x1024': (912, 1024)    # Pinterest Pin (portrait)
}

# --- Routes ---
@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    return Response(status_code=204)


@app.get("/", response_class=HTMLResponse)
async def read_root(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.post("/chat", response_class=JSONResponse)
async def chat_with_ai(messages: List[Dict[str, str]] = Body(...)):
    if not GROQ_API_KEY or GROQ_API_KEY == "YOUR_GROQ_API_KEY":
        return JSONResponse(
            status_code=400,
            content={"error": "Groq API key is not configured."}
        )

    system_prompt = {
        "role": "system",
        "content": """
        You are a friendly and expert AI assistant for the Decor AI Studio. Your goal is to help users create the perfect prompt and parameters for generating home decor images. 
        - Engage in a natural conversation, ask clarifying questions about style, mood, colors, and objects.
        - Suggest parameters like steps (10-50), guidance_scale (0-20), and output_type ('1088x1088', '1088x1920', '1024x1536', '1216x640', '1920x1088').
        - When the user is happy and confirms they want to apply the settings, you MUST respond ONLY with a valid JSON object in the following format, with no other text or explanation:
        {"apply_settings": true, "positive_prompt": "...", "negative_prompt": "...", "steps": ..., "cfg_scale": ..., "seed": ..., "output_type": "..."}
        - For the seed, you can suggest a random one or use one the user provides. If none is discussed, generate a random one between 1 and 1,000,000.
        - Do not provide the JSON until the user explicitly agrees. Continue the conversation otherwise.
        """
    }

    all_messages = [system_prompt] + messages

    try:
        chat_completion = await groq_client.chat.completions.create(
            messages=all_messages,
            model="llama3-70b-8192",
            temperature=0.7,
            max_tokens=1024,
            top_p=1,
            stop=None,
            stream=False,
        )
        response_content = chat_completion.choices[0].message.content
        return JSONResponse(content={"reply": response_content})
    except Exception as e:
        print(f"Error in enhance_prompt: {str(e)}")
        return JSONResponse(status_code=500, content={"error": f"Error enhancing prompt: {str(e)}"})



@app.post("/enhance-prompt", response_class=JSONResponse)
async def enhance_prompt(request: Request):
    print("Enhance prompt endpoint called")
    if not GROQ_API_KEY or GROQ_API_KEY == "YOUR_GROQ_API_KEY":
        print("Error: Groq API key not configured")
        return JSONResponse(
            status_code=400,
            content={"error": "Groq API key is not configured. Please set it in the .env file."}
        )
    
    # Parse JSON request body
    try:
        data = await request.json()
        prompt = data.get("prompt", "")
        print(f"Received prompt: {prompt}")
        
        if not prompt:
            print("Error: Empty prompt received")
            return JSONResponse(
                status_code=400,
                content={"error": "Empty prompt received. Please provide a prompt to enhance."}
            )
            
        chat_completion = await groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "You are an AI assistant for a high-end interior design company. Your task is to enhance user prompts to generate stunning, photorealistic images of home decor. The final image will be used on social media like Instagram and Pinterest. Focus on adding specific details about interior design styles (e.g., Scandinavian, Mid-Century Modern, Industrial), materials (e.g., reclaimed wood, marble, velvet), lighting (e.g., golden hour, soft ambient, studio lighting), and composition to create a professional, magazine-quality image."
                },
                {
                    "role": "user",
                    "content": prompt,
                }
            ],
            #deepseek-r1-distill-llama-70b
            model="llama3-8b-8192",  # Using a more reliable model
            temperature=0.7,
            max_tokens=200,
            top_p=1,
            stop=None,
            stream=False,
            #reasoning_format="parsed"
        )
        
        enhanced_prompt = chat_completion.choices[0].message.content
        print(f"Enhanced prompt: {enhanced_prompt}")
        
        if not enhanced_prompt:
            print("Error: Empty enhanced prompt received from Groq API")
            return JSONResponse(
                status_code=500, 
                content={"error": "Received empty enhanced prompt from AI service. Please try again."}
            )
            
        return JSONResponse(content={"enhanced_prompt": enhanced_prompt})
    except Exception as e:
        print(f"Error in enhance_prompt: {str(e)}")
        return JSONResponse(status_code=500, content={"error": f"Error enhancing prompt: {str(e)}"})


@app.get("/sample-prompts", response_class=JSONResponse)
async def sample_prompts():
    prompts = [
        "A cozy Scandinavian living room with a plush white sofa, a knitted throw blanket, a fireplace, and large windows showing a snowy landscape. Natural light, minimalist, 4k.",
        "An ultra-modern kitchen with sleek black cabinets, marble countertops, integrated smart appliances, and under-cabinet LED lighting. Photorealistic, high-end, architectural digest.",
        "A bohemian bedroom with a macrame wall hanging above the bed, rattan furniture, many potted plants, and a vintage Persian rug. Warm, earthy tones, golden hour lighting.",
        "A rustic dining room with a large reclaimed wood table, mismatched chairs, an antler chandelier, and a stone accent wall. Cozy, inviting, detailed textures."
    ]
    return JSONResponse(content={"prompts": prompts})


@app.post("/save-image", response_class=JSONResponse)
async def save_image(request: Request):
    try:
        data = await request.json()
        image_data = data.get("image_data")
        
        if not image_data or not image_data.startswith("data:image/"):
            return JSONResponse(
                status_code=400,
                content={"error": "Invalid image data"}
            )
        
        # Extract the base64 data
        image_format = image_data.split(";")[0].split("/")[1]
        base64_data = image_data.split(",")[1]
        
        # Decode the base64 data
        image_bytes = base64.b64decode(base64_data)
        
        # Generate a unique filename
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"decor_ai_{timestamp}_{uuid.uuid4().hex[:8]}.{image_format}"
        file_path = os.path.join(IMAGES_DIR, filename)
        
        # Save the image to disk
        with open(file_path, "wb") as f:
            f.write(image_bytes)
        
        # Return the URL to the saved image
        image_url = f"/static/images/{filename}"
        return JSONResponse(content={
            "success": True,
            "image_url": image_url,
            "filename": filename,
            "timestamp": timestamp
        })
    except Exception as e:
        print(f"Error in save_image: {str(e)}")
        return JSONResponse(status_code=500, content={"error": f"Error saving image: {str(e)}"})


@app.post("/image-to-text", response_class=JSONResponse)
async def image_to_text(
    file: UploadFile = File(...), 
    fast_mode: bool = Form(False),
    model: str = Form("clip")  # Options: "clip" or "groq"
):
    try:
        # Read the uploaded image
        image_data = await file.read()
        
        if model == "groq":
            # Use Groq API with meta-llama model
            # Convert image to base64
            image_base64 = base64.b64encode(image_data).decode('utf-8')
            
            # Create completion with Groq
            completion = await groq_client.chat.completions.create(
                model="meta-llama/llama-4-scout-17b-16e-instruct",
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text",
                                "text": "Describe this image concisely for use as an image generation prompt. Focus on key visual elements, style, composition, colors, lighting, and atmosphere. Keep the description under 1900 characters while being detailed and specific."
                            },
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/jpeg;base64,{image_base64}"
                                }
                            }
                        ]
                    }
                ],
                temperature=1,
                max_tokens=1020,
                top_p=1,
                stream=False,
                stop=None
            )
            
            prompt = completion.choices[0].message.content
            
            # Truncate prompt if it exceeds Stability AI's 2000 character limit
            max_prompt_length = 1950  # Leave some buffer for safety
            if len(prompt) > max_prompt_length:
                prompt = prompt[:max_prompt_length].rsplit(' ', 1)[0] + "..."
                print(f"Warning: Groq prompt truncated from {len(completion.choices[0].message.content)} to {len(prompt)} characters")
            
            return JSONResponse(content={
                "success": True,
                "mode": "groq",
                "model": "meta-llama/llama-4-scout-17b-16e-instruct",
                "prompt": prompt,
                "truncated": len(completion.choices[0].message.content) > max_prompt_length
            })
        else:
            # Use local CLIP model (default behavior)
            image = Image.open(BytesIO(image_data))
            
            # Get the CLIP interrogator instance based on mode
            clip_model = get_interrogator(fast_mode=fast_mode)
            
            # Generate image description using local CLIP model
            prompt = clip_model.interrogate(image)
            
            return JSONResponse(content={
                "success": True,
                "mode": "fast" if fast_mode else "standard",
                "model": "clip",
                "prompt": prompt
            })
            
    except Exception as e:
        print(f"Error in image_to_text: {str(e)}")
        return JSONResponse(status_code=500, content={"error": f"Error processing image: {str(e)}"})


# Sketch endpoint removed - keeping only text-to-image and image-to-text functionality


# Old extract-text endpoint removed - functionality moved to unified /image-to-text endpoint


@app.get("/get-saved-images", response_class=JSONResponse)
async def get_saved_images():
    try:
        images = []
        for filename in os.listdir(IMAGES_DIR):
            if filename.endswith((".png", ".jpg", ".jpeg", ".webp")):
                file_path = os.path.join(IMAGES_DIR, filename)
                stat = os.stat(file_path)
                images.append({
                    "url": f"/static/images/{filename}",
                    "filename": filename,
                    "timestamp": stat.st_mtime,
                    "id": filename.split("_")[-1].split(".")[0]
                })
        
        # Sort images by timestamp (newest first)
        images.sort(key=lambda x: x["timestamp"], reverse=True)
        
        return JSONResponse(content={"images": images})
    except Exception as e:
        print(f"Error getting saved images: {str(e)}")
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.delete("/delete-image/{image_id}", response_class=JSONResponse)
async def delete_image(image_id: str):
    try:
        # Find the image with the given ID
        for filename in os.listdir(IMAGES_DIR):
            if filename.endswith((".png", ".jpg", ".jpeg", ".webp")) and image_id in filename:
                file_path = os.path.join(IMAGES_DIR, filename)
                # Delete the file
                os.remove(file_path)
                return JSONResponse(content={"success": True, "message": f"Image {image_id} deleted successfully"})
        
        # If we get here, the image was not found
        return JSONResponse(
            status_code=404,
            content={"error": f"Image with ID {image_id} not found"}
        )
    except Exception as e:
        print(f"Error deleting image: {str(e)}")
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.delete("/clear-gallery", response_class=JSONResponse)
async def clear_gallery():
    try:
        # Delete all image files in the images directory
        deleted_count = 0
        for filename in os.listdir(IMAGES_DIR):
            if filename.endswith((".png", ".jpg", ".jpeg", ".webp")):
                file_path = os.path.join(IMAGES_DIR, filename)
                os.remove(file_path)
                deleted_count += 1
        
        return JSONResponse(content={
            "success": True, 
            "message": f"Gallery cleared successfully. {deleted_count} images deleted."
        })
    except Exception as e:
        print(f"Error clearing gallery: {str(e)}")
        return JSONResponse(status_code=500, content={"error": str(e)})


@app.post("/generate-image", response_class=JSONResponse)
async def generate_image(
    prompt: str = Form(...),
    negative_prompt: str = Form(...),
    steps: int = Form(...),
    cfg_scale: float = Form(...),
    seed: int = Form(...),
    output_type: str = Form(...)
):
    if not STABILITY_API_KEY or STABILITY_API_KEY == "YOUR_STABILITY_AI_API_KEY":
        return JSONResponse(
            status_code=400,
            content={"error": "Stability AI API key is not configured. Please set it in the .env file."}
        )

    # Use the v2beta API for text-to-image generation with SDXL model
    api_url = f"{STABILITY_API_HOST_V2}/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image"

    headers = {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": f"Bearer {STABILITY_API_KEY}",
    }

    # Parse aspect ratio from output_type
    width, height = output_sizes[output_type]
    
    # Create JSON payload for v1 API
    payload = {
        "text_prompts": [
            {
                "text": prompt,
                "weight": 1
            },
            {
                "text": negative_prompt,
                "weight": -1
            }
        ],
        "cfg_scale": cfg_scale,
        "seed": seed,
        "steps": steps,
        "width": width,
        "height": height,
        "samples": 1
    }

    async with aiohttp.ClientSession() as session:
        try:
            async with session.post(api_url, headers=headers, json=payload) as response:
                if response.status != 200:
                    response_text = await response.text()
                    return JSONResponse(
                        status_code=response.status,
                        content={"error": f"Error from Stability AI: {response_text}"}
                    )

                # Parse the JSON response
                response_json = await response.json()
                
                # Extract the base64-encoded image from the response
                if "artifacts" in response_json and len(response_json["artifacts"]) > 0:
                    # The base64 image is already in the response
                    base64_image = response_json["artifacts"][0]["base64"]
                    
                    # Convert base64 to binary
                    image_bytes = base64.b64decode(base64_image)
                    
                    # Return the binary image directly
                    return Response(
                        content=image_bytes,
                        media_type="image/png"
                    )
                else:
                    return JSONResponse(
                        status_code=500,
                        content={"error": "No image was generated by Stability AI."}
                    )

        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

# Outpaint endpoint removed - keeping only text-to-image and image-to-text functionality


# Inpaint endpoint removed - keeping only text-to-image and image-to-text functionality


# Image-to-image endpoint removed - keeping only text-to-image and image-to-text functionality


def get_lan_ip():
    """Gets the local IP address of the machine."""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        # Doesn't even have to be reachable
        s.connect(('10.255.255.255', 1))
        IP = s.getsockname()[0]
    except Exception:
        IP = '127.0.0.1'
    finally:
        s.close()
    return IP

def display_qr_code(url):
    """Generates and displays a QR code for the given URL in the terminal."""
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(url)
    qr.make(fit=True)
    print("\nScan the QR code with your phone to access the app:")
    qr.print_ascii()

# Removed generate-sd3 endpoint - keeping only text-to-image and image-to-text functionality

# Removed upscale endpoint - keeping only text-to-image and image-to-text functionality


# Removed generate-sd3-controlnet endpoint - keeping only text-to-image and image-to-text functionality

@app.post("/replace-background-relight", response_class=JSONResponse)
async def replace_background_relight(
    subject_image: UploadFile = File(...),
    background_prompt: Optional[str] = Form(None),
    background_reference: Optional[UploadFile] = File(None),
    foreground_prompt: Optional[str] = Form(None),
    negative_prompt: Optional[str] = Form(None),
    preserve_original_subject: Optional[float] = Form(0.6),
    original_background_depth: Optional[float] = Form(0.5),
    keep_original_background: Optional[str] = Form("false"),
    light_source_direction: Optional[str] = Form(None),
    light_reference: Optional[UploadFile] = File(None),
    light_source_strength: Optional[float] = Form(None),
    seed: Optional[int] = Form(0)
):
    """Replace background and relight a subject image using Stability AI API."""
    
    if not STABILITY_API_KEY or STABILITY_API_KEY == "YOUR_STABILITY_AI_API_KEY":
        return JSONResponse(
            status_code=400,
            content={"error": "Stability AI API key is not configured. Please set it in the .env file."}
        )
    
    # Validate inputs
    if not background_prompt and not background_reference:
        return JSONResponse(
            status_code=400,
            content={"error": "Either background_prompt or background_reference must be provided."}
        )
    
    if light_source_strength is not None and not light_reference and not light_source_direction:
        return JSONResponse(
            status_code=400,
            content={"error": "light_source_strength requires light_reference or light_source_direction to be provided."}
        )
    
    # Prepare the multipart form data
    form_data = aiohttp.FormData()
    
    # Add subject image
    subject_image_data = await subject_image.read()
    form_data.add_field('subject_image', 
                       subject_image_data,
                       filename=subject_image.filename,
                       content_type=subject_image.content_type)
    
    # Add background prompt if provided
    if background_prompt:
        form_data.add_field('background_prompt', background_prompt)
    
    # Add background reference if provided
    if background_reference:
        background_ref_data = await background_reference.read()
        form_data.add_field('background_reference', 
                           background_ref_data,
                           filename=background_reference.filename,
                           content_type=background_reference.content_type)
    
    # Add optional parameters
    if foreground_prompt:
        form_data.add_field('foreground_prompt', foreground_prompt)
    
    if negative_prompt:
        form_data.add_field('negative_prompt', negative_prompt)
    
    if preserve_original_subject is not None:
        form_data.add_field('preserve_original_subject', str(preserve_original_subject))
    
    if original_background_depth is not None:
        form_data.add_field('original_background_depth', str(original_background_depth))
    
    if keep_original_background:
        form_data.add_field('keep_original_background', keep_original_background)
    
    if light_source_direction:
        form_data.add_field('light_source_direction', light_source_direction)
    
    if light_reference:
        light_ref_data = await light_reference.read()
        form_data.add_field('light_reference', 
                           light_ref_data,
                           filename=light_reference.filename,
                           content_type=light_reference.content_type)
    
    if light_source_strength is not None and (light_reference or light_source_direction):
        form_data.add_field('light_source_strength', str(light_source_strength))
    
    if seed is not None:
        form_data.add_field('seed', str(seed))
    
    # Add output format
    form_data.add_field('output_format', 'png')
    
    headers = {
        "Accept": "application/json",
        "Authorization": f"Bearer {STABILITY_API_KEY}",
    }
    
    async with aiohttp.ClientSession() as session:
        try:
            # Make the API request
            async with session.post(REPLACE_BG_API_URL, headers=headers, data=form_data) as response:
                if response.status != 200:
                    error_text = await response.text()
                    return JSONResponse(
                        status_code=response.status,
                        content={"error": f"Error from Stability AI: {error_text}"}
                    )
                
                # Parse the response
                response_json = await response.json()
                
                # Return the ID for polling results
                if "id" in response_json:
                    return JSONResponse(content={
                        "success": True,
                        "id": response_json["id"],
                        "message": "Background replacement and relighting in progress. Poll for results using the ID."
                    })
                else:
                    return JSONResponse(
                        status_code=500,
                        content={"error": "No ID was returned by Stability AI."}
                    )
        
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

@app.get("/replace-background-relight/results/{id}", response_class=JSONResponse)
async def get_replace_background_results(id: str):
    """Poll for results of a background replacement and relighting operation."""
    
    if not STABILITY_API_KEY or STABILITY_API_KEY == "YOUR_STABILITY_AI_API_KEY":
        return JSONResponse(
            status_code=400,
            content={"error": "Stability AI API key is not configured. Please set it in the .env file."}
        )
    
    # Construct the results endpoint URL
    results_url = f"{STABILITY_API_HOST_V2}/v2beta/replace-background-relight/results/{id}"
    
    headers = {
        "Accept": "application/json",
        "Authorization": f"Bearer {STABILITY_API_KEY}",
    }
    
    async with aiohttp.ClientSession() as session:
        try:
            # Poll for results
            async with session.get(results_url, headers=headers) as response:
                if response.status != 200:
                    error_text = await response.text()
                    return JSONResponse(
                        status_code=response.status,
                        content={"error": f"Error from Stability AI: {error_text}"}
                    )
                
                # Parse the response
                response_json = await response.json()
                
                # Check if the processing is complete
                if response_json.get("status") == "succeeded":
                    # If we have the image data, return it
                    if "artifacts" in response_json and len(response_json["artifacts"]) > 0:
                        # The base64 image is in the response
                        base64_image = response_json["artifacts"][0]["base64"]
                        
                        # Convert base64 to binary
                        image_bytes = base64.b64decode(base64_image)
                        
                        # Generate a unique filename
                        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                        filename = f"decor_ai_{timestamp}_{uuid.uuid4().hex[:8]}.png"
                        file_path = os.path.join(IMAGES_DIR, filename)
                        
                        # Save the image to disk
                        with open(file_path, "wb") as f:
                            f.write(image_bytes)
                        
                        # Return the URL to the saved image
                        image_url = f"/static/images/{filename}"
                        
                        return JSONResponse(content={
                            "success": True,
                            "status": "succeeded",
                            "image_url": image_url,
                            "filename": filename
                        })
                    else:
                        return JSONResponse(
                            status_code=500,
                            content={"error": "No image was generated by Stability AI."}
                        )
                elif response_json.get("status") == "failed":
                    return JSONResponse(
                        status_code=500,
                        content={
                            "success": False,
                            "status": "failed",
                            "error": response_json.get("error", "Unknown error occurred")
                        }
                    )
                else:
                    # Still processing
                    return JSONResponse(content={
                        "success": True,
                        "status": response_json.get("status", "processing"),
                        "message": "Background replacement and relighting still in progress."
                    })
        
        except Exception as e:
            return JSONResponse(status_code=500, content={"error": str(e)})

if __name__ == "__main__":
    import uvicorn
    import socket
    import qrcode

    port = 8000
    print("--- Decor AI Studio ---")
    print("Choose how to run the application:")
    print("1. Localhost only (access via http://127.0.0.1:8000)")
    print("2. Network access (for phone/other devices, generates QR code)")
    print("3. Both (same as option 2)")

    choice = input("Enter your choice (1, 2, or 3): ")

    host_ip = "127.0.0.1"

    if choice == '1':
        host_ip = "127.0.0.1"
        print(f"\nStarting server on http://{host_ip}:{port}")
    elif choice in ['2', '3']:
        host_ip = "0.0.0.0"
        lan_ip = get_lan_ip()
        local_url = f"http://127.0.0.1:{port}"
        network_url = f"http://{lan_ip}:{port}"
        print(f"\nStarting server...")
        print(f"- Access on this computer: {local_url}")
        print(f"- Access on other devices in the same network: {network_url}")
        if lan_ip != '127.0.0.1':
            display_qr_code(network_url)
    else:
        print("Invalid choice. Defaulting to localhost only.")
        host_ip = "127.0.0.1"
        print(f"\nStarting server on http://{host_ip}:{port}")

    uvicorn.run(app, host=host_ip, port=port)


def run_app():
    """Entry point for the application when installed as a package."""
    import uvicorn
    print("Starting Decor AI Studio...")
    print("Access the application at: http://127.0.0.1:8000")
    uvicorn.run("decor_ai_studio.main:app", host="127.0.0.1", port=8000, reload=True)


if __name__ == "__main__":
    main()
