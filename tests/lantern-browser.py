"""Exercise the deployed entry point with Playwright in Chromium and WebKit."""
import argparse
import re
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietFiles(SimpleHTTPRequestHandler):
    def do_GET(self):
        # Browsers need byte-range responses for seeking, including iOS metadata probes.
        path = Path(self.translate_path(self.path))
        if path.suffix != '.mp3' or not path.is_file():
            return super().do_GET()
        payload = path.read_bytes()
        size = len(payload)
        match = re.fullmatch(r'bytes=(\d+)-(\d*)', self.headers.get('Range', ''))
        start = int(match[1]) if match else 0
        end = min(size-1, int(match[2])) if match and match[2] else size-1
        if not 0 <= start <= end < size:
            self.send_error(416)
            return
        self.send_response(206 if match else 200)
        self.send_header('Content-Type', 'audio/mpeg')
        self.send_header('Accept-Ranges', 'bytes')
        if match:
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(end-start+1))
        self.end_headers()
        self.wfile.write(payload[start:end+1])

    def log_message(self, *_):
        pass


def finish_prep(page):
    for _ in range(40):
        if not page.locator('.ln-lesson').count():
            return
        if page.get_by_role('group', name='Choose the meaning').count() and not page.locator('.ln-feedback').count():
            meaning = page.evaluate("LANE_WORDS.get(lanePrepLive(laneToken).step.word).meaning")
            page.get_by_role('button', name=meaning, exact=True).click()
        page.locator('.ln-dock .ln-button').click()
    raise AssertionError('Preparation did not reach the conversation')


def more_practice(page):
    panel=page.locator('.path-more')
    if not panel.evaluate('el=>el.open'):
        panel.locator(':scope > summary').click()


def check_pinyin_choices(page):
    group = page.get_by_role('group', name='Pinyin', exact=True)
    expect(group.get_by_role('radio')).to_have_count(3)
    original = page.evaluate('state.settings.theme')
    try:
        for mode in ['dark', 'light']:
            page.evaluate("mode=>{state.settings.theme=mode;theme()}", mode)
            for label in ['No pinyin', 'New words', 'All words']:
                choice = group.get_by_role('radio', name=label, exact=True)
                expect(choice).to_be_visible()
                ratio = choice.evaluate("""input=>{
                    const style=getComputedStyle(input.nextElementSibling);
                    function luminance(color){
                      const rgb=color.match(/[0-9.]+/g).slice(0,3).map(Number).map(n=>{
                        const v=n/255; return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
                      });
                      return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
                    }
                    const a=luminance(style.color), b=luminance(style.backgroundColor);
                    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
                }""")
                assert ratio>=4.5,(mode,label,ratio)
            assert group.evaluate('el=>el.getBoundingClientRect().right<=innerWidth+1')
        # A native radio group also works from the keyboard without opening a menu.
        group.get_by_role('radio',name='New words').focus()
        page.keyboard.press('ArrowRight')
        expect(group.get_by_role('radio',name='All words')).to_be_checked()
        expect(group.get_by_role('radio',name='All words')).to_be_focused()
        group.get_by_role('radio',name='New words').check()
    finally:
        page.evaluate("mode=>{state.settings.theme=mode;theme()}", original)


def check_player_fit(page, artifacts, label):
    original = page.viewport_size
    sizes = ([(430, 932), (390, 844), (320, 568), (844, 390)]
             if original['width'] < 600 else [(1280, 720), (1440, 900)])
    for w,h in sizes:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_function("w=>Math.abs(innerWidth-w)<=1", arg=w)
        page.wait_for_timeout(350)
        metrics = page.evaluate("""() => {
          const pane = document.querySelector('#view');
          const list = document.querySelector('#song-lines');
          const player = document.querySelector('#video-frame');
          const controls = ['#song-player .rail-reader-nav','#song-store','#video-frame',
            '.song-page .reading-switch','#song-cards','#song-follow','#song-size','#song-lines'];
          const clipped = controls.filter(sel=>{
            const b=document.querySelector(sel).getBoundingClientRect();
            return b.width < 1 || b.height < 1 || b.top < -2 || b.left < -2 ||
              b.bottom > innerHeight+2 || b.right > innerWidth+2;
          });
          const top = player.getBoundingClientRect().top;
          const doc = document.scrollingElement;
          const pos = list.scrollTop;
          list.scrollTop = list.scrollHeight;
          const moved = list.scrollTop > pos && top === player.getBoundingClientRect().top;
          list.scrollTop = pos;
          return {clipped,moved, rows:list.clientHeight, video:player.clientHeight,
            page:[doc.scrollWidth-innerWidth,doc.scrollHeight-innerHeight],
            overflow:pane.scrollHeight-pane.clientHeight};
        }""")
        page.screenshot(path=artifacts/f'{label}-player-{w}.png')
        assert not metrics['clipped'] and metrics['moved'], (w,h,metrics)
        assert metrics['rows'] >= 62 and metrics['video'] >= 200, (w,h,metrics)
        assert max(metrics['page']+[metrics['overflow']]) <= 2, (w,h,metrics)
    page.set_viewport_size(original)
    page.wait_for_timeout(350)
    assert page.evaluate("testYT.pos===5 && testYT.state===1 && !testYT.dead")



