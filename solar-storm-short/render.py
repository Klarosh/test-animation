"""Render the Carrington Event short with Pillow, SAPI word marks, and FFmpeg."""
import argparse
from array import array
from functools import lru_cache
from math import cos, exp, pi, sin
from pathlib import Path
import random
import re
import subprocess
import tempfile
import wave

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS, SR = 540, 960, 60, 48000
INK, CREAM, GOLD, MINT = "#211e27", "#fff0d3", "#ffc470", "#a1f5d1"
BEATS = [
    (0.12, 1.17, "He cut|the power.", 1),
    (1.68, 3.17, "The message still|came through.", 1),
    (3.24, 6.90, "Boston, eighteen fifty-nine.|The telegraph line|had too much current.", 1),
    (7.15, 10.85, "Boston told Portland|to disconnect|its battery, too.", 1),
    (11.10, 15.50, "Both batteries|were off.|Boston tapped the key|anyway.", 1),
    (16.02, 19.75, "Portland got it.|The signal|was clearer.", 1),
    (20.03, 25.80, "Outside, the sky|was glowing.|A solar storm|was driving current|through the wires.", 1),
    (26.72, 29.35, "For a while,|the Sun|was their battery.", 1),
]
CUTS = [
    (0, "lead"), (1.39, "eye"), (3.18, "boston"), (5.58, "relay"),
    (7.12, "map"), (8.94, "split"), (11.0, "leads"), (13.32, "key"),
    (15.86, "portland"), (17.87, "answer"), (19.90, "street"),
    (22.20, "aurora"), (26.0, "last"), (28.25, "end"),
]
TAPS = [1.38, 1.53, 4.76, 4.82, 5.83, 5.95, 6.04, 13.79, 14.42,
        14.58, 15.9, 16.06, 18.52, 18.67, 18.86, 29.61]
rng = random.Random(1859)
DUST = [(rng.randrange(W), rng.randrange(H), rng.random()) for _ in range(105)]


def clamp(value, lo=0, hi=1):
    return min(hi, max(lo, value))


def ease(value):
    value = clamp(value)
    return value * value * (3 - 2 * value)


def pulse(t, center, width):
    return exp(-((t - center) / width) ** 2)


def mono(path, raw):
    samples = array("h", (round(clamp(s, -1, 1) * 32767) for s in raw))
    with wave.open(str(path), "wb") as handle:
        handle.setparams((1, 2, SR, 0, "NONE", "not compressed"))
        handle.writeframes(samples.tobytes())


