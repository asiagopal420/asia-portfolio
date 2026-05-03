#!/bin/bash
echo "Enter your GitHub token (right-click → Paste, then press Enter):"
read -r TOKEN
git push "https://asiagopal420:${TOKEN}@github.com/asiagopal420/asia-portfolio.git" main --force
