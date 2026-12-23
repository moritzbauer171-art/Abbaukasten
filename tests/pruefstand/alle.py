"""Einen Ordner mit Prüfblättern einlesen: python3 alle.py ORDNER [docx|pdf|jpg|png]"""
import os, pathlib, subprocess, sys
D = pathlib.Path(__file__).resolve().parent
sys.exit(subprocess.run([sys.executable, '-m', 'pytest', str(D.parent / 'test_blatt_pruefstand.py'), '-k', 'ordner', '-q', '-s', '-p', 'no:cacheprovider'], env={**os.environ, 'LW_BLAETTER': str(pathlib.Path(sys.argv[1]).resolve()), 'LW_ART': sys.argv[2] if len(sys.argv) > 2 else 'docx'}).returncode)