def check_songs(page, engine, artifacts, label):
    page.evaluate("navigate('home')")
    page.locator('.song-promo button').first.click()
    expect(page.locator('.song-play')).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    page.screenshot(path=artifacts/f'{label}-lyrics.png')
    page.locator('.song-play').click()
    expect(page.locator('.song-row')).to_have_count(8)
    token = page.locator('.song-token').first
    font_size = "el=>parseFloat(getComputedStyle(el).fontSize)"
    normal = token.evaluate(font_size)
    page.locator('#song-size').click()
    expect(page.locator('#song-size')).to_have_attribute('aria-pressed','true')
    expect(page.locator('#song-lines')).to_have_attribute('data-large','true')
    assert token.evaluate(font_size) > normal
    page.locator('#song-size').click()
    expect(page.locator('#song-size')).to_have_attribute('aria-pressed','false')
    # The built-in song is simplified. The reader opens in the app preference.
    mode = page.evaluate('state.settings.script')
    expect(page.locator('#song-'+mode)).to_have_attribute('aria-pressed','true')
    page.locator('#song-traditional').click()
    expect(page.locator('#song-line-0')).to_contain_text('晚風')
    page.locator('#song-original').click()
    expect(page.locator('#song-line-0')).to_contain_text('晚风')
    page.locator('#song-traditional').click()
    assert page.evaluate('state.settings.script') == mode
    if engine.name == 'chromium' and page.evaluate("!!document.querySelector('audio#song-audio').canPlayType('audio/mpeg')"):
        audio = page.locator('#song-audio')
        audio.evaluate("a=>{a.muted=true;return a.play()}")
        try:
            expect(page.locator('#song-line-0')).to_have_attribute('aria-current','true',timeout=11000)
            audio.evaluate('a=>{a.pause();a.currentTime=11}')
            expect(page.locator('#song-line-1')).to_have_attribute('aria-current','true')
            page.locator('.song-at').first.click()
            expect(page.locator('#song-line-0')).to_have_attribute('aria-current','true')
        except Exception as e:
            raise AssertionError(audio.evaluate("a=>[a.currentTime,a.duration,a.readyState,a.paused,a.seekable.length,a.error?.message]")) from e
    page.locator('.song-token').first.click()
    expect(page.locator('#song-word')).to_contain_text('evening breeze')
    page.locator('#song-save').click()
    expect(page.locator('#song-save')).to_have_text('Remove')
    expect(page.locator('.song-equivalent')).to_contain_text('晚风')
    page.locator('#song-simplified').click()
    expect(page.locator('#song-word strong')).to_have_text('晚风')
    expect(page.locator('#song-save')).to_have_text('Remove')
    expect(page.locator('.song-token').first).to_have_attribute('data-saved','true')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    page.locator('.song-actions').get_by_role('button', name='Quiz').click()
    expect(page.locator('#song-test .song-gap mark').first).to_be_visible()
    page.locator('#song-test .ink-option').first.click()
    expect(page.locator('#song-test [role=status]')).to_be_visible()
    page.evaluate("SongRoom.home()")
    page.locator('#song-import > summary').click()
    page.locator('#song-clock').click()
    page.locator('#song-body').fill('[00:00.00]我想你\n[00:05.00]牽著晚風')
    page.locator('.song-open').click()
    page.locator('.song-at').last.click()
    expect(page.locator('#song-line-1')).to_have_attribute('aria-current','true')
    page.locator('#song-simplified').click()
    expect(page.locator('#song-line-1')).to_contain_text('牵着')
    expect(page.locator('#song-line-1')).to_have_attribute('aria-current','true')
    page.locator('#song-store').click()
    assert page.evaluate("rxDesk().ink.music.tracks[0].body.includes('牽著晚風')")
    assert page.evaluate("rxDesk().ink.music.tracks.length===1 && rxDesk().ink.music.words[0][0]==='晚风'")
    page.evaluate("SongRoom.home()")
    # Controlled service responses so no media provider or search service receives CI requests.
    page.evaluate("""() => {
        window.YT={Player:class {
            constructor(id,opts){window.testYT=this;this.pos=0;this.state=2;this.id=opts.videoId;this.list=opts.playerVars.list;this.inline=opts.playerVars.playsinline;this.opts=opts;
                setTimeout(()=>opts.events.onReady({target:this}),0)}
            getPlaylist(){return ['SJKoWAd5ySo']} getPlaylistIndex(){return 0} getCurrentTime(){return this.pos} getPlayerState(){return this.state}
            playVideo(){this.state=1} pauseVideo(){this.state=2}
            seekTo(pos){this.pos=pos} destroy(){this.dead=true}
        }};
        window.savedFetch=window.fetch;
        window.musicRequests=[];
        window.fetch=(url,opts)=>String(url).startsWith('https://lrclib.net/api/search?')
            ?(window.musicRequests.push(url),Promise.resolve({ok:true,status:200,json:async()=>[{trackName:'晴天',artistName:'周杰倫',
              syncedLyrics:['[00:00]我爱你','[00:05]月亮'].join(String.fromCharCode(10))},
              {trackName:'Test',artistName:'Artist',syncedLyrics:'[00:01]月亮'}]}))
            :String(url).startsWith('https://itunes.apple.com/search?')
            ?Promise.resolve({ok:true,json:async()=>({results:[]})})
            :window.savedFetch(url,opts);
    }""")
    expect(page.locator('#play-shelf > summary')).to_be_visible()
    page.locator('#play-shelf > summary').click()
    page.locator('#play-shelf details summary').filter(has_text='Eric Chou').click()
    page.evaluate('''() => {
        window.testFetch=window.fetch;
        window.fetch=(url,opts)=>String(url).startsWith('https://lrclib.net/api/search?')
          ? new Promise(resolve=>window.releaseLyrics=()=>resolve({ok:true,status:200,json:async()=>[
            {trackName:'永不失联的爱',artistName:'Eric Chou',syncedLyrics:'[00:01]其他'},
            {trackName:'永不失联的爱 [原创概念版] - Unbreakable Love (demo)',artistName:'Eric Chou',
            syncedLyrics:['[00:01]晚風','[00:04]發呆',
              ...Array.from({length:24},(_,i)=>'[00:'+String(7+2*i).padStart(2,'0')+']'+(i%2?'發呆':'晚風'))].join(String.fromCharCode(10))}]}))
          :window.testFetch(url,opts);
    }''')
    page.locator('#play-shelf button').filter(has_text='Demo').first.click()
    expect(page.locator('#song-status')).to_contain_text('Press play')
    assert page.evaluate("testYT.id==='VVMvzBcSgrc' && testYT.inline===1")
    expect(page.locator('#song-run')).to_have_count(0)
    expect(page.locator('#song-store')).to_be_disabled()
    page.evaluate("testYT.pos=5;testYT.playVideo();releaseLyrics()")
    expect(page.locator('#song-line-1')).to_have_attribute('aria-current','true')
    assert page.evaluate("testYT.pos===5 && testYT.state===1")
    check_player_fit(page, artifacts, label)
    page.locator('#song-simplified').click()
    page.locator('#song-cards').click()
    expect(page.locator('.lyric-face strong')).to_have_text('晚风')
    expect(page.locator('.lyric-face')).not_to_contain_text('wǎnfēng')
    assert page.evaluate('testYT.state===2')
    page.locator('.card-flip').click()
    expect(page.locator('.lyric-face')).to_contain_text('evening breeze')
    page.locator('.card-context button').click()
    assert page.evaluate('testYT.pos===1 && testYT.state===1')
    page.locator('.card-grades button').first.click()
    expect(page.locator('.lyric-face strong')).to_have_text('发呆')
    page.locator('.card-flip').click()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    page.screenshot(path=artifacts/f'{label}-flashcards.png')
    page.locator('.card-grades button').last.click()
    expect(page.locator('.lyric-face strong')).to_have_text('晚风')
    page.locator('.card-flip').click()
    page.locator('.card-grades button').last.click()
    expect(page.locator('.card-complete')).to_contain_text('2 words reviewed')
    page.locator('.card-back').click()
    assert page.evaluate("testYT.pos===5 && testYT.state===2 && Object.keys(rxDesk().ink.music.reviews).length===2")
    page.evaluate("window.fetch=window.testFetch;SongRoom.mixBack()")
    expect(page.locator('#play-shelf[open] details[open] > summary')).to_contain_text('Eric Chou')
    page.evaluate("SongRoom.home()")
    expect(page.locator('#song-body')).to_be_hidden()
    expect(page.locator('#song-video')).to_have_count(0)
    page.locator('#song-title').fill('Test')
    page.locator('.song-search button').click()
    page.locator('#song-results .mix-open').filter(has_text='Test').click()
    expect(page.locator('.song-row')).to_have_count(1)
    expect(page.locator('.song-services a')).to_have_count(3)
    assert 'Test%20Artist' in page.locator('.song-services a').first.get_attribute('href')
    page.locator('#song-player .rail-reader-nav button').first.click()
    expect(page.locator('#song-results .mix-open')).to_have_count(2)
    page.locator('#song-title').fill('qing tian')
    page.locator('#song-hints button').first.click()
    expect(page.locator('#song-status')).to_contain_text('Press play')
    expect(page.locator('.song-row')).to_have_count(2)
    assert page.evaluate("testYT.id==='SJKoWAd5ySo'")
    expect(page.locator('.song-video-name')).to_have_text('晴天 · 周杰倫')
    assert '${' not in page.locator('#song-player').inner_text()
    page.evaluate("testYT.pos=6;testYT.state=1")
    expect(page.locator('#song-line-1')).to_have_attribute('aria-current','true')
    page.locator('#song-simplified').click()
    expect(page.locator('.song-video-name')).to_have_text('晴天 · 周杰伦')
    page.locator('#song-original').click()
    assert page.evaluate('testYT.state===1 && testYT.pos===6 && !testYT.dead')
    expect(page.locator('#song-line-1')).to_have_attribute('aria-current','true')
    page.locator('#song-line-1 .song-token').first.click()
    assert page.evaluate('testYT.state===2')
    page.locator('.song-at').first.click()
    assert page.evaluate('testYT.state===1 && testYT.pos===0')
    page.evaluate("navigate('home')")
    assert page.evaluate('testYT.dead')
    page.locator('.song-promo button').first.click()
    page.locator('#song-title').fill('晴天')
    page.locator('#song-title').press('Enter')
    page.locator('#song-results .mix-open').first.click()
    expect(page.locator('#song-status')).to_contain_text('Press play')
    assert page.evaluate("testYT.id==='SJKoWAd5ySo'")
    page.evaluate("SongRoom.home()")
    page.locator('#song-import > summary').click()
    page.locator('#song-yt').click()
    page.locator('#song-video').fill('https://youtu.be/abcdefghijk')
    page.locator('#song-name').fill('Test')
    page.locator('#song-import .ink-btn').first.click()
    page.locator('#song-results .mix-open').filter(has_text='Test').click()
    expect(page.locator('#song-status')).to_contain_text('Press play')
    assert page.evaluate("testYT.id==='abcdefghijk'")
    page.evaluate("navigate('home')")
    page.locator('.song-promo button').first.click()
    page.locator('#song-title').fill('Jay Chou')
    page.locator('#song-go').click()
    expect(page.locator('#song-results .mix-open')).to_have_count(1)
    assert page.evaluate("!!new URL(musicRequests[musicRequests.length-1]).searchParams.get('q')")
    page.locator('#song-title').fill('晴天')
    page.locator('#mix-artist-toggle').click()
    page.locator('#mix-artist').fill('Jay Chou')
    page.locator('#song-go').click()
    expect(page.locator('#song-results .mix-open')).to_have_count(1)
    expect(page.locator('#song-results')).not_to_contain_text('Other')
    page.locator('#song-results .mix-save').click()
    expect(page.locator('#song-results .mix-save')).to_have_text('✓ Saved')
    page.locator('#mix-saved').click()
    expect(page.locator('#mix-rows .mix-main')).to_have_count(2)
    page.locator('#saved-filter').fill('qing tian')
    expect(page.locator('#mix-rows .mix-main')).to_have_count(1)
    expect(page.locator('#mix-rows .mix-main')).to_contain_text('晴天')
    page.locator('#saved-filter').fill('')
    expect(page.locator('#mix-rows .mix-main')).to_have_count(2)
    page.locator('#mix-rows .mix-main').first.click()
    expect(page.locator('.song-video-name')).to_have_text('晴天 · 周杰倫')
    expect(page.locator('#song-store')).to_have_text('✓ Saved')
    page.locator('#mix-add').click()
    page.locator('#mix-new-name').fill('Favorites')
    page.locator('.mix-create button').click()
    expect(page.locator('#mix-actions .mix-check input')).to_be_checked()
    page.locator('#song-player .rail-reader-nav button').first.click()
    page.locator('#mix-lists').click()
    page.locator('#mix-rows .mix-main').first.click()
    page.get_by_role('button',name='Edit songs').click()
    page.locator('.mix-check input').last.check()
    page.get_by_role('button',name='Done',exact=True).click()
    page.locator('#mix-rows .mix-main').first.click()
    page.locator('.mix-sequence button').last.click()
    expect(page.locator('#song-run')).to_be_visible()
    page.locator('#song-player .rail-reader-nav button').first.click()
    expect(page.locator('#mix-rows .mix-main')).to_have_count(2)
    page.locator('.mix-library > .ink-link').click()
    page.locator('.mix-heading button').click()
    page.locator('#mix-link').fill('https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M?si=hidden')
    page.locator('#mix-name').fill('Weekend')
    page.locator('#mix-submit').click()
    expect(page.locator('#mix-rows a.mix-main')).to_have_attribute('href','https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M')
    page.locator('#mix-search').click()
    page.locator('#song-title').fill('https://music.youtube.com/playlist?list=PLabcdefghijk')
    page.locator('#song-go').click()
    page.locator('#mix-name').fill('Mandarin')
    page.locator('#mix-submit').click()
    page.locator('#mix-rows .mix-main').first.click()
    expect(page.locator('#mix-learn')).to_be_enabled()
    assert page.evaluate("testYT.list==='PLabcdefghijk'")
    page.locator('#mix-learn').click()
    expect(page.locator('.song-video-name')).to_have_text('晴天 · 周杰倫')
    expect(page.locator('#song-status')).to_contain_text('Press play')
    assert page.evaluate("testYT.id==='SJKoWAd5ySo'")
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    page.screenshot(path=artifacts/f'{label}-music-library.png')
    page.evaluate("navigate('home')")
    page.reload()
    page.wait_for_function("window.appBoot && appBoot.status()==='ready'")
    assert page.evaluate("Object.keys(rxDesk().ink.music.reviews).length===2")
    page.locator('.home-continue').filter(has_text='My songs').click()
    expect(page.locator('#mix-rows .mix-main')).to_have_count(2)
    page.locator('#mix-lists').click()
    expect(page.locator('#mix-rows .mix-main')).to_have_count(3)
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    page.evaluate("navigate('home')")



