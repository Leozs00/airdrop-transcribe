from agno.agent import Agent
from agno.models.openai import OpenAIChat

def analyze_transcription(transcription: str, agno_config: dict) -> str:
    agent = Agent(
        model=OpenAIChat(id=agno_config["model"]),
        instructions=[agno_config["system_prompt"]],
        markdown=True
    )
    response = agent.run(transcription)
    return response.content 