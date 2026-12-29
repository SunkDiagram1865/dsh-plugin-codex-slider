"""Browser smoke tests. Run with Python, selenium, Chrome and a local chromedriver."""
from pathlib import Path
import time, os, math
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
ROOT=Path(__file__).resolve().parents[1]
options=webdriver.ChromeOptions()
options.add_argument('--headless=new')
options.add_argument('--window-size=840,760')
options.add_argument('--disable-background-networking')
options.add_argument('--no-first-run')
options.add_argument('--disable-extensions')
options.set_capability('goog:loggingPrefs', {'browser':'ALL'})
driver=os.getenv('CHROMEDRIVER') or next((Path.home()/'.cache/selenium/chromedriver').rglob('chromedriver.exe'),None)
service=Service(executable_path=str(driver),service_args=['--disable-build-check']) if driver else Service()
browser=webdriver.Chrome(service=service,options=options)
js=browser.execute_script
def find(selector):
    return js('return document.querySelector("#demo").shadowRoot.querySelector(arguments[0])',selector)
def label():
    return find('.level').text
def shot(name):
    time.sleep(.28)
    browser.find_element('css selector','section').screenshot(str(ROOT/'tests'/(name+'.png')))
try:
    browser.get((ROOT/'preview.html').as_uri())
    time.sleep(.45)
    shot('ordinary')
    print(label())
    assert label()=='Extra High'
    print('Testing light theme following the host')
    js("window.setPreviewTheme('light')"); time.sleep(.35)
    assert js("return document.getElementById('demo').getAttribute('data-theme')")=='light'
    assert 'rgb(255, 255, 255)' in js("return getComputedStyle(document.getElementById('demo').shadowRoot.querySelector('.card')).backgroundImage")
    assert js("return getComputedStyle(document.getElementById('demo').shadowRoot.querySelector('.card')).color")=='rgb(15, 17, 21)'
    assert js("return getComputedStyle(document.getElementById('demo').shadowRoot.querySelector('.level')).color")=='rgb(28, 111, 232)'
    shot('light')
    js("window.setPreviewTheme('dark')"); time.sleep(.35)
    assert js("return document.getElementById('demo').getAttribute('data-theme')")=='dark'
    assert 'rgb(40, 42, 45)' in js("return getComputedStyle(document.getElementById('demo').shadowRoot.querySelector('.card')).backgroundImage")
    print('Testing tooltips: chip shortcut keycap, bolt, no reset tooltip')
    find('.chip').click()
    time.sleep(.2)
    assert not find('.card').is_displayed()
    ActionChains(browser).move_to_element(browser.find_element('css selector','h1')).pause(.05).move_to_element(find('.chip')).pause(.5).perform()
    assert find('.bubble').text=='Select effortCtrl+Shift+M' and js("return document.querySelector('#demo').shadowRoot.querySelector('.bubble kbd').textContent")=='Ctrl+Shift+M'
    find('.chip').click()
    time.sleep(.25)
    ActionChains(browser).move_to_element(find('.bolt')).pause(.5).perform()
    assert find('.bubble').text=='1.5x speed\nMore usage'
    ActionChains(browser).move_to_element(find('.reset')).pause(.55).perform()
    assert not find('.bubble').is_displayed()
    ActionChains(browser).move_to_element(find('.slide')).perform()
    print('Testing grip offset, hover and snap')
    js("window.q=s=>document.querySelector('#demo').shadowRoot.querySelector(s)")
    for sel in ('.slide','.chip','.bolt','.reset','.inf','.heading'):
        assert js("return getComputedStyle(q(arguments[0])).cursor",sel)=='default',sel
    assert js("return getComputedStyle(q('.card')).cursor")=='default'
    find('.slide').send_keys(Keys.HOME)
    time.sleep(.42)
    assert label()=='Light'
    def center():
        return js("const k=q('.knob').getBoundingClientRect();return k.x+k.width/2-q('.bar').getBoundingClientRect().left")
    def spin():
        # Signed swept-area rate about the track centre (px^2/s):
        # constant for an elliptical orbit; positive = clockwise on screen.
        js_polar="const t=performance.now();const b=q('.sky').getBoundingClientRect();return [t, Array.from(q('.sky').children).map(el=>{const a=el.getBoundingClientRect();return [a.x+a.width/2-(b.x+b.width/2),a.y+a.height/2-(b.y+b.height/2)]})]"
        t1,a=js(js_polar); time.sleep(.35); t2,c=js(js_polar); dt=(t2-t1)/1000; vals=[]
        for (x1,y1),(x2,y2) in zip(a,c):
            xm,ym=(x1+x2)/2,(y1+y2)/2
            if xm*xm+ym*ym>36:
                vals.append(xm*(y2-y1)/dt-ym*(x2-x1)/dt)
        vals.sort(); k=len(vals)//5; vals=vals[k:len(vals)-k]
        assert len(vals)>8, len(vals)
        return sum(vals)/len(vals)
    WebDriverWait(browser,2).until(lambda _: abs(center()-13)<.3)
    ActionChains(browser).move_to_element_with_offset(find('.slide'),-75,0).click_and_hold().move_by_offset(25,0).pause(.35).perform()
    assert js("return getComputedStyle(q('.slide')).cursor")=='default'
    assert label()=='Medium' and abs(center()-38)<.6 and find('.chip-level').text=='Light', center()
    ActionChains(browser).release().perform()
    time.sleep(.36)
    assert abs(center()-46.6)<.4
    find('.reset').click()
    time.sleep(.35)
    # Lightning button: gray when off, blue when on (also when not hovered);
    # hover only changes the button background.
    ActionChains(browser).move_to_element(find('.bolt')).pause(.25).perform()
    assert js("return getComputedStyle(q('.bolt')).color")=='rgb(154, 156, 159)'
    assert js("return getComputedStyle(q('.bolt')).backgroundColor")!='rgba(0, 0, 0, 0)'
    find('.bolt').click()
    time.sleep(.15)
    assert js("return getComputedStyle(q('.bolt')).color")=='rgb(110, 168, 255)'
    ActionChains(browser).move_to_element(browser.find_element('css selector','h1')).pause(.15).perform()
    assert js("return getComputedStyle(q('.bolt')).color")=='rgb(110, 168, 255)'
    assert js("return getComputedStyle(q('.bolt')).backgroundColor")=='rgba(0, 0, 0, 0)'
    shot('spark')
    dxs=js("return Array.from(q('.sky').children).map(d=>parseFloat(d.style.getPropertyValue('--dx')))")
    assert len(dxs)==28 and all(d>0 for d in dxs)
    assert js("return getComputedStyle(q('.sky i')).animationDirection")=='normal'
    assert js("return getComputedStyle(q('.sky i')).animationIterationCount")=='infinite'
    assert js("return getComputedStyle(q('.sky i')).animationPlayState")=='running'
    js_p="const t=performance.now();return [t, Array.from(q('.sky').children).map(el=>el.getBoundingClientRect().x)]"
    # 短采样窗口：闪电开启后循环很快，窗口太长会有过半星点回绕导致位移符号反转
    t1,x1=js(js_p); time.sleep(.06); t2,x2=js(js_p); dt=(t2-t1)/1000
    v=sorted((b-a)/dt for a,b in zip(x1,x2)); med=v[len(v)//2]
    assert med < -30, med
    print('spark drift: median %.1f px/s, right-to-left' % med)
    find('.slide').send_keys(Keys.END)
    assert label()=='Ultra'
    assert js("return q('.burst').childElementCount>0")
    shot('ultra')
    WebDriverWait(browser,2).until(lambda _: js("return getComputedStyle(q('.veil')).transform")=='matrix(0, 0, 0, 1, 0, 0)')
    assert find('.model').is_displayed() and find('.note').is_displayed()
    assert js("return q('.bar').offsetWidth===230 && q('.card').scrollHeight===q('.card').clientHeight")
    time.sleep(1.85)
    assert find('.note').is_displayed()
    ActionChains(browser).move_to_element(find('.inf')).pause(.45).perform()
    assert find('.bubble').text=='Persistent'
    print('Testing inf click = instant Persistent; dragging to inf = animated hold')
    find('.inf').click()
    time.sleep(.25)
    assert label()=='Persistent' and find('.chip-level').text=='Persistent'
    assert find('.card').get_attribute('data-mode')=='pinned'
    assert not find('.hint').is_displayed() and js("return getComputedStyle(q('.inf .ink')).opacity")=='0'
    assert find('.inf').get_attribute('aria-pressed')=='true'
    find('.inf').click()
    time.sleep(.25)
    assert label()=='Ultra' and find('.chip-level').text=='Ultra'
    assert find('.inf').get_attribute('aria-pressed')=='false'
    a=ActionChains(browser).move_to_element(find('.knob')).click_and_hold().move_to_element(find('.inf')).pause(.46)
    a.perform()
    assert label()=='Persistent'
    assert find('.hint').is_displayed() and js("return q('.bridge path').hasAttribute('d')")
    inf_col=js("return getComputedStyle(q('.inf')).color")
    inf_rgb=[int(v) for v in inf_col[4:-1].split(',')[:3]]
    assert inf_rgb[0]>140, inf_col
    off=js("return parseFloat(getComputedStyle(q('.inf .ink')).strokeDashoffset)")
    assert .15 < off < .99, off
    assert js("return getComputedStyle(q('.inf .ink')).opacity")=='1'
    shot('holding')
    ActionChains(browser).pause(.86).perform()
    assert find('.chip-level').text=='Ultra' and find('.card').get_attribute('data-mode')=='merged'
    assert find('.model').is_displayed() and not find('.note').is_displayed()
    assert js("return getComputedStyle(q('.inf .ink')).opacity")=='0'
    shot('merged')
    ActionChains(browser).release().perform()
    ActionChains(browser).move_to_element(browser.find_element('css selector','h1')).perform()
    assert find('.chip-level').text=='Persistent'
    shot('persistent')
    assert js("return getComputedStyle(q('.inf')).color")=='rgb(84, 37, 140)'
    assert find('.note').is_displayed()
    assert not find('.model').is_displayed()
    print('Testing Persistent orbit: clockwise, lightning speeds it up')
    fast_spin=spin()
    assert fast_spin > 450, fast_spin
    time.sleep(1.9)
    assert not find('.note').is_displayed() and find('.model').is_displayed()
    find('.heading').click()
    assert js("return getComputedStyle(q('input')).cursor")=='default'
    # Selected model row has no blue highlight; it is marked by a ✓ only.
    sel_info="const r=[...q('.list').querySelectorAll('.row')].find(x=>x.getAttribute('aria-current')==='true');const cs=getComputedStyle(r);return [cs.backgroundColor, cs.color, r.textContent.includes('✓')]"
    dark_row=js(sel_info)
    assert dark_row[0]=='rgba(0, 0, 0, 0)' and dark_row[1]=='rgb(245, 245, 246)' and dark_row[2], dark_row
    js("window.setPreviewTheme('light')"); time.sleep(.35)
    light_row=js(sel_info)
    assert light_row[0]=='rgba(0, 0, 0, 0)' and light_row[1]=='rgb(15, 17, 21)' and light_row[2], light_row
    js("window.setPreviewTheme('dark')"); time.sleep(.35)
    find('input').send_keys('DeepSeek',Keys.ENTER)
    assert label()=='Persistent' and js('return state.current.reasoningEffort')=='max'
    assert js('return document.querySelector("#demo").shadowRoot.querySelectorAll(".ticks i").length')==3
    assert find('.note').is_displayed() and not find('.model').is_displayed()
    find('.inf').click()
    assert label()=='Max'
    find('.reset').click()
    assert label()=='High'
    assert find('.bolt').get_attribute('aria-pressed')=='false'
    ActionChains(browser).move_to_element(find('.knob')).click_and_hold().move_to_element(find('.inf')).pause(.5).send_keys(Keys.ESCAPE).release().perform()
    assert label()=='High' and find('.chip-level').text=='High'
    assert find('.inf').get_attribute('aria-pressed')=='false'
    time.sleep(.4)
    slider=find('.slide')
    ActionChains(browser).move_to_element(slider).click_and_hold().move_by_offset(-75,0).pause(.1).perform()
    assert label()=='Light' and js('return state.current.reasoningEffort')=='high'
    ActionChains(browser).release().perform()
    assert js('return state.current.reasoningEffort')=='low'
    ActionChains(browser).move_to_element(slider).click_and_hold().move_to_element(find('.inf')).pause(1.45).release().perform()
    assert find('.chip-level').text=='Persistent'
    slow_spin=spin()
    assert 50 < slow_spin < 280, slow_spin
    assert abs(fast_spin) > abs(slow_spin)*3.5, (fast_spin, slow_spin)
    print('orbit swept-area rate: lightning %.0f px2/s, normal %.0f px2/s' % (fast_spin, slow_spin))
    print('PASS drag, cancellation and hold')
    find('.heading').click()
    find('input').send_keys('固定',Keys.ENTER)
    assert not find('.bar').is_displayed() and not js("return 'reasoningEffort' in state.current")
    # Models without adjustable levels: title stays, but no notice line is shown.
    assert find('.level').is_displayed() and find('.level').text=='Reasoning effort'
    assert not find('.empty').is_displayed()
    find('.heading').click()
    find('input').send_keys('Astra',Keys.ENTER)
    js("directory.select = async () => ({ok:false,error:{message:'模拟拒绝'}})")
    find('.slide').send_keys(Keys.HOME)
    assert label()=='Extra High' and find('.msg span').text=='模拟拒绝'
    find('.slide').send_keys(Keys.ESCAPE)
    assert not find('.card').is_displayed()
    print('PASS offline')
    packs=Path(os.getenv('DSH_PACKAGES','D:/Program Files/DeepSeek Harness/resources/app/dsh/node_modules/@deepseek-ai'))
    if packs.exists():
        browser.refresh()
        js("document.getElementById('anchor').replaceChildren();window.modules={};window.__ModuleLoader__={load(m){modules[m.chunk?'./'+m.chunk:m.id]=m}}")
        for pack in ['react','slots','model-selection']:
            for path in (packs/('dsh-client-ui-'+pack)/'lib').glob('client*.js'):
                js(path.read_text(encoding='utf8'))
        js((ROOT/'client.js').read_text(encoding='utf8'))
        js((ROOT/'tests/harness.js').read_text(encoding='utf8'))
        time.sleep(.3)
        js("document.querySelector('#anchor span').id='demo'")
        find('.chip').click()
        find('.slide').send_keys(Keys.END)
        assert js('return selected')=={'provider':'demo','model':'astra','reasoningEffort':'ultra'}
        assert label()=='Ultra'
        js('renderHarness(true)')
        time.sleep(.1)
        assert find('.slide').get_attribute('aria-disabled')=='true'
        js('stopHarness()')
        assert not js("return document.querySelector('#anchor span')")
        print('PASS Harness slots, React, ModelDirectory and teardown')
finally:
    print(browser.get_log('browser'))
    browser.quit()
