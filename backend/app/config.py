from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg2://postgres:postgres@db:5432/crm"
    database_pool_size: int = 20
    database_max_overflow: int = 10
    database_pool_pre_ping: bool = True
    openai_api_key: Optional[str] = None
    openai_model: str = "gpt-3.5-turbo"
    ollama_base_url: Optional[str] = None
    ollama_model: str = "llama2"
    llm_provider: str = "mock"
    telephony_provider: str = "mock"
    sms_provider: str = "mock"
    exotel_api_key: Optional[str] = None
    exotel_api_token: Optional[str] = None
    exotel_account_sid: Optional[str] = None
    exotel_caller_id: Optional[str] = None
    twilio_account_sid: Optional[str] = None
    twilio_auth_token: Optional[str] = None
    jwt_secret: str = "drivex-dev-secret-change-in-production"
    dummy_auth_username: str = ""
    dummy_auth_password: str = ""
    cors_origins: str = "http://localhost:5173,http://localhost:3000,http://localhost"
    rate_limit_per_minute: int = 60
    log_level: str = "INFO"
    environment: str = "development"

    class Config:
        env_file = ".env"


settings = Settings()