def check_first_choices(page, artifacts, label):
    fits = '''()=>{
      const box=document.querySelector('.wl-body'),buttons=[...document.querySelectorAll('.wl button')]
      return document.documentElement.scrollWidth<=innerWidth+1 && box.scrollWidth<=box.clientWidth+1
        && box.scrollHeight<=box.clientHeight+1
        && buttons.every(b=>{const r=b.getBoundingClientRect();return r.height>=43.99&&r.width>=43.99&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1})
    }'''
    expect(page.locator('.wl-pal')).to_have_count(3)
    page.wait_for_function(fits)
    page.screenshot(path=artifacts/f'{label}-first-companion.png')
    page.locator('.wl-pal').filter(has_text='River turtle').click()
    assert page.evaluate("laneWelcomeDraft.pal==='turtle' && !state.companion.starter")
    page.locator('.wl-pal').filter(has_text='Jade dragon').click()
    page.get_by_role('button', name='Continue', exact=True).click()
    expect(page.locator('.wl-choice')).to_have_count(2)
    page.wait_for_function(fits)
    page.screenshot(path=artifacts/f'{label}-first-characters.png')
    page.locator('.wl-choice').filter(has_text='Simplified').click()
    expect(page.locator('.wl-choice')).to_have_count(3)
    page.wait_for_function(fits)
    page.screenshot(path=artifacts/f'{label}-first-level.png')
    page.locator('.wl-choice').filter(has_text='taking a class').click()
    expect(page.locator('#jy-lesson')).to_be_visible()
    page.wait_for_function(fits)
    page.get_by_role('button', name='Previous step').click()
    page.locator('.wl-choice').filter(has_text='new to Chinese').click()
    expect(page.locator('.ln-exercise h1')).to_have_text('Meet three characters.')
    assert page.evaluate("state.companion.enabled && state.companion.starter==='dragon' && state.profile.setupDone")
    page.get_by_role('button', name='Pause lesson and go Home').click()
    page.evaluate('laneData().lessons={}; save()')


