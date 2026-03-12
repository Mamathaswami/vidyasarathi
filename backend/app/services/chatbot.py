"""
AI Chatbot Service
Provides intelligent responses for educational queries
"""

# Try to import transformers for advanced chatbot
try:
    from transformers import pipeline
    TRANSFORMERS_AVAILABLE = True
except ImportError:
    TRANSFORMERS_AVAILABLE = False

# Simple response templates for offline mode
EDUCATIONAL_RESPONSES = {
    'math': [
        "Math is all around us! Let me explain in simple terms.\n\n{response}",
        "Great question! Here's how to think about it:\n\n{response}",
        "Mathematics becomes easy when we practice. Let me help:\n\n{response}"
    ],
    'science': [
        "Science is wonderful! Let's explore this together:\n\n{response}",
        "That's a great scientific question! Here's what I know:\n\n{response}"
    ],
    'default': [
        "I'd be happy to help you learn! Let me explain:\n\n{response}",
        "What a great question! Here's my answer:\n\n{response}",
        "Learning is fun! Let me tell you more:\n\n{response}"
    ]
}

# Topic keywords for routing
TOPIC_KEYWORDS = {
    'math': ['add', 'subtract', 'multiply', 'divide', 'number', 'sum', 'plus', 'minus', 'math', 'equation', 'algebra', 'geometry', 'fraction', 'percentage'],
    'science': ['water', 'plant', 'animal', 'sun', 'moon', 'star', 'earth', 'gravity', 'energy', 'force', 'motion', 'heat', 'light', 'sound', 'body', 'brain'],
    'language': ['word', 'sentence', 'grammar', 'spell', 'write', 'read', 'language', 'letter', 'alphabet'],
    'history': ['history', 'past', 'ancient', 'king', 'queen', 'war', 'country', 'independence']
}

# Simple explanations for common topics
SIMPLE_EXPLANATIONS = {
    # Math
    'addition': "Addition means putting numbers together. Example: 2 + 3 = 5 means 2 and 3 together make 5!",
    'subtraction': "Subtraction means taking away. Example: 5 - 2 = 3 means taking 2 away from 5 leaves 3.",
    'multiplication': "Multiplication is repeated addition. Example: 3 × 2 means 3 + 3 = 6, or 2 + 2 + 2 = 6.",
    'division': "Division means sharing equally. Example: 10 ÷ 2 = 5 means 10 items shared between 2 people gives 5 each.",
    'fraction': "A fraction shows part of a whole. Example: 1/2 means one out of two equal parts.",
    'percentage': "Percentage is per hundred. Example: 50% means 50 out of 100.",
    
    # Science
    'photosynthesis': "Photosynthesis is how plants make food! They use sunlight, water, and air to create their own food.",
    'gravity': "Gravity is an invisible force that pulls things down. It's why we stay on the ground and things fall!",
    'water_cycle': "Water cycle: Sun heats water → water becomes clouds (evaporation) → clouds become rain (precipitation) → water returns to sea/rivers!",
    'solar_system': "Our solar system has the Sun in the center and 8 planets going around it: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.",
    'human_body': "The human body has many parts: brain (thinks), heart (pumps blood), lungs (breathe), stomach (digests food), and bones (support).",
    'matter': "Matter is everything around us! It can be solid (hard), liquid (flows), or gas (invisible).",
    
    # General
    'learning': "Learning is like building a house - we need to start from the foundation. Take one step at a time!",
    'homework': "Homework helps practice what you learned. Break big tasks into small parts and do one at a time!"
}


def get_chatbot_response(message: str, language: str = 'en', context: dict = None) -> str:
    """
    Get chatbot response for user message
    
    Args:
        message: User's message/question
        language: Language code (en, hi, te, ta, kn)
        context: Optional context (current lesson, topic, etc.)
    
    Returns:
        Response text
    """
    message_lower = message.lower()
    
    # Always use rule-based (reliable offline/online)
    return get_rule_based_response(message, message_lower, language, context)


def get_transformer_response(message: str, language: str) -> str:
    """
    Use transformers for more natural responses
    """
    # Use a small conversational model
    conversational = pipeline("conversational", model="microsoft/DialoGPT-small")
    
    response = conversational(message)
    return str(response)


def get_rule_based_response(message: str, message_lower: str, language: str, context: dict) -> str:
    """
    Rule-based response system for offline mode
    """
    # Detect topic
    topic = detect_topic(message_lower)
    
    # Check for specific keywords with explanations
    for keyword, explanation in SIMPLE_EXPLANATIONS.items():
        if keyword in message_lower:
            return format_response(explanation, topic, language)
    
    # General educational responses
    if any(word in message_lower for word in ['what', 'how', 'why', 'explain']):
        return get_educational_response(message_lower, topic, language)
    
    # Greeting
    if any(word in message_lower for word in ['hello', 'hi', 'namaste', 'vanakkam', 'swagatham']):
        return get_greeting(language)
    
    # Help request
    if any(word in message_lower for word in ['help', 'help me', 'confused', 'don\'t understand']):
        return get_help_response(language)
    
    # Default response
    return get_default_response(language)


