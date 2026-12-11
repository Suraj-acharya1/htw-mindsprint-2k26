# AI Tools Map: What Exists and When to Use What: Image, Speech & Media Tools

Topic: AI Tools Map: What Exists and When to Use What. Step 10: Image, Speech & Media Tools (Create and understand pictures and audio).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
These tools make or understand pictures and voices from a description.

## Student explanation
Image tools turn a text description into a picture. Speech tools turn audio into text or text into a voice. Some are open and run locally, and others are hosted subscriptions.

## Engineer explanation
Diffusion models start from noise and denoise step by step, guided by a text embedding. Whisper is an encoder-decoder transformer for speech recognition. Licences and ownership rules for generated content differ by tool and plan.

## How it works, step by step
1. Diffusion image models start from noise and remove it step by step, guided by your text prompt.
2. Speech models such as Whisper turn audio into text, and text-to-speech models turn text into audio.
3. Many run locally or through hosted tools, with different licences and terms of use.
4. Outputs can look convincing while being wrong or biased.

## Why it matters
These tools can add pictures and voice to learning apps, but generated media needs honest labelling and attention to licences.

## Common mistakes
- Assuming generated content is free of copyright or licence limits.
- Cloning a real person's voice or likeness without permission.
- Presenting AI-generated media as real.

## Try it yourself
Transcribe a short voice note with a speech-to-text tool and check the transcript for mistakes.

## Key facts
- Role: Generate and transcribe images, audio and video.
- Why it was built: To make creative and accessibility work faster, such as captions, voice-overs and visuals.
- Where to use it: Lecture transcripts, posters, illustrations, voice-overs and accessibility features.
- How to use it: Use a hosted app for quick results, or run an open model locally for control. Always check the licence and credit AI-generated content.
- Who can use it: Anyone. Commercial use depends on the tool’s licence and your plan.
- Free version: Open tools such as Whisper and Stable Diffusion are free to run if you have the hardware, and some hosted tools have small free tiers.
- Paid version: Many image and voice services are subscriptions or pay per use.
- Why it is needed: Needed when text alone is not enough, for example for captions or visuals.
- When it is the better option: Open tools give control and low cost. Hosted ones give quality with little setup. Never use them to impersonate real people.

## Example code
```
import whisper

model = whisper.load_model('base')
print(model.transcribe('lecture.mp3')['text'])
```

## Free and paid tools
- Whisper (open-source): Open-source speech-to-text from OpenAI. Link: https://github.com/openai/whisper
- Diffusers (open-source): Hugging Face library for image generation models. Link: https://huggingface.co/docs/diffusers
- ComfyUI (open-source): Node-based interface for running image models locally. Link: https://github.com/comfyanonymous/ComfyUI
- ElevenLabs (free-tier): Hosted text-to-speech and voice tools. Link: https://elevenlabs.io
- Midjourney (paid): Hosted image generation. Link: https://www.midjourney.com

## Learning resources
- Diffusers documentation (docs): Quickstart for image generation. Link: https://huggingface.co/docs/diffusers
- Whisper on GitHub (docs): Install and usage. Link: https://github.com/openai/whisper
