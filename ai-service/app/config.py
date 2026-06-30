import os
from dotenv import load_dotenv

# Load environment variables from .env file if it exists
load_dotenv()

class Settings:
    PORT: int = int(os.getenv("AI_PORT", "8000"))
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_BASE_URL: str = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL: str = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    
    @property
    def has_openai_credentials(self) -> bool:
        return bool(self.OPENAI_API_KEY)

    @property
    def has_groq_credentials(self) -> bool:
        return bool(self.GROQ_API_KEY)

    @property
    def has_credentials(self) -> bool:
        return self.has_openai_credentials or self.has_groq_credentials

settings = Settings()