def check_reading_placement(page, artifacts, label):
    page.get_by_role('button', name='I know the sounds').click()
    page.locator('.jy-setup-actions .primary').click()
    lesson = page.locator('#jy-lesson')
    lesson.select_option('3')
    start = page.get_by_role('button', name='Check my reading')
    start.click()
    page.keyboard.press('1')
    assert page.evaluate('trailDraft.test.answers.length') == 1
    page.keyboard.press('Escape')
    expect(lesson).to_have_value('3')
    start.click()
    expect(page.locator('.jy-glyph')).to_be_focused()
    page.screenshot(path=artifacts/f'{label}-placement.png')
    for _ in range(15):
        if not page.locator('.jy-glyph').count():
            break
        expect(page.locator('.jy-meanings button')).to_have_count(4)
        assert page.locator('.jy-check').evaluate('e => e.scrollWidth <= e.clientWidth + 1')
        # This reader recognizes material up to and including Lesson 12.
        answer = page.evaluate('trailDraft.test.index <= 12 ? trailDraft.test.card.meaning : null')
        if answer:
            page.locator('.jy-meanings').get_by_role('button', name=answer, exact=True).click()
        else:
            page.locator('.jy-unsure').click()
    expect(page.locator('.jy-check h1')).to_contain_text('Lesson 13')
    page.screenshot(path=artifacts/f'{label}-placement-result.png')
    page.get_by_role('button', name='Use Lesson 13').click()
    expect(lesson).to_have_value('c2-13')
    assert page.evaluate("!Object.keys(state.cards).length && !trailRun() && Journey.next().n === 1")
    page.get_by_role('button', name='Previous step').click()


