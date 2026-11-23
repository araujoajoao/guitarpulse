#!/usr/bin/env bash
# ========================================================
# GuitarPulse - Iniciador Rápido Local (One-Click Launcher)
# ========================================================

PORT=8000
while lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null 2>&1; do
    PORT=$((PORT + 1))
done

URL="http://localhost:$PORT"

echo "=================================================="
echo "🎸 Iniciando GuitarPulse em: $URL"
echo "=================================================="

# Inicia servidor local em background
python3 -m http.server $PORT > /dev/null 2>&1 &
SERVER_PID=$!

# Aguarda 0.5s para subir o servidor
sleep 0.5

# Abre o navegador padrão automaticamente
if command -v xdg-open > /dev/null 2>&1; then
    xdg-open "$URL" > /dev/null 2>&1 &
elif command -v google-chrome > /dev/null 2>&1; then
    google-chrome "$URL" > /dev/null 2>&1 &
elif command -v open > /dev/null 2>&1; then
    open "$URL" > /dev/null 2>&1 &
else
    echo "Abra seu navegador em: $URL"
fi

echo "Pressione Ctrl+C para encerrar o GuitarPulse."

# Finaliza o servidor ao sair
trap "kill $SERVER_PID 2>/dev/null; exit 0" SIGINT SIGTERM

wait $SERVER_PID
