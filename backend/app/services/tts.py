"""
Text-to-Speech Service
Generates speech from text using gTTS or edge-tts
"""

import base64
import os
import tempfile

# Try to import gTTS
try:
    from gtts import gTTS
    GTTS_AVAILABLE = True
except ImportError:
    GTTS_AVAILABLE = False

# Try to import edge-tts for better quality
try:
    import edge_tts
    EDGE_TTS_AVAILABLE = True
except ImportError:
    EDGE_TTS_AVAILABLE = False


# Language code mapping for TTS
TTS_LANGUAGE_MAP = {
    'en': 'en-US',
    'hi': 'hi-IN',
    'te': 'te-IN',
    'ta': 'ta-IN',
    'kn': 'kn-IN',
    'bn': 'bn-IN',
    'mr': 'mr-IN',
    'gu': 'gu-IN',
    'ml': 'ml-IN',
    'or': 'or-IN',
    'pa': 'pa-IN',
    'as': 'as-IN'
}


def generate_speech(text: str, language: str = 'en', speed: float = 1.0) -> str:
    """
    Generate speech from text
    
    Args:
        text: Text to convert to speech
        language: Language code (en, hi, te, ta, kn, etc.)
        speed: Speech speed (0.5, 1.0, 1.5, 2.0)
    
    Returns:
        Base64 encoded audio data
    """
    # Validate speed
    if speed not in [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0]:
        speed = 1.0
    
    # Get full language code
    lang_code = TTS_LANGUAGE_MAP.get(language, 'en-US')
    
    # Try edge-tts first (better quality)
    if EDGE_TTS_AVAILABLE:
        try:
            return generate_edge_tts(text, lang_code, speed)
        except Exception as e:
            print(f"Edge-tts failed: {e}")
    
    # Fallback to gTTS
    if GTTS_AVAILABLE:
        try:
            return generate_gtts(text, language)
        except Exception as e:
            print(f"gTTS failed: {e}")
    
    # Final fallback - return empty base64
    return ""


def generate_gtts(text: str, language: str) -> str:
    """
    Generate speech using gTTS
    """
    tts = gTTS(text=text, lang=language, slow=(language == 'hi'))
    
    # Save to temporary file
    with tempfile.NamedTemporaryFile(delete=False, suffix='.mp3') as tmp:
        tts.save(tmp.name)
        
        # Read and encode
        with open(tmp.name, 'rb') as f:
            audio_data = f.read()
        
        # Clean up
        os.unlink(tmp.name)
    
    return base64.b64encode(audio_data).decode('utf-8')


async def generate_edge_tts(text: str, language: str, speed: float) -> str:
    """
    Generate speech using edge-tts (Microsoft)
    """
    # Map language to voice
    voice_map = {
        'en-US': 'en-US-AriaNeural',
        'hi-IN': 'hi-IN-MadhurNeural',
        'te-IN': 'te-IN-MohanNeural',
        'ta-IN': 'ta-IN-PallaviNeural',
        'kn-IN': 'kn-IN-SapnaNeural',
        'bn-IN': 'bn-IN-TanishaaNeural',
        'mr-IN': 'mr-IN-AarohiNeural',
        'gu-IN': 'gu-IN-DhwaniNeural'
    }
    
    voice = voice_map.get(language, 'en-US-AriaNeural')
    
    # Convert speed to rate
    # Edge-tts uses format like "+50%" or "-50%"
    rate = int((speed - 1.0) * 100)
    rate_str = f"{rate:+d}%"
    
    # Createcommunicate object
    communicate = edge_tts.Communicate(text, voice, rate=rate_str)
    
    # Save to temporary file
    with tempfile.NamedTemporaryFile(delete=False, suffix='.mp3') as tmp:
        await communicate.save(tmp.name)
        
        # Read and encode
        with open(tmp.name, 'rb') as f:
            audio_data = f.read()
        
        # Clean up
        os.unlink(tmp.name)
    
    return base64.b64encode(audio_data).decode('utf-8')


def get_supported_languages_tts() -> dict:
    """
    Get list of supported TTS languages
    """
    return TTS_LANGUAGE_MAP


def estimate_audio_duration(text: str, language: str = 'en', speed: float = 1.0) -> int:
    """
    Estimate audio duration in seconds
    
    Args:
        text: Text to estimate
        language: Language code
        speed: Speech speed
    
    Returns:
        Estimated duration in seconds
    """
    # Average speaking rate is ~150 words per minute for English
    # Adjust for other languages
    rates = {
        'en': 150,
        'hi': 140,
        'te': 130,
        'ta': 130,
        'kn': 130
    }
    
    words_per_minute = rates.get(language, 140) * speed
    word_count = len(text.split())
    
    return int((word_count / words_per_minute) * 60)

