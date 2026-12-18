#!/bin/bash
# Una base limpia por dispositivo => cifras consistentes entre capturas
cd /home/claude/build/entrega/servidor_referencia
rm -f /home/claude/build/entrega/capturas_dashboard/*/*.png
for dev in escritorio tablet movil; do
  rm -f /tmp/demo.sqlite*
  DB_PATH=/tmp/demo.sqlite APP_PORT=3000 node --no-warnings server.js > /tmp/server.log 2>&1 &
  PID=$!; sleep 1.3
  node --no-warnings seed.js >/dev/null && (cd /home/claude/build && python3 capturar.py $dev)
  kill $PID; wait $PID 2>/dev/null
done
