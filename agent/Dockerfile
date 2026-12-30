# Little Step voice agent — container image for LiveKit Cloud agent hosting.
# Build from the repository root:
#   docker build -f agent/Dockerfile -t little-step-agent .
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY agent/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY agent/ ./

# LiveKit Agents workers read LIVEKIT_URL, LIVEKIT_API_KEY and LIVEKIT_API_SECRET
# from the environment. Do not bake secrets into the image.
CMD ["python", "agent.py", "start"]
