# desktop pictures without personal icons: plain wallpaper + taskbar + Volt
from PIL import Image
w=Image.open('wall.img').convert('RGB').resize((1920,1200),Image.LANCZOS).crop((0,60,1920,1140))
f=Image.open('front.png'); a=f.getchannel('A').copy()
a.paste(0,(0,0,1920,874)); a.paste(0,(0,874,328,1020))
f.putalpha(a); f.save('front-clean.png'); w.paste(f,(0,0),f); w.save('desk-clean.png')
