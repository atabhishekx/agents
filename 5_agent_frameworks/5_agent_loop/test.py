import asyncio
import os
from dotenv import load_dotenv
from google.adk.agents import Agent
from google.adk.models.lite_llm import LiteLlm
from google.adk.runners import InMemoryRunner

load_dotenv()

api_key = os.environ["NVIDIA_API_KEY"]
m = LiteLlm(
    model="openai/nvidia/nemotron-3.5-super-vl-120b-a12b",
    api_base="https://integrate.api.nvidia.com/v1",
    api_key=api_key,
)


async def main() -> None:
    runner = InMemoryRunner(
        agent=Agent(name="t", model=m, instruction="Reply OK.")
    )
    events = await runner.run_debug("hi")
    for ev in events:
        if ev.content and ev.content.parts:
            for part in ev.content.parts:
                if part.text:
                    print(part.text)


asyncio.run(main())