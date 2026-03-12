"""
Translation Service
Uses googletrans library for multilingual translation
"""

# Language code mapping
LANGUAGE_CODES = {
    'en': 'english',
    'hi': 'hindi',
    'te': 'telugu',
    'ta': 'tamil',
    'kn': 'kannada',
    'bn': 'bengali',
    'mr': 'marathi',
    'gu': 'gujarati',
    'ml': 'malayalam',
    'or': 'oriya',
    'pa': 'punjabi',
    'as': 'assamese'
}

# Simple translation dictionary for offline fallback
SIMPLE_TRANSLATIONS = {
    ('hello', 'hi'): 'नमस्ते',
    ('hello', 'te'): 'హలో',
    ('hello', 'ta'): 'வணக்கம்',
    ('hello', 'kn'): 'ಹಲೋ',
    ('welcome', 'hi'): 'स्वागत है',
    ('welcome', 'te'): 'స్వాగతం',
    ('welcome', 'ta'): 'வரவேற்கிறோம்',
    ('welcome', 'kn'): 'ಸ್ವಾಗತ',
    ('thank you', 'hi'): 'धन्यवाद',
    ('thank you', 'te'): 'ధన్యవాదాలు',
    ('thank you', 'ta'): 'நன்றி',
    ('thank you', 'kn'): 'ಧನ್ಯವಾದಗಳು',
    ('yes', 'hi'): 'हाँ',
    ('yes', 'te'): 'అవును',
    ('yes', 'ta'): 'ஆம்',
    ('yes', 'kn'): 'ಹೌದು',
    ('no', 'hi'): 'नहीं',
    ('no', 'te'): 'కాదు',
    ('no', 'ta'): 'இல்லை',
    ('no', 'kn'): 'ಇಲ್ಲ',
    ('what is this', 'hi'): 'यह क्या है',
    ('what is this', 'te'): 'ఇది ఏమిటি',
    ('what is this', 'ta'): 'இது என்ன',
    ('what is this', 'kn'): 'ಇದು ಏನು',
}

# Try to import googletrans, fallback to simple translation
try:
    from googletrans import Translator
    translator = Translator()
    GOOGLE_TRANSLATE_AVAILABLE = True
except ImportError:
    GOOGLE_TRANSLATE_AVAILABLE = False


def translate_text(text: str, source_lang: str = 'en', target_lang: str = 'hi') -> str:
    """
    Translate text between languages
    
    Args:
        text: Text to translate
        source_lang: Source language code (default: 'en')
        target_lang: Target language code (default: 'hi')
    
    Returns:
        Translated text
    """
    # If same language, return original
    if source_lang == target_lang:
        return text
    
    # If googletrans is available, use it
    if GOOGLE_TRANSLATE_AVAILABLE:
        try:
            result = translator.translate(text, src=source_lang, dest=target_lang)
            return result.text
        except Exception as e:
            print(f"Google Translate error: {e}")
    
    # Fallback to simple translation
    return simple_translate(text, target_lang)


def simple_translate(text: str, target_lang: str) -> str:
    """
    Simple offline translation using dictionary lookup
    Returns the original text with some common phrases translated
    """
    # Try to find direct translation
    text_lower = text.lower().strip()
    
    # Check for exact match
    if (text_lower, target_lang) in SIMPLE_TRANSLATIONS:
        return SIMPLE_TRANSLATIONS[(text_lower, target_lang)]
    
    # Try word-by-word translation
    words = text_lower.split()
    translated_words = []
    
    for word in words:
        found = False
        for (orig, lang), trans in SIMPLE_TRANSLATIONS.items():
            if lang == target_lang and orig == word:
                translated_words.append(trans)
                found = True
                break
        if not found:
            translated_words.append(word)
    
    if translated_words != words:
        return ' '.join(translated_words)
    
    # If no translation found, return with language marker
    lang_names = {
        'hi': '(Hindi)',
        'te': '(Telugu)',
        'ta': '(Tamil)',
        'kn': '(Kannada)'
    }
    
    return f"{text} {lang_names.get(target_lang, '')}"


def get_supported_languages() -> dict:
    """
    Get list of supported languages
    """
    return LANGUAGE_CODES


def translate_batch(texts: list, source_lang: str = 'en', target_lang: str = 'hi') -> list:
    """
    Translate multiple texts
    
    Args:
        texts: List of texts to translate
        source_lang: Source language code
        target_lang: Target language code
    
    Returns:
        List of translated texts
    """
    return [translate_text(text, source_lang, target_lang) for text in texts]

