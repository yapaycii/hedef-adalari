@echo off
rem Hedef Adalari kurulumu, Claude ile. Kokteki "Claude ile kur.exe" acilmazsa bunu kullan.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0kur.ps1" -Claude