def run(engine, url, artifacts):
    artifacts.mkdir(parents=True, exist_ok=True)
    browser = engine.launch()
    try:
        for width, height in [(320, 568), (390, 844), (883, 735), (1280, 860)]:
            label = f'{engine.name}-{width}'
            mobile = width < 600
            ctx = browser.new_context(viewport={'width': width, 'height': height}, is_mobile=mobile,
                                      has_touch=mobile, reduced_motion='reduce' if width == 320 else 'no-preference')
            page = ctx.new_page()
            errors = []
            missing = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('response', lambda resp: missing.append((resp.status, resp.url)) if resp.status >= 400 and resp.url.startswith(url) else None)
            page.set_default_timeout(8500)
            page.goto(url)
            try:
                page.wait_for_function("window.appBoot && appBoot.status()==='ready'")
                expect(page.get_by_role('dialog')).to_be_visible()
                expect(page.get_by_role('heading', name='Choose your companion')).to_be_visible()
                check_first_choices(page, artifacts, label)
                # The greeting and the full setup stay available from Replay welcome.
                page.evaluate('laneWelcome(true)')
                expect(page.get_by_role('heading', name='Learn to read Chinese')).to_be_visible()
                expect(page.locator('.ln-intro .ln-word-card rt')).to_have_text(['nǐ','hǎo'])
                expect(page.get_by_role('button',name='Hear 好',exact=True)).to_be_visible()
                assert page.locator('.ln-intro .ln-word-card').evaluate_all("cards=>cards.length===2 && Math.abs(cards[0].offsetTop-cards[1].offsetTop)<2 && cards[0].offsetLeft<cards[1].offsetLeft")
                expect(page.get_by_role('button',name='Hear 你')).to_be_visible()
                expect(page.locator('#intro-simplified')).to_have_attribute('aria-pressed','true')
                page.locator('#intro-traditional').click()
                assert page.evaluate("state.settings.script==='traditional'")
                page.locator('#intro-simplified').click()
                check_pinyin_choices(page)
                page.screenshot(path=artifacts/f'{label}-welcome.png')
                page.get_by_role('button',name='Build a greeting').click()
                expect(page.locator('.ln-intro .ln-word-card')).to_have_count(1)
                expect(page.locator('.ln-intro')).to_contain_text('nǐ hǎo')
                expect(page.get_by_role('button',name='Hear 你好',exact=True)).to_be_visible()
                expect(page.locator('.ln-intro')).to_contain_text('hello')
                assert page.locator('.ln-intro').evaluate("el=>el.scrollWidth<=el.clientWidth+1")
                page.screenshot(path=artifacts/f'{label}-greeting.png')
                page.get_by_role('button',name='Greet Lin',exact=True).click()
                expect(page.locator('.ln-first-reply')).to_contain_text('Hello! I’m Xiao Lin.')
                page.get_by_role('radio',name='No pinyin',exact=True).check()
                expect(page.locator('.ln-first-reply rt')).to_have_count(0)
                page.get_by_role('radio',name='New words',exact=True).check()
                page.get_by_role('button', name='Choose a starting point').click()
                check_reading_placement(page, artifacts, label)
                page.get_by_role('button', name='I’m starting fresh', exact=False).click()
                page.locator('.jy-setup-actions .primary').click()
                expect(page.get_by_role('heading',name='Your first conversation')).to_be_visible()
                expect(page.get_by_role('dialog')).not_to_contain_text('Chinese 2')
                expect(page.locator('.ln-scene-preview')).to_contain_text('Lantern Lane is a street market')
                page.get_by_role('button',name='Choose name & companion').click()
                page.locator('#jy-name').fill('Eric')
                page.locator('.jy-setup-actions .primary').click()
                expect(page.locator('.ln-exercise h1')).to_have_text('Meet three characters.')
                page.screenshot(path=artifacts/f'{label}-characters.png')
                page.get_by_role('button',name='Try reading them').click()
                page.get_by_role('button',name='good',exact=True).click()
                expect(page.locator('.ln-feedback')).to_contain_text('Look at the shape again')
                page.get_by_role('radio',name='No pinyin',exact=True).check()
                expect(page.locator('.ln-round rt')).to_have_count(0)
                page.get_by_role('button',name='Pause lesson and go Home').click()
                page.reload()
                expect(page.locator('.rx-hero .primary')).to_contain_text('Resume lesson')
                expect(page.locator('.map-stop')).to_have_count(4)
                assert page.locator('.map-stop').evaluate_all('''buttons=>buttons.every(b=>{
                  const r=b.getBoundingClientRect()
                  return r.width>=43.99 && r.height>=43.99 && r.left>=0 && r.right<=innerWidth+1
                })''')
                expect(page.locator('.rx-hero .primary')).to_be_in_viewport(ratio=0.98)
                expect(page.locator('.lesson-map [aria-current]')).to_contain_text('Characters')
                assert page.locator('.lesson-map').evaluate('el=>el.clientWidth>180 && el.scrollWidth<=el.clientWidth+1')
                page.locator('.rx-hero .primary').click()
                expect(page.get_by_role('radio',name='No pinyin',exact=True)).to_be_checked()
                expect(page.get_by_role('button',name='Try again')).to_be_visible()
                page.get_by_role('button',name='Try again').click()
                page.get_by_role('radio',name='New words',exact=True).check()
                finish_prep(page)
                expect(page.locator('.ln-exercise h1')).to_have_text('Greet Lin back.')
                page.get_by_role('radio',name='All words',exact=True).check()
                expect(page.locator('.ln-bubble rt')).to_have_text('nǐ hǎo')
                page.locator('.ln-option').filter(has_text='你好').click()
                page.get_by_role('radio',name='No pinyin',exact=True).check()
                expect(page.locator('.ln-round rt')).to_have_count(0)
                expect(page.locator('.ln-option.is-selected')).to_contain_text('你好')
                page.get_by_role('button',name='Check answer').click()
                page.locator('.ln-dock .ln-button').click()
                expect(page.locator('.ln-exercise h1')).to_have_text('Introduce yourself as Xiao An.')
                expect(page.locator('.ln-dock .ln-button')).to_be_disabled()
                page.get_by_role('button',name='Add 叫',exact=True).click()
                page.get_by_role('button',name='Remove 叫',exact=True).click()
                page.get_by_role('button',name='Add 我',exact=True).click()
                page.get_by_role('button',name='Pause conversation and go Home').click()
                page.reload()
                page.wait_for_function("window.appBoot && appBoot.status()==='ready'")
                expect(page.get_by_role('dialog')).to_have_count(0)
                more_practice(page)
                page.locator('#home-talk > summary').click()
                page.locator('.ln-home-next .ln-button').click()
                expect(page.locator('.ln-answer-line .ln-chip')).to_have_text('我')
                page.get_by_role('button',name='Add 叫',exact=True).click()
                page.get_by_role('button',name='Add 小安',exact=True).click()
                page.screenshot(path=artifacts/f'{label}-build.png')
                page.get_by_role('button',name='Check answer').click()
                expect(page.locator('.ln-feedback')).to_contain_text('That’s right')
                page.locator('.ln-dock .ln-button').click()
                for zh, en in [('你','you'),('我','I / me'),('好','good')]:
                    page.locator('.ln-pair-col').nth(0).get_by_role('button',name=zh,exact=True).click()
                    page.locator('.ln-pair-col').nth(1).get_by_role('button',name=en,exact=True).click()
                page.locator('.ln-dock .ln-button').click()
                page.locator('.ln-option').filter(has_text='谢谢').click()
                page.get_by_role('button', name='Check answer').click()
                expect(page.locator('.ln-feedback')).to_contain_text('revisit')
                page.locator('.ln-dock .ln-button').click()
                expect(page.locator('.ln-kicker')).to_have_text('Previous mistake')
                page.locator('.ln-option').filter(has_text='再见').click()
                page.get_by_role('button',name='Check answer').click()
                page.get_by_role('button',name='Collect my stamp').click()
                expect(page.get_by_text('Passport stamp collected')).to_be_visible()
                assert page.evaluate("laneData().stamps.gate.days===1 && Object.keys(state.cards).length===0")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
                page.screenshot(path=artifacts/f'{label}-stamp.png')
                page.get_by_role('button',name='Back to my map').click()
                expect(page.locator('.map-stop.collected')).to_have_count(1)
                expect(page.locator('.map-stop[aria-current]')).to_have_attribute('aria-label',re.compile('Level 2,'))
                expect(page.locator('.rx-hero .primary')).to_contain_text('Start level 2')
                page.locator('.map-stop').nth(3).click()
                expect(page.locator('#level-choice h2')).to_have_text('Ask the price')
                page.locator('.map-return').click()
                expect(page.locator('#level-choice h2')).to_have_text('Order a drink')
                page.locator('.map-header button:not(.map-turn)').click()
                expect(page.locator('.world-list button')).to_have_count(22)
                page.locator('.world-list button').nth(1).click()
                expect(page.locator('#level-choice h2')).to_have_text('A Friend at the Night Market')
                assert page.evaluate("Journey.next().id==='tea' && Object.keys(laneData().stamps).length===1")
                page.locator('.map-return').click()
                page.screenshot(path=artifacts/f'{label}-map.png')
                more_practice(page)
                for selector in ['#home-study','#home-talk']:
                    if not page.locator(selector).evaluate("d=>d.open"):
                        page.locator(selector+' > summary').click()
                home_order=page.evaluate("""['.rx-hero','.rx-home-chapter','.ln-home'].map(s=>document.querySelector(s).getBoundingClientRect().top)""")
                assert home_order[0]<home_order[1]<home_order[2],home_order
                expect(page.locator('#home-study').get_by_role('button',name='Open Scroll',exact=True)).to_be_visible()
                expect(page.locator('.ln-home-next').get_by_role('button',name='Practice scene')).to_be_visible()
                page.locator('.rx-hero').scroll_into_view_if_needed()
                page.screenshot(path=artifacts/f'{label}-chapter-home.png')
                page.locator('.ln-map summary').click()
                expect(page.locator('.ln-map-stop.is-stamped')).to_have_count(1)
                expect(page.get_by_role('button',name='Replay welcome')).to_be_visible()
                page.screenshot(path=artifacts/f'{label}-route.png')
                page.get_by_role('button',name='Replay welcome').click()
                page.get_by_role('button',name='See my map').click()
                assert page.evaluate("state.profile.name==='Eric' && Object.keys(laneData().stamps).length===1")
                page.evaluate("switchCourse('chinese-2','home');setSetting('script','traditional');navigate('home');laneStart('books')")
                expect(page.locator('.ln-word-card').first).to_contain_text('書')
                finish_prep(page)
                expect(page.locator('.ln-bubble')).to_contain_text('書')
                page.get_by_role('button',name='Show translation').click()
                expect(page.locator('.ln-bubble')).to_contain_text('Which book')
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
                for dest in ['learn','review','tools','common','read','write','settings','arcade','stats','home']:
                    page.evaluate("dest=>navigate(dest)",dest)
                    assert page.locator('#view').inner_text().strip(),dest
                    if dest=='stats':
                        for section in ['Activity','Chapters','Awards','Overview']:
                            button=page.locator('.progress-switch').get_by_role('button',name=section)
                            button.click()
                            expect(button).to_have_attribute('aria-pressed','true')
                            expect(page.locator('#progress-'+section.lower())).to_be_visible()
                            assert page.locator('.progress-section:visible').count()==1
                    if dest=='arcade':
                        page.locator('.bx-arcade-layout .pane-more summary').click()
                        expect(page.locator('#bx-quests')).to_be_visible()
                        page.locator('.bx-arcade-layout .pane-more summary').click()
                    if width in (390,1280):
                        page.wait_for_timeout(330)
                        bounds=page.evaluate('''() => {
                            const view=document.querySelector('#view'), box=view.getBoundingClientRect();
                            const nav=document.querySelector('#mobile-nav');
                            const edge=nav.offsetHeight?nav.getBoundingClientRect().top:innerHeight;
                            return [document.documentElement.scrollHeight-innerHeight,box.bottom-edge,
                                    document.documentElement.scrollWidth-innerWidth,view.scrollWidth-view.clientWidth];
                        }''')
                        assert max(bounds)<=2,(dest,bounds)
                        if dest in ('learn','read'):
                            sel='.course-roadmap' if dest=='learn' else '#ink-results'
                            assert page.locator(sel).evaluate('e=>e.scrollHeight>e.clientHeight && e.clientHeight>=100'),dest
                assert page.evaluate("state.profile.name==='Eric' && selectedCourseId==='chinese-2'")
                if width==320:
                    # Reduced motion keeps every decoration still, including the drawn map.
                    page.wait_for_timeout(400)
                    moving=page.evaluate("document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getComputedTiming().activeDuration>1).length")
                    assert moving==0, moving
                    frame="document.querySelector('.px-land').toDataURL()"
                    still=page.evaluate(frame)
                    page.wait_for_timeout(400)
                    assert page.evaluate(frame)==still, 'map moved with reduced motion'
                page.evaluate("switchCourse('chinese-1','learn')")
                page.locator('.course-continue').get_by_role('button',name='Guided cards',exact=True).click()
                expect(page.locator('.jy-question-card')).to_be_visible()
                page.get_by_role('button',name='Pause and save lesson').click()
                expect(page.locator('.course-polished')).to_be_visible()
                expect(page.locator('.course-unit')).to_have_count(21)
                page.locator('.course-continue .word-launch').click()
                deck=page.locator('.word-steps')
                deck.locator('select').select_option('c2-17')
                deck.locator('.ws-buttons .primary').click()
                expect(deck.locator('.ws-face strong')).to_have_text('租房子')
                deck.locator('.ws-buttons .primary').click()
                expect(deck.locator('.ws-example')).to_be_visible()
                deck.get_by_role('button',name='Again',exact=True).click()
                expect(deck.locator('.ws-face strong')).to_have_text('報紙')
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
                deck.locator('header button').click()
                page.evaluate("openChapter('2')")
                page.locator('.flow-launch').get_by_role('button',name='Guided cards',exact=True).click()
                assert page.evaluate("trailRun().lesson==='2'")
                page.get_by_role('button',name='Pause and save lesson').click()
                page.locator('.flow-launch').get_by_role('button',name='Start Scroll').click()
                cards=page.locator('.jy-feed-cards')
                if width>=800:
                    expect(cards).to_be_visible()
                    page.screenshot(path=artifacts/f'{label}-desktop-scroll.png')
                    saved_scroll=page.evaluate("state.scrollSession.id")
                    cards.click()
                    assert page.evaluate("trailRun().lesson==='2'")
                    page.get_by_role('button',name='Pause and save lesson').click()
                    assert page.evaluate("currentView==='scroll' && state.scrollSession.id")==saved_scroll
                else:
                    expect(cards).to_be_hidden()
                page.evaluate("""navigate('home');trailBegin('I');
                    for(let n=0;n<20 && trailStep().kind!=='recall';n++){
                      const r=trailRun(),s=trailStep(),args=[r.id,r.pos,trailViewToken];
                      if(s.kind==='choose'&&!r.feedback)trailChoose(s.ch,...args);else trailNext(...args);
                    }""")
                expect(page.locator('.jy-character')).to_have_text('人')
                font_size=page.locator('.jy-character').evaluate("el=>parseFloat(getComputedStyle(el).fontSize)")
                assert font_size>=110,font_size
                if width>=800:
                    gap=page.evaluate("document.querySelector('.jy-dock').getBoundingClientRect().top-document.querySelector('.jy-study-tools').getBoundingClientRect().bottom")
                    assert gap<=40,gap
                page.screenshot(path=artifacts/f'{label}-recall.png')
                before=page.evaluate("({id:trailRun().id,chars:trailRun().steps.map(s=>s.ch)})")
                page.evaluate("""while(!trailRun().done){
                  const r=trailRun(),s=trailStep(),args=[r.id,r.pos,trailViewToken];
                  if(s.kind==='recall'&&!r.revealed)trailReveal(...args);
                  else if(s.kind==='recall'&&!r.feedback)trailRate('good',...args);
                  else trailNext(...args);
                }""")
                page.get_by_role('button',name='Next set',exact=True).click()
                expect(page.locator('.jy-question-card')).to_be_visible()
                assert page.evaluate("old=>currentView==='trail'&&trailRun().lesson==='I'&&trailRun().id!==old.id&&trailRun().steps.every(s=>!old.chars.includes(s.ch))",before)

                if width==320:
                    quick=browser.new_page(viewport={'width':320,'height':568})
                    try:
                        quick.goto(url)
                        quick.locator('.wl-pal').filter(has_text='Phoenix').click()
                        quick.get_by_role('button',name='Continue',exact=True).click()
                        quick.locator('.wl-choice').filter(has_text='Traditional').click()
                        quick.locator('.wl-choice').filter(has_text='new to Chinese').click()
                        expect(quick.locator('.ln-exercise h1')).to_have_text('Meet three characters.')
                        assert quick.evaluate("state.settings.script==='traditional' && state.profile.setupDone && state.companion.enabled && state.companion.starter==='phoenix'")
                        quick.close()
                        quick=browser.new_page(viewport={'width':320,'height':568})
                        quick.goto(url)
                        quick.get_by_role('button',name='Skip',exact=True).click()
                        assert quick.evaluate("state.companion.enabled && state.companion.starter==='dragon'")
                        quick.evaluate('laneWelcome(true)')
                        quick.get_by_role('button',name='Build a greeting').click()
                        quick.get_by_role('button',name='Choose a starting point').click()
                        quick.locator('.jy-setup-actions .primary').click()
                        quick.get_by_role('button',name='Choose name & companion').click()
                        expect(quick.locator('#jy-name')).to_be_visible()
                        quick.get_by_role('button',name='Study without a companion').click()
                        quick.get_by_role('button',name='Start with characters').click()
                        expect(quick.locator('.ln-exercise h1')).to_have_text('Meet three characters.')
                        assert quick.evaluate("selectedCourseId==='chinese-1'&&state.profile.setupDone&&!state.companion.enabled")
                    finally:
                        quick.close()
                page.evaluate("navigate('home')")
                expect(page.locator('a[href^="final/"]')).to_have_count(0)
                expect(page.locator('.ink-shelf .ink-card')).to_have_count(3)
                expect(page.locator('.ink-shelf')).to_be_hidden()
                expect(page.locator('.song-promo button')).to_be_visible()
                expect(page.locator('.simple-pair .peak-go')).to_be_visible()
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
                if width==390:
                    assert page.evaluate("document.querySelector('.rx-hero .primary').getBoundingClientRect().bottom<=document.querySelector('#mobile-nav').getBoundingClientRect().top")
                page.locator('.peak-go').click()
                expect(page.locator('.peak-choices button')).to_have_count(2)
                assert page.locator('.peak-choices button').first.bounding_box()['height']>=44
                if width>=1100:
                    page.keyboard.press('1')
                else:
                    page.locator('.peak-choices button').first.click()
                expect(page.locator('.peak-note')).to_be_visible()
                page.locator('.peak-next').click()
                expect(page.locator('.peak-scenes')).to_contain_text('02 / 05')
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
                page.locator('.peak-screen .rail-reader-nav button').click()
                more_practice(page)
                page.locator('#home-stories > summary').click()
                page.locator('.ink-shelf .ink-link').click()
                expect(page.locator('.ink-card')).to_have_count(81)
                level = page.locator('select[aria-label="Reading level"]')
                level.select_option('2')
                count = page.locator('.ink-card').count()
                assert 0 < count < 81, count
                page.locator('.ink-filters button').filter(has_text='Unread').click()
                expect(level).to_have_value('2')
                assert 0 < page.locator('.ink-card').count() <= count
                page.locator('.ink-filters button').filter(has_text='All').click()
                expect(page.locator('.ink-card')).to_have_count(count)
                level.select_option('0')
                expect(page.locator('.ink-card')).to_have_count(81)
                if width>=1100:
                    before = page.evaluate("JSON.stringify(rxDesk().ink.pos)")
                    page.locator('.peek-story').nth(1).click()
                    title = page.locator('.ink-caption strong').nth(1).inner_text()
                    expect(page.locator('#story-preview h2')).to_have_text(title)
                    page.set_viewport_size(dict(width=1024,height=640))
                    page.locator('#story-preview summary').click()
                    expect(page.locator('#story-preview details p')).to_be_in_viewport(ratio=0.98)
                    expect(page.locator('#story-preview .ink-action')).to_be_in_viewport(ratio=0.98)
                    assert page.evaluate("JSON.stringify(rxDesk().ink.pos)") == before
                    page.set_viewport_size(dict(width=width,height=height))
                assert page.locator('#ink-results .ink-card-label').first.evaluate("""el=>{
                    const b=el.getBoundingClientRect(),c=el.closest('button').getBoundingClientRect();
                    return b.bottom<=c.bottom+1 && b.left>=c.left-1 && b.right<=c.right+1;
                }""")
                page.screenshot(path=artifacts/f'{label}-books.png')
                page.locator('.ink-find input').fill('yèshì')
                expect(page.locator('.ink-card').first).to_contain_text('Night Market')
                page.locator('.ink-card .ink-pin').first.click()
                page.locator('.ink-cover').first.click()
                expect(page.locator('.ink-line')).to_have_count(5)
                page.locator('.ink-controls').get_by_role('button',name='Pinyin',exact=True).click()
                page.locator('.ink-controls').get_by_role('button',name='English',exact=True).click()
                expect(page.locator('.ink-token rt').first).to_have_text('wǒ')
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
                page.screenshot(path=artifacts/f'{label}-reader.png')
                page.locator('.ink-token').first.click()
                if width>=1100:
                    expect(page.locator('#line-guide .ink-definition')).to_be_visible()
                    expect(page.get_by_role('dialog')).to_have_count(0)
                else:
                    expect(page.get_by_role('dialog')).to_be_visible()
                page.get_by_role('button',name='Save word',exact=True).click()
                page.get_by_role('button',name='Close details',exact=True).click()
                if width>=1100:
                    page.locator('.ink-token').first.focus()
                    page.keyboard.press('ArrowRight')
                    expect(page.locator('#ink-line-1')).to_have_attribute('data-current','true')
                    page.keyboard.press('ArrowLeft')
                    expect(page.locator('#ink-line-0')).to_have_attribute('data-current','true')
                page.locator('.ink-foot .ink-action').click()
                for correct in ['The younger brother','Two']:
                    page.locator('.ink-quiz').get_by_role('button',name=correct,exact=True).click()
                    expect(page.locator('.ink-proof')).to_contain_text('Correct')
                    page.locator('.ink-quiz .ink-action').click()
                expect(page.locator('.ink-finish')).to_contain_text('2 / 2 correct')
                page.reload()
                page.wait_for_function("window.appBoot && appBoot.status()==='ready'")
                assert page.evaluate("rxDesk().ink.saved[0][0]==='我' && rxDesk().ink.done.includes('ink-1') && rxDesk().ink.pins.includes('ink-1')")
                more_practice(page)
                page.locator('#home-stories > summary').click()
                page.locator('.ink-shelf .ink-link').click()
                page.locator('.ink-tabs button').nth(1).click()
                page.locator('#ink-page .ink-action').click()
                expect(page.locator('.ink-option')).to_have_count(3)
                page.evaluate("navigate('home')")
                more_practice(page)
                page.locator('#home-stories > summary').click()
                page.locator('.duplex-train').get_by_role('button',name='View route').click()
                expect(page.locator('.rail-stop')).to_have_count(9)
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
                page.locator('.rail-stop').first.click()
                expect(page.locator('.ink-banner')).to_contain_text('The Red Envelope')
                page.locator('.rail-reader-nav').get_by_role('button',name='Listen & match',exact=True).click()
                expect(page.locator('.ink-option')).to_have_count(3)
                page.locator('.ink-option').first.click()
                expect(page.locator('.ink-proof')).to_be_visible()
                page.locator('.ink-quiz').get_by_role('button',name='Back to story').click()
                expect(page.locator('.rail-lines')).to_be_visible()
                page.evaluate("navigate('home')")
                more_practice(page)
                page.locator('#home-stories > summary').click()
                page.locator('.duplex-radio').get_by_role('button',name='All calls').click()
                expect(page.locator('.fm-grid .fm-tile')).to_have_count(6)
                page.locator('.fm-grid .fm-tile').first.click()
                expect(page.locator('.fm-send')).to_have_count(2)
                page.locator('#fm-text .ink-token[data-word="书店"]').click()
                page.get_by_role('button',name='Save word',exact=True).click()
                page.evaluate("closeModal()")
                page.locator('.fm-send').first.click()
                expect(page.locator('.fm-prompt')).to_contain_text('2 / 2')
                page.locator('.fm-send').last.click()
                expect(page.locator('.fm-collection h2')).to_have_text('Two Baozis')
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
                page.locator('.fm-studio .rail-reader-nav .ink-link').last.click()
                page.locator('.fm-echo').click()
                expect(page.locator('.fm-blank').first).to_be_visible()
                page.locator('.ink-option').first.click()
                expect(page.locator('.ink-proof')).to_be_visible()
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
                if width in (390, 1280):
                    check_songs(page,engine,artifacts,label)
                    for w,h in ([(430,932),(844,390)] if mobile else [(1440,900),(1920,1080)]):
                        page.set_viewport_size(dict(width=w,height=h))
                        page.evaluate("navigate('home')")
                        expect(page.locator('.peak-go')).to_be_visible()
                        # Measure the rotated layout once the viewport and fonts have settled.
                        page.wait_for_function("w=>Math.abs(innerWidth-w)<=1",arg=w)
                        page.evaluate('''async () => {
                            await document.fonts.ready;
                            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
                        }''')
                        size=page.evaluate('''() => ({
                            width:innerWidth, content:document.documentElement.scrollWidth,
                            target:document.querySelector('.peak-go').getBoundingClientRect().height
                        })''')
                        assert size['content']<=size['width']+1, (w,h,size)
                        assert size['target']>=44, (w,h,size)
                        page.screenshot(path=artifacts/f'{label}-today-{w}.png')
                        more_practice(page)
                        if w == 844:
                            # The expanded shortcuts need a whole row beside the rotated map.
                            assert page.locator('.path-more').evaluate(
                                "el => el.offsetWidth >= el.parentElement.clientWidth * .95 && el.scrollWidth <= el.clientWidth + 1"
                            )
                        page.locator('.quick-read').click()
                        expect(page.locator('.ink-reader')).to_be_visible()
                        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
                assert not errors, errors
                assert not missing, missing
                print(f'PASS {label}: onboarding, answer correction, tiles, pairs, resume, stamp, route, both courses, stories and saved words',flush=True)
            except Exception as error:
                state=page.evaluate("({view:typeof currentView==='string'?currentView:null,scene:typeof laneSceneId==='string'?laneSceneId:null,heading:document.querySelector('#view h1')?.textContent,body:document.body.innerText.slice(-400)})")
                import traceback
                detail=(str(traceback.extract_tb(error.__traceback__)[-1])+' '+str(error)+' '+str(state)+' '+str(errors))[:2200].replace('%','%25').replace('\r','%0D').replace('\n','%0A')
                print(f'::error::{label} {detail}',flush=True)
                page.screenshot(path=artifacts/f'{label}-failure.png')
                print('Page state',page.evaluate("({view:typeof currentView==='string'?currentView:null,step:typeof onboardingStep==='string'?onboardingStep:null, visible:document.body.innerText.slice(-800)})"),errors,missing,flush=True)
                raise
            finally:
                ctx.close()
    finally:
        browser.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--browser',choices=['chromium','webkit'],default='chromium')
    parser.add_argument('--artifacts',type=Path,default=ROOT/'tests/results/browser')
    args=parser.parse_args()
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietFiles,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as playwright:
            run(getattr(playwright,args.browser),f'http://127.0.0.1:{server.server_port}/',args.artifacts)
    finally:
        server.shutdown()
        server.server_close()
