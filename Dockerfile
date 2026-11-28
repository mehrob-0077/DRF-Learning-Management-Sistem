FROM python:3.14-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app

COPY requarements.txt .
RUN pip install --no-cache-dir -r requarements.txt 'gunicorn>=23,<26' 'psycopg[binary]>=3.2.10,<4'

RUN groupadd --system django && useradd --system --gid django django \
    && mkdir -p /app/staticfiles /app/media \
    && chown django:django /app/staticfiles /app/media

COPY . .
USER django
CMD ["gunicorn", "server.wsgi:application", "--bind", "0.0.0.0:8000", "--access-logfile", "-"]
