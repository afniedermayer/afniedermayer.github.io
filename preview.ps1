# Live preview of the website and the CV. Linux and GitHub Codespaces run preview instead, with the same command: ./preview
# Ctrl+C stops both.
Set-Location $PSScriptRoot
if (Get-NetTCPConnection -LocalPort 1313 -State Listen -ErrorAction SilentlyContinue) {
  "The preview is already running at http://localhost:1313 (CV: /cv/)."
  exit
}

$cv = Start-Process typst -NoNewWindow -PassThru -ArgumentList 'watch --root . --font-path cv/fonts --ignore-system-fonts cv/cv.typ static/cv.pdf'
try { hugo server --port 1313 --navigateToChanged --openBrowser }
finally { Stop-Process -Id $cv.Id -ErrorAction SilentlyContinue }
