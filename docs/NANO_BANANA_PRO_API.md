# Nano Banana Pro API Reference

Nano Banana Pro refers to **Gemini image generation models** from Google. This document outlines the API integration used in Banana Studio.

## Model Options

| Model ID | Description | Best For |
|----------|-------------|----------|
| `gemini-2.0-flash-exp` | Fast, experimental image generation | Quick iterations, testing |
| `gemini-2.5-flash-image` | Production-ready, balanced speed/quality | General use |
| `gemini-3-pro-image-preview` | Highest quality, advanced reasoning | Professional assets |

## REST API Endpoint

```
POST https://generativelanguage.googleapis.com/v1beta/models/{MODEL_ID}:generateContent
```

### Authentication

Pass your API key as a query parameter:
```
?key=YOUR_API_KEY
```

Or via header:
```
x-goog-api-key: YOUR_API_KEY
```

## Request Format

### Basic Text-to-Image

```json
{
  "contents": [
    {
      "parts": [
        { "text": "A photorealistic image of a golden retriever playing in autumn leaves" }
      ]
    }
  ],
  "generationConfig": {
    "responseModalities": ["TEXT", "IMAGE"],
    "imageConfig": {
      "aspectRatio": "16:9",
      "imageSize": "2K"
    }
  }
}
```

### Image-to-Image (with reference images)

```json
{
  "contents": [
    {
      "parts": [
        { "text": "Transform this photo into an oil painting style" },
        {
          "inline_data": {
            "mime_type": "image/jpeg",
            "data": "<BASE64_ENCODED_IMAGE>"
          }
        }
      ]
    }
  ],
  "generationConfig": {
    "responseModalities": ["TEXT", "IMAGE"]
  }
}
```

### Multiple Reference Images

```json
{
  "contents": [
    {
      "parts": [
        { "text": "Combine these elements into a cohesive scene" },
        { "inline_data": { "mime_type": "image/png", "data": "<BASE64_1>" } },
        { "inline_data": { "mime_type": "image/jpeg", "data": "<BASE64_2>" } },
        { "inline_data": { "mime_type": "image/png", "data": "<BASE64_3>" } }
      ]
    }
  ],
  "generationConfig": {
    "responseModalities": ["IMAGE"]
  }
}
```

## Configuration Options

### Aspect Ratios

Supported values for `imageConfig.aspectRatio`:
- `1:1` - Square
- `2:3` - Portrait (standard)
- `3:2` - Landscape (standard)
- `3:4` - Portrait
- `4:3` - Landscape
- `4:5` - Portrait (Instagram)
- `5:4` - Landscape
- `9:16` - Vertical video/stories
- `16:9` - Widescreen/YouTube
- `21:9` - Ultra-wide/cinematic

### Image Sizes

Supported values for `imageConfig.imageSize`:
- `1K` - 1024px on longest edge
- `2K` - 2048px on longest edge (default)
- `4K` - 4096px on longest edge (Gemini 3 Pro only)

### Response Modalities

- `["IMAGE"]` - Image output only
- `["TEXT", "IMAGE"]` - Text description + image
- `["TEXT"]` - Text only (no image generation)

## Response Format

```json
{
  "candidates": [
    {
      "content": {
        "parts": [
          {
            "text": "Here's the generated image of a golden retriever..."
          },
          {
            "inlineData": {
              "mimeType": "image/png",
              "data": "<BASE64_ENCODED_GENERATED_IMAGE>"
            }
          }
        ]
      },
      "finishReason": "STOP"
    }
  ]
}
```

Note: The response may use either `inlineData` or `inline_data` depending on the model version.

## Constraints & Limits

### Input Images
- **gemini-2.0-flash-exp**: Up to 3 images
- **gemini-2.5-flash-image**: Up to 3 high-fidelity images
- **gemini-3-pro-image-preview**: Up to 5 high-fidelity images, 14 total

### Banana Studio Limits
We cap at **8 total images** per request:
- Up to 4 images from Elements (combined)
- Up to 4 user-uploaded reference images

### Other Constraints
- All generated images include **SynthID watermark**
- No audio/video inputs supported
- Exact output count may vary from request

## Error Handling

Common error responses:

```json
{
  "error": {
    "code": 400,
    "message": "Invalid aspect ratio",
    "status": "INVALID_ARGUMENT"
  }
}
```

```json
{
  "error": {
    "code": 429,
    "message": "Resource exhausted",
    "status": "RESOURCE_EXHAUSTED"
  }
}
```

## Best Practices

1. **Be specific with prompts** - More detail = better results
2. **Use reference images** - Helps maintain consistency
3. **Match aspect ratio to use case** - 16:9 for YouTube, 9:16 for stories
4. **Apply presets for style** - Append style instructions to base prompt
5. **Handle errors gracefully** - Implement retry with backoff

## Resources

- [Google AI Studio](https://aistudio.google.com/) - Test prompts interactively
- [Gemini API Docs](https://ai.google.dev/gemini-api/docs/image-generation) - Official documentation
- [API Key Management](https://aistudio.google.com/apikey) - Get your API key