def detect_topic(message: str) -> str:
    """
    Detect the topic of the question
    """
    for topic, keywords in TOPIC_KEYWORDS.items():
        if any(keyword in message for keyword in keywords):
            return topic
    return 'default'


def format_response(explanation: str, topic: str, language: str) -> str:
    """
    Format response with appropriate template
    """
    # Get template based on topic
    templates = EDUCATIONAL_RESPONSES.get(topic, EDUCATIONAL_RESPONSES['default'])
    template = templates[0]
    
    return template.format(response=explanation)


def get_educational_response(message: str, topic: str, language: str) -> str:
    """
    Get educational response for what/how/why questions
    """
    # Math questions
    if topic == 'math':
        if 'number' in message or 'count' in message:
            return "Numbers are used for counting and measuring. There are different types: natural numbers (1,2,3...), whole numbers (0,1,2...), and integers (negative and positive)."
        if 'add' in message or 'plus' in message:
            return SIMPLE_EXPLANATIONS.get('addition', "Addition means combining numbers together.")
        if 'subtract' in message or 'minus' in message:
            return SIMPLE_EXPLANATIONS.get('subtraction', "Subtraction means taking away from a number.")
        if 'multiply' in message:
            return SIMPLE_EXPLANATIONS.get('multiplication', "Multiplication is adding the same number repeatedly.")
        if 'divide' in message:
            return SIMPLE_EXPLANATIONS.get('division', "Division means sharing equally.")
    
    # Science questions
    if topic == 'science':
        if 'plant' in message:
            return "Plants are living things! They need water, sunlight, and air to survive. Plants make their own food through photosynthesis."
        if 'water' in message:
            return "Water is essential for life! It exists in three forms: solid (ice), liquid (water), and gas (steam/vapor)."
        if 'sun' in message or 'moon' in message:
            return "The Sun is a star that gives us light and heat. The Moon reflects the Sun's light and changes shape every month!"
        if 'gravity' in message:
            return SIMPLE_EXPLANATIONS.get('gravity', "Gravity keeps us on the ground and makes things fall down.")
    
    # Default educational response
    return "That's a great question for learning! Try breaking it down into smaller parts. What specifically would you like to know more about?"


def get_greeting(language: str) -> str:
    """
    Get greeting in the user's language
    """
    greetings = {
        'en': "Hello! I'm your AI learning tutor. I'm here to help you learn anything! What would you like to explore today?",
        'hi': "नमस्ते! मैं आपका AI ट्यूटर हूं। मैं आपकी सीखने में मदद कर सकता हूं! आज आप क्या सीखना चाहते हैं?",
        'te': "హలో! నేను మీ AI ట్యूటర్. మీకు నేర్పుతాను! ఈరోజు మీరు ఏమి నేర్చుకోాలనుకుంటున్నారు?",
        'ta': "வணக்கம்! நான் உங்கள் AI டியூட்டர். உங்களுக்கு உதவ முடியும்! இன்று நீங்கள் எதைக் கற்க விரும்புகிறீர்கள்?",
        'kn': "ಹಲೋ! ನಾನು ನಿಮ್ಮ AI ಟ್ಯೂಟರ್. ನಿಮಗೆ ಸಹಾಯ ಮಾಡಬಹುದು! ಇಂದು ನೀವು ಏನು ಕಲಿಯಲು ಬಯಸುತ್ತೀರಿ?"
    }
    return greetings.get(language, greetings['en'])


def get_help_response(language: str) -> str:
    """
    Get help response
    """
    responses = {
        'en': "I'm here to help! You can ask me:\n\n📚 About any school subject\n❓ Questions about lessons\n💡 Examples and explanations\n🎯 Homework help\n\nJust type your question and I'll explain in simple terms!",
        'hi': "मैं मदद के लिए यहाँ हूं! आप मुझसे पूछ सकते हैं:\n\n📚 किसी भी स्कूल विषय के बारे में\n❓ पाठों के बारे में सवाल\n💡 उदाहरण और समझाना\n\nबस अपना सवाल लिखें!"
    }
    return responses.get(language, responses['en'])


def get_default_response(language: str) -> str:
    """
    Get default response
    """
    return "That's interesting! To help you better, could you tell me more about what you'd like to learn? You can ask me about any subject or topic!"


def get_suggestions() -> list:
    """
    Get suggested questions for the user
    """
    return [
        "What is photosynthesis?",
        "How do I add fractions?",
        "Explain gravity",
        "What are the planets in our solar system?",
        "How does the water cycle work?"
    ]

