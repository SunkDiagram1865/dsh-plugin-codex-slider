# -*- coding: utf-8 -*-
"""Capture preview.html for every level x lightning x theme (v1.2.11 preview)."""
from pathlib import Path
import time, os
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.keys import Keys

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tests' / 'preview-shots'
OUT.mkdir(parents=True, exist_ok=True)

options = webdriver.ChromeOptions()
options.add_argument('--headless=new')
options.add_argument('--window-size=840,760')
options.add_argument('--disable-background-networking')
options.add_argument('--no-first-run')
options.add_argument('--disable-extensions')
drv = os.getenv('CHROMEDRIVER') or next((Path.home() / '.cache/selenium/chromedriver').rglob('chromedriver.exe'), None)
service = Service(executable_path=str(drv), service_args=['--disable-build-check']) if drv else Service()
b = webdriver.Chrome(service=service, options=options)
js = b.execute_script

def find(sel):
    return js('return document.querySelector("#demo").shadowRoot.querySelector(arguments[0])', sel)

def away():
    ActionChains(b).move_to_element(b.find_element('css selector', 'h1')).perform()

LEVELS = [('1-light', 0, 'Light'), ('2-medium', 1, 'Medium'), ('3-high', 2, 'High'),
          ('4-extra-high', 3, 'Extra High'), ('5-max', 4, 'Max'), ('6-ultra', 5, 'Ultra'),
          ('7-persistent', None, 'Persistent')]

try:
    b.get((ROOT / 'preview.html').as_uri())
    time.sleep(.5)
    js("window.q=s=>document.querySelector('#demo').shadowRoot.querySelector(s)")
    for theme in ('dark', 'light'):
        for fast in (False, True):
            for key, idx, label in LEVELS:
                # reset: effort -> Extra High, lightning off, unlocked
                find('.reset').click()
                time.sleep(.35)
                js("window.setPreviewTheme(arguments[0])", theme)
                time.sleep(.35)
                pressed = find('.bolt').get_attribute('aria-pressed') == 'true'
                if pressed != fast:
                    find('.bolt').click()
                    time.sleep(.3)
                away()
                # select level with keyboard
                find('.slide').send_keys(Keys.HOME)
                time.sleep(.2)
                if idx is None:
                    find('.slide').send_keys(Keys.END)
                    time.sleep(.75)
                    find('.inf').click()          # instant Persistent (click ∞)
                    time.sleep(.5)                 # note still visible (2s window)
                else:
                    for _ in range(idx):
                        find('.slide').send_keys(Keys.ARROW_RIGHT)
                        time.sleep(.18)
                    time.sleep(1.0 if idx == 5 else .9)
                away()
                name = f'{theme}-{"on" if fast else "off"}-{key}.png'
                b.find_element('css selector', 'section').screenshot(str(OUT / name))
                print('saved', name)
    print(b.get_log('browser'))
finally:
    b.quit()