def soundtrack(build, neural):
    (build / "lines.txt").write_text("\n".join(p.replace("|", " ") for _, _, p, _ in BEATS))
    if neural:
        subprocess.run(["node", str(Path(__file__).with_name("neural-voice.cjs")), str(build)], check=True)
    else:
        subprocess.run(["powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass",
                        "-File", str(Path(__file__).with_name("voice.ps1")), str(build)], check=True)
    total = 30 * SR
    narration = array("f", [0]) * total
    captions = []
    for i, (start, stop, phrasing, _) in enumerate(BEATS):
        source = build / f"voice-{i}.{'mp3' if neural else 'wav'}"
        csv = build / f"voice-{i}.csv"
        args = ["ffmpeg", "-nostdin", "-v", "error", "-i", str(source)]
        audio_format = ["-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
        cleanup = f"highpass=f=75,aresample={SR}"
        data = array("h")
        data.frombytes(subprocess.check_output(args + ["-af", cleanup] + audio_format))
        peak = max(map(abs, data))
        audible = [j for j, value in enumerate(data) if abs(value) > max(110, peak * .012)]
        first, last = max(0, audible[0] - int(.015 * SR)), min(len(data), audible[-1] + int(.07 * SR))
        ratio = max(1, (last - first) / SR / (stop - start))
        if ratio > 1.01:
            trimmed = f"{cleanup},atrim=start_sample={first}:end_sample={last},atempo={ratio:.6f}"
            take = array("h")
            take.frombytes(subprocess.check_output(args + ["-af", trimmed] + audio_format))
        else:
            take = data[first:last]
        take = take[:round((stop-start)*SR)]
        gain = .72 / max(map(abs, take))
        for j, sample in enumerate(take):
            envelope = min(1, j / 110, (len(take)-j) / 220)
            narration[round(start * SR) + j] += gain * envelope * sample
        marks = {int(a): float(b) for a, b in
                 (line.split(",") for line in csv.read_text(encoding="utf-8-sig").splitlines())}
        if not marks:
            raise RuntimeError("Narration returned no word boundaries")
        chunks = phrasing.split("|")
        offset = 0
        anchors = []
        for chunk in chunks:
            pos = min(marks, key=lambda mark: abs(mark - offset))
            anchors.append(start + max(0, (marks[pos] - first / SR) / ratio))
            offset += len(chunk) + 1
        end = min(stop + .10, start + (last - first) / SR / ratio + .10)
        for a, b, chunk in zip(anchors, anchors[1:] + [end], chunks):
            display = chunk.replace("eighteen fifty-nine", "1859")
            captions.append((a, max(a + .06, b), display))
        print(f"VO {i + 1} {start:.2f}-{end:.2f}, speed {ratio:.2f}, {len(marks)} speech marks", flush=True)

    mix = array("f", narration)
    # The score is generated from an original minor-key progression and pluck motif.
    harmony = [(55, 82.41, 130.81), (43.65, 65.41, 110),
               (48.99, 73.42, 116.54), (41.20, 61.74, 103.83)]
    melody = [220, 261.63, 329.63, 293.66, 196, 246.94, 293.66, 261.63]
    for j in range(total):
        t = j / SR
        if t < 2.85:
            continue
        segment = int((t - 2.85) / 4.8)
        current = harmony[segment % 4]
        previous = harmony[(segment - 1) % 4]
        cross = ease(((t - 2.85) % 4.8) / .9)
        chord = sum(((1-cross) * sin(2*pi*f*t) + cross * sin(2*pi*g*t)) /
                    (k+1) for k, (f, g) in enumerate(zip(previous, current)))
        beat = int((t - 2.85) / .48)
        beat_time = (t - 2.85) % .48
        note = melody[(beat + 2 * segment) % len(melody)]
        pluck = sin(2*pi*note*beat_time) * min(1, 110*beat_time) * exp(-10*beat_time)
        low = sin(2*pi*(48*beat_time + 2*(1-exp(-25*beat_time)))) * exp(-17*beat_time)
        aurora = ease((t - 20) / 3) * (1 - .7 * ease((t - 26) / 2))
        air = sin(2*pi*440*t + 1.9*sin(2*pi*.23*t)) + .4*sin(2*pi*659.25*t)
        duck = .61 if any(a-.06 <= t <= b+.12 for a, b, _, _ in BEATS) else 1
        dip = 1 - .68 * pulse(t, 14.1, 1.45) - .7 * pulse(t, 29.7, .4)
        gate = ease((t - 2.85) / .58) * (1 - ease((t - 29.35) / .61))
        mix[j] += duck * dip * gate * (.044*chord + .022*pluck + .018*low + .027*aurora*air)
    sound_rng = random.Random(275)
    def sound(at, length, kind, level):
        prior = 0
        for j in range(round(length*SR)):
            t = j / SR
            p = t / length
            noise = sound_rng.uniform(-1, 1)
            prior = .83 * prior + .17 * noise
            if kind == "tap":
                val = (noise*.52 + .31*sin(2*pi*950*t) + .26*sin(2*pi*1780*t)) * exp(-61*t)
            elif kind == "pull":
                val = (.7 * prior + .3 * sin(2*pi*(210*t - 270*t*t))) * sin(pi*p)**2
            else:
                val = 2.2 * prior * sin(pi*p)**2
            sample = round(at*SR) + j
            if 0 <= sample < total:
                mix[sample] += level * val
    for t in TAPS:
        sound(t, .13, "tap", .35 if t < 2 or t > 29 else .22)
    for t in [1.12, 9.18, 11.05]:
        sound(t, .18, "pull", .23)
    for t in [3.04, 7.0, 8.8, 19.85, 22.09, 25.87]:
        sound(t, .28, "rush", .10)
    mono(build / "mix.wav", (.88 * v for v in mix))
    return captions


@lru_cache(maxsize=96)
def font(size, face="bold"):
    filename = {"bold": "bahnschrift.ttf", "serif": "georgiab.ttf", "mono": "consolab.ttf"}[face]
    return ImageFont.truetype("C:/Windows/Fonts/" + filename, int(size))


def line(draw, pts, color, width=3):
    draw.line(pts, fill=color, width=width, joint="curve")


def badge(draw, x, y, text, light=GOLD):
    face = font(19, "mono")
    width = draw.textlength(text, font=face) + 29
    draw.rounded_rectangle((x, y, x + width, y + 34), radius=7, fill="#231e29", outline=light, width=1)
    draw.text((x+14, y+17), text, font=face, fill=light, anchor="lm")


def gradient(top, bottom):
    ramp = Image.new("RGB", (1, H))
    d = ImageDraw.Draw(ramp)
    for y in range(H):
        s = y / (H-1)
        d.point((0, y), tuple(round(a+(b-a)*s) for a, b in zip(top, bottom)))
    return ramp.resize((W, H))


@lru_cache(maxsize=2)
def room(portland):
    im = gradient((33, 32, 49), (72, 48, 48))
    d = ImageDraw.Draw(im)
    wall = "#506158" if portland else "#625055"
    light = "#c18055" if portland else "#ce8b5a"
    d.polygon([(0,0),(136,68),(136,715),(0,808)], fill="#2b2935")
    d.polygon([(137,66),(540,0),(540,748),(137,715)], fill=wall)
    for x in range(144, 560, 41):
        line(d, [(x,55),(x-12,775)], "#464350", 2)
        line(d, [(x+6,55),(x-5,775)], "#746365" if not portland else "#677568", 1)
    d.polygon([(0,771),(540,721),(540,960),(0,960)], fill="#483738")
    for x in range(-280, 900, 108):
        line(d, [(235+(x-235)*.35,733),(x,960)], "#695044", 2)
    # Tall sash window and night rooftops outside the office.
    d.rectangle((303,112,502,461), fill="#302939", outline="#271f27", width=8)
    d.rectangle((319,133,487,435), fill="#253d51", outline=light, width=3)
    d.polygon([(322,353),(354,326),(382,346),(411,301),(454,342),(486,334),(486,435),(322,435)], fill="#20303f")
    for x,y in [(336,178),(451,162),(407,213),(470,254),(363,240)]:
        d.ellipse((x,y,x+3,y+3),fill="#bacac6")
    for x in [401, 409]:
        line(d, [(x,134),(x,437)], "#856751", 5)
    line(d,[(320,278),(490,278)],"#967354",7)
    d.polygon([(291,430),(503,430),(520,449),(291,449)],fill="#9d6b50",outline=INK,width=3)
    # Telegraph station and pinned paperwork.
    d.rounded_rectangle((157,140,272,271),radius=4,fill="#af8c6e",outline=INK,width=4)
    d.rectangle((171,155,260,258),fill="#d5bd95")
    d.text((216,171),"TELEGRAPH",font=font(10,"mono"),fill=INK,anchor="mt")
    for row, end in enumerate([247, 228, 246, 236, 248]):
        line(d,[(183,197+row*9),(end,197+row*9)],"#ad8b6b",1)
    for x,y,q in DUST:
        if q<.5:
            d.point((x,y),fill="#94745e")
    return im


def table(d, y=602):
    d.polygon([(-60,y+64),(130,y),(502,y+26),(592,y+92),(-60,y+135)],fill="#ad724e",outline=INK,width=5)
    for n in range(7):
        line(d,[(3,y+64+n*7),(513,y+34+n*7)], "#895c46",1)
    d.polygon([(-15,y+123),(560,y+74),(560,y+150),(-15,y+200)],fill="#664234",outline=INK,width=4)
    line(d,[(5,y+136),(529,y+91)],"#c28b61",3)
    d.polygon([(484,y+155),(535,y+147),(514,959),(481,959)],fill="#503638",outline=INK,width=4)


def figure(d, x, y, t, portland=False, look="right", tap=0, big=False):
    s = 1.45 if big else 1
    direction = 1 if look == "right" else -1
    bob = sin(t*4.6)*3
    shirt, vest = ("#df9d61","#4f9b88") if portland else ("#f1caa0","#bd594d")
    def p(a,b):
        return (round(x+s*a),round(y+s*(b+bob)))
    def path(pts, c, w):
        line(d,[p(a,b) for a,b in pts],c,round(w*s))
    def oval(x1,y1,x2,y2,c,w=0,edge=INK):
        d.ellipse((*p(x1,y1),*p(x2,y2)), fill=c, outline=edge if w else None,width=max(1,round(w*s)))
    path([(-34,133),(-41,237),(-57,251)],INK,9)
    path([(36,133),(38,240),(58,249)],INK,9)
    hand = (129 * direction, 99 + 20*tap)
    path([(39*direction,33),(81*direction,72),hand],INK,13)
    path([(39*direction,33),(81*direction,72),hand],shirt,7)
    oval(hand[0]-9,hand[1]-7,hand[0]+9,hand[1]+8,CREAM,3)
    path([(-40*direction,34),(-59*direction,75),(-51*direction,109)],INK,10)
    path([(-40*direction,34),(-59*direction,75),(-51*direction,109)],shirt,5)
    d.polygon([p(-43,22),p(39,20),p(54,112),p(6,141),p(-48,118)],fill=vest,outline=INK,width=4)
    d.polygon([p(-18,21),p(22,21),p(11,98),p(-1,116)],fill=shirt,outline=INK,width=2)
    for b in (69,89,108):
        oval(17,b,23,b+6,"#ffbd69")
    oval(-65,-118,66,24,CREAM,5)
    oval(-26,-91,-11,-83,"#fff8e8")
    # Hair, sideburn, and linen collar silhouette.
    d.polygon([p(-62,-75),p(-73,-97),p(-49,-119),p(0,-126),p(49,-111),p(65,-85),
               p(24,-99),p(-9,-93),p(-38,-82),p(-46,-51)],fill="#483038",outline=INK,width=3)
    shift = direction * 9
    blink = pulse(t, 4.24 if not portland else 17.37,.062)
    for ex in (-22+shift,24+shift):
        ey = -43
        height = 2 if blink > .45 else 14 + tap*5
        oval(ex-7,ey-height,ex+7,ey+height,INK)
        path([(ex-13,ey-23),(ex+10,ey-28+tap*5)],INK,4)
        if height > 6:
            oval(ex-1,ey-7,ex+3,ey-2,"#fff3dc")
    if tap > .6:
        oval(shift-7,-14,shift+7,4,"#663c3d",2)
    else:
        path([(shift-10,-6),(shift+3,-3),(shift+12,-8)],"#663c3d",3)


def relay(d, cx, cy, scale, tap, spark=0):
    def p(x, y):
        return (round(cx+x*scale),round(cy+y*scale))
    d.ellipse((*p(-98,20),*p(108,68)),fill="#6f4a3d")
    d.polygon([p(-98,32),p(92,26),p(107,50),p(-82,65)],fill="#66383a",outline=INK,width=3)
    d.polygon([p(-98,21),p(89,15),p(108,40),p(-84,51)],fill="#ad704c",outline=INK,width=3)
    for x in [-59, -30]:
        d.rounded_rectangle((*p(x-12,-15),*p(x+14,22)),radius=max(1,round(6*scale)),fill="#a46a3b",outline=INK,width=2)
        for i in range(6):
            line(d,[p(x-9,-10+i*4),p(x+11,-10+i*4)],"#efb76f",1)
    line(d,[p(-59,-22),p(-11,-29),p(44,-19+15*tap),p(67,-22+15*tap)],INK,max(3,round(10*scale)))
    line(d,[p(-59,-24),p(-11,-30),p(43,-22+15*tap),p(68,-24+15*tap)],GOLD,max(2,round(4*scale)))
    d.ellipse((*p(44,-42+15*tap),*p(91,-22+15*tap)),fill="#332832",outline=INK,width=3)
    d.arc((*p(49,-39+15*tap),*p(86,-25+15*tap)),185,354,fill="#9d816c",width=2)
    if spark > .1:
        for i in range(5):
            theta = i*1.14 + 1.5
            x,y = cos(theta)*23, sin(theta)*22
            line(d,[p(-49+x*.7,-25+y*.7),p(-49+x*(1+spark),-25+y*(1+spark))],"#fff0ac",2)


def lead_detail(t, mirror=False, neutral=False):
    im = gradient((71,42,53),(158,95,58))
    d = ImageDraw.Draw(im)
    for j in range(12):
        y = 56+j*83
        d.polygon([(-20,y+78),(540,y),(540,y+76),(-20,y+152)],fill=("#784b40" if j%2 else "#905c46"))
        line(d,[(0,y+73),(540,y+2)],"#53363a",3)
    for x,y,q in DUST:
        line(d,[(x,y),(x+4+int(32*q),y-3)],"#9b6a50",1)
    d.ellipse((82,327,326,698),fill="#70463d")
    d.polygon([(101,360),(243,342),(277,583),(135,636)],fill="#6b5041",outline=INK,width=5)
    d.polygon([(241,342),(279,360),(310,563),(277,583)],fill="#3a2d33",outline=INK,width=4)
    d.polygon([(101,360),(154,325),(279,360),(240,390)],fill="#b0885d",outline=INK,width=4)
    d.polygon([(127,448),(238,432),(259,530),(148,553)],fill="#d8b886",outline="#76543f",width=2)
    d.ellipse((193,330,227,354),fill=GOLD,outline=INK,width=3)
    opened = 1 if neutral else ease((t-.92)/.52)
    x, y = 210+opened*134, 340+opened*37
    line(d,[(W+6,683),(463,599),(431,473),(x+44,y+52),(x,y)],INK,13)
    line(d,[(W+8,680),(463,594),(433,468),(x+44,y+49),(x,y)],"#c36b4e",6)
    d.rounded_rectangle((x-9,y-8,x+21,y+10),radius=5,fill=GOLD,outline=INK,width=3)
    if not neutral:
        handx = x+opened*max(0,t-1.3)*210
        d.polygon([(handx+24,y+4),(handx+104,y-43),(551,177),(565,316),(handx+72,y+39)],
                  fill="#b35249",outline=INK,width=6)
        d.ellipse((handx-5,y-20,handx+77,y+33),fill=CREAM,outline=INK,width=4)
        line(d,[(handx+15,y+19),(handx+39,y+23),(handx+51,y+17)],"#ae7d65",2)
    if mirror:
        im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    d = ImageDraw.Draw(im)
    name_x, terminals_x = (W-1-189, W-1-193) if mirror else (189, 193)
    d.text((name_x,473),"BATTERY",font=font(17,"mono"),fill=INK,anchor="mm")
    terminals = "−      +" if mirror else "+      −"
    d.text((terminals_x,500),terminals,font=font(20,"mono"),fill="#683a39",anchor="mm")
    return im


def close_key(t):
    im = gradient((47,37,53),(155,99,65))
    d = ImageDraw.Draw(im)
    for j in range(9):
        line(d,[(0,420+j*58),(540,286+j*58)],"#785044",3)
    tap = max(pulse(t,c,.10) for c in (13.79,14.42,14.58,18.52,18.67,18.86))
    jitter = max(pulse(t,c,.085) for c in (5.83,5.95,6.04))
    relay(d,237,473,2.05,max(tap,jitter),jitter)
    if t > 13:
        y = 364+tap*35
        d.polygon([(549,203),(591,303),(423,y+30),(382,y-29)],fill="#b65248" if t<16 else "#529783",outline=INK,width=5)
        d.rounded_rectangle((340,y-20,455,y+38),radius=25,fill=CREAM,outline=INK,width=4)
        d.ellipse((345,y+13,399,y+50),fill=CREAM,outline=INK,width=4)
    return im


def operator(t, portland=False, big=False):
    im = room(portland).copy()
    d = ImageDraw.Draw(im)
    tap = max(pulse(t,c,.16) for c in (1.4, 1.55, 4.78, 6.02, 13.79, 14.42, 16, 16.18, 18.52))
    x = 347 if portland else 190
    figure(d,x,466,t,portland,"left" if portland else "right",tap,big)
    table(d)
    relay(d,269 if portland else 330,606,1.03,tap,.45*max(0,sin(t*24)) if 4.6<t<6.3 else 0)
    if not big:
        d.polygon([(29,596),(63,556),(115,577),(97,618)],fill="#ead1a1",outline=INK,width=3)
        line(d,[(47,587),(88,600)],"#987358",2)
        line(d,[(57,575),(95,591)],"#987358",2)
    return im


def map_scene(t):
    im = gradient((35,57,64),(50,75,74))
    d = ImageDraw.Draw(im)
    land = [(-12,-5),(366,-5),(409,134),(360,218),(367,274),(321,324),
            (348,348),(274,397),(300,450),(245,496),(274,531),(228,570),
            (269,603),(212,650),(141,700),(176,765),(92,818),(51,898),(-12,959)]
    d.polygon(land,fill="#b6a77b",outline="#e3c998",width=3)
    for j in range(0,600,65):
        line(d,[(j,0),(j-44,960)],"#789080",1)
    for j in range(0,1000,64):
        line(d,[(0,j),(540,j+16)],"#789080",1)
    d.arc((60,158,587,766),32,285,fill="#aaa185",width=1)
    sx,sy,ex,ey=166,638,285,374
    u=ease((t-7.24)/1.02)
    route=[(sx,sy),(204,562),(191,490),(ex,ey)]
    d.line(route,fill="#665846",width=2)
    for j in range(round(u*76)):
        k=j/76
        x=sx+(ex-sx)*k-40*sin(pi*k)
        y=sy+(ey-sy)*k
        d.ellipse((x-2,y-2,x+2,y+2),fill="#7f312f")
    for x,y,name in [(sx,sy,"BOSTON"),(ex,ey,"PORTLAND, ME")]:
        d.ellipse((x-9,y-9,x+9,y+9),fill="#b14f43",outline="#ffdd9e",width=2)
        badge(d, x-86 if x==ex else x-124, y-55 if x==ex else y-46, name)
    d.text((172,177),"NEW ENGLAND",font=font(19,"serif"),fill="#564f48",anchor="mm")
    return im


@lru_cache(maxsize=1)
def night_base():
    im=gradient((17,24,46),(61,101,104))
    d=ImageDraw.Draw(im)
    for x,y,q in DUST:
        if y<630:
            r=1 if q<.78 else 2
            d.ellipse((x-r,y-r,x+r,y+r),fill="#b5beb6")
    return im


def skyline(t, reveal):
    im=night_base().copy()
    d=ImageDraw.Draw(im)
    opacity=ease((t-20.2)/2.7)
    if reveal:
        opacity=max(.74,opacity)
    aur=Image.new("RGBA",im.size)
    a=ImageDraw.Draw(aur)
    for band, color in enumerate([(64,213,182),(102,236,163),(202,245,157),(92,201,198)]):
        pts=[]
        for x in range(-28,573,7):
            y=262 + 70*sin(x*.011+t*.51+band*.44)+42*cos(x*.006-t*.62+band*.7)+band*38
            pts.append((x,y))
        a.polygon(pts+[(x,y-92-25*sin(x*.014+t*.86)) for x,y in reversed(pts)],
                  fill=(*color,round(opacity*(36 if reveal else 22))))
        a.line(pts,fill=(*color,round(opacity*132)),width=3)
    im.paste(aur,(0,0),aur.getchannel("A"))
    glow=aur.filter(ImageFilter.GaussianBlur(14))
    im.paste(glow,(0,0),glow.getchannel("A"))
    d=ImageDraw.Draw(im)
    for i in range(18):
        x=i*41-24
        y=624+(i*29)%77
        d.polygon([(x,y+29),(x+18,y),(x+42,y+24),(x+44,860),(x,860)],fill="#344957")
    for i in range(9):
        x=i*79-54
        y=692+(i*47)%88
        building = "#292d40" if i%2 else "#313344"
        d.polygon([(x,y+18),(x+25,y-33),(x+75,y+5),(x+77,960),(x,960)],fill=building,outline="#202635",width=3)
        for wx in (x+13,x+42):
            for wy in (y+37,y+85):
                d.rectangle((wx,wy,wx+11,wy+20),fill="#d39458" if (i+wx+wy)%5 else "#617783")
                line(d,[(wx+6,wy),(wx+6,wy+20)],building,1)
    polex=381 if reveal else 311
    line(d,[(polex,960),(polex-14,473)],"#26333e",15)
    line(d,[(polex-53,518),(polex+31,510)],"#28363f",10)
    for y in (498,524):
        pts=[(x,y+60*sin((x-polex+15)*.004)+19*sin((x-polex+14)*.009)) for x in range(-4,546,6)]
        line(d,pts,"#222d39",3)
        if 20.6<t<26:
            s=(t*180+y)%540
            p=min(90,round(s/6))
            line(d,pts[max(0,p-5):p+4],MINT,2)
    if not reveal:
        d.rectangle((0,0,63,H),fill="#342836")
        d.rectangle((476,0,540,H),fill="#342836")
        line(d,[(63,0),(63,H)],"#a57052",5)
        line(d,[(476,0),(476,H)],"#a57052",5)
    return im


def camera(im, scale, center):
    w,h=W/scale,H/scale
    x,y=center
    x=clamp(x-w/2,0,W-w)
    y=clamp(y-h/2,0,H-h)
    return im.transform((W,H),Image.Transform.EXTENT,(x,y,x+w,y+h),Image.Resampling.BICUBIC)


def assemble(t, captions):
    cut,scene=next(shot for shot in reversed(CUTS) if t>=shot[0])
    dt=t-cut
    scale=1+dt*.024
    center=(270,480)
    if scene in ("lead","last"):
        im=lead_detail(t,neutral=scene=="last")
        center=(248,436)
        scale=1.12+dt*.044
    elif scene=="eye":
        im=operator(t,big=True)
        center=(193,405)
        scale=1.95+.13*ease(dt/.3)
    elif scene in ("boston","portland"):
        im=operator(t,scene=="portland")
        center=(273,489)
        scale=1.015+dt*.037
    elif scene in ("relay","key","answer"):
        im=close_key(t)
        center=(250,436) if scene!="answer" else (305,435)
        scale=1.13+.11*ease(dt/.3)+dt*.02
    elif scene=="map":
        im=map_scene(t)
        scale=1.03+dt*.033
    elif scene in ("split","leads"):
        im=Image.new("RGB",(W,H),INK)
        for i in range(2):
            if scene=="split":
                cell=operator(t,bool(i)).crop((0,235,W,708))
            else:
                cell=lead_detail(t,mirror=bool(i),neutral=True).crop((0,205,W,678))
            im.paste(cell,(0,480*i))
        d=ImageDraw.Draw(im)
        line(d,[(0,476),(W,476)],"#f2bc7a",3)
        badge(d,35,111,"BOSTON")
        badge(d,35,514,"PORTLAND")
        scale=1
    elif scene in ("street","aurora"):
        im=skyline(t,scene=="aurora")
        center=(270,430)
        scale=1+.07*(1-ease(dt/1.7)) if scene=="aurora" else 1.03+.12*ease(dt/2.4)
    else:
        im=lead_detail(t,neutral=True)
        center=(291,445)
        scale=1.25+dt*.04
    if scale>1.001:
        im=camera(im,scale,center)
    d=ImageDraw.Draw(im)
    if scene=="boston":
        badge(d,41,121,"BOSTON  /  1859")
    if scene=="portland":
        badge(d,42,121,"PORTLAND, MAINE",MINT)
    if scene=="end":
        alpha=ease((t-28.34)/.4)
        if alpha>.01:
            d=ImageDraw.Draw(im,"RGBA")
            d.rectangle((0,103,W,216),fill=(24,28,38,round(195*alpha)))
            d.text((270,139),"THE CARRINGTON EVENT",font=font(26,"serif"),fill=CREAM,anchor="mm")
            d.text((270,177),"SEPTEMBER 1859",font=font(16,"mono"),fill=GOLD,anchor="mm")
    d=ImageDraw.Draw(im,"RGBA")
    for x,y,q in DUST[::3]:
        if q>.31:
            dx=(x+t*(7+q*16)) % 540
            dy=(y-t*(8+q*8)) % 960
            d.ellipse((dx,dy,dx+1+q,dy+1+q),fill=(255,222,169,42))
    if scene in ("relay","street") and dt < .17:
        d.rectangle((0,0,W,H),fill=(255,219,158,round(30*(1-dt/.17))))
    active=next(((a,b,text) for a,b,text in captions if a<=t<b),None)
    if active:
        a,b,text=active
        f=t-a
        overshoot=.11 * exp(-f*15) * sin(min(f,.15)*26)
        size=round(44*(1+overshoot))
        parts=re.findall(r"\S+",text.upper())
        face=font(size)
        while d.textlength(" ".join(parts),font=face)>475:
            size-=1
            face=font(size)
        x=(W-d.textlength(" ".join(parts),font=face))/2
        y=653+round(12*(1-ease(f/.12)))
        for j,part in enumerate(parts):
            emph=part.strip(".,") in {"POWER","CURRENT","CLEARER","SOLAR","STORM","SUN","BATTERY","OFF"}
            color=(MINT if scene in ("portland","aurora","street","end") else GOLD) if emph else CREAM
            d.text((round(x),y+4),part,font=face,fill="#140f19",anchor="lm",stroke_width=5,stroke_fill="#140f19")
            d.text((round(x),y),part,font=face,fill=color,anchor="lm",stroke_width=4,stroke_fill="#231c27")
            x+=d.textlength(part+" ",font=face)
    if t>=29.82:
        d.rectangle((0,0,W,H),fill=(15,13,23,round(255*ease((t-29.82)/.17))))
    return im


def render(build, output, neural):
    captions=soundtrack(build, neural)
    for t in (0.7,2.3,4.5,8.1,10.4,12.7,14.5,17.4,22.6,27.8):
        assemble(t,captions).save(build / f"check-{t:04.1f}.jpg")
    command=["ffmpeg","-nostdin","-v","error","-f","rawvideo","-pixel_format","rgb24",
             "-video_size",f"{W}x{H}","-framerate",str(FPS),"-i","pipe:0",
             "-i",str(build/"mix.wav"),"-vf","scale=1080:1920:flags=lanczos",
             "-c:v","libx264","-preset","veryfast","-crf","17","-pix_fmt","yuv420p",
             "-af","loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000","-c:a","aac","-b:a","192k","-movflags","+faststart","-t","30",
             "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",
             "-metadata","title=The Day the Sun Powered a Telegraph","-y",str(output)]
    with subprocess.Popen(command,stdin=subprocess.PIPE) as ffmpeg:
        try:
            for frame in range(30*FPS):
                ffmpeg.stdin.write(assemble(frame/FPS,captions).tobytes())
                if frame%300==0:
                    print(f"Rendered {frame/FPS:.0f}s / 30s",flush=True)
        finally:
            ffmpeg.stdin.close()
        if ffmpeg.wait()!=0:
            raise RuntimeError("FFmpeg did not complete the export")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output",type=Path)
    parser.add_argument("--neural", action="store_true", help="Use the installed Microsoft neural narration integration")
    args=parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="solar-short-") as folder:
        render(Path(folder),args.output.resolve(),args.neural)

