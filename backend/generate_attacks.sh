#!/bin/bash

echo "Starting Attack Simulation (1,000 requests)..."

for i in {1..250}
do
   # 1. SQL Injection Attempt (Simulated)
   curl -s -X POST -H "Content-Type: application/json" \
        -d "{\"username\": \"admin\", \"password\": \"' OR 1=1 --\"}" \
        http://localhost:5001/api/books > /dev/null

   # 2. Cross-Site Scripting (XSS)
   curl -s -X POST -H "Content-Type: application/json" \
        -d "{\"title\": \"<script>alert(1)</script>\", \"author\": \"Hacker\"}" \
        http://localhost:5001/api/books > /dev/null

   # 3. Buffer Overflow / Long Payload
   curl -s -X POST -H "Content-Type: application/json" \
        -d "{\"title\": \"REPEATED_A_500_TIMES...\", \"author\": \"Malicious\"}" \
        http://localhost:5001/api/books > /dev/null

   # 4. Directory Traversal / BOLA
   curl -s "http://localhost:5001/api/books/../../etc/passwd" > /dev/null

   if (( $i % 50 == 0 )); then
      echo "Logged $(( $i * 4 )) attacks..."
   fi
done

echo "FINISHED! Your attack_traffic.csv is ready."